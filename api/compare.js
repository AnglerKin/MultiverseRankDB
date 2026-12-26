// Vercel serverless: server-side death-battle analysis for the compare panel.
// Providers (server-side keys only, never exposed to the browser):
//   - Groq (OpenAI-compatible chat completions), used when GROQ_API_KEY is set
//   - Gemini Developer API, used as fallback when only GEMINI_API_KEY is set
// Frontend calls POST /api/compare and expects { analysis: string }.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
const TIMEOUT_MS = 12000;

function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

function profileBlock(p, side, lang) {
  if (!p) return side + ': （缺失）';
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

  const lines = [
    (p.name || '') + (p.en ? (en ? ' (' + p.en + ')' : '（' + p.en + '）') : ''),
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

function buildPrompt(a, b, local, lang) {
  const en = lang === 'en';
  const sys = en
    ? `You are a cross-franchise power-scaling analyst. Write a death-battle analysis strictly from the supplied profiles and this site's anchors (tier, six axes, multiplier, local verdict). Do not invent feats, ranks or official canon outside the profiles; distinguish canon peak, form/version context. If both are unmeasurable origin-tier or tied, state there is no canon matchup and do not force a winner. Respond in English. Always use the actual character names; never use A, B, "the former", "the latter", "one side" or "the other side" as labels. Be reasonably detailed and structured, bullets allowed, no tables, under 700 words; make all five sections complete and finish with the context caveat. Structure: 1) one-line verdict; 2) each side's edge and core toolkit; 3) key counters and weaknesses; 4) how each side could win and the edge; 5) context and luck caveat. Clear paragraphs, avoid filler boilerplate.`
    : `你是跨体系战力研判助手。严格依据给定的双方角色档案与本站锚点（梯队、六维、倍率、本地判定）撰写死斗研判；不得编造档案外的战绩、等级或官方设定；区分正史峰值、形态/版本口径；若双方为不可度量本源层或并列，须说明无正史交手依据、不强行分高低。输出语言：中文。全程直接使用两个角色的实际名称，禁止使用 A、B、前者、后者、一方、另一方这类代称。分析要充实、分节展开，可用要点列举；不使用表格；总长度 600–800 字，务必保证五个部分全部写完、结尾的口径与偶然性提醒不得省略或截断。结构：1) 一句话总判；2) 双方优势与核心手段；3) 关键克制与短板；4) 双方各自的取胜路径与赢面；5) 口径与偶然性提醒。段落清晰，避免模板腔与空泛套话。`;

  const localLine = local
    ? (en
      ? `Local anchor: favored side ${local.winner || '—'}, estimated win rate ${local.pa}% : ${local.pb}%. Stay consistent with this anchor; if profiles are insufficient to settle it, mark the read as a reference inference.`
      : `本站本地锚点：占优方 ${local.winner || '—'}，估算胜率 ${local.pa}% : ${local.pb}%。请与该锚点保持一致；若档案不足以定论，明确标注为参考推断。`)
    : '';

  const mapping = en
    ? `The two characters are ${a.name} and ${b.name}. Use these names throughout; do not use A or B or any side label.`
    : `两个角色是 ${a.name} 与 ${b.name}。正文一律用这两个名字称呼，不要出现 A、B 或任何一方/另一方的代称。`;
  const user = [
    profileBlock(a, 'A', lang),
    profileBlock(b, 'B', lang),
    mapping,
    localLine,
    en ? 'Now write the death-battle analysis.' : '请据此撰写死斗研判。'
  ].filter(Boolean).join('\n\n');
  return { sys, user };
}

async function callGroq(prompt, key) {
  const g = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: prompt.sys },
        { role: 'user', content: prompt.user }
      ],
      temperature: 0.7,
      max_tokens: 1600,
      reasoning_effort: 'low',
      reasoning_format: 'hidden'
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
  return out;
}

async function callGemini(prompt, key) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + GEMINI_MODEL + ':generateContent';
  const g = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'x-goog-api-key': key },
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
  return text;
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
  const a = data.a, b = data.b;
  if (!a || !b || !a.name || !b.name) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'missing_profile' }));
  }

  const groqKey = process.env.GROQ_API_KEY;
  const gemKey = process.env.GEMINI_API_KEY;
  if (!groqKey && !gemKey) {
    res.statusCode = 503;
    return res.end(JSON.stringify({ error: 'unconfigured' }));
  }

  try {
    const prompt = buildPrompt(a, b, data.local, lang);
    const analysis = groqKey ? await callGroq(prompt, groqKey) : await callGemini(prompt, gemKey);
    res.statusCode = 200;
    return res.end(JSON.stringify({ analysis }));
  } catch (e) {
    const status = (e && e.status) || 502;
    res.statusCode = status;
    return res.end(JSON.stringify({ error: 'upstream', detail: String((e && e.detail) || (e && e.message) || e) }));
  }
}
