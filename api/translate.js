// Batch EN translation for character detail fields (build-time / on-demand).
// Provider: Groq (same key as compare/character). No key -> 503 so the UI falls back to 原文.
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const TIMEOUT_MS = 25000;

function models() {
  const primary = (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').split(',').map(s => s.trim()).filter(Boolean);
  return [...primary, 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'].filter((v, i, a) => a.indexOf(v) === i);
}

function extractJson(text) {
  const s = String(text || '').replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try { return JSON.parse(s); } catch (e) {}
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch (e) {} }
  return null;
}

const SYS = 'You are a bilingual editor for a fictional power-scaling database. Translate Chinese character-profile text into concise, natural English. '
  + 'Keep proper nouns, manga/comic titles, tier codes (T0..T7), numbers and unit conventions unchanged. '
  + 'Do not add commentary, do not soften or embellish, keep the original meaning and factual claims. '
  + 'Respond with JSON only: {"items":[{"name":"...","version":"...","ability":"...","note":"...","bio":"..."}]} in the same order and same count as the input.';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'method_not_allowed' }); return; }
  const key = process.env.GROQ_API_KEY;
  if (!key) { res.status(503).json({ error: 'no_key' }); return; }
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const items = Array.isArray(body && body.items) ? body.items.slice(0, 12) : [];
  if (!items.length) { res.status(400).json({ error: 'empty_items' }); return; }
  const payload = items.map(x => ({
    name: x.name || '', version: x.version || '', ability: x.ability || '', note: x.note || '', bio: x.bio || ''
  }));
  const user = 'Translate these ' + payload.length + ' records. Input JSON:\n' + JSON.stringify(payload);
  const errs = [];
  for (const model of models()) {
    try {
      const g = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: SYS }, { role: 'user', content: user }],
          temperature: 0.2,
          max_tokens: 3000,
          response_format: { type: 'json_object' },
          ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low', reasoning_format: 'hidden' } : {})
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS)
      });
      const j = await g.json().catch(() => ({}));
      if (!g.ok) { errs.push(model + ':' + g.status); continue; }
      const text = (((j.choices && j.choices[0]) || {}).message || {}).content || '';
      const out = extractJson(text);
      if (out && Array.isArray(out.items) && out.items.length) {
        res.status(200).json({ model, items: out.items });
        return;
      }
      errs.push(model + ':bad_json');
    } catch (e) {
      errs.push(model + ':' + (e && e.message ? e.message : 'err'));
    }
  }
  res.status(502).json({ error: 'translate_failed', detail: errs.join(' | ') });
}
