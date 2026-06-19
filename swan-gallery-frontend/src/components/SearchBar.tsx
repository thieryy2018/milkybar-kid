'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import algoliasearch from 'algoliasearch'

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
  _cat: string
}

interface ArtistHit {
  objectID: string
  name: string
  slug: string
  artistDates: string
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
  nbHits: number
  catParam: string
  viewAllLabel: string
}

function fmt(price: number) {
  return `£${price.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

function tagProductHits(hits: unknown[], cat: string): ProductHit[] {
  return (hits as ProductHit[]).map(h => ({ ...h, _cat: cat }))
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionHeader({ label, nbHits }: { label: string; nbHits: number }) {
  return (
    <div style={{
      padding: '0.5rem 1rem',
      fontSize: '0.7rem',
      letterSpacing: '0.08em',
      color: GREEN,
      borderBottom: '1px solid #e8e8df',
      fontFamily: 'Georgia, serif',
      textTransform: 'uppercase',
    }}>
      {label} ({nbHits})
    </div>
  )
}

function ViewAllLink({ href, label, onClick }: { href: string; label: string; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      style={{
        display: 'block',
        textAlign: 'right',
        padding: '0.35rem 1rem',
        color: NAVY,
        textDecoration: 'none',
        fontSize: '0.78rem',
        fontFamily: 'Lora, Georgia, serif',
        fontStyle: 'italic',
        borderBottom: '1px solid #e8e8df',
      }}
      onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline' }}
      onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none' }}
    >
      {label} →
    </Link>
  )
}

function ArtistRow({ hit, onClose }: { hit: ArtistHit; onClose: () => void }) {
  const initial = (hit.lastName || hit.name).charAt(0).toUpperCase()
  return (
    <Link
      href={`/artists/${hit.slug}/`}
      onClick={onClose}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.5rem 1rem',
        textDecoration: 'none',
        color: 'inherit',
        borderBottom: '1px solid #f0f0e8',
        backgroundColor: 'transparent',
      }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = CREAM)}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <div style={{
        width: 36,
        height: 36,
        flexShrink: 0,
        backgroundColor: NAVY,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: CREAM,
        fontSize: '0.85rem',
        fontFamily: 'Georgia, serif',
        fontWeight: 600,
        letterSpacing: 0,
      }}>
        {initial}
      </div>

      <span style={{
        fontFamily: 'Lora, Georgia, serif',
        fontSize: '0.9rem',
        color: '#222',
        flex: '1 1 auto',
        minWidth: 0,
      }}>
        {hit.name}
      </span>

      {hit.artistDates && (
        <span style={{ fontSize: '0.8rem', color: '#888', flexShrink: 0 }}>
          ({hit.artistDates})
        </span>
      )}
    </Link>
  )
}

function TagRow({ hit, onClose }: { hit: TagHit; onClose: () => void }) {
  console.log('TagRow hit.tagId:', hit.tagId, hit)
  return (
    <Link
      href={`/search?q=${encodeURIComponent(hit.name)}&type=tag&tagId=${hit.tagId}`}
      onClick={onClose}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.45rem 1rem',
        textDecoration: 'none',
        color: 'inherit',
        borderBottom: '1px solid #f0f0e8',
        backgroundColor: 'transparent',
      }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = CREAM)}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <span style={{
        fontFamily: 'Lora, Georgia, serif',
        fontSize: '0.9rem',
        color: '#222',
        flex: '1 1 auto',
      }}>
        {hit.name}
      </span>

      <span style={{ fontSize: '0.78rem', color: '#888', flexShrink: 0 }}>
        {hit.count} work{hit.count !== 1 ? 's' : ''}
      </span>
    </Link>
  )
}

function ProductRow({ hit, query, onClose }: { hit: ProductHit; query: string; onClose: () => void }) {
  const href = `/items/${hit._cat}/${hit.slug}/?from=search&q=${encodeURIComponent(query)}`
  return (
    <Link
      href={href}
      onClick={onClose}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.5rem 1rem',
        textDecoration: 'none',
        color: 'inherit',
        borderBottom: '1px solid #f0f0e8',
        backgroundColor: 'transparent',
      }}
      onMouseEnter={e => (e.currentTarget.style.backgroundColor = CREAM)}
      onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
    >
      <div style={{
        width: 48,
        height: 48,
        flexShrink: 0,
        backgroundColor: CREAM,
        borderRadius: '2px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {hit.image && (
          <Image src={hit.image} alt={hit.title} fill sizes="48px" style={{ objectFit: 'contain' }} />
        )}
      </div>

      <span style={{
        fontFamily: 'Lora, Georgia, serif',
        fontStyle: 'italic',
        fontSize: '0.9rem',
        color: '#222',
        flex: '1 1 auto',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        minWidth: 0,
      }}>
        {hit.title}
      </span>

      {hit.artistName && (
        <span style={{ fontSize: '0.8rem', color: '#777', flexShrink: 0, whiteSpace: 'nowrap' }}>
          {hit.artistName}
        </span>
      )}

      <span style={{ fontSize: '0.85rem', color: NAVY, flexShrink: 0, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
        {fmt(hit.price)}
      </span>
    </Link>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export default function SearchBar() {
  const [query, setQuery]                 = useState('')
  const [productSections, setProductSections] = useState<ProductSection[]>([])
  const [artistHits, setArtistHits]       = useState<ArtistHit[]>([])
  const [artistNbHits, setArtistNbHits]   = useState(0)
  const [tagHits, setTagHits]             = useState<TagHit[]>([])
  const [tagNbHits, setTagNbHits]         = useState(0)
  const [open, setOpen]                   = useState(false)
  const wrapperRef  = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [])

  const runSearch = useCallback(async (q: string) => {
    if (q.length < 3) {
      setProductSections([])
      setArtistHits([])
      setArtistNbHits(0)
      setTagHits([])
      setTagNbHits(0)
      setOpen(false)
      return
    }
    try {
      const { results } = await searchClient.multipleQueries([
        { indexName: 'swan_artists',      query: q, params: { hitsPerPage: 3, typoTolerance: 'min' } },
        { indexName: 'swan_watercolours', query: q, params: { hitsPerPage: 3, typoTolerance: 'min', restrictSearchableAttributes: ['title', 'artistName', 'tags'] } },
        { indexName: 'swan_oils',         query: q, params: { hitsPerPage: 3, typoTolerance: 'min', restrictSearchableAttributes: ['title', 'artistName', 'tags'] } },
        { indexName: 'swan_maps',         query: q, params: { hitsPerPage: 3, typoTolerance: 'min', restrictSearchableAttributes: ['title', 'artistName', 'tags'] } },
        { indexName: 'swan_prints',       query: q, params: { hitsPerPage: 3, typoTolerance: 'min', restrictSearchableAttributes: ['title', 'artistName', 'tags'] } },
        { indexName: 'swan_tags',         query: q, params: { hitsPerPage: 5, typoTolerance: 'min', ignorePlurals: true, exactOnSingleWordQuery: 'attribute' } },
      ])

      const [artistRes, waterRes, oilRes, mapRes, printRes, tagRes] = results as any[]

      const waterHits  = tagProductHits(waterRes?.hits ?? [], 'watercolours')
      const oilHits    = tagProductHits(oilRes?.hits   ?? [], 'oil-paintings')
      const mapHits    = tagProductHits(mapRes?.hits   ?? [], 'antique-maps')
      const printHits  = tagProductHits(printRes?.hits ?? [], 'antique-prints')

      const sections: ProductSection[] = []

      if (waterHits.length > 0) {
        const nb = waterRes?.nbHits ?? 0
        sections.push({
          label: 'Watercolours',
          hits: waterHits,
          nbHits: nb,
          catParam: 'watercolours',
          viewAllLabel: `View all ${nb} watercolours`,
        })
      }

      if (oilHits.length > 0) {
        const nb = oilRes?.nbHits ?? 0
        sections.push({
          label: 'Oil Paintings',
          hits: oilHits,
          nbHits: nb,
          catParam: 'oil-paintings',
          viewAllLabel: `View all ${nb} oil paintings`,
        })
      }

      if (mapHits.length > 0) {
        const nb = mapRes?.nbHits ?? 0
        sections.push({
          label: 'Antique Maps',
          hits: mapHits,
          nbHits: nb,
          catParam: 'antique-maps',
          viewAllLabel: `View all ${nb} maps`,
        })
      }

      if (printHits.length > 0) {
        const nb = printRes?.nbHits ?? 0
        sections.push({
          label: 'Antique Prints',
          hits: printHits,
          nbHits: nb,
          catParam: 'antique-prints',
          viewAllLabel: `View all ${nb} prints`,
        })
      }

      setProductSections(sections)
      setArtistHits((artistRes?.hits ?? []) as ArtistHit[])
      setArtistNbHits(artistRes?.nbHits ?? 0)
      setTagHits((tagRes?.hits ?? []) as TagHit[])
      setTagNbHits(tagRes?.nbHits ?? 0)
      setOpen(true)
    } catch {
      // silent
    }
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    setQuery(val)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (val.length < 3) {
      setProductSections([])
      setArtistHits([])
      setArtistNbHits(0)
      setTagHits([])
      setTagNbHits(0)
      setOpen(false)
      return
    }
    debounceRef.current = setTimeout(() => runSearch(val), 200)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') setOpen(false)
  }

  function closeDropdown() { setOpen(false) }

  const hasResults = artistHits.length > 0 || productSections.some(s => s.hits.length > 0) || tagHits.length > 0

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%', maxWidth: '500px' }}>
      <input
        className="sg-search"
        type="search"
        placeholder="search for items, artists and map makers...."
        value={query}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onFocus={() => { if (query.length >= 3) setOpen(true) }}
        autoComplete="off"
      />

      {open && query.length >= 3 && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          minWidth: '500px',
          width: '100%',
          backgroundColor: '#fff',
          boxShadow: '0 4px 24px rgba(0,0,0,0.14)',
          borderRadius: '4px',
          zIndex: 1000,
          maxHeight: '70vh',
          overflowY: 'auto',
        }}>

          {!hasResults && (
            <p style={{
              textAlign: 'center',
              color: '#888',
              padding: '1rem',
              fontSize: '0.9rem',
              fontFamily: 'Lora, Georgia, serif',
              fontStyle: 'italic',
              margin: 0,
            }}>
              No results for &ldquo;{query}&rdquo;
            </p>
          )}

          {/* 1. Artists */}
          {artistHits.length > 0 && (
            <div>
              <SectionHeader label="Artists" nbHits={artistNbHits} />
              {artistHits.map(hit => (
                <ArtistRow key={hit.objectID} hit={hit} onClose={closeDropdown} />
              ))}
              {artistNbHits > artistHits.length && (
                <ViewAllLink
                  href={`/search?q=${encodeURIComponent(query)}&cat=artists`}
                  label={`View all ${artistNbHits} artists`}
                  onClick={closeDropdown}
                />
              )}
            </div>
          )}

          {/* 2–4. Product sections */}
          {productSections.map(section => (
            <div key={section.label}>
              <SectionHeader label={section.label} nbHits={section.nbHits} />
              {section.hits.map(hit => (
                <ProductRow key={hit.objectID} hit={hit} query={query} onClose={closeDropdown} />
              ))}
              {section.nbHits > section.hits.length && (
                <ViewAllLink
                  href={`/search?q=${encodeURIComponent(query)}&cat=${section.catParam}`}
                  label={section.viewAllLabel}
                  onClick={closeDropdown}
                />
              )}
            </div>
          ))}

          {/* 5. Subjects / Tags */}
          {tagHits.length > 0 && (
            <div>
              <SectionHeader label="Subjects" nbHits={tagNbHits} />
              {tagHits.map(hit => (
                <TagRow key={hit.objectID} hit={hit} onClose={closeDropdown} />
              ))}
              {tagNbHits > tagHits.length && (
                <ViewAllLink
                  href={`/search?q=${encodeURIComponent(query)}&type=tags`}
                  label={`View all ${tagNbHits} subjects`}
                  onClick={closeDropdown}
                />
              )}
            </div>
          )}

        </div>
      )}
    </div>
  )
}
