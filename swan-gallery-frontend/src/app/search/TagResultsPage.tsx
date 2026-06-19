import type { Product } from '@/lib/types'
import ProductCard from '@/components/ProductCard'

const NAVY = '#274873'
const GREEN = '#2C4A3E'

const VALID_CATS = ['watercolours', 'oil-paintings', 'antique-maps', 'antique-prints'] as const
type ValidCat = typeof VALID_CATS[number]

const CAT_LABEL: Record<ValidCat, string> = {
  'watercolours':    'Watercolours',
  'oil-paintings':   'Oil Paintings',
  'antique-maps':    'Antique Maps',
  'antique-prints':  'Antique Prints',
}

const CAT_COLUMNS: Record<ValidCat, number> = {
  'watercolours':    3,
  'oil-paintings':   3,
  'antique-maps':    4,
  'antique-prints':  4,
}

function isValidCat(slug: string): slug is ValidCat {
  return VALID_CATS.includes(slug as ValidCat)
}

interface Props {
  tagName: string
  tagSlug: string
  products: Product[]
}

export default function TagResultsPage({ tagName, tagSlug, products }: Props) {
  // Group by primary category, preserving display order
  const groups = new Map<ValidCat, Product[]>()
  for (const cat of VALID_CATS) groups.set(cat, [])

  for (const product of products) {
    const catSlug = product.categories.find(c => isValidCat(c.slug))?.slug
    if (catSlug && isValidCat(catSlug)) {
      groups.get(catSlug)!.push(product)
    }
  }

  const nonEmpty = VALID_CATS.filter(cat => (groups.get(cat)?.length ?? 0) > 0)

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
          fontSize: 'clamp(1.8rem, 4vw, 3rem)',
          fontWeight: 400,
          color: NAVY,
          fontStyle: 'italic',
          margin: 0,
        }}>
          Works tagged &lsquo;{tagName}&rsquo;
        </h1>
        <p style={{
          marginTop: '1rem',
          fontSize: '0.9rem',
          color: 'var(--text-muted)',
          fontFamily: 'Lora, Georgia, serif',
        }}>
          {products.length} work{products.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* No results */}
      {products.length === 0 && (
        <div style={{ maxWidth: '1400px', margin: '4rem auto', textAlign: 'center', padding: '0 2rem' }}>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'Lora, Georgia, serif', fontStyle: 'italic' }}>
            No works found for this tag.
          </p>
        </div>
      )}

      {/* Category sections */}
      {nonEmpty.map(cat => {
        const hits = groups.get(cat)!
        return (
          <div key={cat} style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 2rem 0' }}>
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
              {CAT_LABEL[cat]}
              <span style={{ fontSize: '0.85rem', fontWeight: 400, color: 'var(--text-muted)' }}>
                ({hits.length})
              </span>
            </h2>

            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${CAT_COLUMNS[cat]}, 1fr)`,
              gap: '1.5rem',
            }}>
              {hits.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={i < 4}
                  navContext={{ from: 'search', position: i, q: tagSlug }}
                />
              ))}
            </div>
          </div>
        )
      })}

      <div style={{ height: '3rem' }} />
    </main>
  )
}
