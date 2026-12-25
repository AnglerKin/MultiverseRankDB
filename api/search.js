// Vercel serverless proxy: web search results for the compare panel.
// Backends:
//   - Brave Search API if BRAVE_API_KEY is set (server-side env var, never exposed to browser)
//   - otherwise a keyless DuckDuckGo HTML scrape (real result list, title/url/snippet)
// Frontend calls /api/search?q=... and expects {results:[{title,url,snippet}]}.

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

function unescapeHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function decodeDdgHref(href) {
  if (!href) return '';
  const m = href.match(/[?&]uddg=([^&]+)/);
  if (!m) return href.startsWith('//') ? 'https:' + href : href;
  try { return decodeURIComponent(m[1]); } catch { return href; }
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

async function searchDdg(q, num) {
  const url = 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(q);
  const g = await fetch(url, {
    headers: { 'User-Agent': UA, 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'en-US,en;q=0.9', 'Referer': 'https://duckduckgo.com/', 'Upgrade-Insecure-Requests': '1' },
    signal: AbortSignal.timeout(8000)
  });
  const html = await g.text();
  if (!g.ok) throw { status: 502, detail: g.status };

  const results = [];
  const titleRe = /<a[^>]+class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  let tm;
  while ((tm = titleRe.exec(html)) !== null && results.length < num) {
    const link = decodeDdgHref(tm[1]);
    const title = unescapeHtml(tm[2]);
    const block = html.slice(tm.index, tm.index + 4000);
    const sm = block.match(/<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>/);
    const snippet = sm ? unescapeHtml(sm[1]) : '';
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
    const results = process.env.BRAVE_API_KEY ? await searchBrave(q, num) : await searchDdg(q, num);
    res.statusCode = 200;
    return res.end(JSON.stringify({ results }));
  } catch (e) {
    const status = (e && e.status) || 502;
    res.statusCode = status;
    return res.end(JSON.stringify({ error: 'upstream', detail: String((e && e.detail) || (e && e.message) || e) }));
  }
}

