// Vercel serverless: report Groq daily request quota (RPD) for the primary model.
// GET /api/quota -> { model, limit, remaining, reset, cached? }
// Reads rate-limit headers; cached in memory 90s to avoid burning daily requests.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS = groqModels();
const TTL_MS = 90000;

let cache = { at: 0, data: null };

function readQuota(headers, model) {
  if (!headers) return null;
  const num = h => { const v = headers.get(h); const n = Number(v); return isFinite(n) ? n : null; };
  const limit = num('x-ratelimit-limit-requests');
  const remaining = num('x-ratelimit-remaining-requests');
  if (limit == null && remaining == null) return null;
  return { model, limit, remaining, reset: headers.get('x-ratelimit-reset-requests') || '' };
}

function groqModels() {
  const primary = (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').split(',').map(s => s.trim()).filter(Boolean);
  const fallback = ['openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];
  for (const m of fallback) if (!primary.includes(m)) primary.push(m);
  return primary;
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const key = process.env.GROQ_API_KEY;
  if (!key) { res.statusCode = 503; return res.end(JSON.stringify({ error: 'unconfigured' })); }

  const model = GROQ_MODELS[0];
  if (cache.data && Date.now() - cache.at < TTL_MS) {
    return res.end(JSON.stringify({ model, ...cache.data, cached: true }));
  }

  try {
    // 先取模型列表接口（不消耗对话额度），看限流头是否随中间件返回
    let g = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: 'Bearer ' + key },
      signal: AbortSignal.timeout(8000)
    });
    let quota = readQuota(g.headers, model);
    if (quota && quota.limit === 0) quota = null;

    if (!quota) {
      // 兜底：一次最小化对话探测读取限流头（受 90s 内存缓存约束）
      g = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
        body: JSON.stringify({ model, messages: [{ role: 'user', content: 'hi' }], max_tokens: 1, temperature: 0 }),
        signal: AbortSignal.timeout(8000)
      });
      quota = readQuota(g.headers, model);
      if (quota && quota.limit === 0) quota = null;
    }

    if (!quota) { res.statusCode = 502; return res.end(JSON.stringify({ error: 'no_quota_headers' })); }
    cache = { at: Date.now(), data: quota };
    return res.end(JSON.stringify({ model, ...quota }));
  } catch (e) {
    res.statusCode = 502;
    return res.end(JSON.stringify({ error: 'upstream', detail: String((e && e.message) || e) }));
  }
}
