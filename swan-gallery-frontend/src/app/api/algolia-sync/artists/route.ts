import { NextResponse } from 'next/server'
import { indices } from '@/lib/algolia'

const WP_URL = process.env.NEXT_PUBLIC_WP_URL!

interface WPArtist {
  id: number
  slug: string
  title: { rendered: string }
  content: { rendered: string }
  acf: {
    artist_dates?: string
    first_name?: string
    last_name?: string
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function artistUrl(page: number) {
  return `${WP_URL}/wp-json/wp/v2/artist?per_page=100&page=${page}`
}

async function fetchArtistPage(page: number): Promise<WPArtist[]> {
  try {
    const res = await fetch(artistUrl(page))
    if (!res.ok) return []
    return res.json() as Promise<WPArtist[]>
  } catch {
    return []
  }
}

export async function POST(request: Request) {
  const secret = request.headers.get('x-revalidation-secret')
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // ── Fetch all artists ─────────────────────────────────────────────────────
  const firstRes = await fetch(artistUrl(1))
  if (!firstRes.ok) {
    return NextResponse.json({ error: `WP API error: ${firstRes.status}` }, { status: 502 })
  }

  const totalPages = parseInt(firstRes.headers.get('X-WP-TotalPages') ?? '1', 10)
  const allArtists: WPArtist[] = await firstRes.json()

  if (totalPages > 1) {
    const pages = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, i) => fetchArtistPage(i + 2)),
    )
    allArtists.push(...pages.flat())
  }

  // ── Build Algolia records ─────────────────────────────────────────────────
  const records = allArtists.map(artist => ({
    objectID:    String(artist.id),
    name:        artist.title.rendered,
    slug:        artist.slug,
    artistDates: artist.acf?.artist_dates  ?? '',
    firstName:   artist.acf?.first_name    ?? '',
    lastName:    artist.acf?.last_name     ?? '',
    bio:         stripHtml(artist.content?.rendered ?? '').slice(0, 200),
  }))

  // ── Configure searchable attributes ──────────────────────────────────────
  await indices.artists.setSettings({
    searchableAttributes: ['name', 'firstName', 'lastName', 'bio'],
  })

  await indices.artists.saveObjects(records)

  return NextResponse.json({ artists: records.length })
}
