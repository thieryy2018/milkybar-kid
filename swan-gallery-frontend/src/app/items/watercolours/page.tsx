import { getProducts, getArtists } from '@/lib/api'
import CategoryPageLayout from '@/components/CategoryPageLayout'

export const revalidate = 3600

export default async function WatercoloursPage({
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
    getProducts({ category: 'watercolours' }),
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
      categoryName="Watercolours"
      introText="All our watercolours are in excellent condition and are in original frames when available with hand painted wash line mounts (mats)."
      searchParams={resolvedParams}
    />
  )
}
