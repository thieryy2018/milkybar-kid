import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  getProduct,
  getProducts,
  getProductsByArtist,
  getArtistById,
  getProductsByIds,
} from '@/lib/api'
import type { Product, Artist, SortOption } from '@/lib/types'
import ImageViewer from '@/components/ImageViewer'
import ProductAccordions from './ProductAccordions'
import GoBackButton from './GoBackButton'
import ShareRow from './ShareRow'

export const revalidate = 3600

const VALID_CATEGORY_SLUGS = ['watercolours', 'oil-paintings', 'antique-maps', 'antique-prints']

const CATEGORY_DISPLAY_NAMES: Record<string, string> = {
  'watercolours': 'Watercolours',
  'oil-paintings': 'Oil Paintings',
  'antique-maps': 'Antique Maps',
  'antique-prints': 'Antique Prints',
}

function buildNavHref(
  p: Product,
  newPos: number,
  ctx: { from?: string; initial?: string; sort?: string; artistId?: string; q?: string }
): string {
  const catSlug =
    p.categories.find((c) => VALID_CATEGORY_SLUGS.includes(c.slug))?.slug ??
    p.categories[0]?.slug ?? ''
  const sp = new URLSearchParams()
  if (ctx.from) sp.set('from', ctx.from)
  sp.set('position', String(newPos))
  if (ctx.initial) sp.set('initial', ctx.initial)
  if (ctx.sort) sp.set('sort', ctx.sort)
  if (ctx.artistId) sp.set('artistId', ctx.artistId)
  if (ctx.q) sp.set('q', ctx.q)
  return `/items/${catSlug}/${p.slug}/?${sp.toString()}`
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string; slug: string }>
  searchParams: Promise<{
    from?: string
    position?: string
    initial?: string
    sort?: string
    artistId?: string
    q?: string
  }>
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams])
  const { from, position: positionStr, initial, sort, artistId, q } = sp
  const position = positionStr !== undefined ? parseInt(positionStr, 10) : null

  // Context products (prev/next) depend only on searchParams — fully independent of product.
  function fetchContextProducts(): Promise<Product[]> {
    if (!from || position === null || isNaN(position)) return Promise.resolve([])
    if (VALID_CATEGORY_SLUGS.includes(from)) {
      return getProducts({ category: from, initial, sort: sort as SortOption | undefined, perPage: 100 })
    }
    if (from === 'artist' && artistId) {
      return getProductsByArtist(parseInt(artistId, 10))
    }
    return Promise.resolve([])
  }

  // Phase 1: product + context products in parallel
  const [product, contextProducts] = await Promise.all([
    getProduct(slug),
    fetchContextProducts(),
  ])

  if (!product) notFound()

  const prevProduct = position !== null ? contextProducts[position - 1] ?? null : null
  const nextProduct = position !== null ? contextProducts[position + 1] ?? null : null
  const navCtx = { from, initial, sort, artistId, q }

  // Phase 2: artist + related products in parallel (both depend on product)
  const artistIdNum =
    (product.type === 'oil' || product.type === 'watercolour') && product.artistId
      ? parseInt(product.artistId, 10)
      : null

  const [artist, relatedProducts] = await Promise.all([
    artistIdNum ? getArtistById(artistIdNum) : Promise.resolve(null),
    product.relatedIds?.length
      ? getProductsByIds(product.relatedIds.slice(0, 4))
      : Promise.resolve([]),
  ])

  // Derived display values
  const primaryCategorySlug =
    product.categories.find((c) => VALID_CATEGORY_SLUGS.includes(c.slug))?.slug ?? ''
  const categoryDisplayName =
    CATEGORY_DISPLAY_NAMES[primaryCategorySlug] ?? primaryCategorySlug

  const artistName =
    product.type === 'oil' || product.type === 'watercolour'
      ? product.artistName
      : product.type === 'map'
        ? product.mapMakerName
        : (product as any).artistName ?? ''

  const artistDates =
    artist?.artistDates ??
    (product.type === 'oil' || product.type === 'watercolour' ? product.artistDates : '')

  const medium =
    product.type === 'oil' || product.type === 'watercolour' ? product.medium : ''

  const dimensions =
    product.widthIn && product.heightIn
      ? `${product.heightIn}" × ${product.widthIn}" (${product.heightCm}cm × ${product.widthCm}cm)`
      : ''

  const price = parseFloat(product.price).toLocaleString('en-GB', {
    style: 'currency',
    currency: 'GBP',
  })

  const prevHref = prevProduct ? buildNavHref(prevProduct, (position ?? 0) - 1, navCtx) : null
  const nextHref = nextProduct ? buildNavHref(nextProduct, (position ?? 0) + 1, navCtx) : null

  return (
    <main style={{ backgroundColor: 'var(--cream)', minHeight: '100vh' }}>
      <style>{`
        .product-detail-grid {
          display: grid;
          grid-template-columns: 60% 40%;
          gap: 3rem;
        }
        @media (max-width: 768px) {
          .product-detail-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '2rem' }}>

        {/* Breadcrumb */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '2rem',
          gap: '1rem',
          flexWrap: 'wrap',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            flexWrap: 'wrap',
          }}>
            <GoBackButton />
            <span style={{ opacity: 0.45 }}>|</span>
            <Link
              href={`/items/${primaryCategorySlug}`}
              style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
            >
              {categoryDisplayName}
            </Link>
            <span style={{ opacity: 0.45 }}>|</span>
            <span style={{ color: 'var(--text)', fontStyle: 'italic' }}>{product.name}</span>
          </div>

          {/* Prev / Next arrows */}
          {(prevHref || nextHref) && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              {prevHref ? (
                <Link
                  href={prevHref}
                  title={prevProduct?.name}
                  style={{
                    color: 'var(--navy)',
                    textDecoration: 'none',
                    fontSize: '1.3rem',
                    lineHeight: 1,
                  }}
                >
                  ←
                </Link>
              ) : (
                <span style={{ color: 'var(--border)', fontSize: '1.3rem', lineHeight: 1 }}>←</span>
              )}
              {nextHref ? (
                <Link
                  href={nextHref}
                  title={nextProduct?.name}
                  style={{
                    color: 'var(--navy)',
                    textDecoration: 'none',
                    fontSize: '1.3rem',
                    lineHeight: 1,
                  }}
                >
                  →
                </Link>
              ) : (
                <span style={{ color: 'var(--border)', fontSize: '1.3rem', lineHeight: 1 }}>→</span>
              )}
            </div>
          )}
        </nav>

        {/* Two-column layout */}
        <div className="product-detail-grid">

          {/* LEFT — Image gallery */}
          <ImageViewer images={product.images} productName={product.name} />

          {/* RIGHT — Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

            {/* Category label */}
            <p style={{
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: 'var(--green)',
              fontFamily: 'Lora, Georgia, serif',
            }}>
              {categoryDisplayName}
            </p>

            {/* Artist name + dates */}
            {artistName && (
              <p style={{ fontSize: '0.9rem' }}>
                {artist?.slug ? (
                  <Link
                    href={`/artists/${artist.slug}`}
                    style={{ color: 'var(--navy)', textDecoration: 'none', fontWeight: 600 }}
                  >
                    {artistName}
                  </Link>
                ) : (
                  <span style={{ color: 'var(--navy)', fontWeight: 600 }}>{artistName}</span>
                )}
                {artistDates && (
                  <span style={{ color: 'var(--text-muted)', marginLeft: '0.4em', fontSize: '0.88em' }}>
                    ({artistDates})
                  </span>
                )}
              </p>
            )}

            {/* Title */}
            <h1 style={{
              fontFamily: 'Lora, Georgia, serif',
              fontStyle: 'italic',
              fontWeight: 400,
              fontSize: 'clamp(1.4rem, 2.5vw, 2rem)',
              color: 'var(--navy)',
              lineHeight: 1.3,
            }}>
              {product.name}
            </h1>

            {/* Details table */}
            <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              <tbody>
                {medium && (
                  <tr>
                    <td style={tdLabel}>Medium</td>
                    <td style={tdValue}>{medium}</td>
                  </tr>
                )}
                {product.provenance && (
                  <tr>
                    <td style={tdLabel}>Provenance</td>
                    <td style={tdValue}>{product.provenance}</td>
                  </tr>
                )}
                {product.dated && (
                  <tr>
                    <td style={tdLabel}>Dated</td>
                    <td style={tdValue}>{product.dated}</td>
                  </tr>
                )}
                {dimensions && (
                  <tr>
                    <td style={tdLabel}>Dimensions</td>
                    <td style={tdValue}>{dimensions}</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Price */}
            <p style={{
              fontSize: '1.6rem',
              color: 'var(--navy)',
              fontWeight: 700,
              fontFamily: 'Lora, Georgia, serif',
              marginTop: '0.5rem',
            }}>
              {price}
            </p>

            {/* Make an Enquiry button */}
            <button style={{
              width: '100%',
              padding: '0.9rem',
              backgroundColor: 'var(--navy)',
              color: 'var(--cream)',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'Lora, Georgia, serif',
              fontSize: '0.95rem',
              letterSpacing: '0.05em',
              borderRadius: '2px',
            }}>
              Make an Enquiry
            </button>

            {/* Follow Artist button */}
            <button style={{
              width: '100%',
              padding: '0.9rem',
              backgroundColor: 'transparent',
              color: 'var(--green)',
              border: '1.5px solid var(--green)',
              cursor: 'pointer',
              fontFamily: 'Lora, Georgia, serif',
              fontSize: '0.95rem',
              letterSpacing: '0.05em',
              borderRadius: '2px',
            }}>
              Follow Artist
            </button>

            {/* Share row */}
            <ShareRow productName={product.name} />

          </div>
        </div>

        {/* Accordion sections */}
        <ProductAccordions
          description={product.description}
          relatedProducts={relatedProducts}
        />

      </div>
    </main>
  )
}

const tdLabel: React.CSSProperties = {
  color: 'var(--text-muted)',
  paddingBottom: '0.45rem',
  paddingRight: '1.25rem',
  width: '110px',
  verticalAlign: 'top',
  fontFamily: 'Lora, Georgia, serif',
}

const tdValue: React.CSSProperties = {
  color: 'var(--text)',
  paddingBottom: '0.45rem',
  verticalAlign: 'top',
}
