# CERAH Power Decarbonization & SNA Dashboard (Standalone)

Self-contained React + Vite web dashboard pre-bundled with the 2020–2026 CERAH dataset and Social Network Analysis (SNA) exports in `public/data/`. Requires **no backend, database, or Docker** and can be deployed directly to any static hosting platform.

## Local Preview
```bash
npm install
npm run dev
```

## Deploy to Free Hosting
- **Vercel:** `npx vercel --prod` (or import the folder/repo on vercel.com — auto-detected as Vite)
- **Netlify:** Drag & drop `dist/` after `npm run build`, or connect repo (`netlify.toml` is pre-configured)
- **Cloudflare Pages:** Connect repo with build command `npm run build` and output directory `dist`

## Refreshing Data
From the main `data-pipeline-stuff` repository (with `api` & `minio` running):
```bash
python3 scripts/export_static_dashboard.py
```
