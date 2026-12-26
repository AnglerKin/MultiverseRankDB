// Vercel serverless proxy: web search results for the compare panel.
// Backends:
//   - Brave Search API if BRAVE_API_KEY is set (server-side env var, never exposed to browser)
//   - otherwise a keyless Bing search HTML scrape (real result list, title/url/snippet)
// Frontend calls /api/search?q=... and expects {results:[{title,url,snippet}]}.

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

function unescapeHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&middot;|&#0?183;|&#xB7;|&#xb7;/g, '·')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeBingRedirect(href) {
  if (!href) return '';
  const m = href.match(/u=a1([^&]+)/);
  if (!m) return href;
  let b = m[1].replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  try {
    return Buffer.from(b, 'base64').toString('utf8') || href;
  } catch {
    return href;
  }
}

async function searchBrave(q, num) {
  const key = process.env.BRAVE_API_KEY;
  const url = 'https://api.search.brave.com/res/v1/web/search?count=' + num + '&q=' + encodeURIComponent(q);
  const g = await fetch(url, {
    headers: { 'Accept': 'application/json', 'X-Subscription-Token': key },
    signal: AbortSignal.timeout(8000)
  });
  const j = await g.json();
  if (!g.ok) {
    const detail = (j && j.error && (j.error.message || j.error)) || g.status;
    throw { status: 502, detail };
  }
  const results = ((j.web && j.web.results) || []).slice(0, num).map(it => ({
    title: unescapeHtml(it.title),
    url: it.url || '',
    snippet: unescapeHtml(it.description)
  }));
  return results;
}

async function searchSerper(q, num) {
  const key = process.env.SERPER_API_KEY;
  const g = await fetch('https://google.serper.dev/search', {
    method:'POST',
    headers:{'Content-Type':'application/json','X-API-KEY':key},
    body: JSON.stringify({q, num}),
    signal: AbortSignal.timeout(8000)
  });
  const j = await g.json();
  if (!g.ok) throw { status: 502, detail: (j && (j.error || j.message)) || g.status };
  return ((j.organic) || []).slice(0, num).map(it => ({
    title: unescapeHtml(it.title || ''), url: it.link || '', snippet: unescapeHtml(it.snippet || '')
  }));
}
async function searchBing(q, num) {
  const url = 'https://www.bing.com/search?q=' + encodeURIComponent(q) + '&ensearch=1&count=' + num;
  const g = await fetch(url, {
    headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9', 'Referer': 'https://www.bing.com/' },
    signal: AbortSignal.timeout(8000)
  });
  const html = await g.text();
  if (!g.ok) throw { status: 502, detail: g.status };

  const results = [];
  const blockRe = /<li class="b_algo"[\s\S]*?<\/li>/g;
  let bm;
  while ((bm = blockRe.exec(html)) !== null && results.length < num) {
    const block = bm[0];
    const hm = block.match(/<h2><a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (!hm) continue;
    const link = decodeBingRedirect(unescapeHtml(hm[1]));
    const title = unescapeHtml(hm[2]);
    const pm = block.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    let snippet = pm ? unescapeHtml(pm[1]) : '';
    snippet = snippet.replace(/\s*Read more\s*$/i, '').trim();
    if (link && title) results.push({ title, url: link, snippet });
  }
  return results;
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const q = (req.query && (req.query.q || '')).toString().trim();
  if (!q) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'empty_query' }));
  }

  try {
    const num = 5;
    const results = process.env.SERPER_API_KEY
      ? await searchSerper(q, num)
      : (process.env.BRAVE_API_KEY ? await searchBrave(q, num) : await searchBing(q, num));
    res.statusCode = 200;
    return res.end(JSON.stringify({ results }));
  } catch (e) {
    const status = (e && e.status) || 502;
    res.statusCode = status;
    return res.end(JSON.stringify({ error: 'upstream', detail: String((e && e.detail) || (e && e.message) || e) }));
  }
}
