// Vercel serverless proxy: Google Custom Search JSON API.
// Secrets are read from server-side env vars (GOOGLE_CSE_KEY / GOOGLE_CSE_CX),
// never exposed to the browser. Frontend calls /api/search?q=...
export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const key = process.env.GOOGLE_CSE_KEY;
  const cx = process.env.GOOGLE_CSE_CX;
  const q = (req.query && (req.query.q || '')).toString().trim();

  if (!key || !cx) {
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: 'missing_credentials' }));
  }
  if (!q) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'empty_query' }));
  }

  try {
    const url = 'https://www.googleapis.com/customsearch/v1'
      + '?key=' + encodeURIComponent(key)
      + '&cx=' + encodeURIComponent(cx)
      + '&q=' + encodeURIComponent(q)
      + '&num=5&safe=off';
    const g = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const j = await g.json();
    if (!g.ok) {
      res.statusCode = 502;
      return res.end(JSON.stringify({ error: 'upstream', detail: (j.error && j.error.message) || g.status }));
    }
    const results = (j.items || []).map(it => ({
      title: it.title || '',
      url: it.link || '',
      snippet: (it.snippet || '').replace(/\s+/g, ' ').trim()
    }));
    res.statusCode = 200;
    return res.end(JSON.stringify({ results }));
  } catch (e) {
    res.statusCode = 502;
    return res.end(JSON.stringify({ error: 'fetch_failed', detail: String((e && e.message) || e) }));
  }
}
