// Vercel serverless: AI reasoning lines for specialty boards.
// Frontend POST /api/board -> { items:[{name, capability, reason, sim}], model }.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const TIMEOUT_MS = 20000;
export const config = { maxDuration: 60 };
const AXIS_ZH = { pow: '力量', spe: '速度', dur: '耐久', enr: '能量', int: '技巧/智谋', real: '规则现实' };
const AXIS_EN = { pow: 'Strength', spe: 'Speed', dur: 'Durability', enr: 'Energy', int: 'Skill', real: 'Reality' };

function models(){
  const primary = (process.env.GROQ_MODEL || 'openai/gpt-oss-120b').split(',').map(s=>s.trim()).filter(Boolean);
  for (const m of ['openai/gpt-oss-20b']) if (!primary.includes(m)) primary.push(m);
  return primary;
}

function readQuota(headers, model){
  if (!headers) return null;
  const num = h => { const v = headers.get(h); const n = Number(v); return isFinite(n) ? n : null; };
  const limit = num('x-ratelimit-limit-requests');
  const remaining = num('x-ratelimit-remaining-requests');
  if (limit == null && remaining == null) return null;
  return { model, limit, remaining, reset: headers.get('x-ratelimit-reset-requests') || '' };
}

function axesLine(it, en){
  const L = en ? AXIS_EN : AXIS_ZH, s = it.axes || {};
  return ['pow','spe','dur','enr','int','real'].map(k => L[k] + ' ' + (s[k] == null ? '-' : Number(s[k]).toFixed(1))).join(' / ');
}

function itemBlock(it, en){
  const pw = (it.powers || []).slice(0, 4).map(x => String(x).replace(/\s+/g, ' ').trim()).join('；');
  const mv = (it.moves || []).slice(0, 3).map(x => String(x).replace(/\s+/g, ' ').trim()).join('；');
  const head = '#' + it.idx + ' ' + it.name + ' | ' + (it.tier || '') + ' #' + (it.rank == null ? '' : it.rank) + ' | ' + (en ? 'score ' : '分值 ') + Number(it.v).toFixed(1);
  const body = [
    (en ? 'axes: ' : '六维：') + axesLine(it, en),
    (en ? 'role: ' : '定位：') + String(it.ability || '-').replace(/\s+/g, ' ').trim(),
    pw ? (en ? 'core powers: ' : '核心手段：') + pw : '',
    mv ? (en ? 'named moves: ' : '招式：') + mv : '',
    it.note ? (en ? 'note: ' : '备注：') + String(it.note).replace(/\s+/g, ' ').trim() : ''
  ].filter(Boolean).join('\n');
  return head + '\n' + body;
}

function buildPrompt(data){
  const en = data.lang === 'en';
  const b = data.board || {};
  const label = b.label || b.zh || '';
  const items = (data.items || []).filter(x => x && x.name);
  const list = items.map(x => itemBlock(x, en)).join('\n\n');
  const sys = en
    ? 'You are a ranking reviewer for a cross-universe power-tier site. Reason only from the supplied six-axis scores, stated abilities and the board criterion. Never invent canon feats, issue numbers or dates, never mention being an AI, and avoid fixed template phrasing such as "two-step loop" or "cannot reach that layer". Interpret, do not merely translate the formula.'
    : '你是跨体系战力排行站的榜单评审。只依据本次给出的六维分值、定位、核心手段与榜单判据写"可复核的上榜理由"，不编造原著战绩、期号、年份，不提自己是 AI，不用"两步闭环""够不到那一层""本角色占优"这类模板句，也不能只把算式翻译一遍。';
  const want = en
    ? 'For EVERY item output: 1) capability — one sentence on why it qualifies for THIS board, citing the leading axis value and one concrete ability (<=35 words). 2) reason — 3-4 sentences: say what the score arithmetic means, then compare with the item directly above and below inside this board criterion: what each can actually do, where the lower one breaks down, how that becomes the gap; conditional reasoning ("if X opens with ..., Y can/cannot ...") is welcome. 3) sim — a concrete 25-60 word combat vignette that shows the rank difference in action.'
    : '对每一条都要输出：1) capability（专项能力）——一句话说明它凭什么进这个榜，要点出主导维数值和一个具体手段（不超过 40 字）。2) reason（上榜理由）——3–4 句，总长控制在 160 字内：先把算式用文字讲清楚，再做推演式对比，分别说明它与上一名、下一名在这个榜单判据下各自能做什么、分数较低那一边的链条断在哪一步、这个断点怎样变成分值差；可以用"若…则…"的条件推演。禁止套话，禁止只翻译算式。3) sim（推演举例）——一段 25–60 字的具体交锋画面，让名次差在动作里显形。';
  const schema = en
    ? 'Output STRICT JSON only: {"items":[{"name":"...","capability":"...","reason":"...","sim":"..."}]}. Same count and order as input; copy each name exactly.'
    : '只输出严格 JSON：{"items":[{"name":"...","capability":"...","reason":"...","sim":"..."}]}，条数与顺序与输入一致，name 原样复制。';
  const user = [
    (en ? 'Board: ' : '榜单：') + label,
    (en ? 'Criterion: ' : '判据：') + (b.formula || '') + (b.scene ? ((en ? ' | typical scene: ' : '｜典型场景：') + b.scene) : ''),
    (en ? 'Ranked items (descending score):' : '按分值降序的入榜条目：'),
    list,
    want,
    schema
  ].join('\n\n');
  return { sys, user };
}

async function postGroq(prompt, key, model, jsonMode){
  const useReasoning = model.startsWith('openai/gpt-oss');
  const g = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: prompt.sys }, { role: 'user', content: prompt.user }],
      temperature: 0.75,
      max_tokens: 2000,
      ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
      ...(useReasoning ? { reasoning_effort: 'low', reasoning_format: 'hidden' } : {})
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  const j = await g.json().catch(() => ({}));
  if (!g.ok) throw { status: 502, detail: (j.error && (j.error.message || j.error.type)) || g.status };
  const text = (((j.choices && j.choices[0]) || {}).message || {}).content || '';
  if (!String(text).trim()) throw { status: 502, detail: 'empty_completion' };
  return { text: String(text).trim(), quota: readQuota(g.headers, model), model };
}

async function callGroq(prompt, key, model){
  try {
    return await postGroq(prompt, key, model, true);
  } catch (e) {
    const d = String((e && e.detail) || '');
    if (!/validate JSON|json_validate_failed|failed_generation/i.test(d)) throw e;
    return await postGroq(prompt, key, model, false);
  }
}

function parseItems(text){
  const s = String(text || '');
  const grab = (raw)=>{
    const m = raw.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      const obj = JSON.parse(m[0]);
      if (obj && Array.isArray(obj.items)) return obj.items;
    } catch (e) { /* try repair below */ }
    return null;
  };
  let out = grab(s);
  if (out) return out;
  // 截断修复：去掉最后半条，补齐 ]}
  const i = s.lastIndexOf('},{');
  if (i > 0) {
    const head = s.slice(0, i + 1);
    out = grab(head.replace(/[\s,]*$/, '') + ']}') || grab(head + '}]}');
    if (out) return out;
  }
  // 逐对象兜底
  const objs = s.match(/\{[^{}]*(?:"capability"|"reason")[\s\S]*?\}(?=\s*[,}]|$)/g);
  if (objs && objs.length) {
    const arr = [];
    objs.forEach(t => { try { const o = JSON.parse(t); if (o && o.name) arr.push(o); } catch (e) { /* skip */ } });
    if (arr.length) return arr;
  }
  return null;
}

export default async function handler(req, res){
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  let data = {};
  try {
    data = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await req.text());
  } catch (e) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'bad_json' }));
  }
  const items = (data.items || []).filter(x => x && x.name);
  if (!items.length) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'missing_items' }));
  }
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: 'unconfigured' }));
  }

  const prompt = buildPrompt(data);
  const errs = [];
  for (const model of models()){
    try {
      const r = await callGroq(prompt, key, model);
      const parsed = parseItems(r.text);
      if (!parsed) { errs.push(model + ':parse_failed'); continue; }
      const norm = v => String(v || '').toLowerCase().replace(/[\s\u3000·・,，、（）()\[\]【】"'“”‘’:\-—_.]+/g, '');
      const byName = new Map();
      parsed.forEach(x => { if (x && x.name) byName.set(norm(x.name), x); });
      const out = [];
      items.forEach((it, i) => {
        let hit = byName.get(norm(it.name));
        if (!hit && parsed[i] && parsed.length === items.length) hit = parsed[i]; // 位置兜底
        if (!hit) {
          const k = norm(it.name).slice(0, 4);
          const cand = parsed.find(x => x && x.name && (norm(x.name).indexOf(k) >= 0 || k.indexOf(norm(x.name).slice(0, 4)) >= 0));
          hit = cand || null;
        }
        if (!hit) return;
        const capability = String(hit.capability || hit.specialty || '').trim();
        const reason = String(hit.reason || hit.why || '').trim();
        const sim = String(hit.sim || hit.simulation || hit.example || '').trim();
        if (!capability && !reason) return;
        out.push({ name: it.name, capability: capability, reason: reason, sim: sim });
      });
      if (!out.length) { errs.push(model + ':empty_mapped'); continue; }
      return res.end(JSON.stringify({ items: out, model: r.model, quota: r.quota }));
    } catch (e) {
      errs.push(model + ':' + ((e && e.detail) || (e && e.status) || e));
    }
  }
  res.statusCode = 502;
  return res.end(JSON.stringify({ error: 'all_models_failed', detail: errs.join(' | ') }));
}
