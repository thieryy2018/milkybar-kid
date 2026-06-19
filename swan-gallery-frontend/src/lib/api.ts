// src/lib/api.ts
// All WordPress / WooCommerce REST API calls in one place.
// ACF fields come through in meta_data (not an acf block) — parsed by getMeta().

import type {
  WCProduct,
  WCMetaData,
  Product,
  OilOrWatercolourProduct,
  MapProduct,
  PrintProduct,
  ProductBase,
  ProductQueryParams,
  Artist,
  SortOption,
} from './types'

// ─── Config ───────────────────────────────────────────────────────────────────

const WP_URL = process.env.NEXT_PUBLIC_WP_URL!
const CK = process.env.WC_CONSUMER_KEY!
const CS = process.env.WC_CONSUMER_SECRET!

function wcAuth() {
  return `consumer_key=${CK}&consumer_secret=${CS}`
}

// ─── Category IDs ─────────────────────────────────────────────────────────────

export const CATEGORY_IDS = {
  'oil-paintings': 1722,
  'watercolours': 1721,
  'antique-maps': 1867,
  'antique-prints': 1982,
  'archived-paintings': 1843,
  'archived-maps': 0,      // add ID once confirmed
  'archived-prints': 0,    // add ID once confirmed
} as const

// ─── Meta helpers ─────────────────────────────────────────────────────────────

function getMeta(meta: WCMetaData[], key: string): string {
  const entry = meta.find((m) => m.key === key)
  if (!entry || entry.value === null) return ''
  if (Array.isArray(entry.value)) return entry.value[0] ?? ''
  return String(entry.value)
}

function getAttribute(product: WCProduct, name: string): string {
  const attr = product.attributes.find(
    (a) => a.name.toLowerCase() === name.toLowerCase()
  )
  return attr?.options[0] ?? ''
}

// ─── Category detection ───────────────────────────────────────────────────────

function getProductType(product: WCProduct): 'oil' | 'watercolour' | 'map' | 'print' {
  const slugs = product.categories.map((c) => c.slug)
  if (slugs.includes('antique-maps')) return 'map'
  if (slugs.includes('antique-prints')) return 'print'
  if (slugs.includes('watercolours')) return 'watercolour'
  return 'oil' // oil-paintings or fallback
}

// ─── Normalise raw WC product → typed Product ─────────────────────────────────

export function normaliseProduct(raw: WCProduct): Product {
  const meta = raw.meta_data
  const type = getProductType(raw)

  const base: ProductBase = {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    price: raw.price,
    description: raw.description ?? '',
    stockStatus: raw.stock_status,
    categories: raw.categories,
    tags: raw.tags,
    image: raw.images[0] ?? null,
    images: raw.images,
    widthCm: getMeta(meta, 'width_cm'),
    heightCm: getMeta(meta, 'height_cm'),
    widthIn: getMeta(meta, 'width_in'),
    heightIn: getMeta(meta, 'height_in'),
    provenance: getAttribute(raw, 'Provenance'),
    artistSurnameSortKey: getMeta(meta, 'artist_surname_sort_key'),
    artistSurnameInitial: getMeta(meta, 'artist_surname_initial'),
    period: getAttribute(raw, 'Period'),
    dated: getAttribute(raw, 'Dated'),
    relatedIds: raw.related_ids ?? [],
  }

  if (type === 'map') {
    const product: MapProduct = {
      ...base,
      type: 'map',
      mapMakerId: getMeta(meta, 'map_maker') || null,
      mapMakerName: getMeta(meta, 'search_artists_map_makers'),
      datePublished: getMeta(meta, 'date_published'),
      cartographer: getMeta(meta, 'cartographer'),
      region: getMeta(meta, 'region'),
    }
    return product
  }

  if (type === 'print') {
    const product: PrintProduct = {
      ...base,
      type: 'print',
      artistName: getMeta(meta, 'artist_name_text') || getMeta(meta, 'search_artists_map_makers'),
      engraver: getMeta(meta, 'engraver'),
      publisher: getMeta(meta, 'publisher'),
      datePublished: getMeta(meta, 'date_published'),
    }
    return product
  }

  // oil or watercolour
  const product: OilOrWatercolourProduct = {
    ...base,
    type,
    artistId: getMeta(meta, 'artist') || null,
    artistName: getMeta(meta, 'artist_name_text') || getMeta(meta, 'search_artists_map_makers'),
    artistDates: getMeta(meta, 'artist_dates'),
    medium: getAttribute(raw, 'medium'),
  }
  return product
}

// ─── Sort helper ──────────────────────────────────────────────────────────────

function sortParam(sort?: SortOption): string {
  switch (sort) {
    case 'price-asc':  return '&orderby=price&order=asc'
    case 'price-desc': return '&orderby=price&order=desc'
    case 'alpha':      return '&orderby=title&order=asc'
    default:           return '&orderby=date&order=desc'
  }
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function getProducts(params: ProductQueryParams = {}): Promise<Product[]> {
  const {
    category,
    initial,
    sold = false,
    sort,
    page = 1,
    perPage = 48,
    tagId,
  } = params

  const fetchAll = (category === 'watercolours' || category === 'oil-paintings') && page === 1
  const fetchAllByTag = !!tagId
  const effectivePerPage = (fetchAll || fetchAllByTag) ? 100 : perPage

  function buildUrl(p: number) {
    let u = `${WP_URL}/wp-json/wc/v3/products?${wcAuth()}&per_page=${effectivePerPage}&page=${p}`
    if (category) {
      const id = CATEGORY_IDS[category as keyof typeof CATEGORY_IDS]
      if (id) u += `&category=${id}`
    }
    if (tagId) u += `&tag=${tagId}`
    if (!sold) u += `&stock_status=instock`
    u += sortParam(sort)
    return u
  }
  const firstRes = await fetch(buildUrl(fetchAllByTag ? 1 : page), { next: { revalidate: 3600 } })
  if (!firstRes.ok) throw new Error(`WC API error: ${firstRes.status}`)

  const firstPage: WCProduct[] = await firstRes.json()
  let raw = firstPage

  if (fetchAll) {
    const totalPages = parseInt(firstRes.headers.get('X-WP-TotalPages') ?? '1', 10)
    if (totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) =>
          fetch(buildUrl(i + 2), { next: { revalidate: 3600 } }).then((r) => r.json() as Promise<WCProduct[]>)
        )
      )
      raw = [...firstPage, ...rest.flat()]
    }
  } else if (fetchAllByTag) {
    const totalPages = parseInt(firstRes.headers.get('X-WP-TotalPages') ?? '1', 10)
    for (let p = 2; p <= totalPages; p++) {
      const pageRes = await fetch(buildUrl(p), { next: { revalidate: 3600 } })
      const pageData: WCProduct[] = await pageRes.json()
      raw = [...raw, ...pageData]
    }
  }

  let products = raw.map(normaliseProduct)

  if (fetchAll) {
    products = products.sort((a, b) =>
      (a.artistSurnameSortKey ?? '').localeCompare(b.artistSurnameSortKey ?? '')
    )
  }

  // Client-side A-Z filter
  if (initial) {
    products = products.filter(
      (p) => p.artistSurnameInitial?.toUpperCase() === initial.toUpperCase()
    )
  }

  return products
}

export async function getProduct(slug: string): Promise<Product | null> {
  const url = `${WP_URL}/wp-json/wc/v3/products?${wcAuth()}&slug=${slug}`
  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) return null

  const raw: WCProduct[] = await res.json()
  if (!raw.length) return null

  return normaliseProduct(raw[0])
}

// Fetch prev/next product in a category list (respects filter context)
export async function getAdjacentProducts(
  productId: number,
  params: ProductQueryParams & { position: number }
): Promise<{ prev: Product | null; next: Product | null }> {
  const { position, ...queryParams } = params
  // Fetch a window of 3 products around the position
  const page = Math.floor(position / (queryParams.perPage ?? 48)) + 1
  const products = await getProducts({ ...queryParams, page })

  const idx = products.findIndex((p) => p.id === productId)
  if (idx === -1) return { prev: null, next: null }

  return {
    prev: products[idx - 1] ?? null,
    next: products[idx + 1] ?? null,
  }
}

// ─── Artists ──────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normaliseArtist(a: any): Artist {
  return {
    id: a.id,
    name: a.title?.rendered ?? '',
    slug: a.slug,
    bio: a.content?.rendered ?? '',
    image: a.featured_image_url ?? a._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null,
    surnameInitial: (a.title?.rendered ?? '').split(' ').pop()?.[0]?.toUpperCase() ?? '',
    artistDates: a.acf?.artist_dates ?? '',
  }
}

export async function getArtists(): Promise<Artist[]> {
  const base = `${WP_URL}/wp-json/wp/v2/artist?per_page=100&orderby=title&order=asc`
  const firstRes = await fetch(`${base}&page=1`, { next: { revalidate: 3600 } })
  if (!firstRes.ok) throw new Error(`WP API error: ${firstRes.status}`)

  const totalPages = parseInt(firstRes.headers.get('X-WP-TotalPages') ?? '1', 10)
  const firstPage: any[] = await firstRes.json()

  let rest: any[] = []
  if (totalPages > 1) {
    const pages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) =>
        fetch(`${base}&page=${i + 2}`, { next: { revalidate: 3600 } }).then((r) => r.json())
      )
    )
    rest = pages.flat()
  }

  return [...firstPage, ...rest].map(normaliseArtist)
}

export async function getArtist(slug: string): Promise<Artist | null> {
  const url = `${WP_URL}/wp-json/wp/v2/artist?slug=${slug}`
  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) return null

  const raw = await res.json()
  if (!raw.length) return null

  const a = raw[0]
  return {
    id: a.id,
    name: a.title?.rendered ?? '',
    slug: a.slug,
    bio: a.content?.rendered ?? '',
    image: a.featured_image_url ?? a._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? null,
    surnameInitial: (a.title?.rendered ?? '').split(' ').pop()?.[0]?.toUpperCase() ?? '',
    artistDates: a.acf?.artist_dates ?? a.meta?.artist_dates ?? '',
  }
}

// Get all products by a specific Artist CPT ID
export async function getProductsByArtist(
  artistId: number,
  sold = false
): Promise<Product[]> {
  // WC doesn't filter by ACF artist ID natively — fetch by category and filter
  // Stage 2: replace with Algolia query for performance
  const categories = ['watercolours', 'oil-paintings']
  const all = await Promise.all(
    categories.map((cat) =>
      getProducts({ category: cat, sold, perPage: 100 })
    )
  )
  const flat = all.flat()
  return flat.filter((p) => {
    if (p.type === 'oil' || p.type === 'watercolour') {
      return p.artistId === String(artistId)
    }
    return false
  })
}

export async function getArtistById(id: number): Promise<Artist | null> {
  const url = `${WP_URL}/wp-json/wp/v2/artist/${id}`
  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) return null
  const a = await res.json()
  return normaliseArtist(a)
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (!ids.length) return []
  const include = ids.join(',')
  const url = `${WP_URL}/wp-json/wc/v3/products?${wcAuth()}&include=${include}&per_page=${ids.length}`
  const res = await fetch(url, { next: { revalidate: 3600 } })
  if (!res.ok) return []
  const raw: WCProduct[] = await res.json()
  return raw.map(normaliseProduct)
}

// ─── Hero images (landscape oils/watercolours for homepage) ───────────────────

export async function getHeroProducts(): Promise<Product[]> {
  // Fetch recent instock oils and watercolours
  const [oils, watercolours] = await Promise.all([
    getProducts({ category: 'oil-paintings', perPage: 20 }),
    getProducts({ category: 'watercolours', perPage: 20 }),
  ])

  // Filter to landscape orientation only (width > height)
  return [...oils, ...watercolours].filter((p) => {
    const w = parseFloat(p.widthCm)
    const h = parseFloat(p.heightCm)
    return w > 0 && h > 0 && w > h
  })
}