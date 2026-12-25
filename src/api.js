import axios from 'axios'

const client = axios.create({ baseURL: '/data' })

const _cache = {}
async function getCached(path) {
  if (!_cache[path]) {
    _cache[path] = client.get(path).then(r => r.data)
  }
  return _cache[path]
}

export const fetchSources      = () => getCached('/sources.json')
export const fetchDaily        = () => getCached('/daily.json')
export const fetchSections     = () => getCached('/sections.json')
export const fetchKeywordStats = () => getCached('/keywords.json')
export const fetchTaxonomy     = () => getCached('/taxonomy.json')

export const fetchSNANetwork = (params = {}) => {
  const file = params.decarbonization_only === false ? '/sna_all.json' : '/sna_decarb.json'
  return getCached(file)
}

export const fetchStatements = async (params = {}) => {
  const data = await getCached('/statements.json')
  let rows = data.statements || []

  if (params.year) {
    rows = rows.filter(r => Number(r.tahun) === Number(params.year))
  }
  if (params.klasifikasi_media) {
    rows = rows.filter(r => r.klasifikasi_media === params.klasifikasi_media)
  }
  if (params.kategori_aktor) {
    rows = rows.filter(r => r.kategori_aktor === params.kategori_aktor)
  }
  if (params.sikap) {
    rows = rows.filter(r => r.sikap === params.sikap)
  }
  if (params.q) {
    const q = params.q.toLowerCase()
    rows = rows.filter(r =>
      (r.judul_berita || '').toLowerCase().includes(q) ||
      (r.aktor || '').toLowerCase().includes(q) ||
      (r.organisasi || '').toLowerCase().includes(q) ||
      (r.isu_konsep || '').toLowerCase().includes(q) ||
      (r.kutipan || '').toLowerCase().includes(q)
    )
  }

  const total = rows.length
  const offset = Number(params.offset || 0)
  const limit = Number(params.limit || 30)
  return { statements: rows.slice(offset, offset + limit), total }
}

export const fetchArticles = async (params = {}) => {
  const data = await getCached('/articles.json')
  let rows = data.articles || []

  if (params.source) {
    rows = rows.filter(r => r.source === params.source)
  }
  if (params.media_tier) {
    rows = rows.filter(r => r.media_tier === params.media_tier)
  }
  if (params.year) {
    rows = rows.filter(r => Number(r.published_year) === Number(params.year))
  }
  if (params.stance) {
    rows = rows.filter(r => r.stance === params.stance)
  }
  if (params.decarbonization_only) {
    rows = rows.filter(r => Boolean(r.is_decarbonization_relevant))
  }

  const count = rows.length
  const offset = Number(params.offset || 0)
  const limit = Number(params.limit || 20)
  return { articles: rows.slice(offset, offset + limit), count }
}

export const searchArticles = async (q, source, tier) => {
  const data = await getCached('/articles.json')
  let rows = data.articles || []
  const term = (q || '').toLowerCase()

  if (source) rows = rows.filter(r => r.source === source)
  if (tier) rows = rows.filter(r => r.media_tier === tier)
  if (term) {
    rows = rows.filter(r =>
      (r.title || '').toLowerCase().includes(term) ||
      (r.body || '').toLowerCase().includes(term) ||
      (r.primary_issue || '').toLowerCase().includes(term) ||
      (r.actors || []).some(a => a.toLowerCase().includes(term)) ||
      (r.organizations || []).some(o => o.toLowerCase().includes(term))
    )
  }
  return { articles: rows.slice(0, 40), count: rows.length }
}

export const getCsvExportUrl = () => '/data/cerah_actor_power_mapping.csv'

export const getSnaExportUrl = (format) => {
  if (format === 'nodes.csv') return '/data/cerah_sna_nodes.csv'
  if (format === 'edges.csv') return '/data/cerah_sna_edges.csv'
  if (format === 'graph.gexf') return '/data/cerah_sna_network.gexf'
  return '/data/sna_decarb.json'
}
