import { NextResponse } from 'next/server'
import { indices } from '@/lib/algolia'
import { decodeHtmlEntities } from '@/lib/utils'

const WP_URL = process.env.NEXT_PUBLIC_WP_URL!
const CK = process.env.WC_CONSUMER_KEY!
const CS = process.env.WC_CONSUMER_SECRET!

interface WCTag {
  id: number
  name: string
  slug: string
  count: number
}

function tagUrl(page: number) {
  return (
    `${WP_URL}/wp-json/wc/v3/products/tags` +
    `?consumer_key=${CK}&consumer_secret=${CS}` +
    `&per_page=100&page=${page}&orderby=count&order=desc`
  )
}

async function fetchTagPage(page: number): Promise<WCTag[]> {
  try {
    const res = await fetch(tagUrl(page))
    if (!res.ok) return []
    return res.json() as Promise<WCTag[]>
  } catch {
    return []
  }
}

export async function POST(request: Request) {
  const secret = request.headers.get('x-revalidation-secret')
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // ── Fetch all tags ────────────────────────────────────────────────────────
  const firstRes = await fetch(tagUrl(1))
  if (!firstRes.ok) {
    return NextResponse.json({ error: `WC API error: ${firstRes.status}` }, { status: 502 })
  }

  const totalPages = parseInt(firstRes.headers.get('X-WP-TotalPages') ?? '1', 10)
  const allTags: WCTag[] = await firstRes.json()

  if (totalPages > 1) {
    const pages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) => fetchTagPage(i + 2)),
    )
    allTags.push(...pages.flat())
  }

  // ── Build Algolia records (exclude singleton/orphaned tags) ──────────────
  const records = allTags
    .filter(tag => tag.count >= 2)
    .map(tag => ({
      objectID: String(tag.id),
      tagId:    tag.id,
      name:     decodeHtmlEntities(tag.name),
      slug:     tag.slug,
      count:    tag.count,
    }))

  // ── Configure searchable attributes ──────────────────────────────────────
  await indices.tags.setSettings({
    searchableAttributes: ['name'],
  })

  await indices.tags.saveObjects(records)

  return NextResponse.json({ tags: records.length })
}
