# CERAH Power Decarbonization & SNA Dashboard (Standalone)

Self-contained React + Vite web dashboard pre-bundled with the 2020–2026 Indonesia power-sector decarbonization media dataset, structured actor–power mapping, and Social Network Analysis (SNA) exports in `public/data/`. Requires **no backend, database, or Docker** and can be deployed directly to any static hosting platform.

---
## Live Dashboard
Deployed at: [CERAH Dashboard](https://cerah-dashboard-sna-mapping.vercel.app/)
---

## Background & Purpose

Indonesia's electricity transition involves overlapping regulatory frameworks (RUPTL, RUKN, KEN, RUU EBET, Perpres 112/2022, Permen ESDM on PLTS Atap), financing mechanisms (JETP, ETM, carbon pricing/exchange), coal phase-out debates (early PLTU retirement, DMO, take-or-pay contracts), and shifting priorities across administrations.

This dashboard is built to support **CERAH** and energy-transition policy research with three core objectives:

1. **Media & Policy Discourse Monitoring**: Track how Indonesian media outlets cover power decarbonization from 2020 to 2026 across outlet tiers, regulatory categories, and policy keywords.
2. **Actor & Power Mapping**: Extract structured statements from news coverage—capturing **organization**, **actor**, **actor category** (`Pengambil keputusan`, `Pemberi pengaruh`, `Aktor non-negara`), **issue/concept**, **stance** (`Mendukung`, `Netral`, `Menolak`), and **direct quotes**—to identify who shapes the public narrative.
3. **Social Network Analysis (SNA)**: Model alignment and polarization among actors using co-stance (`+1`) and opposing-stance (`-1`) ties on shared policy issues, identifying **discourse coalitions** via signed modularity ($Q$) and **network brokers** via centrality metrics, with ready-to-use CSV and Gephi (`.gexf`) exports.

---

## Data Processed & Key Numbers (2020–2026)

### 1. Media Article Corpus
- **Total Articles Ingested**: **21,333** articles across **39** Indonesian media outlets
- **Decarbonization-Relevant Articles**: **13,017** articles (**61.0%** of corpus)
- **Monitoring Period**: **2020–2026** (latest ingestion date: `2026-12-23`; pipeline runs on `2026-12-21` and `2026-12-23`)
- **Article-Level Stance Distribution**:
  - `Mendukung` (Supportive): **13,393** (62.8%)
  - `Netral` (Neutral): **6,409** (30.0%)
  - `Menolak` (Opposing): **1,531** (7.2%)

#### Coverage by Publication Year
| Year | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Articles** | 2,412 | 1,993 | 2,017 | 2,092 | 2,253 | 2,862 | 7,704 |

#### Coverage by Media Tier (`klasifikasi_media`)
| Media Tier | Articles | Notable Outlets |
| :--- | ---: | :--- |
| `Media energi` | 9,662 | `dunia_energi` (9,623 total / 4,267 decarb), `ruang_energi` (39 / 31) |
| `Tier 1` | 8,919 | `detik` (3,543), `kompas` (1,848), `antara` (1,832), `cnbc_indonesia` (1,344), `cnn_indonesia` (752), `tempo` (93), `katadata` (73), `jakarta_post` (1) |
| `Tier 2` | 1,868 | `liputan6` (1,339), `republika` (148), `kontan` (134), `bisnis` (88), `media_indonesia` (85), and regional/other portals |
| `Media daerah` | 593 | `jawapos` and regional outlets |
| `Media edukasi & lingkungan` | 291 | `mongabay` (291 total / 215 decarb) |

#### Top Thematic Categories & Keywords
- **Categories**: `Legislative & Regulatory` (7,805), `Renewable Energy` (7,271), `Contract, Pricing, Financing` (3,206), `Presidential Priority - Era Prabowo` (3,164), `Coal & PLTU` (2,579), `Core` (1,894), `Presidential Priority - Era Jokowi` (1,747).
- **Top Keywords**: `Renewable Energy Mix` (6,472), `Dekarbonisasi` (5,681), `RUU Energi Baru dan Energi Terbarukan` (3,034), `Net Zero Emission` (2,279), `Ketahanan Energi` (2,181), `Rencana Usaha Penyediaan Tenaga Listrik (RUPTL)` (1,330), `Pensiun Dini PLTU` (883), `Bauran EBT` (853), `Co-firing Biomassa` (824), `PLTS Atap` (725).

---

### 2. Actor & Statement Extraction (`statements.json` & `cerah_actor_power_mapping.csv`)
- **Total Extracted Actor Statements**: **25,500** statements in `statements.json` (**10,000** rows bundled in `cerah_actor_power_mapping.csv`)
- **By Actor Category (`kategori_aktor`)**:
  - `Pengambil keputusan` (Decision makers): **17,328** (68.0%)
  - `Pemberi pengaruh` (Influencers): **6,812** (26.7%)
  - `Aktor non-negara` (Non-state actors): **1,360** (5.3%)
- **By Statement Stance (`sikap`)**:
  - `Mendukung`: **16,560** (64.9%)
  - `Netral`: **8,489** (33.3%)
  - `Menolak`: **451** (1.8%)
- **Statements by Year**: 2020 (`1,963`), 2021 (`2,197`), 2022 (`2,607`), 2023 (`2,705`), 2024 (`3,179`), 2025 (`3,740`), 2026 (`9,109`).
- **Top Issues (`isu_konsep`)**:
  1. `Pengembangan Bauran EBT, BESS & Dedieselisasi` (10,152)
  2. `Pensiun Dini PLTU & Phase-Out Batu Bara` (5,214)
  3. `PLTS Atap, Kuota Surya & Target 100 GW` (2,123)
  4. `Pembangkit Transisi (Co-firing Biomassa, Gas/LNG, PLTN)` (1,656)
  5. `Pendanaan Transisi & Karbon (JETP, ETM, Pajak/Bursa Karbon)` (1,525)
  6. `Kontrak Listrik, Tarif & Pasokan Batu Bara (PPA, Take-or-Pay, DMO)` (1,386)
- **Most Quoted Actors**: Bahlil Lahadalia / Menteri ESDM (1,486), Darmawan Prasodjo / Dirut PLN (927), Prabowo Subianto / Presiden RI (925), Arifin Tasrif / Menteri ESDM 2019–2024 (882), Joko Widodo / Presiden RI 2014–2024 (605), Fabby Tumiwa / Direktur Eksekutif IESR (455), Dadan Kusdiana / Sekjen ESDM (438).
- **Most Quoted Organizations**: Kementerian ESDM (4,624), PT PLN (Persero) (2,613), Presiden / Istana Kepresidenan (1,655), IESR (644), DPR RI (625), PT Pertamina (Persero) (598).

---

### 3. Social Network Analysis (SNA)
The SNA pipeline constructs an actor-to-actor signed network from shared policy issues and stances:

- **Decarbonization-Filtered Network (`sna_decarb.json`)**:
  - **300** mapped actors (nodes)
  - **34,083** co-stance edges and **5,298** opposing-stance edges
  - **3** discourse coalitions (`Koalisi 1`: 117 actors, `Koalisi 2`: 116 actors, `Koalisi 3`: 67 actors; all predominantly `Mendukung`)
  - **Signed Modularity ($Q$)**: `0.0828`
  - **3 Identified Brokers**: `Bahlil Lahadalia (Menteri ESDM)`, `Prabowo Subianto (Presiden RI)`, `Fabby Tumiwa (Direktur Eksekutif IESR)`
- **Full-Corpus Network (`sna_all.json`)**:
  - **300** mapped actors (nodes), **32,508** co-stance edges, **4,958** opposing edges, **3** coalitions (112, 104, 84 actors), **Signed Modularity ($Q$)**: `0.1072`, **3** brokers
- **Full SNA Exports (`cerah_sna_nodes.csv`, `cerah_sna_edges.csv`, `cerah_sna_network.gexf`)**:
  - **600** actor rows in `cerah_sna_nodes.csv` with `degree_centrality`, `betweenness_centrality`, `eigenvector_centrality`, `coalition`, `dominant_stance`, `is_broker`, and stance counts
  - **120,434** dyadic edges in `cerah_sna_edges.csv`: **108,479** `co_stance` ties (`sign = 1`) and **11,955** `oppose` ties (`sign = -1`) weighted by `shared_issues`

---

## Dashboard Tabs

- **Overview**: High-level KPIs, 2020–2026 publication year coverage, pipeline run volume, media source & tier breakdown, thematic categories, and stance distribution.
- **Articles**: Filterable and searchable article explorer by outlet, media tier, year, stance, and decarbonization relevance.
- **Actor Mapping (CERAH)**: Interactive statement table filterable by year, media tier, actor category, stance, and actor/organization/quote search, with CSV export.
- **Social Network (SNA)**: Interactive coalition & co-stance/opposing-stance network graph, node inspector (centrality, stance counts, coalition), and direct downloads for `Nodes CSV`, `Edges CSV`, and `Gephi (.gexf)`.

---

## Pre-Bundled Data Files (`public/data/`)

| File | Description |
| :--- | :--- |
| `sources.json` | 39 media outlets with tier classification, total/decarb counts, and year ranges |
| `keywords.json` | Aggregated counts by keyword, category, issue concept, media tier, stance, and year |
| `taxonomy.json` | Monitoring years, media tier mapping, and policy keyword taxonomy |
| `daily.json` | Per-source article counts by pipeline ingestion date |
| `sections.json` | Article counts grouped by source and section |
| `articles.json` | Sampled/indexed article records for the Articles explorer |
| `statements.json` | 25,500 structured actor statements with quotes, issues, stances, and metadata |
| `cerah_actor_power_mapping.csv` | 10,000-row CSV export formatted for CERAH actor & power mapping |
| `sna_decarb.json` | Top-300 actor SNA graph filtered to decarbonization topics |
| `sna_all.json` | Top-300 actor SNA graph across all topics |
| `cerah_sna_nodes.csv` | 600-node SNA table with centrality metrics, coalitions, and broker flags |
| `cerah_sna_edges.csv` | 120,434-edge dyadic table (`co_stance` / `oppose`, weights, shared issues) |
| `cerah_sna_network.gexf` | Gephi-compatible graph export |

---
