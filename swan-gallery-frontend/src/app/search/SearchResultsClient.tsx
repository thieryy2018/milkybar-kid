'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import algoliasearch from 'algoliasearch/lite'
import ProductCard from '@/components/ProductCard'
import type { Product } from '@/lib/types'

const searchClient = algoliasearch(
  process.env.NEXT_PUBLIC_ALGOLIA_APP_ID!,
  process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_KEY!
)

const NAVY = '#274873'
const GREEN = '#2C4A3E'
const CREAM = '#F1F0E6'

interface ProductHit {
  objectID: string
  title: string
  slug: string
  price: number
  image: string
  artistName: string
  stockStatus: string
  period?: string
  dated?: string
  medium?: string
  widthCm?: number
  heightCm?: number
  widthIn?: number
  heightIn?: number
  _cat: string
}

interface ArtistHit {
  objectID: string
  name: string
  slug: string
  artistDates: string
  firstName: string
  lastName: string
}

interface TagHit {
  objectID: string
  tagId: number
  name: string
  slug: string
  count: number
}

interface ProductSection {
  label: string
  hits: ProductHit[]
  catSlug: string
  columns: number
  total: number
}

function tagProductHits(hits: unknown[], cat: string): ProductHit[] {
  return (hits as ProductHit[]).map(h => ({ ...h, _cat: cat }))
}

function hitToProduct(hit: ProductHit): Product {
  const catName: Record<string, string> = {
    watercolours:    'Watercolours',
    'oil-paintings': 'Oil Paintings',
    'antique-maps':  'Antique Maps',
    'antique-prints':'Antique Prints',
  }
  const base = {
    id: parseInt(hit.objectID) || 0,
    name: hit.title,
    slug: hit.slug,
    price: String(hit.price),
    description: '',
    stockStatus: (hit.stockStatus ?? 'instock') as 'instock' | 'outofstock',
    categories: [{ id: 0, name: catName[hit._cat] ?? '', slug: hit._cat }],
    tags: [],
    image: hit.image
      ? { id: 0, src: hit.image, name: hit.title, alt: hit.title, thumbnail: hit.image, srcset: '' }
      : null,
    images: [],
    widthCm:  String(hit.widthCm  ?? ''),
    heightCm: String(hit.heightCm ?? ''),
    widthIn:  String(hit.widthIn  ?? ''),
    heightIn: String(hit.heightIn ?? ''),
    provenance: '',
    artistSurnameSortKey: '',
    artistSurnameInitial: '',
    period: hit.period ?? '',
    dated:  hit.dated  ?? '',
    relatedIds: [],
  }
  if (hit._cat === 'antique-maps') {
    return { ...base, type: 'map', mapMakerId: null, mapMakerName: hit.artistName ?? '', datePublished: '', cartographer: '', region: '' }
  }
  if (hit._cat === 'antique-prints') {
    return { ...base, type: 'print', artistName: hit.artistName ?? '', engraver: '', publisher: '', datePublished: '' }
  }
  return {
    ...base,
    type: hit._cat === 'watercolours' ? 'watercolour' : 'oil',
    artistId: null,
    artistName: hit.artistName ?? '',
    artistDates: '',
    medium: hit.medium ?? '',
  }
}

function SectionHeading({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <h2 style={{
      fontFamily: 'Lora, Georgia, serif',
      fontSize: '1.1rem',
      fontWeight: 400,
      color: GREEN,
      borderBottom: `1px solid ${GREEN}`,
      paddingBottom: '0.5rem',
      marginBottom: '1.5rem',
      letterSpacing: '0.04em',
      display: 'flex',
      alignItems: 'baseline',
      gap: '0.4rem',
    }}>
      {children}
      {count !== undefined && (
        <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-muted)', fontStyle: 'normal' }}>
          ({count})
        </span>
      )}
    </h2>
  )
}

const CAT_LABELS: Record<string, string> = {
  watercolours:    'watercolours',
  'oil-paintings': 'oil paintings',
  'antique-maps':  'antique maps',
  'antique-prints':'antique prints',
  artists:         'artists',
}

export default function SearchResultsClient({ cat }: { cat?: string }) {
  const searchParams = useSearchParams()
  const q = searchParams.get('q') ?? ''

  const [productSections, setProductSections] = useState<ProductSection[]>([])
  const [artistHits, setArtistHits]       = useState<ArtistHit[]>([])
  const [artistTotal, setArtistTotal]     = useState(0)
  const [tagHits, setTagHits]             = useState<TagHit[]>([])
  const [tagTotal, setTagTotal]           = useState(0)
  const [totalCount, setTotalCount]       = useState(0)
  const [loading, setLoading]             = useState(false)

  useEffect(() => {
    if (q.length < 3) {
      setProductSections([])
      setArtistHits([])
      setTagHits([])
      setTotalCount(0)
      return
    }

    setLoading(true)
    const productParams = { hitsPerPage: 48 }

    searchClient.multipleQueries([
      { indexName: 'swan_artists',      query: q, params: { hitsPerPage: 20 } },
      { indexName: 'swan_watercolours', query: q, params: productParams },
      { indexName: 'swan_oils',         query: q, params: productParams },
      { indexName: 'swan_maps',         query: q, params: productParams },
      { indexName: 'swan_prints',       query: q, params: productParams },
      { indexName: 'swan_tags',         query: q, params: { hitsPerPage: 30 } },
    ]).then(({ results }) => {
      const [artistRes, waterRes, oilRes, mapRes, printRes, tagRes] = results as any[]

      const waterHits = tagProductHits(waterRes?.hits ?? [], 'watercolours')
      const oilHits   = tagProductHits(oilRes?.hits   ?? [], 'oil-paintings')
      const mapHits   = tagProductHits(mapRes?.hits   ?? [], 'antique-maps')
      const printHits = tagProductHits(printRes?.hits ?? [], 'antique-prints')

      const sections: ProductSection[] = []
      if (waterHits.length) sections.push({ label: 'Watercolours',  hits: waterHits, catSlug: 'watercolours',   columns: 3, total: waterRes?.nbHits ?? 0 })
      if (oilHits.length)   sections.push({ label: 'Oil Paintings', hits: oilHits,   catSlug: 'oil-paintings',  columns: 3, total: oilRes?.nbHits   ?? 0 })
      if (mapHits.length)   sections.push({ label: 'Antique Maps',  hits: mapHits,   catSlug: 'antique-maps',   columns: 4, total: mapRes?.nbHits   ?? 0 })
      if (printHits.length) sections.push({ label: 'Antique Prints',hits: printHits, catSlug: 'antique-prints', columns: 4, total: printRes?.nbHits  ?? 0 })

      const total = (waterRes?.nbHits ?? 0) + (oilRes?.nbHits ?? 0) + (mapRes?.nbHits ?? 0) + (printRes?.nbHits ?? 0)

      setProductSections(sections)
      setArtistHits((artistRes?.hits ?? []) as ArtistHit[])
      setArtistTotal(artistRes?.nbHits ?? 0)
      setTagHits((tagRes?.hits ?? []) as TagHit[])
      setTagTotal(tagRes?.nbHits ?? 0)
      setTotalCount(total)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [q])

  const visibleProductSections = cat
    ? productSections.filter(s => s.catSlug === cat)
    : productSections
  const showArtists = !cat || cat === 'artists'
  const showTags = !cat

  const hasAny = (showArtists && artistHits.length > 0) ||
                 visibleProductSections.length > 0 ||
                 (showTags && tagHits.length > 0)

  function catHeadingText() {
    if (!cat || q.length < 3 || loading) return null
    if (cat === 'artists') {
      return `${artistTotal} artist${artistTotal !== 1 ? 's' : ''} matching ‘${q}’`
    }
    const section = productSections.find(s => s.catSlug === cat)
    const count = section?.total ?? 0
    return `${count} ${CAT_LABELS[cat] ?? cat} matching ‘${q}’`
  }

  const headingText = catHeadingText()

  return (
    <main style={{ backgroundColor: 'var(--cream)', minHeight: '100vh' }}>

      {/* Page header */}
      <div style={{
        borderBottom: '1px solid var(--border)',
        padding: '3rem 2rem 2rem',
        textAlign: 'center',
      }}>
        <h1 style={{
          fontFamily: 'Lora, Georgia, serif',
          fontSize: '1.3rem',
          fontWeight: 400,
          color: 'var(--navy)',
          fontStyle: 'italic',
          marginBottom: '1.5rem',
        }}>
          {headingText ?? 'Search Results'}
        </h1>
        {!cat && q.length >= 3 && !loading && (
          <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)', fontFamily: 'Lora, Georgia, serif' }}>
            {totalCount} result{totalCount !== 1 ? 's' : ''} for &ldquo;{q}&rdquo;
          </p>
        )}
        {loading && (
          <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)', fontFamily: 'Lora, Georgia, serif', fontStyle: 'italic' }}>
            Searching&hellip;
          </p>
        )}
      </div>

      {/* Short / empty query */}
      {q.length < 3 && (
        <div style={{ maxWidth: '1400px', margin: '4rem auto', textAlign: 'center', padding: '0 2rem' }}>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'Lora, Georgia, serif', fontStyle: 'italic' }}>
            {q.length === 0 ? 'Enter a search term to find items.' : 'Please enter at least 3 characters.'}
          </p>
        </div>
      )}

      {/* No results */}
      {q.length >= 3 && !loading && !hasAny && (
        <div style={{ maxWidth: '1400px', margin: '4rem auto', textAlign: 'center', padding: '0 2rem' }}>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'Lora, Georgia, serif', fontStyle: 'italic' }}>
            No results for &ldquo;{q}&rdquo;
          </p>
        </div>
      )}

      {/* ── Artists ── */}
      {showArtists && artistHits.length > 0 && (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 2rem 0' }}>
          <SectionHeading count={artistTotal}>Artists</SectionHeading>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {artistHits.map(artist => (
              <li key={artist.objectID}>
                <Link
                  href={`/artists/${artist.slug}/`}
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '0.5rem',
                    textDecoration: 'none',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '3px',
                    backgroundColor: 'transparent',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#e8e7dc')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <span style={{
                    fontFamily: 'Lora, Georgia, serif',
                    fontSize: '1rem',
                    color: NAVY,
                  }}>
                    {artist.name}
                  </span>
                  {artist.artistDates && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      ({artist.artistDates})
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Product sections ── */}
      {visibleProductSections.map(section => (
        <div key={section.label} style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 2rem 0' }}>
          <SectionHeading count={section.total}>{section.label}</SectionHeading>
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${section.columns}, 1fr)`,
            gap: '1.5rem',
          }}>
            {section.hits.map((hit, i) => (
              <ProductCard
                key={hit.objectID}
                product={hitToProduct(hit)}
                priority={i < 4}
                navContext={{ from: 'search', position: i, q }}
              />
            ))}
          </div>
        </div>
      ))}

      {/* ── Tags / Subjects ── */}
      {showTags && tagHits.length > 0 && (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 2rem 0' }}>
          <SectionHeading count={tagTotal}>Subjects</SectionHeading>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {tagHits.map(tag => (
              <Link
                key={tag.objectID}
                href={`/search?q=${encodeURIComponent(tag.name)}&type=tag&tagId=${tag.tagId}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.35rem 0.85rem',
                  backgroundColor: '#fff',
                  border: `1px solid ${GREEN}`,
                  borderRadius: '999px',
                  textDecoration: 'none',
                  fontSize: '0.85rem',
                  fontFamily: 'Lora, Georgia, serif',
                  color: GREEN,
                  transition: 'background-color 0.12s, color 0.12s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.backgroundColor = GREEN
                  e.currentTarget.style.color = CREAM
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.backgroundColor = '#fff'
                  e.currentTarget.style.color = GREEN
                }}
              >
                <span style={{ opacity: 0.7, fontSize: '0.75rem' }}>#</span>
                {tag.name}
                <span style={{ opacity: 0.55, fontSize: '0.75rem' }}>
                  {tag.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div style={{ height: '3rem' }} />
    </main>
  )
}
