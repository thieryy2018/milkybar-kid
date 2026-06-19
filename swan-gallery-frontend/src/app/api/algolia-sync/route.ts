import { NextResponse } from 'next/server'
import type { WCProduct } from '@/lib/types'
import { normaliseProduct, CATEGORY_IDS } from '@/lib/api'
import { indices } from '@/lib/algolia'
import { decodeHtmlEntities } from '@/lib/utils'

const WP_URL = process.env.NEXT_PUBLIC_WP_URL!
const CK = process.env.WC_CONSUMER_KEY!
const CS = process.env.WC_CONSUMER_SECRET!

type IndexKey = 'watercolours' | 'oils' | 'maps' | 'prints'

// The four top-level category IDs we care about
const TOP_LEVEL: Record<number, IndexKey> = {
  [CATEGORY_IDS['watercolours']]:   'watercolours',
  [CATEGORY_IDS['oil-paintings']]:  'oils',
  [CATEGORY_IDS['antique-maps']]:   'maps',
  [CATEGORY_IDS['antique-prints']]: 'prints',
}

// Fetch all WC product categories and build a map of every category ID
// (including subcategories at any depth) → its top-level index key.
async function getCategoryTree(): Promise<Map<number, IndexKey>> {
  interface WCCat { id: number; parent: number; name: string }

  const allCats: WCCat[] = []
  let page = 1

  while (true) {
    const url =
      `${WP_URL}/wp-json/wc/v3/products/categories` +
      `?consumer_key=${CK}&consumer_secret=${CS}&per_page=100&page=${page}`
    const res = await fetch(url)
    if (!res.ok) { console.error(`Categories API error: ${res.status}`); break }
    const batch: WCCat[] = await res.json()
    if (!batch.length) break
    allCats.push(...batch)
    const totalPages = parseInt(res.headers.get('X-WP-TotalPages') ?? '1', 10)
    if (page >= totalPages) break
    page++
  }

  // Build id → parent lookup for tree walking
  const parentOf = new Map<number, number>()
  for (const cat of allCats) parentOf.set(cat.id, cat.parent)

  // Walk up ancestor chain to find which top-level category this belongs to
  function resolveTopLevel(id: number, seen = new Set<number>()): IndexKey | undefined {
    if (seen.has(id)) return undefined // cycle guard
    const direct = TOP_LEVEL[id]
    if (direct) return direct
    const parent = parentOf.get(id)
    if (!parent) return undefined
    seen.add(id)
    return resolveTopLevel(parent, seen)
  }

  const catToIndex = new Map<number, IndexKey>()
  for (const cat of allCats) {
    const key = resolveTopLevel(cat.id)
    if (key) catToIndex.set(cat.id, key)
  }

  return catToIndex
}

function wcUrl(page: number) {
  return (
    `${WP_URL}/wp-json/wc/v3/products` +
    `?consumer_key=${CK}` +
    `&consumer_secret=${CS}` +
    `&per_page=100` +
    `&page=${page}` +
    `&status=publish` +
    `&stock_status=instock` +
    `&orderby=id&order=asc`
  )
}

async function fetchPage(page: number): Promise<WCProduct[]> {
  try {
    const res = await fetch(wcUrl(page))
    const text = await res.text()
    if (!text.startsWith('{') && !text.startsWith('[')) {
      console.error(`Non-JSON response on page ${page}:`, text.slice(0, 200))
      return []
    }
    return JSON.parse(text) as WCProduct[]
  } catch (err) {
    console.error(`Failed to fetch page ${page}:`, err)
    return []
  }
}

export async function POST(request: Request) {
  const secret = request.headers.get('x-revalidation-secret')
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // ── Build category tree ───────────────────────────────────────────────────
  console.log('Fetching WooCommerce category tree...')
  const catToIndex = await getCategoryTree()
  console.log(`Category tree built: ${catToIndex.size} categories mapped to indices`)

  // ── Fetch all published products ──────────────────────────────────────────
  const allRaw: WCProduct[] = []

  const firstRes = await fetch(wcUrl(1))
  if (!firstRes.ok) {
    return NextResponse.json({ error: `WC API error: ${firstRes.status}` }, { status: 502 })
  }

  const totalProducts = firstRes.headers.get('X-WP-Total') ?? 'unknown'
  const totalPages = parseInt(firstRes.headers.get('X-WP-TotalPages') ?? '1', 10)
  console.log(`WC reports ${totalProducts} products across ${totalPages} pages`)

  const firstText = await firstRes.text()
  if (!firstText.startsWith('{') && !firstText.startsWith('[')) {
    console.error('Non-JSON response on page 1:', firstText.slice(0, 200))
    return NextResponse.json({ error: 'WC returned non-JSON on page 1' }, { status: 502 })
  }
  allRaw.push(...(JSON.parse(firstText) as WCProduct[]))

  if (totalPages > 1) {
    const pages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) => fetchPage(i + 2)),
    )
    allRaw.push(...pages.flat())
  }

  console.log(`Fetched ${allRaw.length} products total`)

  // ── Bucket records by index ───────────────────────────────────────────────
  const buckets: Record<IndexKey, object[]> = {
    watercolours: [],
    oils: [],
    maps: [],
    prints: [],
  }

  let unbucketed = 0

  for (const raw of allRaw) {
    // Find the first category that resolves to a known index
    let indexKey: IndexKey | undefined
    for (const cat of raw.categories) {
      indexKey = catToIndex.get(cat.id)
      if (indexKey) break
    }

    if (!indexKey) {
      unbucketed++
      if (unbucketed <= 20) {
        console.log(
          `Unbucketed: "${raw.name}" (id:${raw.id}) cats:`,
          raw.categories.map(c => `${c.name}(${c.id})`).join(', '),
        )
      }
      continue
    }

    if (raw.stock_status === 'outofstock') continue

    const product = normaliseProduct(raw)

    const artistName =
      product.type === 'map'
        ? product.mapMakerName
        : (product as Extract<typeof product, { artistName: string }>).artistName ?? ''

    const medium = product.type === 'oil' || product.type === 'watercolour'
      ? product.medium
      : ''

    buckets[indexKey].push({
      objectID: String(product.id),
      title: product.name,
      slug: product.slug,
      category: raw.categories.find(c => catToIndex.get(c.id) !== undefined)?.slug ?? '',
      artistName,
      artistSurnameSortKey: product.artistSurnameSortKey,
      artistSurnameInitial: product.artistSurnameInitial,
      price: parseFloat(product.price) || 0,
      medium,
      period: product.period,
      dated: product.dated,
      tags: product.tags.map((t) => decodeHtmlEntities(t.name)),
      image: product.image?.thumbnail ?? '',
      widthCm: parseFloat(product.widthCm) || 0,
      heightCm: parseFloat(product.heightCm) || 0,
      widthIn: parseFloat(product.widthIn) || 0,
      heightIn: parseFloat(product.heightIn) || 0,
    })
  }

  const counts = {
    watercolours: buckets.watercolours.length,
    oils: buckets.oils.length,
    maps: buckets.maps.length,
    prints: buckets.prints.length,
    unbucketed,
    total: allRaw.length,
  }

  console.log('Bucket counts before Algolia push:', counts)

  // ── Push to Algolia ───────────────────────────────────────────────────────
  await Promise.all(
    (Object.keys(buckets) as IndexKey[]).map((key) =>
      buckets[key].length > 0
        ? indices[key].saveObjects(buckets[key])
        : Promise.resolve(),
    ),
  )

  return NextResponse.json(counts)
}
