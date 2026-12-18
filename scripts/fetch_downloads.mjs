// Snapshot the HumanCOIN download statistics into src/data/downloads.json so
// the release page can render the download curve and the per-tier top-dataset
// lists without calling the stats API from the browser (the API is http-only
// and does not send CORS headers, which an https GitHub Pages deployment
// cannot reach).
//
// Usage: node scripts/fetch_downloads.mjs [days]

import { writeFile } from 'node:fs/promises'

const API = process.env.HUMANCOIN_STATS_API ?? 'http://62.234.81.53:8100'
const DAYS = Number(process.argv[2] ?? 365)
const TOP_N = Number(process.argv[3] ?? 3)
const TIERS = ['L3', 'L2', 'L1']

const get = async (path) => {
  const response = await fetch(`${API}${path}`)
  if (!response.ok) throw new Error(`${path} returned ${response.status} ${response.statusText}`)
  const body = await response.json()
  if (body?.code !== 0) throw new Error(`${path} error: ${body?.message ?? 'unknown'}`)
  return body.data
}

const timeseries = await get(`/api/v1/downloads/timeseries?days=${DAYS}`)
const trend = timeseries.trends[0]
const summary = await get('/api/v1/downloads/summary')
const tierLists = await Promise.all(
  TIERS.map((tier) => get(`/api/v1/downloads?q=${tier.toLowerCase()}_&page=1&page_size=${TOP_N}`)),
)

const snapshot = {
  generatedAt: new Date().toISOString(),
  asOf: trend.points.at(-1)?.date ?? timeseries.asOf ?? null,
  total: trend.total,
  repos: summary.repos,
  series: trend.points.map(({ date, cumulative }) => [date, cumulative]),
  tiers: TIERS.map((tier, i) => ({
    id: tier,
    total: tierLists[i].total,
    top: tierLists[i].items.slice(0, TOP_N).map(({ repo_id, source, downloads, url }) => ({
      repo: repo_id,
      source,
      downloads,
      url,
    })),
  })),
}

const out = new URL('../src/data/downloads.json', import.meta.url)
await writeFile(out, `${JSON.stringify(snapshot, null, 2)}\n`)

console.log(
  `wrote ${snapshot.series.length} points · top ${TOP_N} per tier · ${snapshot.total.toLocaleString('en-US')} downloads across ${snapshot.repos.toLocaleString('en-US')} repositories as of ${snapshot.asOf}`,
)
