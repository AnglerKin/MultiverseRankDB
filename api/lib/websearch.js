// Shared web search chain: Serper (Google SERP JSON) -> Brave -> keyless Bing scrape.
// All keys stay server-side; returns [{title,url,snippet}]; never throws to callers (empty list on failure).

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

async function searchTavily(q, num) {
  const key = process.env.TAVILY_API_KEY;
  const g = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({ query: q, topic: 'general', search_depth: 'basic', max_results: num }),
    signal: AbortSignal.timeout(8000)
  });
  const j = await g.json();
  if (!g.ok) throw { status: 502, detail: (j && (j.error || j.message)) || g.status };
  return ((j.results) || []).slice(0, num).map(it => ({
    title: unescapeHtml(it.title || it.url || ''),
    url: it.url || '',
    snippet: unescapeHtml(String(it.content || '').slice(0, 300))
  }));
}

async function searchSerper(q, num) {
  const key = process.env.SERPER_API_KEY;
  const g = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-KEY': key },
    body: JSON.stringify({ q, num }),
    signal: AbortSignal.timeout(8000)
  });
  const j = await g.json();
  if (!g.ok) throw { status: 502, detail: (j && (j.error || j.message)) || g.status };
  return ((j.organic) || []).slice(0, num).map(it => ({
    title: unescapeHtml(it.title || ''),
    url: it.link || '',
    snippet: unescapeHtml(it.snippet || '')
  }));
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
  return ((j.web && j.web.results) || []).slice(0, num).map(it => ({
    title: unescapeHtml(it.title),
    url: it.url || '',
    snippet: unescapeHtml(it.description)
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

  const out = [];
  const blockRe = /<li class="b_algo"[\s\S]*?<\/li>/g;
  let bm;
  while ((bm = blockRe.exec(html)) !== null && out.length < num) {
    const block = bm[0];
    const hm = block.match(/<h2><a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
    if (!hm) continue;
    const link = decodeBingRedirect(unescapeHtml(hm[1]));
    const title = unescapeHtml(hm[2]);
    const pm = block.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    let snippet = pm ? unescapeHtml(pm[1]) : '';
    snippet = snippet.replace(/\s*Read more\s*$/i, '').trim();
    if (link && title) out.push({ title, url: link, snippet });
  }
  return out;
}

// Chain: Tavily (LLM-grounding search) first when key present; Serper (Google SERP) next;
// Brave if key present; keyless Bing only when opts.allowBing is true (callers that reject junk stay silent).
export async function runWebSearch(q, num = 5, opts = {}) {
  try {
    if (process.env.TAVILY_API_KEY) return await searchTavily(q, num);
    if (process.env.SERPER_API_KEY) return await searchSerper(q, num);
    if (process.env.BRAVE_API_KEY) return await searchBrave(q, num);
    if (opts.allowBing) return await searchBing(q, num);
    return [];
  } catch {
    return [];
  }
}
