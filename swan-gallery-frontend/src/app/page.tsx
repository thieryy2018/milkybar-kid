import { getProducts } from '@/lib/api'

export default async function HomePage() {
  const products = await getProducts({ category: 'oil-paintings', perPage: 12 })

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Swan Gallery — API Test</h1>
      <p>Products fetched: {products.length}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
        {products.map((p) => (
          <div key={p.id} style={{ border: '1px solid #ccc', padding: '1rem' }}>
            {p.image && (
              <img src={p.image.src} alt={p.name} style={{ width: '100%', height: 'auto' }} />
            )}
            <p><strong>{p.name}</strong></p>
            <p>£{p.price}</p>
            {'artistName' in p && <p>{p.artistName}</p>}
          </div>
        ))}
      </div>
    </div>
  )
}