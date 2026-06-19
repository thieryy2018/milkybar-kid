import { getProducts, getArtists } from '@/lib/api'
import CategoryPageLayout from '@/components/CategoryPageLayout'

export const revalidate = 3600

export default async function OilPaintingsPage({
  searchParams,
}: {
  searchParams: Promise<{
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
  }>
}) {
  const resolvedParams = await searchParams

  const [rawProducts, artists] = await Promise.all([
    getProducts({ category: 'oil-paintings' }),
    getArtists(),
  ])

  const artistDatesMap = new Map(artists.map((a) => [String(a.id), a.artistDates]))

  const products = rawProducts.map((p) => {
    if ((p.type === 'oil' || p.type === 'watercolour') && p.artistId) {
      return { ...p, artistDates: artistDatesMap.get(p.artistId) ?? p.artistDates }
    }
    return p
  })

  return (
    <CategoryPageLayout
      products={products}
      categoryName="Oil Paintings"
      introText="Our oil paintings span five centuries of British and European art, each selected for quality, condition and artistic merit."
      searchParams={resolvedParams}
    />
  )
}
