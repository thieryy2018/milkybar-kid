'use client'

import Link from 'next/link'
import { Suspense } from 'react'
import type { Product } from '@/lib/types'
import ProductCard from '@/components/ProductCard'
import AZFilterBar from '@/components/AZFilterBar'
import FilterPanel from '@/components/FilterPanel'

const PAGE_SIZE = 24

function toIn(v: number) { return Math.round((v / 2.54) * 10) / 10 }

const PERIOD_SORT_ORDER = [
  '17th Century',
  '18th Century',
  '19th Century',
  '20th Century',
  '21st Century',
]

interface SearchParams {
  page?: string
  initial?: string
  minPrice?: string
  maxPrice?: string
  medium?: string
  period?: string
  minH?: string
  maxH?: string
  minW?: string
  maxW?: string
  unit?: string
}

interface Props {
  products: Product[]
  categoryName: string
  introText: string
  searchParams: SearchParams
}

function buildUrl(basePath: string, page: number, initial?: string) {
  const params = new URLSearchParams()
  if (initial) params.set('initial', initial)
  if (page > 1) params.set('page', String(page))
  const qs = params.toString()
  return `${basePath}${qs ? `?${qs}` : ''}`
}

function PaginationBar({
  basePath,
  safePage,
  totalPages,
  initial,
}: {
  basePath: string
  safePage: number
  totalPages: number
  initial?: string
}) {
  if (totalPages <= 1) return null
  return (
    <div style={{
      display: 'flex',
      gap: '0.75rem',
      alignItems: 'center',
      flexWrap: 'wrap',
    }}>
      {safePage > 1 ? (
        <Link
          href={buildUrl(basePath, safePage - 1, initial)}
          style={{
            padding: '0.45rem 1.1rem',
            backgroundColor: '#2C4A3E',
            color: '#F1F0E6',
            textDecoration: 'none',
            fontSize: '0.85rem',
            borderRadius: '3px',
          }}
        >
          ← Prev
        </Link>
      ) : (
        <span style={{
          padding: '0.45rem 1.1rem',
          backgroundColor: 'var(--border)',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          borderRadius: '3px',
          opacity: 0.45,
        }}>
          ← Prev
        </span>
      )}

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={buildUrl(basePath, p, initial)}
          style={{
            padding: '0.45rem 0.7rem',
            backgroundColor: p === safePage ? '#274873' : 'transparent',
            color: p === safePage ? '#F1F0E6' : 'var(--navy)',
            textDecoration: 'none',
            fontSize: '0.85rem',
            borderRadius: '3px',
            border: p === safePage ? 'none' : '1px solid var(--border)',
            fontFamily: 'Georgia, serif',
          }}
        >
          {p}
        </Link>
      ))}

      {safePage < totalPages ? (
        <Link
          href={buildUrl(basePath, safePage + 1, initial)}
          style={{
            padding: '0.45rem 1.1rem',
            backgroundColor: '#2C4A3E',
            color: '#F1F0E6',
            textDecoration: 'none',
            fontSize: '0.85rem',
            borderRadius: '3px',
          }}
        >
          Next →
        </Link>
      ) : (
        <span style={{
          padding: '0.45rem 1.1rem',
          backgroundColor: 'var(--border)',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          borderRadius: '3px',
          opacity: 0.45,
        }}>
          Next →
        </span>
      )}
    </div>
  )
}

export default function CategoryPageLayout({
  products,
  categoryName,
  introText,
  searchParams,
}: Props) {
  const categorySlug = categoryName.toLowerCase().replace(/\s+/g, '-')
  const basePath = `/items/${categorySlug}`

  const {
    page: pageStr,
    initial,
    minPrice: minPriceStr,
    maxPrice: maxPriceStr,
    medium,
    period,
    minH: minHStr,
    maxH: maxHStr,
    minW: minWStr,
    maxW: maxWStr,
    unit,
  } = searchParams

  const currentPage = Math.max(1, parseInt(pageStr ?? '1', 10) || 1)

  // Derive dynamic options from the products array
  const mediumOptions = [
    'All',
    ...Array.from(
      new Set(products.map((p) => ('medium' in p ? p.medium : '')).filter(Boolean))
    ).sort(),
  ]

  const periodOptions = PERIOD_SORT_ORDER.filter((po) =>
    products.some((p) => p.period === po)
  )

  // Derive actual size bounds from the products array
  const productHeights = products.map((p) => parseFloat(p.heightCm)).filter((h) => !isNaN(h) && h > 0)
  const productWidths  = products.map((p) => parseFloat(p.widthCm)).filter((w) => !isNaN(w) && w > 0)
  const heightMinCm = productHeights.length ? Math.floor(Math.min(...productHeights)) : 0
  const heightMaxCm = productHeights.length ? Math.ceil(Math.max(...productHeights))  : 200
  const widthMinCm  = productWidths.length  ? Math.floor(Math.min(...productWidths))  : 0
  const widthMaxCm  = productWidths.length  ? Math.ceil(Math.max(...productWidths))   : 200

  // Apply filters
  let filtered = initial
    ? products.filter(
        (p) => p.artistSurnameInitial?.toUpperCase() === initial.toUpperCase()
      )
    : [...products]

  if (period) {
    const selectedPeriods = period.split(',').map((p) => p.trim()).filter(Boolean)
    filtered = filtered.filter((p) => selectedPeriods.includes(p.period))
  }

  if (minPriceStr || maxPriceStr) {
    const pMin = Number(minPriceStr ?? 0)
    const pMax = Number(maxPriceStr ?? 20000)
    filtered = filtered.filter((p) => {
      const price = parseFloat(p.price)
      return !isNaN(price) && price >= pMin && price <= pMax
    })
  }

  if (medium && medium !== 'All') {
    filtered = filtered.filter((p) => {
      if ('medium' in p && p.medium) return p.medium.toLowerCase() === medium.toLowerCase()
      return false
    })
  }

  if (minHStr || maxHStr || minWStr || maxWStr) {
    const u = unit ?? 'cm'
    const sizeMax = u === 'cm' ? 200 : 79
    const hMin = Number(minHStr ?? 0)
    const hMax = Number(maxHStr ?? sizeMax)
    const wMin = Number(minWStr ?? 0)
    const wMax = Number(maxWStr ?? sizeMax)
    filtered = filtered.filter((p) => {
      const h = parseFloat(u === 'cm' ? p.heightCm : p.heightIn)
      const w = parseFloat(u === 'cm' ? p.widthCm : p.widthIn)
      if (isNaN(h) || isNaN(w)) return true
      return h >= hMin && h <= hMax && w >= wMin && w <= wMax
    })
  }

  // Build active-filter labels
  const activeFilters: { label: string; value: string }[] = []
  if (medium && medium !== 'All') activeFilters.push({ label: 'Medium', value: medium })
  if (period) {
    activeFilters.push({
      label: 'Period',
      value: period.split(',').map((p) => p.trim()).join(', '),
    })
  }
  const pMin = Number(minPriceStr ?? 0)
  const pMax = Number(maxPriceStr ?? 20000)
  if (pMin > 0 || pMax < 20000) {
    activeFilters.push({
      label: 'Price',
      value: `£${pMin.toLocaleString('en-GB')}–£${pMax.toLocaleString('en-GB')}`,
    })
  }
  const u = unit ?? 'cm'
  const hBoundsMin = u === 'cm' ? heightMinCm : toIn(heightMinCm)
  const hBoundsMax = u === 'cm' ? heightMaxCm : toIn(heightMaxCm)
  const wBoundsMin = u === 'cm' ? widthMinCm  : toIn(widthMinCm)
  const wBoundsMax = u === 'cm' ? widthMaxCm  : toIn(widthMaxCm)
  const hMin = Number(minHStr ?? hBoundsMin)
  const hMax = Number(maxHStr ?? hBoundsMax)
  const wMin = Number(minWStr ?? wBoundsMin)
  const wMax = Number(maxWStr ?? wBoundsMax)
  if (hMin > hBoundsMin || hMax < hBoundsMax || wMin > wBoundsMin || wMax < wBoundsMax) {
    activeFilters.push({
      label: 'Size',
      value: `H: ${hMin}–${hMax}${u} × W: ${wMin}–${wMax}${u}`,
    })
  }

  const totalCount = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const startIdx = (safePage - 1) * PAGE_SIZE
  const endIdx = Math.min(startIdx + PAGE_SIZE, totalCount)
  const pageProducts = filtered.slice(startIdx, endIdx)

  const lowerName = categoryName.toLowerCase()
  const singularBase = lowerName.endsWith('s') ? lowerName.slice(0, -1) : lowerName
  const showingText =
    totalCount === 0
      ? `No ${lowerName} found`
      : `Showing ${startIdx + 1}–${endIdx} of ${totalCount} ${singularBase}${totalCount !== 1 ? 's' : ''}`

  return (
    <main style={{ backgroundColor: 'var(--cream)', minHeight: '100vh' }}>

      <Suspense fallback={null}>
        <FilterPanel
          basePath={basePath}
          mediumOptions={mediumOptions}
          periodOptions={periodOptions}
          heightMinCm={heightMinCm}
          heightMaxCm={heightMaxCm}
          widthMinCm={widthMinCm}
          widthMaxCm={widthMaxCm}
        />
      </Suspense>

      {/* Page header */}
      <div style={{
        borderBottom: '1px solid var(--border)',
        padding: '3rem 2rem 2rem',
        textAlign: 'center',
      }}>
        <h1 style={{
          fontFamily: 'Lora, Georgia, serif',
          fontSize: 'clamp(1.8rem, 4vw, 3rem)',
          fontWeight: 400,
          color: 'var(--navy)',
          fontStyle: 'italic',
        }}>
          {categoryName}
        </h1>
        <p style={{
          marginTop: '1rem',
          maxWidth: '640px',
          margin: '1rem auto 0',
          fontSize: '0.9rem',
          color: 'var(--text)',
          lineHeight: 1.6,
        }}>
          We currently have {products.length} {categoryName} in our collection. {introText}
        </p>
      </div>

      {/* A-Z filter bar */}
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <AZFilterBar initial={initial} basePath={basePath} />
      </div>

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '0.75rem 2rem 0',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          flexWrap: 'wrap',
        }}>
          <span style={{
            fontSize: '0.78rem',
            color: 'var(--text-muted)',
            fontStyle: 'italic',
            fontFamily: 'Lora, Georgia, serif',
          }}>
            Filters applied:
          </span>
          {activeFilters.map((f) => (
            <span key={f.label} style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.2rem 0.7rem',
              background: 'var(--navy)',
              color: 'var(--cream)',
              borderRadius: '999px',
              fontSize: '0.78rem',
              fontFamily: 'Lora, Georgia, serif',
            }}>
              <span style={{ opacity: 0.7 }}>{f.label}</span>
              <span style={{ opacity: 0.45 }}>|</span>
              <span>{f.value}</span>
            </span>
          ))}
          <Link
            href={initial ? `${basePath}?initial=${initial}` : basePath}
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              fontFamily: 'Lora, Georgia, serif',
              textDecoration: 'underline',
              marginLeft: '0.25rem',
            }}
          >
            × Clear filters
          </Link>
        </div>
      )}

      {/* Count + top pagination */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '1.25rem 2rem 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
      }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {showingText}
        </p>
        <PaginationBar
          basePath={basePath}
          safePage={safePage}
          totalPages={totalPages}
          initial={initial}
        />
      </div>

      {/* Product grid */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '2rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '1.5rem',
      }}>
        {pageProducts.map((product, i) => (
          <ProductCard
            key={product.id}
            product={product}
            priority={i < 4}
            navContext={{
              from: categorySlug,
              position: startIdx + i,
              initial: initial || undefined,
            }}
          />
        ))}
      </div>

      {/* Bottom pagination */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '0 2rem 3rem',
        display: 'flex',
        justifyContent: 'center',
      }}>
        <PaginationBar
          basePath={basePath}
          safePage={safePage}
          totalPages={totalPages}
          initial={initial}
        />
      </div>

    </main>
  )
}
