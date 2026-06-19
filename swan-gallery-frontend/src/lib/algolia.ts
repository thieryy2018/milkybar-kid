import algoliasearch from 'algoliasearch'

const client = algoliasearch(
  process.env.ALGOLIA_APP_ID!,
  process.env.ALGOLIA_ADMIN_KEY!,
)

export const algoliaClient = client

export const indices = {
  watercolours: client.initIndex('swan_watercolours'),
  oils: client.initIndex('swan_oils'),
  maps: client.initIndex('swan_maps'),
  prints: client.initIndex('swan_prints'),
  artists: client.initIndex('swan_artists'),
  tags: client.initIndex('swan_tags'),
}
