// Vercel serverless: death-battle analysis for 1v1 or team (Nv1 / 1vN / NvN) matches.
// Provider chain: Groq model rotation -> Gemini. Server-side keys only, never exposed.
// Frontend POST /api/compare expects { analysis, quota?, sources? }.
// Payload: { lang, teams:{ a:[profile...], b:[profile...] }, local, mode }
// Backward compatible with legacy single-profile { a, b } object payload.

import { runWebSearch } from './lib/websearch.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS = groqModels();
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
const TIMEOUT_MS = 12000;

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

function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

function asList(x) {
  if (!x) return [];
  return Array.isArray(x) ? x : [x];
}

function profileBlock(p, sideLabel, index, lang) {
  if (!p) return sideLabel + '：（缺失）';
  const en = lang === 'en';
  const axisNames = en
    ? ['Strength', 'Speed', 'Durability', 'Energy', 'Skill', 'Reality']
    : ['力量', '速度', '耐久', '能量', '技巧', '规则/现实'];
  const keys = ['pow', 'spe', 'dur', 'enr', 'int', 'real'];
  const sc = p.score || {};
  const axis = axisNames.map((n, i) => {
    const v = sc[keys[i]] == null ? '–' : sc[keys[i]];
    return n + ' ' + v;
  }).join('；');
  const mult = sc.uncapped ? '∞（不可计量）' : (sc.total == null ? '–' : '×' + Number(sc.total).toLocaleString('en-US'));
  const idx = index != null ? (en ? `#${index + 1} ` : `成员 ${index + 1}：`) : '';

  const lines = [
    idx + (p.name || '') + (p.en ? (en ? ' (' + p.en + ')' : '（' + p.en + '）') : ''),
    '体系/版本：' + (p.system || '') + (p.version ? ' · ' + p.version : '') + '｜梯队：' + (p.tier || '') + '｜倍率：' + mult,
    '六维：' + axis,
    '定位：' + clean(p.ability || ''),
    '背景：' + clean(p.bio || '')
  ];
  if (p.powers && p.powers.length) lines.push('核心手段：' + p.powers.map(clean).join('；'));
  if (p.moves && p.moves.length) lines.push('特定招式/绝招：' + p.moves.map(clean).join('；'));
  if (p.peer) lines.push('对位：' + clean(p.peer));
  if (p.note) lines.push('备注：' + clean(p.note));
  return lines.join('\n');
}

function rosterBlocks(list, sideLabel, lang) {
  return list.map((p, i) => profileBlock(p, sideLabel, i, lang)).join('\n\n');
}

// Supplementary web evidence: one search per side. Serper first (when key set), Brave, then keyless Bing.
async function gatherEvidence(a, b, lang) {
  const names = arr => arr.map(p => p.name).join(' ');
  const sysOf = arr => (arr[0] && arr[0].system) ? ' ' + arr[0].system : '';
  const tail = lang === 'en' ? ' powers abilities feats' : ' 能力 招式 战绩 设定';
  const qa = names(a) + sysOf(a) + tail;
  const qb = names(b) + sysOf(b) + tail;
  // 研判只接受 Serper/Brave 结构化结果；无付费 key 时静默跳过，不引入 Bing 噪音。
  const [ra, rb] = await Promise.all([runWebSearch(qa, 3, { allowBing: false }), runWebSearch(qb, 3, { allowBing: false })]);
  const fmt = (list, tag) => list.slice(0, 3)
    .map(x => tag + ' ' + x.title + ' — ' + x.url + ': ' + x.snippet)
    .join('\n');
  return [fmt(ra, lang === 'en' ? '[Side A]' : '[左侧]'),
          fmt(rb, lang === 'en' ? '[Side B]' : '[右侧]')]
    .filter(Boolean).join('\n');
}

function buildPrompt(a, b, local, lang, team, sources) {
  const en = lang === 'en';
  const nameList = arr => arr.map(p => p.name).join(en ? ', ' : '、');
  const aNames = nameList(a), bNames = nameList(b);

  let sys = en
    ? team
      ? `You are a cross-franchise team battle analyst. Given two rosters (1v1, Nv1, 1vN or NvN) and this site's anchors, analyze the death-battle strictly from the supplied profiles and anchors. Do not invent feats, ranks or canon outside the profiles; distinguish canon peak, form/version context. If both sides are unmeasurable origin-tier or tied, state there is no canon matchup and do not force a winner. Respond in English. Always use actual character names; never use A, B, "the former", "the latter", "one side" or "the other side" as labels.
Cover: 1) roster composition and how members complement or overlap; 2) likely synergy, focus-fire target selection and who the opposing side must take down first; 3) counters, weaknesses and the biggest threat on each side; 4) MULTIPLE plausible outcomes — e.g. one side sweeps, a stalemate broken after attrition, the underdog flips it, or a draw — and the concrete conditions for each; 5) context and luck caveat. Be specific, use bullets, no tables, under 800 words; finish every section and the closing caveat.`
      : `You are a cross-franchise power-scaling analyst. Write a death-battle analysis strictly from the supplied profiles and this site's anchors. Do not invent feats, ranks or canon outside the profiles; distinguish canon peak and form/version context. If both are unmeasurable origin-tier or tied, state there is no canon matchup and do not force a winner. Respond in English. Always use the actual character names; never use A, B, "the former", "the latter", "one side" or "the other side" as labels. Be reasonably detailed and structured, bullets allowed, no tables, under 700 words; make all five sections complete and finish with the context caveat. Structure: 1) one-line verdict; 2) each side's edge and core toolkit; 3) key counters and weaknesses; 4) how each side could win and the edge; 5) context and luck caveat.`
    : team
      ? `你是跨体系团队战研判助手。根据双方阵容（1v1、多对 1、1 对多或多对多）的档案与本站锚点撰写死斗研判；不得编造档案外的战绩、等级或官方设定；区分正史峰值、形态/版本口径。双方为不可度量本源层或并列时，须说明无正史交手依据、不强行分高低。输出语言：中文。全程直接使用角色实际名称，禁止使用 A、B、前者、后者、一方、另一方这类代称。
必须覆盖：1) 双方配队构成，成员之间是互补还是重复，同队羁绊带来的 1+1>2 协同；2) 协同方式、集火目标选择，以及对方必须优先解决谁；3) 克制链、对位克制、短板与各方最大威胁；4) 多种可能胜负走向——例如一方碾压、僵持消耗后一方胜出、弱势方翻盘、平局——分别给出成立的具体条件；5) 口径与偶然性提醒。要点列举、不使用表格，总长度 600–800 字，各部分写全，结尾提醒不得省略或截断。`
      : `你是跨体系战力研判助手。严格依据给定的双方角色档案与本站锚点（梯队、六维、倍率、本地判定）撰写死斗研判；不得编造档案外的战绩、等级或官方设定；区分正史峰值、形态/版本口径；若双方为不可度量本源层或并列，须说明无正史交手依据、不强行分高低。输出语言：中文。全程直接使用两个角色的实际名称，禁止使用 A、B、前者后者、一方、另一方这类代称。分析要充实、分节展开，可用要点列举；不使用表格；总长度 600–800 字，务必保证五个部分全部写完、结尾的口径与偶然性提醒不得省略或截断。结构：1) 一句话总判；2) 双方优势与核心手段；3) 关键克制与短板；4) 双方各自的取胜路径与赢面；5) 口径与偶然性提醒。段落清晰，避免模板腔与空泛套话。`;

  sys += ' ' + (en
    ? 'Retrieved reference material is supplementary evidence only; it must not override the supplied profiles and canon context.'
    : '检索补充资料仅作佐证，不得凌驾给定档案与正史口径。');

  const localLine = local
    ? (en
      ? `Local anchor: favored side ${local.winner || '—'}, estimated win rate ${local.pa}% : ${local.pb}%. Stay consistent with this anchor; if profiles are insufficient to settle it, mark the read as a reference inference.`
      : `本站本地锚点：占优方 ${local.winner || '—'}，估算胜率 ${local.pa}% : ${local.pb}%。请与该锚点保持一致；若档案不足以定论，明确标注为参考推断。`)
    : '';

  // 羁绊（同队协同）与对位克制
  const bondArr = side => Array.isArray(side) ? side : ((side && side.groups) || []);
  const bondLine = local && (local.bonds && (local.bonds.a || local.bonds.b))
    ? (en
      ? `Team bonds: Side A ${bondArr(local.bonds.a).map(g => `${g.group} (${g.members.join(', ')})`).join('; ') || 'none'}; Side B ${bondArr(local.bonds.b).map(g => `${g.group} (${g.members.join(', ')})`).join('; ') || 'none'}. Bonded teammates fight as a coordinated unit (1+1>2 synergy); factor this synergy into the analysis.`
      : `同队羁绊：左侧 ${bondArr(local.bonds.a).map(g => `${g.group}（${g.members.join('、')}）`).join('；') || '无'}；右侧 ${bondArr(local.bonds.b).map(g => `${g.group}（${g.members.join('、')}）`).join('；') || '无'}。有羁绊的同队成员配合为 1+1>2 的协同战力，研判时须计入该协同加成。`)
    : '';

  const fmtCounter = c => `${c.from} ${en ? 'counters' : '克制'} ${c.to}（${c.why}）`;
  const counterLine = local && local.counters && (local.counters.aToB || local.counters.bToA)
    ? (en
      ? `Counters: Side A counters Side B — ${(local.counters.aToB || []).map(fmtCounter).join('; ') || 'none'}; Side B counters Side A — ${(local.counters.bToA || []).map(fmtCounter).join('; ') || 'none'}. Weigh these matchup rock-paper-rock advantages in the verdict.`
      : `对位克制：左侧克制右侧 — ${(local.counters.aToB || []).map(fmtCounter).join('；') || '无'}；右侧克制左侧 — ${(local.counters.bToA || []).map(fmtCounter).join('；') || '无'}。须在胜负研判中体现这些对位克制优势。`)
    : '';

  const sourcesLine = sources
    ? (en
      ? `Retrieved reference materials (supplementary only; if they conflict with the supplied profiles, the profiles and canon context prevail; do not invent feats not supported here or in the profiles):\n${sources}`
      : `检索补充资料（仅供佐证；与给定档案冲突时以档案与正史口径为准，不得编造下述资料与档案之外的战绩）：\n${sources}`)
    : '';

  const mapping = en
    ? `The characters on Side A are ${aNames}; on Side B are ${bNames}. Use these names throughout; do not use A or B or any side label.`
    : `左侧阵容成员：${aNames}；右侧阵容成员：${bNames}。正文一律用这些名字称呼，不要出现 A、B 或任何一方/另一方的代称。`;

  const user = [
    team ? 'Side A roster:' : 'Character A:',
    rosterBlocks(a, 'Side A', lang),
    team ? 'Side B roster:' : 'Character B:',
    rosterBlocks(b, 'Side B', lang),
    mapping,
    bondLine,
    counterLine,
    localLine,
    sourcesLine,
    en ? 'Now write the death-battle analysis.' : '请据此撰写死斗研判。'
  ].filter(Boolean).join('\n\n');
  return { sys, user };
}

async function callGroq(prompt, key, model) {
  const useReasoning = model.startsWith('openai/gpt-oss');
  const g = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: prompt.sys },
        { role: 'user', content: prompt.user }
      ],
      temperature: 0.7,
      max_tokens: 1600,
      ...(useReasoning ? { reasoning_effort: 'low', reasoning_format: 'hidden' } : {})
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  const j = await g.json().catch(() => ({}));
  if (!g.ok) {
    const detail = (j.error && (j.error.message || j.error.type)) || g.status;
    throw { status: 502, detail };
  }
  const text = (((j.choices && j.choices[0]) || {}).message || {}).content || '';
  const out = String(text).trim();
  if (!out) throw { status: 502, detail: 'empty_completion' };
  // gpt-oss json_object may wrap prose in a JSON object; unwrap if so.
  let analysis = out;
  if (/^\s*\{/.test(out)) {
    try {
      const obj = JSON.parse(out);
      analysis = obj.analysis || obj.text || JSON.stringify(obj);
    } catch { analysis = out; }
  }
  return { text: analysis, quota: readQuota(g.headers, model) };
}

async function groqChain(prompt, key) {
  const errs = [];
  for (const model of GROQ_MODELS) {
    try { return await callGroq(prompt, key, model); }
    catch (e) { errs.push(model + '：' + ((e && e.detail) || e.status || e)); }
  }
  throw { status: 502, detail: 'all groq models failed: ' + errs.join(' | ') };
}

async function callGemini(prompt, key) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + GEMINI_MODEL + ':generateContent';
  const g = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: prompt.sys }] },
      contents: [{ role: 'user', parts: [{ text: prompt.user }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1200, responseMimeType: 'text/plain' }
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  const j = await g.json().catch(() => ({}));
  if (!g.ok) {
    const detail = (j.error && (j.error.message || j.error.status)) || g.status;
    throw { status: 502, detail };
  }
  const cand = (j.candidates && j.candidates[0]) || {};
  const parts = (cand.content && cand.content.parts) || [];
  const text = parts.map(p => p.text || '').join('').trim();
  if (!text) throw { status: 502, detail: 'empty_completion' };
  return { text, quota: { model: GEMINI_MODEL, limit: null, remaining: null } };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  let data = {};
  try {
    data = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await req.text());
  } catch {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'bad_json' }));
  }

  const lang = data.lang === 'en' ? 'en' : 'zh';

  // Accept teams.a/teams.b arrays; fall back to legacy a/b single or array.
  const teams = data.teams || {};
  let a = asList(teams.a || data.a);
  let b = asList(teams.b || data.b);
  a = a.filter(x => x && x.name);
  b = b.filter(x => x && x.name);
  if (!a.length || !b.length) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'missing_profile' }));
  }

  const groqKey = process.env.GROQ_API_KEY;
  const gemKey = process.env.GEMINI_API_KEY;
  if (!groqKey && !gemKey) {
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: 'unconfigured' }));
  }

  const team = a.length > 1 || b.length > 1;

  try {
    // Supplementary web evidence per side (Serper first; falls back silently to Bing).
    let sources = '';
    try { sources = await gatherEvidence(a, b, lang); } catch { sources = ''; }

    const prompt = buildPrompt(a, b, data.local, lang, team, sources);
    const out = groqKey ? await groqChain(prompt, groqKey) : await callGemini(prompt, gemKey);
    res.statusCode = 200;
    return res.end(JSON.stringify({ analysis: out.text, quota: out.quota, sources }));
  } catch (e) {
    const status = (e && e.status) || 502;
    res.statusCode = status;
    return res.end(JSON.stringify({ error: 'upstream', detail: String((e && e.detail) || (e && e.message) || e) }));
  }
}
