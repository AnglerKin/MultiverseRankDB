// Vercel serverless proxy: web search results for the compare panel.
// Shared chain: Tavily -> Serper -> Brave -> keyless Bing. Keys server-side only, never exposed.
// Frontend calls /api/search?q=... and expects {results:[{title,url,snippet}]}.

import { runWebSearch } from './lib/websearch.js';

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const q = (req.query && (req.query.q || '')).toString().trim();
  if (!q) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'empty_query' }));
  }

  try {
    const results = await runWebSearch(q, 5, { allowBing: true });
    res.statusCode = 200;
    return res.end(JSON.stringify({ results }));
  } catch (e) {
    const status = (e && e.status) || 502;
    res.statusCode = status;
    return res.end(JSON.stringify({ error: 'upstream', detail: String((e && e.detail) || (e && e.message) || e) }));
  }
}
