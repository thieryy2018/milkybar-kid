import { NextResponse } from 'next/server'
import { indices } from '@/lib/algolia'

const PRODUCT_SETTINGS = {
  searchableAttributes: [
    'title',
    'artistName',
    'tags',
    'medium',
    'period',
  ],
  attributesForFaceting: [
    'filterOnly(stockStatus)',
    'stockStatus',
    'category',
    'medium',
    'period',
    'artistSurnameInitial',
  ],
  customRanking: ['desc(price)'],
  typoTolerance: 'min' as const,
  minWordSizefor1Typo: 8,
  minWordSizefor2Typos: 12,
  advancedSyntax: true,
  ignorePlurals: ['en'],
}

const ARTIST_SETTINGS = {
  typoTolerance: 'min' as const,
  minWordSizefor1Typo: 5,
  ignorePlurals: ['en'],
}

const TAG_SETTINGS = {
  typoTolerance: 'min' as const,
  minWordSizefor1Typo: 8,
  minWordSizefor2Typos: 12,
  ignorePlurals: ['en'],
}

export async function POST(request: Request) {
  const secret = request.headers.get('x-revalidation-secret')
  if (secret !== process.env.REVALIDATION_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await Promise.all([
    indices.watercolours.setSettings(PRODUCT_SETTINGS),
    indices.oils.setSettings(PRODUCT_SETTINGS),
    indices.maps.setSettings(PRODUCT_SETTINGS),
    indices.prints.setSettings(PRODUCT_SETTINGS),
    indices.artists.setSettings(ARTIST_SETTINGS),
    indices.tags.setSettings(TAG_SETTINGS),
  ])

  return NextResponse.json({ ok: true, indices: Object.keys(indices) })
}
