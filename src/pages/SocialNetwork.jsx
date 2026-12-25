import { useEffect, useState, useMemo } from 'react'
import { fetchSNANetwork, getSnaExportUrl } from '../api'
import StatCard from '../components/StatCard'
import Section  from '../components/Section'
import Spinner  from '../components/Spinner'
import './Overview.css'
import './Articles.css'

const CATEGORY_COLORS = {
  'Pengambil keputusan': '#3b82f6', // Blue (Decision makers)
  'Pemberi pengaruh': '#f97316',    // Orange (Influencers)
  'Aktor non-negara': '#14b8a6',    // Teal (CSO / Private / Associations)
}

export default function SocialNetwork() {
  const [network, setNetwork] = useState({ nodes: [], edges: [], oppose_edges: [], coalition_summary: [], summary: {} })
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const [selectedNode, setSelectedNode] = useState(null)
  const [hoveredNode,  setHoveredNode]  = useState(null)
  const [decarbOnly,   setDecarbOnly]   = useState(true)
  const [showOppose,   setShowOppose]   = useState(true)
  const activeNode = hoveredNode || selectedNode

  useEffect(() => {
    setLoading(true)
    fetchSNANetwork({ decarbonization_only: decarbOnly })
      .then(data => setNetwork(data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [decarbOnly])

  const layout = useMemo(() => {
    const allNodes = network.nodes || []
    const allCoalitions = Array.from(new Set(allNodes.map(n => n.coalition))).sort()
    const perCoalLimit = Math.max(8, Math.floor(36 / Math.max(1, allCoalitions.length)))
    const picked = []
    const pickedIds = new Set()
    allCoalitions.forEach(coal => {
      allNodes.filter(n => n.coalition === coal).slice(0, perCoalLimit).forEach(n => {
        if (!pickedIds.has(n.id)) {
          picked.push(n)
          pickedIds.add(n.id)
        }
      })
    })
    for (const n of allNodes) {
      if (picked.length >= 36) break
      if (!pickedIds.has(n.id)) {
        picked.push(n)
        pickedIds.add(n.id)
      }
    }

    const nodes = picked
    const allowedIds = new Set(nodes.map(n => n.id))
    const edges = (network.edges || []).filter(e => allowedIds.has(e.source) && allowedIds.has(e.target))
    const opposeEdges = (network.oppose_edges || []).filter(e => allowedIds.has(e.source) && allowedIds.has(e.target))

    const coalitions = Array.from(new Set(nodes.map(n => n.coalition))).sort()
    const W = 1160
    const H = 600
    const positions = {}
    const zoneBoxes = []

    const STANCE_ORDER = { Mendukung: 0, Netral: 1, Menolak: 2 }
    const ZONE_ACCENTS = ['#3b82f6', '#10b981', '#f59e0b', '#a855f7']
    const padX = 24
    const gapX = 56
    const zoneW = (W - padX * 2 - gapX * Math.max(0, coalitions.length - 1)) / Math.max(1, coalitions.length)

    coalitions.forEach((coal, cIdx) => {
      const group = nodes
        .filter(n => n.coalition === coal)
        .sort((a, b) => (STANCE_ORDER[a.dominant_stance] ?? 1) - (STANCE_ORDER[b.dominant_stance] ?? 1) || b.degree_centrality - a.degree_centrality)

      const zx = padX + cIdx * (zoneW + gapX)
      const zy = 20
      const zh = H - 36
      const summaryRow = (network.coalition_summary || []).find(c => c.coalition === coal)
      zoneBoxes.push({
        coalition: coal,
        dominant_stance: summaryRow?.dominant_stance || group[0]?.dominant_stance || 'Netral',
        member_count: summaryRow?.member_count || group.length,
        accent: ZONE_ACCENTS[cIdx % ZONE_ACCENTS.length],
        x: zx,
        y: zy,
        w: zoneW,
        h: zh,
      })

      const cols = 2
      const innerPadX = 82
      const innerTop = zy + 72
      const usableW = Math.max(40, zoneW - innerPadX * 2)
      const usableH = Math.max(60, zh - 110)
      const rowsCount = Math.max(1, Math.ceil(group.length / cols))

      group.forEach((node, idx) => {
        const col = idx % cols
        const row = Math.floor(idx / cols)
        const x = zx + innerPadX + col * usableW
        const y = rowsCount === 1
          ? innerTop + usableH / 2
          : innerTop + (row / Math.max(1, rowsCount - 1)) * usableH
        positions[node.id] = {
          x: Math.max(zx + 68, Math.min(zx + zoneW - 68, x)),
          y: Math.max(zy + 62, Math.min(zy + zh - 36, y)),
        }
      })
    })

    return { nodes, edges, opposeEdges, coalitions, zoneBoxes, positions, W, H }
  }, [network])

  if (loading) return <Spinner />
  if (error)   return <div className="error">Error: {error}</div>

  const { summary = {}, coalition_summary = [] } = network

  return (
    <div className="overview">
      <div className="stat-grid">
        <StatCard label="Mapped Actors (Nodes)"     value={summary.total_actors || 0} icon="👤" />
        <StatCard label="Co-Stance / Oppose Ties"   value={`${summary.total_edges || 0} / ${summary.oppose_edges || 0}`} icon="🔗" />
        <StatCard label="Discourse Coalitions"      value={summary.coalitions || 0}   icon="🏛️" />
        <StatCard label="Signed Modularity (Q)"     value={summary.modularity ?? 0}   icon="📐" />
        <StatCard label="Identified Brokers"        value={summary.brokers || 0}      icon="🌉" />
      </div>

      {coalition_summary.length > 0 && (
        <Section title="Modularity Coalition Summary (Aligned vs Opposing Stances)">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            {coalition_summary.map(c => (
              <div key={c.coalition} style={{ background: '#111420', border: '1px solid #2d3148', borderRadius: 8, padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ color: '#e2e8f0' }}>{c.coalition}</strong>
                  <span className={`badge stance-${c.dominant_stance}`}>{c.dominant_stance}</span>
                </div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>
                  {c.member_count} actors · Mendukung: {c.mendukung} · Menolak: {c.menolak} · Netral: {c.netral}
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title="Social Network Analysis (SNA) — Actor Co-Stance & Coalition Graph">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#cbd5e1', flexWrap: 'wrap' }}>
            <span><span style={{ color: '#3b82f6' }}>●</span> Pengambil keputusan</span>
            <span><span style={{ color: '#f97316' }}>●</span> Pemberi pengaruh</span>
            <span><span style={{ color: '#14b8a6' }}>●</span> Aktor non-negara</span>
            <span><span style={{ border: '2px solid #facc15', borderRadius: '50%', display: 'inline-block', width: 10, height: 10 }} /> Broker</span>
            <span style={{ color: '#64748b' }}>━━ Co-Stance Tie</span>
            <span style={{ color: '#ef4444' }}>╌╌ Opposing Stance Tie</span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={showOppose} onChange={e => setShowOppose(e.target.checked)} />
              Show Opposing Ties
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#cbd5e1', cursor: 'pointer' }}>
              <input type="checkbox" checked={decarbOnly} onChange={e => setDecarbOnly(e.target.checked)} />
              Decarb Topics Only
            </label>
            <a
              href={getSnaExportUrl('nodes.csv', { decarbonization_only: decarbOnly })}
              className="btn-primary"
              style={{ background: '#059669', fontSize: 12, padding: '6px 10px', textDecoration: 'none' }}
            >
              Nodes CSV
            </a>
            <a
              href={getSnaExportUrl('edges.csv', { decarbonization_only: decarbOnly })}
              className="btn-primary"
              style={{ background: '#0284c7', fontSize: 12, padding: '6px 10px', textDecoration: 'none' }}
            >
              Edges CSV
            </a>
            <a
              href={getSnaExportUrl('graph.gexf', { decarbonization_only: decarbOnly })}
              className="btn-primary"
              style={{ background: '#7c3aed', fontSize: 12, padding: '6px 10px', textDecoration: 'none' }}
            >
              Gephi (.gexf)
            </a>
          </div>
        </div>

        {layout.nodes.length === 0 ? (
          <div className="empty">No actor co-stance network data yet. Run extract_statements_llm to populate SNA metrics.</div>
        ) : (
          <svg
            viewBox={`0 0 ${layout.W} ${layout.H}`}
            style={{ width: '100%', height: 560, background: '#0b0f19', borderRadius: 10, border: '1px solid #2d3148' }}
          >
            {layout.zoneBoxes.map(z => (
              <g key={z.coalition}>
                <rect
                  x={z.x} y={z.y} width={z.w} height={z.h} rx={12}
                  fill="#111626" fillOpacity={0.85}
                  stroke={z.accent} strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="5,4"
                />
                <text x={z.x + 14} y={z.y + 22} fontSize={13} fontWeight="bold" fill={z.accent}>
                  {z.coalition} — {z.dominant_stance} ({z.member_count})
                </text>
              </g>
            ))}
            {layout.edges.map((e, i) => {
              const p1 = layout.positions[e.source]
              const p2 = layout.positions[e.target]
              if (!p1 || !p2) return null
              const isHighlighted = activeNode && (e.source === activeNode.id || e.target === activeNode.id)
              const baseOpacity = activeNode ? (isHighlighted ? 0.92 : 0.03) : 0.14
              return (
                <line
                  key={`pos-${i}`}
                  x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                  stroke={isHighlighted ? '#facc15' : '#64748b'}
                  strokeOpacity={baseOpacity}
                  strokeWidth={isHighlighted ? Math.min(4, 1.5 + e.weight * 0.7) : Math.min(2.5, 0.7 + e.weight * 0.35)}
                />
              )
            })}

            {showOppose && layout.opposeEdges.map((e, i) => {
              const p1 = layout.positions[e.source]
              const p2 = layout.positions[e.target]
              if (!p1 || !p2) return null
              const isHighlighted = activeNode && (e.source === activeNode.id || e.target === activeNode.id)
              const baseOpacity = activeNode ? (isHighlighted ? 0.95 : 0.03) : 0.18
              return (
                <line
                  key={`opp-${i}`}
                  x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  strokeOpacity={baseOpacity}
                  strokeWidth={isHighlighted ? 2.4 : 1.0}
                />
              )
            })}

            {layout.nodes.map(n => {
              const p = layout.positions[n.id]
              if (!p) return null
              const r = Math.min(18, 8 + n.degree_centrality * 14 + Math.min(3, n.statement_count * 0.25))
              const fill = CATEGORY_COLORS[n.kategori_aktor] || '#8b5cf6'
              const shortLabel = n.aktor.split('(')[0].trim().slice(0, 20)
              const pillW = Math.max(54, shortLabel.length * 6.2 + 10)
              const isDimmed = activeNode && activeNode.id !== n.id &&
                !layout.edges.some(e => (e.source === activeNode.id && e.target === n.id) || (e.target === activeNode.id && e.source === n.id)) &&
                !layout.opposeEdges.some(e => (e.source === activeNode.id && e.target === n.id) || (e.target === activeNode.id && e.source === n.id))
              return (
                <g
                  key={n.id}
                  transform={`translate(${p.x},${p.y})`}
                  style={{ cursor: 'pointer', opacity: isDimmed ? 0.28 : 1, transition: 'opacity 120ms ease' }}
                  onClick={() => setSelectedNode(n)}
                  onMouseEnter={() => setHoveredNode(n)}
                  onMouseLeave={() => setHoveredNode(null)}
                >
                  <circle
                    r={r}
                    fill={fill}
                    stroke={activeNode?.id === n.id ? '#ffffff' : (n.is_broker ? '#facc15' : '#0f172a')}
                    strokeWidth={activeNode?.id === n.id ? 3 : (n.is_broker ? 2.8 : 1.5)}
                  />
                  <rect
                    x={-pillW / 2}
                    y={r + 4}
                    width={pillW}
                    height={15}
                    rx={4}
                    fill="#090d16"
                    fillOpacity={0.88}
                    style={{ pointerEvents: 'none' }}
                  />
                  <text
                    y={r + 15}
                    textAnchor="middle"
                    fill="#f1f5f9"
                    fontSize="10"
                    fontWeight="500"
                    style={{ pointerEvents: 'none' }}
                  >
                    {shortLabel}
                  </text>
                </g>
              )
            })}
          </svg>
        )}

        {selectedNode && (
          <div style={{ marginTop: 12, padding: 12, background: '#1e2235', borderRadius: 8, fontSize: 13 }}>
            <strong>{selectedNode.aktor}</strong> — {selectedNode.organisasi} ({selectedNode.kategori_aktor}) |{' '}
            <strong>{selectedNode.coalition}</strong> | Stances: Mendukung ({selectedNode.support_count}), Menolak ({selectedNode.oppose_count}), Netral ({selectedNode.neutral_count}) |{' '}
            Degree: {selectedNode.degree_centrality} | Betweenness: {selectedNode.betweenness_centrality} |{' '}
            Eigenvector: {selectedNode.eigenvector_centrality}
          </div>
        )}
      </Section>

      <Section title="Actor Centrality & Coalition Leaderboard (SNA Metrics)">
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Aktor</th>
                <th>Organisasi</th>
                <th>Kategori Aktor</th>
                <th>Koalisi (Modularity)</th>
                <th>Dominant Sikap</th>
                <th>Statements (M/T/N)</th>
                <th>Degree Centrality</th>
                <th>Betweenness (Broker)</th>
                <th>Eigenvector Centrality</th>
              </tr>
            </thead>
            <tbody>
              {(network.nodes || []).slice(0, 40).map(n => (
                <tr key={n.id}>
                  <td style={{ fontWeight: 500 }}>
                    {n.aktor} {n.is_broker && <span className="badge" style={{ background: '#713f12', color: '#fde047', marginLeft: 6 }}>Broker</span>}
                  </td>
                  <td>{n.organisasi}</td>
                  <td><span className="badge actor-cat">{n.kategori_aktor}</span></td>
                  <td>{n.coalition}</td>
                  <td><span className={`badge stance-${n.dominant_stance}`}>{n.dominant_stance}</span></td>
                  <td style={{ fontSize: 12 }}>{n.statement_count} ({n.support_count}/{n.oppose_count}/{n.neutral_count})</td>
                  <td>{n.degree_centrality}</td>
                  <td>{n.betweenness_centrality}</td>
                  <td>{n.eigenvector_centrality}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  )
}
