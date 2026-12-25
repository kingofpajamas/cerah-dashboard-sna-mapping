import { useEffect, useState, useCallback } from 'react'
import { fetchStatements, getCsvExportUrl } from '../api'
import Section from '../components/Section'
import Spinner from '../components/Spinner'
import './Articles.css'

const TIERS      = ['', 'Tier 1', 'Tier 2', 'Media daerah', 'Media energi', 'Media edukasi & lingkungan']
const ACTOR_CATS = ['', 'Pengambil keputusan', 'Pemberi pengaruh', 'Aktor non-negara']
const STANCES    = ['', 'Mendukung', 'Menolak', 'Netral']
const YEARS      = ['', '2026', '2025', '2024', '2023', '2022', '2021', '2020']

export default function ActorMapping() {
  const [rows,    setRows]    = useState([])
  const [total,   setTotal]   = useState(0)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const [year,       setYear]       = useState('')
  const [mediaTier,  setMediaTier]  = useState('')
  const [actorCat,   setActorCat]   = useState('')
  const [stance,     setStance]     = useState('')
  const [decarbOnly, setDecarbOnly] = useState(true)
  const [q,          setQ]          = useState('')
  const [draft,      setDraft]      = useState('')
  const [offset,     setOffset]     = useState(0)
  const LIMIT = 30

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    fetchStatements({
      year: year ? Number(year) : undefined,
      klasifikasi_media: mediaTier || undefined,
      kategori_aktor: actorCat || undefined,
      sikap: stance || undefined,
      q: q || undefined,
      decarbonization_only: decarbOnly,
      limit: LIMIT,
      offset,
    })
      .then(res => {
        setRows(res.statements || [])
        setTotal(res.total || 0)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [year, mediaTier, actorCat, stance, decarbOnly, q, offset])

  useEffect(() => { load() }, [load])

  const csvUrl = getCsvExportUrl({
    year: year || undefined,
    klasifikasi_media: mediaTier || undefined,
    kategori_aktor: actorCat || undefined,
    sikap: stance || undefined,
    decarbonization_only: decarbOnly,
  })

  return (
    <div className="articles-page">
      <div className="controls">
        <form onSubmit={e => { e.preventDefault(); setQ(draft); setOffset(0) }} className="search-form">
          <input
            className="search-input"
            placeholder="Filter by actor, organization (PLN, ESDM, DPR, IESR, CERAH), or quote..."
            value={draft}
            onChange={e => setDraft(e.target.value)}
          />
          <button type="submit" className="btn-primary">Filter</button>
          {q && (
            <button type="button" className="btn-ghost" onClick={() => { setQ(''); setDraft(''); setOffset(0) }}>
              Clear
            </button>
          )}
        </form>

        <div className="filters">
          <select className="select" value={year} onChange={e => { setYear(e.target.value); setOffset(0) }}>
            {YEARS.map(y => <option key={y} value={y}>{y || 'Tahun (2020-2026)'}</option>)}
          </select>
          <select className="select" value={mediaTier} onChange={e => { setMediaTier(e.target.value); setOffset(0) }}>
            {TIERS.map(t => <option key={t} value={t}>{t || 'Klasifikasi Media'}</option>)}
          </select>
          <select className="select" value={actorCat} onChange={e => { setActorCat(e.target.value); setOffset(0) }}>
            {ACTOR_CATS.map(c => <option key={c} value={c}>{c || 'Kategori Aktor'}</option>)}
          </select>
          <select className="select" value={stance} onChange={e => { setStance(e.target.value); setOffset(0) }}>
            {STANCES.map(s => <option key={s} value={s}>{s || 'Sikap'}</option>)}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
            <input type="checkbox" checked={decarbOnly} onChange={e => { setDecarbOnly(e.target.checked); setOffset(0) }} />
            Decarb Topics Only
          </label>
          <a href={csvUrl} className="btn-primary" style={{ background: '#059669' }}>
            ⬇ Export CSV (CERAH)
          </a>
        </div>
      </div>

      <Section title={`CERAH Actor & Power Mapping Dataset (${total.toLocaleString()} statements)`}>
        {loading && <Spinner />}
        {error && <div className="error">Error: {error}</div>}
        {!loading && !error && rows.length === 0 && (
          <div className="empty">No actor statements found. Uncheck "Decarb Topics Only" or trigger a pipeline run.</div>
        )}
        {!loading && rows.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Judul Berita</th>
                  <th>Tahun</th>
                  <th>Tanggal</th>
                  <th>Klasifikasi Media</th>
                  <th>Organisasi</th>
                  <th>Aktor</th>
                  <th>Kategori Aktor</th>
                  <th>Isu atau Konsep</th>
                  <th>Sikap</th>
                  <th>Metadata Konteks</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={idx}>
                    <td style={{ minWidth: 220 }}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="article-title" style={{ fontSize: 13 }}>
                        {r.judul_berita}
                      </a>
                    </td>
                    <td>{r.tahun || '—'}</td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 12 }}>{r.tanggal || '—'}</td>
                    <td><span className="badge tier">{r.klasifikasi_media}</span></td>
                    <td style={{ fontWeight: 600, color: '#93c5fd' }}>{r.organisasi}</td>
                    <td>{r.aktor}</td>
                    <td><span className="badge actor-cat">{r.kategori_aktor}</span></td>
                    <td style={{ fontSize: 12 }}>{r.isu_konsep}</td>
                    <td><span className={`badge stance-${r.sikap || 'Netral'}`}>{r.sikap}</span></td>
                    <td style={{ fontSize: 11, color: '#94a3b8', minWidth: 180 }}>
                      <div>Wilayah: {r.wilayah}</div>
                      <div>Forum: {r.jenis_forum}</div>
                      <div>Media: {r.source}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > LIMIT && (
          <div className="pagination">
            <button className="btn-ghost" disabled={offset === 0} onClick={() => setOffset(o => Math.max(0, o - LIMIT))}>
              ← Prev
            </button>
            <span className="page-info">{Math.floor(offset / LIMIT) + 1} / {Math.ceil(total / LIMIT)}</span>
            <button className="btn-ghost" disabled={offset + LIMIT >= total} onClick={() => setOffset(o => o + LIMIT)}>
              Next →
            </button>
          </div>
        )}
      </Section>
    </div>
  )
}
