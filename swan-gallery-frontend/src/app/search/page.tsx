import { Suspense } from 'react'
import SearchResultsClient from './SearchResultsClient'
import TagResultsPage from './TagResultsPage'
import { getProducts } from '@/lib/api'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; tagId?: string; cat?: string }>
}) {
  const { q = '', type, tagId: tagIdStr, cat } = await searchParams

  if (type === 'tag') {
    const tagId = tagIdStr ? parseInt(tagIdStr, 10) : 0
    const tagName = q
    const products = tagId ? await getProducts({ tagId }) : []
    return <TagResultsPage tagName={tagName} tagSlug={q} products={products} />
  }

  return (
    <Suspense fallback={
      <main style={{ backgroundColor: 'var(--cream)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'Lora, Georgia, serif', fontStyle: 'italic' }}>Loading…</p>
      </main>
    }>
      <SearchResultsClient cat={cat} />
    </Suspense>
  )
}
