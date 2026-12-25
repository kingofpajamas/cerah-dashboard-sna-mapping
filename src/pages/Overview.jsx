import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import { fetchSources, fetchDaily, fetchKeywordStats } from '../api'
import StatCard from '../components/StatCard'
import Section  from '../components/Section'
import Spinner  from '../components/Spinner'
import './Overview.css'

const SOURCE_COLORS = {
  detik: '#3b82f6',
  kompas: '#10b981',
  tempo: '#f59e0b',
  katadata: '#06b6d4',
  antara: '#6366f1',
  kontan: '#ec4899',
  dunia_energi: '#22c55e',
  ruang_energi: '#14b8a6',
  mongabay: '#84cc16',
}
const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899']

export default function Overview() {
  const [sources,  setSources]  = useState([])
  const [daily,    setDaily]    = useState([])
  const [kwStats,  setKwStats]  = useState({ keywords: [], categories: [], issues: [], media_tiers: [], stances: [] })
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  useEffect(() => {
    Promise.all([fetchSources(), fetchDaily(), fetchKeywordStats()])
      .then(([s, d, kw]) => { setSources(s); setDaily(d); setKwStats(kw) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />
  if (error)   return <div className="error">Error: {error}</div>

  const totalArticles  = sources.reduce((s, r) => s + (r.article_count || 0), 0)
  const decarbArticles = sources.reduce((s, r) => s + (r.relevant_count || 0), 0)
  const totalSources   = sources.length
  const latestDate     = sources.reduce((latest, s) => (s.latest_date || '') > latest ? s.latest_date : latest, '')

  const activeSourceNames = Array.from(new Set(sources.map(s => s.source)))

  const dailyPivot = Object.values(
    daily.reduce((acc, row) => {
      if (!acc[row.ingestion_date]) acc[row.ingestion_date] = { date: row.ingestion_date }
      acc[row.ingestion_date][row.source] = row.article_count
      return acc
    }, {})
  ).sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="overview">
      <div className="stat-grid">
        <StatCard label="Total Articles"           value={totalArticles.toLocaleString()}  icon="📄" />
        <StatCard label="Decarbonization Articles" value={decarbArticles.toLocaleString()} icon="⚡" />
        <StatCard label="Active Media Outlets"     value={totalSources}                    icon="🗞️" />
        <StatCard label="Latest Ingestion"         value={latestDate || '—'}               icon="📅" />
      </div>

      <div className="two-col">
        <Section title="Publication Year Coverage (2020–2026)">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={kwStats.years || []} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3148" />
              <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: 8 }}
                labelStyle={{ color: '#fff' }}
              />
              <Bar dataKey="article_count" name="Articles" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Section>

        <Section title="Articles per Pipeline Run">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={dailyPivot} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3148" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: 8 }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend wrapperStyle={{ color: '#94a3b8' }} />
              {activeSourceNames.map((src, i) => (
                <Bar key={src} dataKey={src} stackId="a" fill={SOURCE_COLORS[src] || PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </Section>
      </div>

      <div className="two-col">
        <Section title="Media Sources & Tier Summary">
          <table className="data-table">
            <thead>
              <tr><th>Source</th><th>Klasifikasi Media</th><th>Articles</th><th>Decarb Hits</th><th>Years</th></tr>
            </thead>
            <tbody>
              {sources.map(s => (
                <tr key={s.source}>
                  <td>
                    <span className="source-badge" style={{ background: SOURCE_COLORS[s.source] || '#475569' }}>
                      {s.source}
                    </span>
                  </td>
                  <td style={{ color: '#94a3b8', fontSize: 13 }}>{s.media_tier || 'Tier 1'}</td>
                  <td>{(s.article_count || 0).toLocaleString()}</td>
                  <td>{(s.relevant_count || 0).toLocaleString()}</td>
                  <td style={{ fontSize: 12, color: '#94a3b8' }}>
                    {s.earliest_year ? `${s.earliest_year}–${s.latest_year}` : s.latest_date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section title="Media Classification Breakdown">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={kwStats.media_tiers || []}
                dataKey="article_count"
                nameKey="media_tier"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ media_tier, percent }) => `${media_tier} ${(percent * 100).toFixed(0)}%`}
              >
                {(kwStats.media_tiers || []).map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2d3148', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </Section>
      </div>

      <div className="two-col">
        <Section title="Top Matched CERAH Decarbonization Keywords">
          <table className="data-table">
            <thead>
              <tr><th>Keyword (2020–2026 Taxonomy)</th><th>Articles</th></tr>
            </thead>
            <tbody>
              {(kwStats.keywords || []).slice(0, 12).map(k => (
                <tr key={k.keyword}>
                  <td>{k.keyword}</td>
                  <td>{k.article_count.toLocaleString()}</td>
                </tr>
              ))}
              {(!kwStats.keywords || kwStats.keywords.length === 0) && (
                <tr><td colSpan={2} style={{ color: '#64748b' }}>Run pipeline to populate keyword stats</td></tr>
              )}
            </tbody>
          </table>
        </Section>

        <Section title="Policy Issues & Discourse Stance (Sikap)">
          <table className="data-table">
            <thead>
              <tr><th>Isu atau Konsep Kebijakan</th><th>Articles</th></tr>
            </thead>
            <tbody>
              {(kwStats.issues || []).slice(0, 10).map(iss => (
                <tr key={iss.issue_concept}>
                  <td>{iss.issue_concept}</td>
                  <td>{iss.article_count.toLocaleString()}</td>
                </tr>
              ))}
              {(!kwStats.issues || kwStats.issues.length === 0) && (
                <tr><td colSpan={2} style={{ color: '#64748b' }}>Run pipeline to populate policy issue stats</td></tr>
              )}
            </tbody>
          </table>
        </Section>
      </div>
    </div>
  )
}
