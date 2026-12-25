import { useEffect, useState, useCallback } from 'react'
import { fetchArticles, searchArticles } from '../api'
import Section from '../components/Section'
import Spinner from '../components/Spinner'
import './Articles.css'

const SOURCES = ['', 'detik', 'kompas', 'tempo', 'katadata', 'antara', 'kontan', 'dunia_energi', 'ruang_energi', 'mongabay']
const TIERS   = ['', 'Tier 1', 'Tier 2', 'Media daerah', 'Media energi', 'Media edukasi & lingkungan']
const YEARS   = ['', '2026', '2025', '2024', '2023', '2022', '2021', '2020']
const STANCES = ['', 'Mendukung', 'Menolak', 'Netral']

export default function Articles() {
  const [articles, setArticles] = useState([])
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState(null)
  const [total,    setTotal]    = useState(0)

  const [source,     setSource]     = useState('')
  const [mediaTier,  setMediaTier]  = useState('')
  const [year,       setYear]       = useState('')
  const [stance,     setStance]     = useState('')
  const [decarbOnly, setDecarbOnly] = useState(false)
  const [search,     setSearch]     = useState('')
  const [draft,      setDraft]      = useState('')
  const [offset,     setOffset]     = useState(0)
  const LIMIT = 20

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    const req = search
      ? searchArticles(search, source || undefined, mediaTier || undefined)
      : fetchArticles({
          source: source || undefined,
          media_tier: mediaTier || undefined,
          year: year ? Number(year) : undefined,
          stance: stance || undefined,
          decarbonization_only: decarbOnly,
          limit: LIMIT,
          offset,
        })
    req
      .then(data => {
        setArticles(data.articles || [])
        setTotal(data.count || 0)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [source, mediaTier, year, stance, decarbOnly, search, offset])

  useEffect(() => { load() }, [load])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearch(draft)
    setOffset(0)
  }

  return (
    <div className="articles-page">
      <div className="controls">
        <form onSubmit={handleSearch} className="search-form">
          <input
            className="search-input"
            placeholder="Search PLTU, RUPTL, Perpres 112, JETP, actors..."
            value={draft}
            onChange={e => setDraft(e.target.value)}
          />
          <button type="submit" className="btn-primary">Search</button>
          {search && (
            <button type="button" className="btn-ghost" onClick={() => { setSearch(''); setDraft(''); setOffset(0) }}>
              Clear
            </button>
          )}
        </form>

        <div className="filters">
          <select className="select" value={source} onChange={e => { setSource(e.target.value); setOffset(0) }}>
            {SOURCES.map(s => <option key={s} value={s}>{s || 'All Sources'}</option>)}
          </select>
          <select className="select" value={mediaTier} onChange={e => { setMediaTier(e.target.value); setOffset(0) }}>
            {TIERS.map(t => <option key={t} value={t}>{t || 'All Media Tiers'}</option>)}
          </select>
          <select className="select" value={year} onChange={e => { setYear(e.target.value); setOffset(0) }}>
            {YEARS.map(y => <option key={y} value={y}>{y || 'All Years (2020-2026)'}</option>)}
          </select>
          <select className="select" value={stance} onChange={e => { setStance(e.target.value); setOffset(0) }}>
            {STANCES.map(st => <option key={st} value={st}>{st ? `Sikap: ${st}` : 'All Stances'}</option>)}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
            <input type="checkbox" checked={decarbOnly} onChange={e => { setDecarbOnly(e.target.checked); setOffset(0) }} />
            Decarbonization only
          </label>
        </div>
      </div>

      <Section title={`${search ? 'Search results' : 'Monitored Articles'} ${total > 0 ? `(${total})` : ''}`}>
        {loading && <Spinner />}
        {error && <div className="error">Error: {error}</div>}
        {!loading && !error && articles.length === 0 && (
          <div className="empty">No articles found matching current filters.</div>
        )}
        {!loading && articles.map((a, i) => (
          <article key={i} className="article-card">
            <div className="article-meta">
              <span className="badge source">{a.source}</span>
              {a.media_tier && <span className="badge tier">{a.media_tier}</span>}
              <span className="badge section">{a.section}</span>
              {a.stance && <span className={`badge stance-${a.stance}`}>Sikap: {a.stance}</span>}
              {a.primary_actor_category && a.primary_actor_category !== 'Tidak teridentifikasi' && (
                <span className="badge actor-cat">{a.primary_actor_category}</span>
              )}
              <span className="article-date">{a.published_date_id || a.ingestion_date}</span>
            </div>

            <a href={a.url} target="_blank" rel="noopener noreferrer" className="article-title">
              {a.title}
            </a>

            <div className="context-row">
              {a.primary_issue && <span><strong>Isu:</strong> {a.primary_issue}</span>}
              {a.organizations?.length > 0 && <span><strong>Organisasi:</strong> {a.organizations.slice(0, 4).join(', ')}</span>}
              {a.actors?.length > 0 && <span><strong>Aktor:</strong> {a.actors.slice(0, 3).join('; ')}</span>}
              {a.region && <span><strong>Wilayah:</strong> {a.region}</span>}
              {a.forum_type && <span><strong>Forum:</strong> {a.forum_type}</span>}
            </div>

            <div className="article-footer">
              {a.word_count && <span className="article-words">{a.word_count.toLocaleString()} words</span>}
              {a.matched_keywords?.length > 0 && (
                <div className="tags">
                  {a.matched_keywords.slice(0, 6).map((kw, j) => <span key={j} className="tag">{kw}</span>)}
                </div>
              )}
            </div>
          </article>
        ))}

        {!search && (offset > 0 || articles.length === LIMIT) && (
          <div className="pagination">
            <button className="btn-ghost" disabled={offset === 0} onClick={() => setOffset(o => Math.max(0, o - LIMIT))}>
              ← Prev
            </button>
            <span className="page-info">Page {Math.floor(offset / LIMIT) + 1}</span>
            <button className="btn-ghost" disabled={articles.length < LIMIT} onClick={() => setOffset(o => o + LIMIT)}>
              Next →
            </button>
          </div>
        )}
      </Section>
    </div>
  )
}
