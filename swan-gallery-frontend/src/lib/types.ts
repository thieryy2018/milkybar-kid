// src/lib/types.ts
// Types derived from real WooCommerce REST API responses

export type StockStatus = 'instock' | 'outofstock'

export type ProductCategory =
  | 'watercolours'
  | 'oil-paintings'
  | 'antique-maps'
  | 'antique-prints'

export type ArchiveCategory =
  | 'archived-paintings'
  | 'archived-maps'
  | 'archived-prints'

// ─── Raw API shapes ────────────────────────────────────────────────────────────

export interface WCImage {
  id: number
  src: string
  name: string
  alt: string
  thumbnail: string
  srcset: string
}

export interface WCCategory {
  id: number
  name: string
  slug: string
}

export interface WCTag {
  id: number
  name: string
  slug: string
}

export interface WCAttribute {
  id: number
  name: string
  slug: string
  options: string[]
}

export interface WCMetaData {
  id: number
  key: string
  value: string | string[] | null
}

// Raw product as returned by /wp-json/wc/v3/products
export interface WCProduct {
  id: number
  name: string
  slug: string
  permalink: string
  status: string
  description: string
  sku: string
  price: string
  regular_price: string
  stock_status: StockStatus
  categories: WCCategory[]
  tags: WCTag[]
  images: WCImage[]
  attributes: WCAttribute[]
  meta_data: WCMetaData[]
  related_ids?: number[]
}

// ─── Parsed / normalised product ──────────────────────────────────────────────

// Shared across all product types
export interface ProductBase {
  id: number
  name: string
  slug: string
  price: string
  description: string
  stockStatus: StockStatus
  categories: WCCategory[]
  tags: WCTag[]
  image: WCImage | null          // primary image
  images: WCImage[]              // all images
  widthCm: string
  heightCm: string
  widthIn: string
  heightIn: string
  provenance: string             // from attributes 'Provenance'
  artistSurnameSortKey: string   // e.g. "hodder"
  artistSurnameInitial: string   // e.g. "H"
  period: string                 // e.g. "19th Century" — from attributes pa_period
  dated: string                  // e.g. "1849" — from attributes pa_dated
  relatedIds: number[]
  navContext?: NavContext
}

export interface OilOrWatercolourProduct extends ProductBase {
  type: 'oil' | 'watercolour'
  artistId: string | null        // Artist CPT ID e.g. "15069"
  artistName: string             // plain text fallback e.g. "Albert Hodder"
  artistDates: string            // e.g. "1876–1960"
  medium: string                 // from attributes
}

export interface MapProduct extends ProductBase {
  type: 'map'
  mapMakerId: string | null
  mapMakerName: string
  datePublished: string
  cartographer: string
  region: string
}

export interface PrintProduct extends ProductBase {
  type: 'print'
  artistName: string             // plain text, no CPT
  engraver: string
  publisher: string
  datePublished: string
}

export type Product = OilOrWatercolourProduct | MapProduct | PrintProduct

// ─── Artist CPT ───────────────────────────────────────────────────────────────

export interface Artist {
  id: number
  name: string
  slug: string
  bio: string                    // post content
  image: string | null           // featured image URL
  surnameInitial: string
  artistDates: string            // e.g. "1876–1960"
}

// ─── Navigation context (next/prev) ───────────────────────────────────────────

// Carried in URL params when navigating into a product page
// e.g. ?from=watercolours&position=7&initial=A
export interface NavContext {
  from: string          // e.g. 'watercolours', 'oil-paintings', 'artist', 'search'
  position: number      // 0-based index in the current list
  initial?: string      // A-Z filter if active
  sort?: string         // sort order if active
  artistId?: string     // if coming from artist page
  q?: string            // if coming from search
}

export type SortOption = 'default' | 'price-asc' | 'price-desc' | 'alpha'

// ─── API query params ─────────────────────────────────────────────────────────

export interface ProductQueryParams {
  category?: string
  initial?: string               // artist_surname_initial
  stockStatus?: StockStatus
  sold?: boolean                 // if true, return all (instock + outofstock)
  sort?: SortOption
  page?: number
  perPage?: number
  tagId?: number                 // numeric tag ID for WC tag filtering
}