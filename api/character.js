// Vercel serverless: identify a searched term and generate a power-scaling profile.
// Flow: optional keyless web search (Brave if key set, otherwise Bing scrape) -> LLM
// produces a strict-JSON profile matching this site's schema and anchors.
// Provider chain: Groq model rotation -> Gemini -> local neutral baseline fallback.
// Keys live server-side only; never exposed to the browser.
// Frontend calls POST /api/character with { name, lang, sources? } and expects
// { profile, sources:[{title,url,snippet}], quota?, fallback? }.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS = groqModels();
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
const TIMEOUT_MS = 14000;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

const TIERS = ['T0','T1','T2','T2.5','T3','T4','T5','T6','T7'];

// 各梯队典型倍率锚点（普通人=1）；total 与梯队偏差过大时以锚点为准
const TIER_TOTAL = { T1: 1e12, T2: 1e10, 'T2.5': 1e7, T3: 1e5, T4: 1e3, T5: 400, T6: 30, T7: 3 };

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

function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
function unescapeHtml(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&middot;|&#0?183;|&#xB7;|&#xb7;/g, '·')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}
function decodeBingRedirect(href) {
  if (!href) return '';
  const m = href.match(/u=a1([^&]+)/);
  if (!m) return href;
  let b = m[1].replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  try { return Buffer.from(b, 'base64').toString('utf8') || href; } catch { return href; }
}

async function searchBrave(q, num) {
  const key = process.env.BRAVE_API_KEY;
  const url = 'https://api.search.brave.com/res/v1/web/search?count=' + num + '&q=' + encodeURIComponent(q);
  const g = await fetch(url, { headers: { Accept: 'application/json', 'X-Subscription-Token': key }, signal: AbortSignal.timeout(8000) });
  const j = await g.json();
  if (!g.ok) throw { status: 502, detail: (j && j.error && (j.error.message || j.error)) || g.status };
  return ((j.web && j.web.results) || []).slice(0, num).map(it => ({ title: unescapeHtml(it.title), url: it.url || '', snippet: unescapeHtml(it.description) }));
}
async function searchBing(q, num) {
  const url = 'https://www.bing.com/search?q=' + encodeURIComponent(q) + '&ensearch=1&count=' + num;
  const g = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'en-US,en;q=0.9', Referer: 'https://www.bing.com/' }, signal: AbortSignal.timeout(8000) });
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
async function runSearch(q) {
  try {
    if (process.env.SERPER_API_KEY) return await searchSerper(q, 5);
    if (process.env.BRAVE_API_KEY) return await searchBrave(q, 5);
    return await searchBing(q, 5);
  } catch { return []; }
}

const ANCHORS = `
梯队与典型倍率（普通人=1，按指数级放大；T0 本源/叙事/全能记 ∞ 不封顶）：
- T0 叙事/本源层：全能/本源/叙事位格，uncapped=true，total=null
- T1 宇宙级/法庭级：total ≈ 1e12（10,000,000,000,000 量级）
- T2 宇宙实体/顶级概念：total ≈ 1e10（10,000,000,000 量级）
- T2.5 亚全能/改写现实：total ≈ 1e7（10,000,000 量级）
- T3 单体宇宙顶级：total ≈ 1e5（100,000 量级）
- T4 行星·强者级：total ≈ 1e3（1,000 量级）
- T5 英雄天花板：total 200–600
- T6 常规英雄/中坚：total 10–80
- T7 杂兵/低层：total 1–9

六维 0–100 相对刻度：10 纯凡人/无装备路人 · 18 凡人巅峰/低阶中坚 · 30 常规中坚英雄 · 44 英雄天花板 · 54 行星级强者 · 66 单体宇宙顶级 · 76 亚全能 · 84 宇宙实体 · 92 法庭级 · 96–100 本源/全能。0 = 无此项能力，100 = 理论上限。
`;

function buildPrompt(name, lang, sources) {
  const en = lang === 'en';
  const srcText = (sources && sources.length)
    ? sources.map((s, i) => `${i + 1}. ${s.title} — ${s.url}\n   ${s.snippet}`).join('\n')
    : '（未检索到可用资料）';
  const sys = en
    ? `You are a cross-franchise power-scaling profile generator. Given a search term and whatever web snippets were found, produce ONE strict JSON object matching this site's schema. Use only the supplied snippets as canon evidence; do not invent feats outside them. If the evidence is thin, stay conservative and mark confidence low. ${ANCHORS}
Classify: "kind" = "real" if the term corresponds to an identifiable existing character (anime, comic, film, game, mythology, real person); otherwise "abstract" (object, concept, abstract idea, or no reliable info found). For "abstract", design a fitting character concept that embodies the term and assign creative stats.
The total multiplier MUST match the chosen tier anchor above; T0 always uncapped=true with total=null. Do not leave a T4/T5 character at total 3.
Output ONLY the JSON object, no markdown fence, no commentary. Fields:
kind: "real"|"abstract"; system: franchise/affiliation; version: form/positioning; ability: one-line positioning & core toolkit; bio: 2–4 sentence background; story: background summary; powers: array of 2–4 core means; moves: array of named signature techniques / ultimate moves (empty if none); comics: array of source works; films: array of adaptations; wiki: a wiki search URL or ""; avatar: a direct public character image URL (prefer the character wiki/fandom portrait with a clear face; leave "" if none reliable); peer: comparable reference; note: context & uncertainty; tier: one of T0,T1,T2,T2.5,T3,T4,T5,T6,T7; score:{pow,spe,dur,enr,int,real} each 0–100, total: civilian-equivalent multiplier number or null, uncapped: bool; confidence: "high"|"low".
Field values in English when lang is en, Chinese otherwise.`
    : `你是跨体系战力档案生成器。根据检索词与检索到的资料，输出严格符合本站结构的单个 JSON 对象。仅以所给资料作为正史依据，不要编造资料外的战绩；依据不足时档位取保守值并把 confidence 标为 low。${ANCHORS}
分类：若检索词对应可识别的已有角色（动漫/漫画/影视/游戏/神话/真实人物），kind 填 "real"；否则（物品、概念、抽象意象，或未找到可靠资料）kind 填 "abstract"，此时围绕该词设计一个贴合的角色概念并给出创意档位。
倍率 total 必须与所选梯队锚点一致；T0 恒为 uncapped=true、total=null。不要出现 T4/T5 角色 total 仍为 3 的情况。
只输出 JSON 对象，不要代码块、不要解释文字。字段：
kind: "real"|"abstract"；system: 体系/归属；version: 形态/定位；ability: 一句话定位与核心手段；bio: 2–4 句背景；story: 故事背景；powers: 2–4 条核心手段数组；moves: 有名字的特定招式/绝招数组（没有则空数组）；comics: 出处作品数组；films: 改编作品数组；wiki: 可检索 wiki 链接或空串；avatar: 可直接访问的角色图片直链 URL（优先角色 Wiki/Fandom 立绘，面部清晰可见；找不到可靠图则留空）；peer: 对位参考；note: 口径与不确定性；tier: T0/T1/T2/T2.5/T3/T4/T5/T6/T7 之一；score:{pow,spe,dur,enr,int,real} 各 0–100，total: 普通人倍率数值或 null，uncapped: 布尔；confidence: "high"|"low"。
字段内容按语言：lang 为 en 用英文，否则用中文。`;
  const user = en
    ? `Search term: ${name}\nWeb sources:\n${srcText}\n\nNow output the profile JSON.`
    : `检索词：${name}\n检索资料：\n${srcText}\n\n请输出档案 JSON。`;
  return { sys, user };
}

function extractJson(text) {
  const m = String(text || '').match(/\{[\s\S]*\}/);
  if (!m) throw { status: 502, detail: 'no_json' };
  return JSON.parse(m[0]);
}

function clampAxis(v) {
  const n = Number(v);
  if (!isFinite(n)) return 50;
  return Math.max(0, Math.min(100, Math.round(n * 10) / 10));
}

function normalize(raw, name) {
  const s = raw.score || {};
  let uncapped = !!raw.uncapped;
  const tier = TIERS.includes(raw.tier) ? raw.tier : 'T7';
  if (tier === 'T0') uncapped = true;
  const anchor = TIER_TOTAL[tier] || 3;
  const totalRaw = Number(s.total);
  let total;
  if (uncapped) { total = null; }
  else if (!isFinite(totalRaw) || totalRaw <= 0) { total = anchor; }
  else if (totalRaw < anchor / 10 || totalRaw > anchor * 10) { total = anchor; }
  else { total = Math.max(1, Math.round(totalRaw)); }
  const strArr = a => (Array.isArray(a) ? a.map(clean).filter(Boolean) : []);
  return {
    tier, rank: '', name,
    system: clean(raw.system) || (lang === 'en' ? 'Unknown' : '未归类'),
    version: clean(raw.version) || '',
    ability: clean(raw.ability) || clean(raw.story) || name,
    peer: clean(raw.peer),
    note: clean(raw.note),
    av: clean(raw.avatar) || '', ty: '',
    score: {
      pow: clampAxis(s.pow), spe: clampAxis(s.spe), dur: clampAxis(s.dur),
      enr: clampAxis(s.enr), int: clampAxis(s.int), real: clampAxis(s.real),
      total, uncapped
    },
    rels: [], missingRels: [],
    story: clean(raw.story) || clean(raw.bio) || '',
    comics: strArr(raw.comics),
    films: strArr(raw.films),
    powers: strArr(raw.powers),
    moves: strArr(raw.moves),
    wiki: clean(raw.wiki),
    bio: clean(raw.bio) || clean(raw.story) || '',
    kind: raw.kind === 'abstract' ? 'abstract' : 'real',
    confidence: raw.confidence === 'low' ? 'low' : 'high'
  };
}

const ANILIST_QUERY = "query($s:String){Character(search:$s){id name{full native}image{large medium}}}";
function _avTokens(s){return String(s||"").toLowerCase().match(/[a-z0-9]{2,}|[\u4e00-\u9fff]/g)||[];}
function _avOverlap(q, names){
  const qt=_avTokens(q); if(!qt.length) return false;
  const qCJK=String(q).match(/[\u4e00-\u9fff]/g)||[];
  for(const n of names){
    const nt=_avTokens(n);
    if(qt.some(t=>nt.includes(t)||t.includes(n))) return true;
    if(qCJK.length>=2 && /[\u4e00-\u9fff]/.test(String(n)) && qCJK.every(c=>String(n).includes(c))) return true;
  }
  return false;
}
async function anilistAvatar(q){
  try{
    const g=await fetch("https://graphql.anilist.co",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({query:ANILIST_QUERY,variables:{s:q}}),
      signal:AbortSignal.timeout(7000)
    });
    const j=await g.json();
    const c=j&&j.data&&j.data.Character;
    if(c&&c.image){
      const full=(c.name&&c.name.full)||"", native=(c.name&&c.name.native)||"";
      if(_avOverlap(q,full,native)) return c.image.large||c.image.medium||"";
    }
  }catch{}
  return "";
}
async function wikiAvatar(q){
  try{
    const r=await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(q),{headers:{"User-Agent":UA},signal:AbortSignal.timeout(7000)});
    if(r.ok){const j=await r.json();if(j.thumbnail&&_avOverlap(q,j.title))return j.thumbnail.source;}
  }catch{}
  try{
    const g=await fetch("https://en.wikipedia.org/w/api.php?action=query&format=json&list=search&srsearch="+encodeURIComponent(q)+"&srlimit=5",{headers:{"User-Agent":UA},signal:AbortSignal.timeout(7000)});
    const j=await g.json();
    const hits=(j&&j.query&&j.query.search)||[];
    for(const h of hits){
      if(!_avOverlap(q,h.title)) continue;
      const r=await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(h.title),{headers:{"User-Agent":UA},signal:AbortSignal.timeout(7000)});
      if(r.ok){const x=await r.json();if(x.thumbnail)return x.thumbnail.source;}
    }
  }catch{}
  return "";
}
async function avatarOk(url){
  if(!/^https?:\/\/.+/.test(url)) return false;
  try{
    const g=await fetch(url,{headers:{"User-Agent":UA},signal:AbortSignal.timeout(6000)});
    const ct=g.headers.get("content-type")||"";
    return g.ok && /^image\//.test(ct);
  }catch{return false;}
}
async function resolveAvatar(profile){
  if(profile.av && await avatarOk(profile.av)) return profile.av;
  if(profile.kind!=="real") return "";
  return (await anilistAvatar(profile.name))||(await wikiAvatar(profile.name))||"";
}

let lang = 'zh';

async function callGroq(prompt, key, model) {
  const useReasoning = model.startsWith('openai/gpt-oss');
  const g = await fetch(GROQ_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: prompt.sys }, { role: 'user', content: prompt.user }],
      temperature: 0.7,
      max_tokens: 1600,
      response_format: { type: 'json_object' },
      ...(useReasoning ? { reasoning_effort: 'low', reasoning_format: 'hidden' } : {})
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  const j = await g.json().catch(() => ({}));
  if (!g.ok) throw { status: 502, detail: (j.error && (j.error.message || j.error.type)) || g.status };
  const text = (((j.choices && j.choices[0]) || {}).message || {}).content || '';
  if (!text) throw { status: 502, detail: 'empty_completion' };
  return { json: extractJson(text), quota: readQuota(g.headers, model) };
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
      generationConfig: { temperature: 0.7, maxOutputTokens: 1200, responseMimeType: 'application/json' }
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  const j = await g.json().catch(() => ({}));
  if (!g.ok) throw { status: 502, detail: (j.error && (j.error.message || j.error.status)) || g.status };
  const cand = (j.candidates && j.candidates[0]) || {};
  const parts = (cand.content && cand.content.parts) || [];
  const text = parts.map(p => p.text || '').join('').trim();
  if (!text) throw { status: 502, detail: 'empty_completion' };
  return { json: extractJson(text), quota: null };
}

function neutralProfile(name) {
  const en = lang === 'en';
  return normalize({
    system: en ? 'Unclassified' : '未归类',
    version: en ? 'Placeholder' : '待定',
    ability: en ? 'Neutral placeholder; the AI profile generator is currently unavailable.' : '中立基准占位；AI 档案生成暂时不可用。',
    bio: en ? 'The AI profile generator is temporarily unavailable, so this entry is carried in as a neutral baseline. Regenerate later for an evidence-based profile.' : 'AI 档案生成暂时不可用，先以中立基准带入对比；稍后可重新生成基于资料的档案。',
    story: en ? 'No reliable evidence was gathered; the stats below are a neutral baseline.' : '未获取到可靠资料，档位为中立基准。',
    powers: [], moves: [], comics: [], films: [],
    wiki: '', peer: '',
    note: en ? 'Upstream models unavailable; locally generated neutral baseline, confidence low.' : '上游模型暂不可用，由本地中立基准生成，置信度低。',
    kind: 'abstract', confidence: 'low',
    tier: 'T6',
    score: { pow: 20, spe: 20, dur: 20, enr: 20, int: 20, real: 20, total: 30, uncapped: false }
  }, name);
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  let data = {};
  try { data = req.body && typeof req.body === 'object' ? req.body : JSON.parse(await req.text()); }
  catch { res.statusCode = 400; return res.end(JSON.stringify({ error: 'bad_json' })); }

  const name = clean(data.name);
  if (!name) { res.statusCode = 400; return res.end(JSON.stringify({ error: 'empty_name' })); }
  lang = data.lang === 'en' ? 'en' : 'zh';

  const groqKey = process.env.GROQ_API_KEY;
  const gemKey = process.env.GEMINI_API_KEY;
  if (!groqKey && !gemKey) { res.statusCode = 503; return res.end(JSON.stringify({ error: 'unconfigured' })); }

  let sources = Array.isArray(data.sources) ? data.sources : [];
  if (!sources.length) sources = await runSearch(name + ' character');

  try {
    const prompt = buildPrompt(name, lang, sources);
    const out = groqKey ? await groqChain(prompt, groqKey) : await callGemini(prompt, gemKey);
    const profile = normalize(out.json, name);
    profile.av = await resolveAvatar(profile);
    res.statusCode = 200;
    return res.end(JSON.stringify({ profile, sources: sources.slice(0, 5), quota: out.quota }));
  } catch (e) {
    // 上游全部不可用：仍返回中立基准档案，前端可直接带入对比（可稍后重新生成）
    const profile = neutralProfile(name);
    res.statusCode = 200;
    return res.end(JSON.stringify({
      profile,
      sources: sources.slice(0, 5),
      fallback: true,
      error: String((e && e.detail) || (e && e.message) || e)
    }));
  }
}
