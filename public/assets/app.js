// RANK_DATA 由 data.js 提供
const board = document.getElementById('board');
const search = document.getElementById('search');
const tierFilter = document.getElementById('tierFilter');
const sysFilter = document.getElementById('sysFilter');
const countryFilter = document.getElementById('countryFilter');
const count = document.getElementById('count');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const toast = document.getElementById('toast');
const VERSION = 'v1.9.3';
const homeBtn = document.getElementById('homeBtn');
const backTop = document.getElementById('backTop');

// ---------- i18n ----------
const I18N = {
  zh: {
    title: '跨体系战力排行榜',
    sub: 'Marvel · DC · 日漫 · 神话 · 变形金刚 · 游戏影视 跨体系实力对照（内部参考排名）',
    compare: '⚔ 战力对比',
    searchPh: '搜索角色 / 体系…',
    allTiers: '全部梯队',
    allSystems: '全部体系',
    total: '共 {n} 名',
    background: '故事背景',
    abilities: '核心能力',
  peakSource: '峰值来源',
    source: '原作 / 漫画',
    media: '电影 / 动画 / 游戏改编',
    peer: '同级对位',
    rank: '档位',
    note: '备注',
    related: '关联角色',
    figure: '量产人偶',
    totalPower: '战力倍率',
    powerUnit: '≈ 可匹敌普通成年人',
    powerCivilian: '≈ 可匹敌普通人 ×{n}',
    uncapped: '凌驾可计量范围（∞）',
    cmpRatio: '倍率约 {n} 倍',
    settingCompare: '设定比对：{a} 具备「{aAb}」；{b} 具备「{bAb}」。{assump}',
    assumption: '假设双方同口径正面交手、装备与形态取榜单所列峰值，仅按设定层级与分项判断，不代入具体剧情偶然因素。',
    headToHead: '六维逐项对比',
    process: '对比过程与结论',
    external: '核对真实战绩 / 设定依据（外部检索）：',
    google: '🔍 Google 检索对比',
    baidu: '🔍 百度检索对比',
    aiHead: 'AI 深度研判',
    aiLoading: 'AI 研判生成中…',
    aiUnconfigured: 'AI 研判未配置密钥；可点下方外链把双方完整设定带入 AI 对话。',
    aiFail: 'AI 研判暂不可达，可点下方外链检索。',
    quotaLabel: 'Groq 额度',
    quotaLeft: '剩余 {n}/{m}',
    modelTag: '{p} · {m}',
    quotaUnknown: '额度未知',
    aiNote: 'AI 依据本站角色档案与设定锚点生成，仅供参考；不代表剧情必然结果。',
    srcHead: '检索佐证（补充参考）',
    home: '🏠 主页',
    backTop: '⬆ 置顶',
    version: '版本 {v}',
    gemini: '🤖 AI 对话核对（Gemini）',
    wishlist: '待添加清单',
    notIn: '尚未收录进当前排行榜',
    notInPrompt: '「{n}」尚未收录进当前排行榜。可按创意设定作为待定角色加入清单，或直接带入战力对比。',
    compareNow: '⚔ 带入战力对比',
    tempSystem: '自定义',
    tempVersion: '创意设定',
    tempNote: '待定角色：具体设定与档位待补充，当前以中立基准值参与对比。',
    tierTemp: '待定角色尚未归档，对比以中立基准值为准。',
    addWish: '加入待添加清单',
    addedWish: '已在清单中',
    close: '关闭',
    wishToast: '已把「{n}」记入待添加清单',
    wishExist: '该角色已在待添加清单中',
    wiki: '📖 Wiki 资料',
    toCompare: '⚔ 加入战力对比',
    toCompareA: '⚔ 加入左侧对比',
    toCompareB: '⚔ 加入右侧对比',
    pickChar: '— 选择角色 —',
    cmpTitle: '战力模拟对比',
    randomCmp: '🎲 随机对战',
    rosterFull: '每侧最多 5 人出战',
    addChar: '添加到本侧',
    removeChar: '移除',
    rosterA: '左侧阵容',
    rosterB: '右侧阵容',
    mode1v1: '1v1 单人对战',
    modeTeam: '团队战（{nA} 对 {nB}）',
    aggLabel: '阵容合计（六维均值 · 倍率合计）',
    compScore: '综合估分',
    bondTag: '同队羁绊',
    counterTag: '对位克制',
    synergyPct: '羁绊协同 +{p}%',
    teamSynergy: '配队与协同',
    teamPossibilities: '多种胜负可能性',
    teamHint: '可在同一侧继续添加多名角色，组成 1v1、多对 1、1 对多或多对多对战。',
    legend: '评分锚点：普通人 1 · 凡人巅峰 3 · 精英 100 · 英雄级 1千 · 行星级 10万 · 宇宙级 1亿 · 本源 ∞',
    guideTitle: '六维评级说明',
    guideIntro: '六维是 0–100 的相对强弱分项（与顶部「战力倍率：普通人=1 的指数倍率」是两套口径，分项仅供同口径横向参考，不代表实战必胜）；每项保留一位小数。',
    guideAnchorTitle: '刻度锚点（0–100）',
    guideAnchor: '10 纯凡人 / 无装备路人 · 18 凡人巅峰 / 低阶中坚 · 30 常规中坚英雄 · 44 英雄天花板 · 54 行星级强者 · 66 单体宇宙顶级 · 76 亚全能 · 84 宇宙实体 · 92 法庭级 · 96–100 本源 / 全能（0 = 无此项能力，100 = 该维度理论上限）',
    guideSub: '档位内再分（上 / 中 / 下，按六维各自属性倾斜）',
    guideSubBody: '力量 / 速度 / 耐久 按体格、年龄、训练与恢复力上下浮动；能量按远程输出量级；技巧按实战经验与策略；规则 / 现实按权能层级与因果干涉。同一角色六项可高低不一，不按同一总分拉平；凡人基线：5 老幼病弱 · 10 普通成年 · 13 健壮常人 · 18 训练有素。',
    guideAxesTitle: '分项定义',
    guideOpen: '展开六维说明',
    guideClose: '收起六维说明',
    cmpVerdict: '综合占优',
    cmpTie: '双方综合战力持平',
    cmpGap: '分差 {n}',
    cmpTie2: '平局',
    tierNoteSame: '二者处于同一梯队档位区间',
    tierNoteAbove: '{a} 梯队高于 {b}',
    axesLead: '分项领先：{a} 在 {ax} 领先；{b} 在 {bx} 领先。',
    judge: '综合判断：{w} 凭借 {ax} 占优；{l} 需依靠特定剧情、装备或形态口径才可能反超。',
    judgeTie: '综合判断：双方处于同一层级，按现有设定难分高下；胜负取决于具体剧情口径、临场条件与形态选择。',
    hax: '「规则/现实」维度差距较大，hax / 权能可能在实战中颠覆纯数值排序，需结合具体剧情口径判断。',
    hax2: '双方规则权能差距不大，数值对比参考性相对更高。',
    winRateTitle: '估算胜率与胜负条件',
    winRateLine: '估算胜率：{a} {pa}% ：{pb}% {b}',
    condWin: '{n} 更可能获胜的情况：{cond}',
    condLose: '{n} 更可能获胜的情况：{cond}',
    favSetting: '{n}（{ver}）：核心手段为「{feats}」。正面交手、完整发挥这套能力时，在{sc}上保持主动；只要不落入对方的克制领域、不被拖入长期消耗、也未被其规则权能先手，胜面更大。',
    undSetting: '{n}（{ver}）：可凭借「{feats}」反制。要翻盘需在{sc}下出手，利用准备时间、主场/场地、特定装备、偷袭或触发规则级克制；只有出现对手失误、或版本/剧情口径偏向己方时才可能反超。短板：{wk}。',
    tieCond: '双方处于同一层级，上述两种取胜路径都成立，差距不足以稳定判出高下。',
    weakDefault: '自身在剧情中的上限与短板',
    aiDeep: '🤖 交给 AI 深度分析',
    aiDeepHint: '以上为本站按角色设定做的推演；点下方按钮可把双方完整设定带入 AI 对话，得到更细的取胜条件与胜率研判。',
    rateCaveat: '胜率是按设定层级、六维分项与倍率估算的参考值，会随版本形态、剧情口径与临场条件变化，不代表剧情必然结果。',
    cmpNote: '注：本站为纯静态页面，本地判定由角色设定推演，AI 研判为可选服务端生成。倍率以「普通人=1」为锚点，按梯队指数级放大；T0 本源层不封顶记为 ∞。分项为 0–100 相对评级，仅供同口径参考，不代表实战必胜。影视 / 漫画战绩请以上述外部检索为准。',
    noMatch: '没有匹配的角色',
    genLoading: 'AI 正在检索网上资料并生成实力信息卡…',
    genFail: 'AI 暂时未能生成档案，可先以中立基准带入对比。',
    genReal: '已识别为已有角色',
    genAbstract: '创意生成角色',
    addBoard: '➕ 加入排行榜',
    addedBoard: '已加入排行榜',
    genSources: '检索到的资料',
    genRetry: '🔄 重新生成',
    confLow: '设定依据不足，档位为参考推断',
    genBio: 'AI 生成档案',
    addedToast: '已把「{n}」加入排行榜，按梯队归入对应档位',
  mergedToast: '「{n}」已在榜，已合并为同一条记录，不再新增重复行',
    genAbstractAdd: '作为创意角色加入',
    moves: '招式 / 绝招',
    edit: '✏ 编辑',
    newChar: '➕ 新建角色',
    editTitle: '编辑角色档案',
    newTitle: '新建角色',
    fName: '名称', fSystem: '体系 / 归属', fVersion: '形态 / 版本', fTier: '梯队',
    fAbility: '定位与核心手段', fPeer: '对位参考', fNote: '备注', fBio: '背景故事',
    fPowers: '核心手段（每行一条）', fMoves: '招式 / 绝招（每行一条）', fWiki: 'Wiki 链接', fAvatar: '头像图片 URL',
    fAxes: '六维（0–100）', fTotal: '战力倍率（普通人=1）', fUncapped: '不封顶（∞）',
    saveOverride: '覆盖保存', saveVariant: '另存为同人角色', restoreDefault: '还原默认设定',
    deleteChar: '删除角色', save: '保存', cancel: '取消',
    delConfirm: '确定删除该角色？内置角色删除后仅在本机隐藏，可还原。',
    customBadge: '本机自定义', variantSuffix: '（同人）', restoreToast: '已还原为默认设定',
    addToast: '已保存新角色', editToast: '角色信息已更新', builtinTag: '内置档案'
  },
  en: {
    title: 'Multiverse Power Rankings',
    sub: 'Cross-franchise power comparison (Marvel · DC · Anime · Mythology · Transformers · Games/Film) — reference ranking',
    compare: '⚔ Versus',
    searchPh: 'Search character / franchise…',
    allTiers: 'All tiers',
    allSystems: 'All franchises',
    total: '{n} characters',
    background: 'Background',
    abilities: 'Abilities',
  peakSource: 'Peak source',
    source: 'Source / Comics',
    media: 'Film / Anime / Game',
    peer: 'Peer',
    rank: 'Rank',
    note: 'Notes',
    related: 'Related characters',
    figure: 'Figure',
    totalPower: 'Power multiplier',
    powerUnit: '≈ equivalents of an adult civilian',
    powerCivilian: '≈ equivalent to {n} ordinary civilians',
    uncapped: 'Beyond measurable (∞)',
    cmpRatio: '≈ {n}× multiplier',
    settingCompare: 'Setting check: {a} has “{aAb}”; {b} has “{bAb}”. {assump}',
    assumption: 'Assuming an on-par head-on clash with peak forms/gear as listed, judged by setting tier and axes only, without plot-specific luck.',
    headToHead: 'Head-to-head by axis',
    process: 'Comparison process & verdict',
    external: 'Verify feats / canon (external):',
    google: '🔍 Google search',
    baidu: '🔍 Baidu search',
    aiHead: 'AI Deep Read',
    aiLoading: 'Generating AI analysis…',
    aiUnconfigured: 'AI read key is not configured; use the external buttons below to bring both profiles into an AI chat.',
    aiFail: 'AI read unavailable; use the external search below.',
    quotaLabel: 'Groq quota',
    quotaLeft: '{n}/{m} left',
    modelTag: '{p} · {m}',
    quotaUnknown: 'quota unknown',
    aiNote: 'Generated from this site’s profiles and setting anchors; reference only, not a canon outcome.',
    srcHead: 'Reference sources (supplementary)',
    home: '🏠 Home',
    backTop: '⬆ Top',
    version: '{v}',
    gemini: '🤖 Ask Gemini',
    wishlist: 'Wishlist',
    notIn: 'Not in the current ranking yet',
    notInPrompt: '“{n}” is not in the current ranking. Add it as a provisional character to your wishlist, or bring it straight into a versus comparison.',
    compareNow: '⚔ Compare now',
    tempSystem: 'Custom',
    tempVersion: 'Custom setting',
    tempNote: 'Provisional: settings and tier are TBD; compared using neutral baseline values.',
    tierTemp: 'The provisional character is unranked; the comparison uses a neutral baseline.',
    addWish: 'Add to wishlist',
    addedWish: 'Already in wishlist',
    close: 'Close',
    wishToast: 'Added “{n}” to your wishlist',
    wishExist: 'Already in wishlist',
    wiki: '📖 Wiki',
    toCompare: '⚔ Compare in Versus',
    toCompareA: '⚔ Add to side A',
    toCompareB: '⚔ Add to side B',
    pickChar: '— Pick a character —',
    cmpTitle: 'Versus Simulation',
    randomCmp: '🎲 Random battle',
    rosterFull: 'Up to 5 fighters per side',
    addChar: 'Add to this side',
    removeChar: 'Remove',
    rosterA: 'Side A',
    rosterB: 'Side B',
    mode1v1: '1v1 Duel',
    modeTeam: 'Team battle ({nA} vs {nB})',
    aggLabel: 'Roster aggregate (avg axes · total multiplier)',
    compScore: 'Composite estimate',
    bondTag: 'Team bond',
    counterTag: 'Counter',
    synergyPct: 'Bond synergy +{p}%',
    teamSynergy: 'Composition & synergy',
    teamPossibilities: 'Multiple possible outcomes',
    teamHint: 'Add more characters to either side for 1v1, Nv1, 1vN or NvN battles.',
    legend: 'Anchors: civilian 1 · peak human 3 · elite 100 · hero 1k · planetary 100k · cosmic 100M · origin ∞',
    guideTitle: 'Six-axis rating guide',
    guideIntro: 'The six axes are relative 0–100 ratings (a separate scale from the “power multiplier” above, which anchors a civilian at 1). Axis scores are for like-for-like comparison only and do not guarantee a win; each value keeps one decimal.',
    guideAnchorTitle: 'Scale anchors (0–100)',
    guideAnchor: '10 pure civilian / unarmed fodder · 18 peak human / low-tier · 30 regular hero · 44 hero ceiling · 54 planetary powerhouse · 66 top-of-a-universe · 76 near-omnipotent · 84 cosmic entity · 92 tribunal-level · 96–100 origin / omnipotent (0 = no ability in this axis, 100 = theoretical ceiling)',
    guideSub: 'Within-tier split (upper / mid / lower, per-axis)',
    guideSubBody: 'Strength / Speed / Durability follow physique, age, training and recovery; Energy follows ranged output; Skill follows experience and tactics; Reality follows hax tier and causal interference. A single character’s six axes can differ; they are not flattened to one total. Civilian baseline: 5 weak/elderly/child · 10 average adult · 13 fit · 18 trained fighter.',
    guideAxesTitle: 'Axis definitions',
    guideOpen: 'Show six-axis guide',
    guideClose: 'Hide six-axis guide',
    cmpVerdict: 'takes the edge',
    cmpTie: 'Overall tie',
    cmpGap: 'gap {n}',
    cmpTie2: 'tie',
    tierNoteSame: 'Both are in the same tier band',
    tierNoteAbove: '{a} tier is above {b}',
    axesLead: 'Axis lead: {a} leads in {ax}; {b} leads in {bx}.',
    judge: 'Verdict: {w} takes the edge on {ax}; {l} would need a specific story, item or form to overturn it.',
    judgeTie: 'Verdict: both sit at the same level; by current settings it is too close to call — the outcome depends on story context, conditions and form.',
    hax: 'The Reality/Hax gap is large; hax / authority may overturn raw numbers in canon and must be judged per storyline.',
    hax2: 'Reality/hax levels are close; the numeric comparison is more reliable.',
    winRateTitle: 'Estimated win rate & conditions',
    winRateLine: 'Estimated win rate: {a} {pa}% : {pb}% {b}',
    condWin: 'Path where {n} is more likely to win: {cond}',
    condLose: 'Path where {n} is more likely to win: {cond}',
    favSetting: '{n} ({ver}): core toolkit is “{feats}”. At full output in a head-on clash they stay active on {sc}; as long as they avoid the opponent’s counter matchup, a long grind, or being preempted by reality/hax, they are favored.',
    undSetting: '{n} ({ver}): they can counter via “{feats}”. A comeback needs {sc}: prep time, home field, a specific item, an ambush or a plot-level counter; an overturn is realistic only on the opponent’s slip-up or a version/context favoring them. Weakness: {wk}.',
    tieCond: 'Both are at the same level; both paths hold, and the gap is too small to call consistently.',
    weakDefault: 'their in-story limits and weaknesses',
    aiDeep: '🤖 Ask an AI for a deep read',
    aiDeepHint: 'The local verdict is a setting-based inference; open the buttons below to paste both full profiles into an AI chat for a finer read on conditions and win rate.',
    rateCaveat: 'The rate is an estimate from setting tier, axes and multiplier; it shifts with version/form, storyline context and in-fight conditions, and is not a guaranteed canon outcome.',
    cmpNote: 'Note: this is a static site; the local verdict is a setting-based inference and the AI read is an optional server-side generation. The multiplier is anchored to “civilian = 1” and grows exponentially by tier; T0 origin-tier is uncapped (∞). Axes are 0–100 relative ratings. Reference only, not a guaranteed win. Check external sources for feats.',
    noMatch: 'No matching character',
    genLoading: 'AI is searching the web and generating a profile…',
    genFail: 'The AI could not build a profile right now; you can still compare with a neutral baseline.',
    genReal: 'Existing character',
    genAbstract: 'Original concept',
    addBoard: '➕ Add to ranking',
    addedBoard: 'Added to ranking',
    genSources: 'Sources',
    genRetry: '🔄 Regenerate',
    confLow: 'Thin evidence; tier is a reference estimate',
    genBio: 'AI-generated profile',
    addedToast: 'Added “{n}” to the ranking in its tier band',
  mergedToast: '“{n}” is already ranked — merged into the existing entry, no duplicate added',
    genAbstractAdd: 'Add as original concept',
    moves: 'Signature moves / ultimates',
    edit: '✏ Edit',
    newChar: '➕ New character',
    editTitle: 'Edit profile',
    newTitle: 'New character',
    fName: 'Name', fSystem: 'Franchise', fVersion: 'Form / version', fTier: 'Tier',
    fAbility: 'Positioning & core toolkit', fPeer: 'Peer reference', fNote: 'Notes', fBio: 'Background',
    fPowers: 'Core means (one per line)', fMoves: 'Signature moves / ultimates (one per line)', fWiki: 'Wiki link', fAvatar: 'Avatar image URL',
    fAxes: 'Six axes (0–100)', fTotal: 'Multiplier (civilian = 1)', fUncapped: 'Uncapped (∞)',
    saveOverride: 'Overwrite save', saveVariant: 'Save as variant', restoreDefault: 'Restore default',
    deleteChar: 'Delete', save: 'Save', cancel: 'Cancel',
    delConfirm: 'Delete this character? Built-in characters are hidden locally only and can be restored.',
    customBadge: 'Local custom', variantSuffix: ' (variant)', restoreToast: 'Restored to default profile',
    addToast: 'New character saved', editToast: 'Profile updated', builtinTag: 'Built-in'
  }
};

let lang = localStorage.getItem('mr_lang') || 'zh';
if (!I18N[lang]) lang = 'zh';
const SYSTEM_EN={"中国神话": "Chinese Mythology", "中国神话(儒教/封神)": "Chinese Mythology (Confucianism / Fengshen)", "中国神话(封神)": "Chinese Mythology (Fengshen)", "中国神话(封神小说)": "Chinese Mythology (Fengshen novel)", "中国神话(小说)": "Chinese Mythology (novel)", "中国神话(西游)": "Chinese Mythology (Journey to the West)", "中国神话(西游/佛教)": "Chinese Mythology (Journey to the West / Buddhism)", "中国神话(西游/道教)": "Chinese Mythology (Journey to the West / Daoism)", "中国神话(道教)": "Chinese Mythology (Daoism)", "国漫(仙逆)": "Chinese Manhua (Xian Ni)", "国漫(凡人修仙传)": "Chinese Manhua (A Record of a Mortal's Journey)", "国漫(吞噬星空)": "Chinese Manhua (Swallowed Star)", "国漫(完美世界)": "Chinese Manhua (Perfect World)", "国漫(斗破苍穹)": "Chinese Manhua (Battle Through the Heavens)", "国漫(斗罗大陆)": "Chinese Manhua (Soul Land)", "国漫(星辰变)": "Chinese Manhua (Stellar Transformations)", "国漫(武庚纪)": "Chinese Manhua (Wu Geng Ji)", "国漫(聚宝仙盆)": "Chinese Manhua (Treasure Basin)", "国漫(遮天)": "Chinese Manhua (Shrouding the Heavens)", "日漫": "Japanese Manga", "日漫(Bleach)": "Japanese Manga (Bleach)", "日漫(HxH)": "Japanese Manga (Hunter x Hunter)", "日漫(H×H)": "Japanese Manga (Hunter x Hunter)", "日漫(JoJo)": "Japanese Manga (JoJo)", "日漫(JoJo 游戏)": "Japanese Manga (JoJo game)", "日漫(Mob Psycho)": "Japanese Manga (Mob Psycho 100)", "日漫(Naruto)": "Japanese Manga (Naruto)", "日漫(Overlord)": "Japanese Manga (Overlord)", "日漫(一拳超人)": "Japanese Manga (One Punch Man)", "日漫(史莱姆)": "Japanese Manga (Slime)", "日漫(咒术回战)": "Japanese Manga (Jujutsu Kaisen)", "日漫(天元突破)": "Japanese Manga (Gurren Lagann)", "日漫(妖尾)": "Japanese Manga (Fairy Tail)", "日漫(小圆)": "Japanese Manga (Madoka)", "日漫(小圆叛逆)": "Japanese Manga (Madoka: Rebellion)", "日漫(恶魔高校)": "Japanese Manga (High School DxD)", "日漫(我的英雄学院)": "Japanese Manga (My Hero Academia)", "日漫(海猫)": "Japanese Manga (Umineko)", "日漫(海贼王)": "Japanese Manga (One Piece)", "日漫(鬼灭)": "Japanese Manga (Demon Slayer)", "日漫(魔王学院)": "Japanese Manga (Misfit of Demon King Academy)", "日漫(龙珠)": "Japanese Manga (Dragon Ball)", "日漫(龙珠超)": "Japanese Manga (Dragon Ball Super)", "变形金刚": "Transformers", "原创概念": "Original Concept"};
function sysName(v){
  if(lang!=='en'||!v) return v;
  if(SYSTEM_EN[v]) return SYSTEM_EN[v];
  return v.replace(/^中国神话/, 'Chinese Mythology').replace(/^国漫/, 'Chinese Manhua')
          .replace(/^日漫/, 'Japanese Manga').replace(/^变形金刚/, 'Transformers').replace(/^原创概念/, 'Original Concept');
}
function t(key, vars) {
  let s = (I18N[lang][key] || I18N.zh[key] || key);
  if (vars) Object.keys(vars).forEach(k => { s = s.replace('{' + k + '}', vars[k]); });
  return s;
}

const TIER_ORDER = ['T0','T1','T2','T2.5','T3','T4','T5','T6','T7'];
const TIER_DESC = {
  zh: { T0:'叙事/本源层', T1:'宇宙级 / 法庭级', T2:'宇宙实体 / 顶级概念', 'T2.5':'亚全能 / 改写现实', T3:'单体宇宙顶级', T4:'行星·强者级', T5:'英雄天花板', T6:'常规英雄 / 中坚', T7:'杂兵 / 低层' },
  en: { T0:'Narrative / Origin', T1:'Cosmic / Tribunal', T2:'Cosmic entity / concept', 'T2.5':'Near-omnipotent / reality warp', T3:'Top of a universe', T4:'Planetary powerhouse', T5:'Hero ceiling', T6:'Regular hero / mid-tier', T7:'Fodder / low-tier' }
};
const AXES = [
  ['pow','力量','物理蛮力与力量级；按体格、训练与爆发上限倾斜','Strength','Raw strength; tilts with physique, training and burst limit'],
  ['spe','速度','移动 / 反应速度；按极速、机动与反应倾斜','Speed','Movement / reaction; tilts with top speed, agility and reflexes'],
  ['dur','耐久','耐久与恢复；按抗打击、防御与再生倾斜','Durability','Durability; tilts with resilience, defense and regeneration'],
  ['enr','能量','能量输出与远程投射；按量级与射程倾斜','Energy','Energy projection; tilts with output scale and range'],
  ['int','技巧','战斗技巧与策略；按经验、招式与智谋倾斜','Skill','Combat skill & tactics; tilts with experience, moves and strategy'],
  ['real','规则/现实','规则权能 / 现实改写；按权能层级与因果干涉倾斜','Reality','Hax / reality warping; tilts with hax tier and causal reach']
];

function uniq(arr){return [...new Set(arr)].filter(Boolean).sort();}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
const tempChars=new Map();   // 未生成档案时的中立基准临时角色
const genChars=new Map();    // AI 已生成、尚未加入排行榜的档案
let genPending=null;         // { term, reqId } 当前正在生成的检索词
let genError=null;           // 上次生成失败的检索词

// 本地持久化：用户主动加入排行榜的自定义角色（静态站无法回写 data.js，存 localStorage）
const BUILTIN = JSON.parse(JSON.stringify(RANK_DATA));
function normName(v){return String(v||'').toLowerCase().replace(/[\s\u00b7\u30fb\-_/\\()（）\[\]【】,，.。'’"“”]+/g,'');}
const ALIAS_MAP=(()=>{
  const m=new Map();
  BUILTIN.forEach(b=>{ [b.name,...(b.aka||[])].forEach(k=>{const n=normName(k); if(n&&!m.has(n)) m.set(n,b.name);}); });
  return m;
})();
function canonicalName(v){ return ALIAS_MAP.get(normName(v))||null; }
function loadCustom(){
  try{ return JSON.parse(localStorage.getItem('mr_custom')||'[]'); }catch(e){ return []; }
}
function saveCustom(list){ localStorage.setItem('mr_custom', JSON.stringify(list)); }
function loadOver(){ try{ return JSON.parse(localStorage.getItem('mr_overrides')||'{}'); }catch(e){ return {}; } }
function saveOver(o){ localStorage.setItem('mr_overrides', JSON.stringify(o)); }
function loadHidden(){ try{ return JSON.parse(localStorage.getItem('mr_hidden')||'[]'); }catch(e){ return []; } }
function saveHidden(h){ localStorage.setItem('mr_hidden', JSON.stringify(h)); }
(function loadCustomDedup(){
  const raw=loadCustom(), seen=new Set();
  BUILTIN.forEach(b=>{ seen.add(normName(b.name)); (b.aka||[]).forEach(a=>seen.add(normName(a))); });
  const kept=[];
  raw.forEach(r=>{
    if(!r||!r.name) return;
    const k=normName(r.name);
    if(!k||seen.has(k)) return;
    seen.add(k); kept.push(r); RANK_DATA.push(r);
  });
  if(kept.length!==raw.length) saveCustom(kept);
})();

function isBuiltin(name){ return BUILTIN.some(b=>b.name===name); }
function getRecord(name){ return RANK_DATA.find(r=>r.name===name); }
function applyOverrides(){
  const ov=loadOver();
  RANK_DATA.forEach(r=>{ if(ov[r.name]) Object.assign(r, JSON.parse(JSON.stringify(ov[r.name]))); });
}
applyOverrides();

function persistRecord(rec, isNew){
  rec.rank = rec.rank || '';
  if(!TIER_ORDER.includes(rec.tier)) rec.tier='T7';
  if(isNew){
    RANK_DATA.push(rec);
    const custom=loadCustom(); custom.push(rec); saveCustom(custom);
  } else {
    const idx=RANK_DATA.findIndex(r=>r.name===rec.name);
    if(idx>=0) RANK_DATA[idx]=rec;
    if(isBuiltin(rec.name)){
      const ov=loadOver(); ov[rec.name]=rec; saveOver(ov);
    } else {
      const custom=loadCustom(); const ci=custom.findIndex(c=>c.name===rec.name);
      if(ci>=0){ custom[ci]=rec; saveCustom(custom); } else { custom.push(rec); saveCustom(custom); }
    }
  }
}
function deleteRecord(name){
  RANK_DATA.splice(RANK_DATA.findIndex(r=>r.name===name),1);
  const custom=loadCustom().filter(c=>c.name!==name); saveCustom(custom);
  const ov=loadOver(); delete ov[name]; saveOver(ov);
  if(isBuiltin(name)){ const hid=loadHidden(); if(!hid.includes(name)){hid.push(name);saveHidden(hid);} if(!HIDDEN.includes(name)) HIDDEN.push(name); }
}
function restoreRecord(name){
  const ov=loadOver(); delete ov[name]; saveOver(ov);
  const hid=loadHidden().filter(n=>n!==name); saveHidden(hid); HIDDEN=hid;
  const base=BUILTIN.find(b=>b.name===name);
  if(base){
    const fresh=JSON.parse(JSON.stringify(base));
    const idx=RANK_DATA.findIndex(r=>r.name===name);
    if(idx>=0) RANK_DATA[idx]=fresh; else RANK_DATA.push(fresh);
  }
}

function ensureTemp(name){
  if(!RANK_DATA.find(r=>r.name===name) && !genChars.has(name) && !tempChars.has(name)){
    tempChars.set(name,{
      tier:'—',rank:'—',name,system:t('tempSystem'),version:t('tempVersion'),
      ability:t('tempNote'),peer:'',note:'',rels:[],missingRels:[],story:'',
      comics:[],films:[],powers:[],wiki:'',
      score:{pow:50,spe:50,dur:50,enr:50,int:50,real:50,total:3,uncapped:false}
    });
  }
  return genChars.get(name)||tempChars.get(name);
}
function findByName(n){return RANK_DATA.find(r=>r.name===n)||genChars.get(n)||tempChars.get(n);}
function enName(r){const m=(r.name||'').match(/[A-Za-z][A-Za-z0-9 .'-]*/g);const en=(m||[]).map(x=>x.trim()).filter(x=>x.length>=2).join(' ');return en||r.name;}
function dispName(r){return lang==='en'?enName(r):r.name;}
function fmtNum(v){return v==null?'∞':Number(v).toLocaleString('en-US');}
function fmtPower(r){const sc=r.score||r;return sc.uncapped?'∞':'×'+Number(sc.total).toLocaleString('en-US');}
function fmtAxis(v){return v==null?'–':Number(v).toFixed(1);}
let HIDDEN = loadHidden();
function isHidden(name){ return HIDDEN.includes(name); }
function bust(src){return src?src+(src.includes('?')?'&':'?')+'v=20261229zh':src;}
function avatarHtml(r, cls){
  const src=bust(r.av||'');
  const eager=/cmp-av|modal-av/.test(cls);
  if(src) return `<img class="${cls}" src="${esc(src)}" alt="${esc(dispName(r))}" loading="${eager?'eager':'lazy'}" data-tier="${esc(r.tier||'T7')}" data-name="${esc(dispName(r))}">`;
  const ch=esc((dispName(r)||'?').trim().slice(0,1).toUpperCase());
  return `<div class="${cls} empty" data-tier="${esc(r.tier||'T7')}">${ch}</div>`;
}
function fallbackAvatar(img){
  const tier=img.dataset.tier||'T7', name=img.dataset.name||'?';
  const ch=name.trim().slice(0,1).toUpperCase();
  const div=document.createElement('div');
  div.className=img.className+' empty';
  div.dataset.tier=tier; div.textContent=ch;
  img.replaceWith(div);
}
document.addEventListener('error',e=>{const img=e.target;if(img&&img.tagName==='IMG'&&img.dataset.av!=='skip'){fallbackAvatar(img);img.dataset.av='skip';}},true);

// ---------- 国家 / 出处分组 ----------
const COUNTRY_ORDER = ['中国','美国','日本','原创'];
const COUNTRY_LABEL = {
  zh: { 中国:'中国', 美国:'美国', 日本:'日本', 原创:'原创概念' },
  en: { 中国:'China', 美国:'US', 日本:'Japan', 原创:'Original' }
};
function countryOf(system){
  const v = String(system||'');
  if(/^(国漫|中国神话)/.test(v)) return '中国';
  if(/^(Marvel|DC|变形金刚|Image|TMNT)/.test(v)) return '美国';
  if(/^日漫/.test(v)) return '日本';
  return '原创';
}
function countryLabel(c){ return (COUNTRY_LABEL[lang]||COUNTRY_LABEL.zh)[c] || c; }
function buildCountryOptions(prev){
  while(countryFilter.options.length>1) countryFilter.remove(1);
  COUNTRY_ORDER.filter(c=>RANK_DATA.some(r=>countryOf(r.system)===c)).forEach(c=>{
    const o=document.createElement('option'); o.value=c; o.textContent=countryLabel(c); countryFilter.appendChild(o);
  });
  countryFilter.options[0].textContent = lang==='en' ? 'All origins' : '全部国家';
  if(prev && [...countryFilter.options].some(o=>o.value===prev)) countryFilter.value = prev;
}
function buildSystemOptions(prev){
  const cf = countryFilter.value;
  while(sysFilter.options.length>1) sysFilter.remove(1);
  const systems = uniq(RANK_DATA.filter(r=>!cf||countryOf(r.system)===cf).map(r=>r.system));
  systems.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x;sysFilter.appendChild(o);});
  if(prev && systems.includes(prev)) sysFilter.value = prev;
  else if(cf) sysFilter.value = '';
}
TIER_ORDER.forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;tierFilter.appendChild(o);});

// ordered list for comparison dropdowns / 梯队内序号
let ordered = [];
const seqMap = {};
function rebuildIndex(){
  const prevC = countryFilter.value, prevS = sysFilter.value;
  buildCountryOptions(prevC);
  buildSystemOptions(prevS);
  ordered = RANK_DATA.slice().sort((a,b)=>{
    const ta=TIER_ORDER.indexOf(a.tier), tb=TIER_ORDER.indexOf(b.tier);
    if(ta!==tb) return ta-tb;
    const hasA=a.rank && /^\d/.test(String(a.rank)), hasB=b.rank && /^\d/.test(String(b.rank));
    if(hasA && hasB) return (parseInt(a.rank)||0)-(parseInt(b.rank)||0);
    if(hasA) return -1;
    if(hasB) return 1;
    const taT=a.score.uncapped?Infinity:Number(a.score.total)||0;
    const tbT=b.score.uncapped?Infinity:Number(b.score.total)||0;
    return tbT-taT;
  });
  Object.keys(seqMap).forEach(k=>delete seqMap[k]);
  TIER_ORDER.forEach(t=>{
    ordered.filter(r=>r.tier===t).forEach((r,i)=>{seqMap[r.name]=i+1;});
  });
}
rebuildIndex();

function axisLabel(k){const a=AXES.find(x=>x[0]===k);return lang==='en'?a[3]:a[1];}
function axisReason(k){const a=AXES.find(x=>x[0]===k);return lang==='en'?a[4]:a[2];}

let openGuide = localStorage.getItem('mr_guide')!=='0';
function renderGuide(){
  const body=document.getElementById('axisGuideBody');
  const defs=AXES.map(([k,label,,enL])=>{
    const l=lang==='en'?enL:label;
    const r=axisReason(k);
    return `<li><span class="g-axis-name">${esc(l)}</span> — ${esc(r)}</li>`;
  }).join('');
  body.innerHTML=`
    <p class="guide-intro">${esc(t('guideIntro'))}</p>
    <div class="guide-block"><div class="guide-sub">${esc(t('guideAnchorTitle'))}</div><div class="guide-anchors">${esc(t('guideAnchor'))}</div></div>
    <div class="guide-block"><div class="guide-sub">${esc(t('guideSub'))}</div><div class="guide-anchors">${esc(t('guideSubBody'))}</div></div>
    <div class="guide-block"><div class="guide-sub">${esc(t('guideAxesTitle'))}</div><ul class="guide-axes">${defs}</ul></div>`;
  const btn=document.getElementById('axisGuideToggle');
  btn.textContent=openGuide?t('guideClose'):t('guideOpen');
  btn.setAttribute('aria-expanded',String(openGuide));
  body.classList.toggle('hidden',!openGuide);
}

function axisBars(score){
  return AXES.map(([k,label,,enL])=>{
    const v=score[k]||0;
    return `<div class="bar-row"><span class="bar-label">${lang==='en'?enL:label}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${v}%"></span></span>
      <span class="bar-val">${fmtAxis(v)}</span></div>`;
  }).join('');
}

function scoreLine(r){
  if(r.score.uncapped) return `<div class="score-line"><span class="score-total">${t('totalPower')} <b>${t('uncapped')}</b></span></div>`;
  const mult=Number(r.score.total).toLocaleString('en-US');
  const sub=`<span class="score-sub">${t('powerCivilian',{n:mult})}</span>`;
  return `<div class="score-line"><span class="score-total">${t('totalPower')} <b>${fmtPower(r)}</b></span> ${sub}</div>`;
}

function render(){
  const q=search.value.trim().toLowerCase(), tf=tierFilter.value, sf=sysFilter.value, cf=countryFilter.value;
  const rows=RANK_DATA.filter(r=>{
    if(isHidden(r.name)) return false;
    if(tf && r.tier!==tf) return false;
    if(cf && countryOf(r.system)!==cf) return false;
    if(sf && r.system!==sf) return false;
    if(q){const hay=(r.name+' '+(r.aka||[]).join(' ')+' '+r.system+' '+r.version+' '+r.ability).toLowerCase();if(!hay.includes(q))return false;}
    return true;
  });
  count.textContent=t('total',{n:rows.length});
  board.innerHTML='';
  TIER_ORDER.forEach(tier=>{
    const list=rows.filter(r=>r.tier===tier);
    if(!list.length) return;
    const sec=document.createElement('section');
    sec.className='tier tier-'+tier.replace('.','\\.');
    const head=document.createElement('div'); head.className='tier-head';
    head.innerHTML=`<h2>${tier}</h2><span class="desc">${TIER_DESC[lang][tier]||''}</span>`;
    sec.appendChild(head);
    const grid=document.createElement('div'); grid.className='grid';
    list.forEach(r=>{
      const card=document.createElement('article'); card.className='card';
      card.dataset.name=r.name;
      const av=avatarHtml(r,'av');
      const ty=r.ty?`<div class="toyline"><img src="${r.ty}" alt="figure" loading="lazy"><span>${t('figure')}</span></div>`:'';
      card.innerHTML=`${av}
        <div class="body">
          <div class="name">${esc(dispName(r))}</div>
          <div class="badges"><span class="badge sys">${esc(sysName(r.system))}</span><span class="badge seq">#${seqMap[r.name]}</span><span class="badge">${esc(r.version)}</span>${r.src?`<span class="badge src">${esc(r.src)}</span>`:''}</div>
          ${scoreLine(r)}
          <p class="ability">${esc(r.ability)}</p>
          ${ty}
        </div>`;
      card.addEventListener('click',()=>openDetail(r.name));
      grid.appendChild(card);
    });
    sec.appendChild(grid); board.appendChild(sec);
  });
  if(!board.children.length){
    if(q){
      const term=search.value.trim();
      if(genChars.has(term)){ renderGenCard(term, genChars.get(term)); }
      else if(genPending && genPending.term===term){ renderGenLoading(term); }
      else if(genError===term){ renderGenFail(term); }
      else { scheduleGenerate(term); renderGenLoading(term); }
    } else {
      board.innerHTML=`<div class="empty">${t('noMatch')}</div>`;
    }
  }
}

// ---------- AI 生成档案（未命中检索词） ----------
let genTimer=null, genReq=0;
function renderGenLoading(term){
  board.innerHTML=`<div class="empty unmatched"><div class="modal-name">${esc(term)}</div><p class="web-empty">${esc(t('genLoading'))}</p></div>`;
}
function renderGenFail(term){
  board.innerHTML=`<div class="empty unmatched">
    <div class="modal-name">${esc(term)}</div>
    <p>${esc(t('genFail'))}</p>
    <div class="modal-actions">
      <button id="genRetry" class="btn" type="button">${t('genRetry')}</button>
      <button id="unCmp" class="btn" type="button">${t('compareNow')}</button>
    </div></div>`;
  document.getElementById('genRetry').addEventListener('click',()=>generateProfile(term));
  document.getElementById('unCmp').addEventListener('click',()=>{ensureTemp(term);openCompare(term);});
}
function renderGenCard(term, r){
  const kindBadge = r.kind==='abstract' ? t('genAbstract') : t('genReal');
  const confNote = r.confidence==='low' ? `<div class="gen-conf">${esc(t('confLow'))}</div>` : '';
  const sources=(r._sources||[]).map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`).join('');
  const srcBlock=sources?`<div class="modal-section"><b>${t('genSources')}</b><ul class="media-list">${sources}</ul></div>`:'';
  const powers=(r.powers&&r.powers.length)?`<ul class="media-list">${r.powers.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  const moves=(r.moves&&r.moves.length)?`<ul class="media-list moves-list">${r.moves.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  const addLabel = r.kind==='abstract' ? t('genAbstractAdd') : t('addBoard');
  board.innerHTML=`<div class="unmatched gen-card">
    <div class="gen-head">
      ${avatarHtml(r,'modal-av')}
      <div>
        <div class="modal-name">${esc(dispName(r))}</div>
        <div class="badges">
          <span class="badge sys">${esc(sysName(r.system))}</span>
          <span class="badge">${esc(r.version)}</span>
          <span class="badge seq">${esc(r.tier)}</span>
          <span class="badge">${esc(kindBadge)}</span>
        </div>
        ${confNote}
      </div>
    </div>
    ${scoreLine(r)}
    <div class="modal-score gen-bars">${axisBars(r.score)}</div>
    <div class="modal-section"><b>${t('genBio')}</b><p>${esc(r.ability)}</p>${powers}${moves}</div>
    ${r.bio?`<div class="modal-section"><b>${t('background')}</b><div class="bio">${bioParagraphs(r)}</div></div>`:''}
    ${srcBlock}
    <div class="modal-actions">
      <button id="genAdd" class="btn btn-primary" type="button">${addLabel}</button>
      <button id="genCmp" class="btn" type="button">${t('compareNow')}</button>
    </div>
  </div>`;
  document.getElementById('genAdd').addEventListener('click',()=>addToBoard(term));
  document.getElementById('genCmp').addEventListener('click',()=>{ensureTemp(term);openCompare(term);});
}

function scheduleGenerate(term){
  clearTimeout(genTimer);
  genTimer=setTimeout(()=>generateProfile(term),450);
}
async function generateProfile(term){
  const t=term.toLowerCase();
  if(RANK_DATA.find(r=>normName(r.name)===normName(term) || (r.aka||[]).some(a=>normName(a)===normName(term)))) return;
  const reqId=++genReq;
  genPending={term,reqId}; genError=null;
  renderGenLoading(term);
  try{
    const g=await fetch('/api/character',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({name:term,lang})});
    const j=await g.json().catch(()=>({error:'bad_json'}));
    if(reqId!==genReq) return;
    if(!g.ok){ genPending=null; genError=term; render(); return; }
    const rec=j.profile||{}; rec._sources=j.sources||[];
    genChars.set(term,rec);
    genPending=null; genError=null;
    render();
  }catch(e){
    if(reqId!==genReq) return;
    genPending=null; genError=term; render();
  }
}
function addToBoard(term){
  const rec=genChars.get(term); if(!rec) return;
  const cleanRec=Object.assign({},rec);
  delete cleanRec._sources;
  cleanRec.rank='';
  if(!TIER_ORDER.includes(cleanRec.tier)) cleanRec.tier='T7';
  const canon=canonicalName(cleanRec.name)||canonicalName(term);
  if(canon){
    genChars.delete(term);
    rebuildIndex(); render();
    showToast(t('mergedToast',{n:canon}));
    openDetail(canon);
    return;
  }
  RANK_DATA.push(cleanRec);
  const custom=loadCustom(); custom.push(cleanRec); saveCustom(custom);
  genChars.delete(term);
  rebuildIndex(); fillOptions(cmpA); fillOptions(cmpB);
  showToast(t('addedToast',{n:term}));
  render();
}

// ---------- Detail modal ----------
function relChip(name, matched){
  const el=document.createElement('button');
  el.className='chip '+(matched?'chip-link':'chip-add');
  el.type='button';
  el.textContent=matched?name:'＋ '+name;
  if(matched){el.addEventListener('click',()=>openDetail(name));}
  else{el.addEventListener('click',()=>openAddPrompt(name));}
  return el;
}

const enPending={};
let curDetail=null;
function enCacheRead(){ try{ return JSON.parse(localStorage.getItem('mr_en_cache')||'{}'); }catch(e){ return {}; } }
async function ensureEn(r){
  if(lang!=='en' || typeof EN_TEXT==='undefined') return;
  if(EN_TEXT[r.name] || enPending[r.name]) return;
  const cache=enCacheRead();
  if(cache[r.name]){ EN_TEXT[r.name]=cache[r.name]; if(curDetail===r.name) openDetail(r.name); return; }
  enPending[r.name]=1;
  try{
    const g=await fetch('/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({items:[{name:r.name,version:r.version||'',ability:r.ability||'',note:r.note||'',bio:r.bio||r.story||''}]})});
    if(g.ok){
      const j=await g.json().catch(()=>({}));
      const tr=(j.items||[])[0];
      if(tr && (tr.ability||tr.bio)){
        EN_TEXT[r.name]=tr; const c=enCacheRead(); c[r.name]=tr;
        try{ localStorage.setItem('mr_en_cache',JSON.stringify(c)); }catch(e){}
        if(curDetail===r.name) openDetail(r.name);
      }
    }
  }catch(e){}
  delete enPending[r.name];
}
function enText(r){
  return (lang==='en' && typeof EN_TEXT!=='undefined' && EN_TEXT[r.name]) ? EN_TEXT[r.name] : null;
}
function bioParagraphs(r){
  const _et=enText(r);
  const bio=_et?( _et.bio||_et.ability||'' ):(r.bio||r.story||r.ability||'');
  return bio.split(/(?<=。)/).map(x=>x.trim()).filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join('');
}

function openDetail(name){
  const r=findByName(name); if(!r) return;
  curDetail=name;
  ensureEn(r);
  const seq=seqMap[name]||'-';
  const av=avatarHtml(r,'modal-av');
  const ty=r.ty?`<div class="meta"><b>${t('figure')}：</b><img class="toy-mini" src="${r.ty}" alt="figure"></div>`:'';
  const rels=(r.rels||[]).map(n=>relChip(n,true));
  const miss=(r.missingRels||[]).map(n=>relChip(n,false));
  const comics=(r.comics||[]).length?`<div class="modal-section"><b>${t('source')}</b><ul class="media-list">${r.comics.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';
  const films=(r.films||[]).length?`<div class="modal-section"><b>${t('media')}</b><ul class="media-list">${r.films.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';
  const _en=enText(r);
  const _abil=(_en&&_en.ability)?_en.ability:r.ability;
  const powers=(r.powers&&r.powers.length)?`<ul class="media-list">${r.powers.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:(_abil?`<p>${esc(_abil)}</p>`:'—');
  const moves=(r.moves&&r.moves.length)?`<ul class="media-list moves-list">${r.moves.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'';
  const ownTag=isBuiltin(r.name)?t('builtinTag'):t('customBadge');
  const _noteTxt=(lang==='en')?((_en&&_en.note)||''):r.note;
  modalBody.innerHTML=`
    <div class="modal-head">${av}
      <div>
        <div class="modal-name">${esc(dispName(r))}</div>
        <div class="badges"><span class="badge sys">${esc(sysName(r.system))}</span><span class="badge">${esc((_en&&_en.version)||r.version)}</span><span class="badge">${r.tier} · #${seq} · ${t('rank')} ${esc(r.rank)}</span><span class="badge tag-own">${ownTag}</span></div>
        <div class="score-line big"><span class="score-total">${t('totalPower')} <b>${fmtPower(r)}</b></span><span class="score-sub">${r.score.uncapped?t('uncapped'):t('powerCivilian',{n:Number(r.score.total).toLocaleString('en-US')})}</span></div>
        <div class="modal-actions row">
          ${r.wiki?`<a class="btn wiki-btn" href="${esc(r.wiki)}" target="_blank" rel="noopener">${t('wiki')}</a>`:''}
          <button id="cmpFromDetailA" class="btn" type="button">${t('toCompareA')}</button>
          <button id="cmpFromDetailB" class="btn" type="button">${t('toCompareB')}</button>
          <button id="editFromDetail" class="btn btn-ghost" type="button">${t('edit')}</button>
        </div>
      </div>
    </div>
    <div class="modal-score">${axisBars(r.score)}</div>
    ${(lang==='en'&&!_en)?`<div class="gen-conf">Original Chinese setting text — English translation pending for this entry.</div>`:''}
    <div class="modal-section"><b>${t('background')}</b><div class="bio">${bioParagraphs(r)}</div></div>
    <div class="modal-section"><b>${t('abilities')}</b>${powers}</div>
    ${moves?`<div class="modal-section"><b>${t('moves')}</b>${moves}</div>`:''}
    ${comics}
    ${films}
    ${r.src?`<div class="modal-section"><b>${t('peakSource')}</b><p>${esc(r.src)}</p></div>`:''}
    ${r.peer?`<div class="modal-section"><b>${t('peer')}</b><p>${esc(r.peer)}</p></div>`:''}
    ${(_noteTxt)?`<div class="modal-section"><b>${t('note')}</b><p>${esc(_noteTxt)}</p></div>`:''}
    ${ty}
    ${rels.length||miss.length?`<div class="modal-section"><b>${t('related')}</b><div class="chips">${rels.map(c=>c.outerHTML).join('')}${miss.map(c=>c.outerHTML).join('')}</div></div>`:''}
  `;
  modalBody.querySelectorAll('.chip-link').forEach((c,i)=>{const n=r.rels[i];c.addEventListener('click',()=>openDetail(n));});
  let mi=0; modalBody.querySelectorAll('.chip-add').forEach(c=>{const n=r.missingRels[mi++];c.addEventListener('click',()=>openAddPrompt(n));});
  const cmpBtnA=document.getElementById('cmpFromDetailA');
  if(cmpBtnA) cmpBtnA.addEventListener('click',()=>{modal.classList.add('hidden');openCompare(r.name,'a');});
  const cmpBtnB=document.getElementById('cmpFromDetailB');
  if(cmpBtnB) cmpBtnB.addEventListener('click',()=>{modal.classList.add('hidden');openCompare(r.name,'b');});
  const editBtn=document.getElementById('editFromDetail');
  if(editBtn) editBtn.addEventListener('click',()=>openEdit(r.name));
  modal.classList.remove('hidden');
}

// ---------- 编辑 / 新建 / 删除 ----------
function blankRecord(){
  return {
    tier:'T7', rank:'', name:'', system:'', version:'', ability:'', peer:'', note:'',
    av:'', ty:'', story:'', bio:'', rels:[], missingRels:[], comics:[], films:[],
    powers:[], moves:[], wiki:'',
    score:{pow:50,spe:50,dur:50,enr:50,int:50,real:50,total:3,uncapped:false}
  };
}
function splitLines(s){ return String(s||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean); }
function openEdit(name, opts){
  const isNew = !name;
  const src = isNew ? blankRecord() : (findByName(name)||blankRecord());
  const rec = JSON.parse(JSON.stringify(src));
  const builtin = !isNew && isBuiltin(name);
  const tierOpts=TIER_ORDER.map(x=>`<option value="${x}" ${x===rec.tier?'selected':''}>${x}</option>`).join('');
  const ax=rec.score||{};
  const axInput=(k,label)=>`<label class="form-row"><span>${label}</span><input type="number" id="f-${k}" min="0" max="100" step="0.1" value="${ax[k]==null?50:ax[k]}"></label>`;
  modalBody.innerHTML=`
    <div class="modal-head"><div>
      <div class="modal-name">${isNew?t('newTitle'):t('editTitle')}</div>
      <div class="meta">${builtin?t('builtinTag'):t('customBadge')}</div>
    </div></div>
    <div class="edit-form">
      <label class="form-row"><span>${t('fName')}</span><input type="text" id="f-name" value="${esc(rec.name)}"></label>
      <div class="form-grid">
        <label class="form-row"><span>${t('fSystem')}</span><input type="text" id="f-system" value="${esc(rec.system||'')}"></label>
        <label class="form-row"><span>${t('fVersion')}</span><input type="text" id="f-version" value="${esc(rec.version||'')}"></label>
        <label class="form-row"><span>${t('fTier')}</span><select id="f-tier">${tierOpts}</select></label>
      </div>
      <label class="form-row"><span>${t('fAbility')}</span><textarea id="f-ability" rows="2">${esc(rec.ability||'')}</textarea></label>
      <label class="form-row"><span>${t('fBio')}</span><textarea id="f-bio" rows="3">${esc(rec.bio||rec.story||'')}</textarea></label>
      <label class="form-row"><span>${t('fPowers')}</span><textarea id="f-powers" rows="3">${esc((rec.powers||[]).join('\n'))}</textarea></label>
      <label class="form-row"><span>${t('fMoves')}</span><textarea id="f-moves" rows="2">${esc((rec.moves||[]).join('\n'))}</textarea></label>
      <div class="form-grid">
        <label class="form-row"><span>${t('fPeer')}</span><input type="text" id="f-peer" value="${esc(rec.peer||'')}"></label>
        <label class="form-row"><span>${t('fNote')}</span><input type="text" id="f-note" value="${esc(rec.note||'')}"></label>
      </div>
      <div class="form-grid">
        <label class="form-row"><span>${t('fWiki')}</span><input type="text" id="f-wiki" value="${esc(rec.wiki||'')}"></label>
        <label class="form-row"><span>${t('fAvatar')}</span><input type="text" id="f-avatar" value="${esc(rec.av||'')}"></label>
      </div>
      <div class="form-grid axes">
        ${axInput('pow',lang==='en'?'Str':'力量')}
        ${axInput('spe',lang==='en'?'Spd':'速度')}
        ${axInput('dur',lang==='en'?'Dur':'耐久')}
        ${axInput('enr',lang==='en'?'Eng':'能量')}
        ${axInput('int',lang==='en'?'Skl':'技巧')}
        ${axInput('real',lang==='en'?'Ral':'规则')}
      </div>
      <div class="form-grid">
        <label class="form-row"><span>${t('fTotal')}</span><input type="number" id="f-total" min="1" step="1" value="${rec.score.uncapped?'':(rec.score.total==null?'':rec.score.total)}"></label>
        <label class="form-row check"><span>${t('fUncapped')}</span><input type="checkbox" id="f-uncapped" ${rec.score.uncapped?'checked':''}></label>
      </div>
      <div class="modal-actions row">
        ${isNew?`<button id="f-save" class="btn btn-primary" type="button">${t('save')}</button>`:''}
        ${!isNew&&builtin?`<button id="f-override" class="btn btn-primary" type="button">${t('saveOverride')}</button>`:''}
        ${!isNew&&!builtin?`<button id="f-save" class="btn btn-primary" type="button">${t('save')}</button>`:''}
        ${!isNew&&builtin?`<button id="f-variant" class="btn" type="button">${t('saveVariant')}</button>`:''}
        ${!isNew&&builtin?`<button id="f-reset" class="btn btn-ghost" type="button">${t('restoreDefault')}</button>`:''}
        ${!isNew?`<button id="f-delete" class="btn btn-ghost danger" type="button">${t('deleteChar')}</button>`:''}
        <button class="btn btn-ghost" data-close type="button">${t('cancel')}</button>
      </div>
    </div>`;

  const gather=()=>{
    const name=document.getElementById('f-name').value.trim();
    const uncapped=document.getElementById('f-uncapped').checked;
    const axis={};
    ['pow','spe','dur','enr','int','real'].forEach(k=>{ axis[k]=clampAxisNum(document.getElementById('f-'+k).value); });
    let total=Number(document.getElementById('f-total').value);
    if(uncapped) total=null;
    else if(!isFinite(total)||total<=0) total=TIER_TOTAL_ANCHOR[document.getElementById('f-tier').value]||3;
    const out=Object.assign({},rec,{
      name,
      system:document.getElementById('f-system').value.trim(),
      version:document.getElementById('f-version').value.trim(),
      tier:document.getElementById('f-tier').value,
      ability:document.getElementById('f-ability').value.trim(),
      bio:document.getElementById('f-bio').value.trim(),
      powers:splitLines(document.getElementById('f-powers').value),
      moves:splitLines(document.getElementById('f-moves').value),
      peer:document.getElementById('f-peer').value.trim(),
      note:document.getElementById('f-note').value.trim(),
      wiki:document.getElementById('f-wiki').value.trim(),
      av:document.getElementById('f-avatar').value.trim(),
      score:Object.assign(rec.score||{},axis,{total,uncapped:!!uncapped})
    });
    if(!out.story) out.story=out.bio;
    return out;
  };
  const afterSave=(rec2,isNew2)=>{
    rebuildIndex(); fillOptions(cmpA); fillOptions(cmpB); render();
    if(isNew2){ showToast(t('addToast')); } else { showToast(t('editToast')); }
    modal.classList.add('hidden');
    if(!isNew2) openDetail(rec2.name);
  };
  const saveBtn=document.getElementById('f-save');
  if(saveBtn) saveBtn.addEventListener('click',()=>{
    const r=gather(); if(!r.name){showToast(t('fName'));return;}
    persistRecord(r,isNew); afterSave(r,isNew);
  });
  const ovBtn=document.getElementById('f-override');
  if(ovBtn) ovBtn.addEventListener('click',()=>{
    const r=gather(); if(!r.name){showToast(t('fName'));return;}
    persistRecord(r,false); afterSave(r,false);
  });
  const varBtn=document.getElementById('f-variant');
  if(varBtn) varBtn.addEventListener('click',()=>{
    const r=gather(); if(!r.name){showToast(t('fName'));return;}
    if(!/（同人）|\(variant\)/i.test(r.name)) r.name=r.name+t('variantSuffix');
    persistRecord(r,true); afterSave(r,true);
  });
  const resetBtn=document.getElementById('f-reset');
  if(resetBtn) resetBtn.addEventListener('click',()=>{
    restoreRecord(name); rebuildIndex(); fillOptions(cmpA); fillOptions(cmpB); render();
    showToast(t('restoreToast')); modal.classList.add('hidden'); openDetail(name);
  });
  const delBtn=document.getElementById('f-delete');
  if(delBtn) delBtn.addEventListener('click',()=>{
    if(!confirm(t('delConfirm'))) return;
    deleteRecord(name); rebuildIndex(); fillOptions(cmpA); fillOptions(cmpB); render();
    modal.classList.add('hidden');
  });
  modal.classList.remove('hidden');
}

function clampAxisNum(v){ const n=Number(v); if(!isFinite(n)) return 50; return Math.max(0,Math.min(100,Math.round(n*10)/10)); }
const TIER_TOTAL_ANCHOR={T1:1e12,T2:1e10,'T2.5':1e7,T3:1e5,T4:1e3,T5:400,T6:30,T7:3};

function openAddPrompt(name){
  const wish=getWishlist();
  const already=wish.includes(name);
  modalBody.innerHTML=`
    <div class="modal-head"><div class="modal-av empty">?</div>
      <div><div class="modal-name">${esc(name)}</div><div class="meta">${t('notIn')}</div></div>
    </div>
    <div class="modal-section"><p>「${esc(name)}」${t('notIn')}。</p></div>
    <div class="modal-actions">
      <button id="wishAdd" class="btn btn-primary" type="button">${already?t('addedWish'):t('addWish')}</button>
      <button class="btn btn-ghost" data-close type="button">${t('close')}</button>
    </div>`;
  const addBtn=document.getElementById('wishAdd');
  addBtn.addEventListener('click',()=>{
    if(!already){wish.push(name);saveWishlist(wish);showToast(t('wishToast',{n:name}));}
    else showToast(t('wishExist'));
    openAddPrompt(name);
  });
  modal.classList.remove('hidden');
}

// ---------- wishlist ----------
function getWishlist(){try{return JSON.parse(localStorage.getItem('mr_wishlist')||'[]');}catch(e){return [];}}
function saveWishlist(w){localStorage.setItem('mr_wishlist',JSON.stringify(w));}

// ---------- comparison ----------
const cmpPanel=document.getElementById('cmpPanel');
const cmpA=document.getElementById('cmpA'), cmpB=document.getElementById('cmpB');
const cmpResult=document.getElementById('cmpResult');
const rosterA=[], rosterB=[];
const MAX_ROSTER=5;

// ---------- 羁绊（同队协同）与克制（对位克制）注册表 ----------
const BOND_GROUPS=[
  {name:'Avengers 复仇者',members:[
    '钢铁侠 Tony Stark 峰值','常态雷神 Thor','符文王雷神','War Hulk 战争浩克',
    '战争机器 War Machine（Rhodey）','反浩克装甲 Hulkbuster','Ant-Man Scott','Wasp',
    '常态 Carol Danvers','Binary Carol','Shang-Chi 上气','Namor 纳摩',
    'Kamala Khan  Ms. Marvel','救援装甲 Rescue（Pepper Potts）','铁心 Ironheart（Riri Williams）','常态蜘蛛侠 Peter Parker']},
  {name:'X-Men X战警',members:[
    'Professor X','Magneto','Wolverine 金刚狼','Cyclops','Iceman 全开','Sunspot','Polaris',
    'Bloodstorm','Mystique 漫画','Moira MacTaggert','Cassandra Nova','Marrow','Husk',
    'Zero','Random','Vertigo','Pretty Boy','Stryfe']},
  {name:'Fantastic Four 神奇四侠',members:[
    'Reed Richards 神奇先生','Sue Storm 峰值','Ben Grimm 石头人','Human Torch Johnny','Namorita']},
  {name:'Justice League 正义联盟',members:[
    '峰值超人 Superman','常态超人','蝙蝠侠(凡人峰值)','Flash 常态','Wally West（沃利·韦斯特）',
    'Jay Garrick（杰伊·加里克）','Kid Flash（Wallace West）','Aquaman 海王','Martian Manhunter',
    '绿灯侠','Supergirl','Shazam']},
  {name:'Spider-Family 蜘蛛侠家族',members:[
    '常态蜘蛛侠 Peter Parker','Spider-Gwen','Kaine Parker','Spider-Punk','Prowler','The Spot']},
  {name:'Autobots 汽车人',members:[
    '擎天柱 Optimus Prime','补天士 Rodimus Prime','钢锁 Grimlock','计算王 Computron',
    '守护神 Defensor','大无畏 Superion','擎天圣 Optimal Optimus']},
  {name:'Decepticons 霸天虎',members:[
    '威震天 Megatron','惊破天 Galvatron','飞天虎 Menasor','混天豹 Bruticus','求雨鬼 Abominus',
    '大力神 Devastator','海底狂魔 King Poseidon','红蜘蛛 Starscream','声波 Soundwave']},
  {name:'龙珠战士',members:['MUI Goku','Vegeta ego','常态 Goku/Vegeta']},
  {name:'西游师徒',members:['孙悟空(大闹天宫态)','猪八戒','沙僧','白龙马']},
  {name:'JoJo 替身使者',members:[
    'Star Platinum: The World 承太郎','The World DIO','Tusk Act 4 Johnny','D4C Love Train Valentine',
    'King Crimson Diavolo','Made in Heaven Pucci','究极 Kars','Wonder of U 透龙','Weather Report',
    'Killer Queen / BtD','GER 黄金体验镇魂曲']},
  {name:'Bleach 死神',members:['Ichigo 终解','Ichigo 常态']},
  {name:'Naruto 师徒/同伴',members:['Naruto/Sasuke 峰值','青年 Naruto/Sasuke']},
  {name:'小圆 圆焰羁绊',members:['Ultimate Madoka 终极圆神','晓美焰(常态) Homura','恶魔焰 Akuma Homura']},
  {name:'Eternals 永恒族',members:['Ikaris','Gilgamesh']},
  {name:'Spawn 反英雄线',members:['Spawn 常态 (Al Simmons)','Divine / God Spawn 峰值']}
];

// from 对 to 存在克制关系（from 占优）；why 为克制依据
const COUNTERS=[
  {from:'Morlun',to:'常态蜘蛛侠 Peter Parker',why:'蜘蛛图腾猎手，专克蜘蛛系存在'},
  {from:'反浩克装甲 Hulkbuster',to:'War Hulk 战争浩克',why:'反浩克设计专门压制浩克级蛮力'},
  {from:'Ultron',to:'钢铁侠 Tony Stark 峰值',why:'奥创源自斯塔克科技，反制其装备体系'},
  {from:'Ultron',to:'常态雷神 Thor',why:'机器人军团战术克制神级近战'},
  {from:'Doomsday',to:'峰值超人 Superman',why:'毁灭日曾实战击杀超人，逐级适应其能力'},
  {from:'Doomsday',to:'常态超人',why:'毁灭日的进化适应克制超人'},
  {from:'Naruto/Sasuke 峰值',to:'大筒木辉夜',why:'六道之力封印辉夜，对位克制'},
  {from:'Gojo Satoru',to:'Ryomen Sukuna 宿傩',why:'五条悟的无下限与术式压制宿傩'},
  {from:'Ryomen Sukuna 宿傩',to:'Gojo Satoru',why:'宿傩的解/捌之刃可突破无下限，互为宿敌'},
  {from:'Anti-Spiral',to:'SI Simon 西蒙',why:'反螺旋对立螺旋因果，概念级压制'},
  {from:'威震天 Megatron',to:'擎天柱 Optimus Prime',why:'两派领袖宿敌，战术与火力对位压制'},
  {from:'Magneto',to:'Wolverine 金刚狼',why:'掌控金属，可压制艾德曼合金骨架的金刚狼'},
  {from:'Magneto',to:'Cyclops',why:'磁场可偏转光学射线，克制镭射眼'},
  {from:'红蜘蛛 Starscream',to:'威震天 Megatron',why:'长期篡位，伺机背刺领袖'},
  {from:'飞天虎 Menasor',to:'大无畏 Superion',why:'飞虎队合体与飞行太保合体为宿敌对位'},
  {from:'守护神 Defensor',to:'混天豹 Bruticus',why:'机器卫兵合体对战战车队合体'}
];

function fillOptions(sel){
  sel.innerHTML='';
  const ph=document.createElement('option');ph.value='';ph.textContent=t('pickChar');sel.appendChild(ph);
  ordered.filter(r=>!isHidden(r.name)).forEach(r=>{
    const o=document.createElement('option');o.value=r.name;o.textContent=`${r.tier} · #${seqMap[r.name]} · ${dispName(r)}`;sel.appendChild(o);
  });
}
fillOptions(cmpA); fillOptions(cmpB);

function rosterList(side){return String(side).toUpperCase()==='B'?rosterB:rosterA;}
function rosterRecs(side){return rosterList(side).map(findByName).filter(Boolean);}
function addToRoster(side){
  const up=String(side).toUpperCase();
  const sel=up==='B'?cmpB:cmpA;
  const name=sel.value; if(!name) return;
  const list=rosterList(up);
  const other=rosterList(up==='B'?'A':'B');
  const oi=other.indexOf(name);
  if(oi>=0) other.splice(oi,1);
  if(!list.includes(name)){
    if(list.length>=MAX_ROSTER){showToast(t('rosterFull'));return;}
    list.push(name);
  }
  renderChips();
  document.getElementById('cmpMode').textContent=modeLabel();
  renderCompare();
}
function removeFromRoster(side,name){
  const up=String(side).toUpperCase();
  const list=rosterList(up);
  const i=list.indexOf(name); if(i>=0) list.splice(i,1);
  renderChips();
  document.getElementById('cmpMode').textContent=modeLabel();
  renderCompare();
}
function renderChips(){
  const mk=(side,el)=>{
    el.innerHTML=rosterList(side).map(name=>{
      const r=findByName(name);
      const av=r?avatarHtml(r,'chip-av'):'';
      return `<span class="cmp-chip">${av}<span class="chip-name">${esc(dispName(r||{name}))}</span><button class="chip-x" type="button" title="${t('removeChar')}" data-side="${side}" data-name="${esc(name)}">×</button></span>`;
    }).join('');
    [...el.querySelectorAll('.chip-x')].forEach(b=>b.addEventListener('click',()=>removeFromRoster(b.dataset.side,b.dataset.name)));
  };
  mk('A',document.getElementById('chipsA'));
  mk('B',document.getElementById('chipsB'));
}
function aggregate(list){
  const uncapped=list.some(r=>r.score.uncapped);
  let total=null;
  if(!uncapped) total=list.reduce((s,r)=>s+(r.score.total||0),0);
  const axes={}; AXES.forEach(([k])=>{ axes[k]=list.reduce((s,r)=>s+(r.score[k]||0),0)/list.length; });
  return {uncapped,total,axes,count:list.length};
}
function bondReport(recs){
  const byGroup={};
  recs.forEach(r=>BOND_GROUPS.forEach(g=>{ if(g.members.includes(r.name)){(byGroup[g.name]=byGroup[g.name]||[]).push(r.name);} }));
  const groups=Object.entries(byGroup).filter(([,v])=>v.length>=2).map(([group,members])=>({group,members}));
  let pairs=0; groups.forEach(g=>pairs+=g.members.length*(g.members.length-1)/2);
  const pct=Math.min(0.25,0.10*pairs);
  return {groups,pairs,pct};
}
function counterReport(recsA,recsB){
  const a=new Set(recsA.map(r=>r.name)), b=new Set(recsB.map(r=>r.name));
  const aToB=[], bToA=[];
  COUNTERS.forEach(c=>{
    if(a.has(c.from)&&b.has(c.to)) aToB.push(c);
    if(b.has(c.from)&&a.has(c.to)) bToA.push(c);
  });
  return {aToB,bToA};
}
function compositeScore(agg,bondPct,counterNet){
  const mult=Math.max(0.5,1+bondPct+counterNet);
  if(agg.uncapped) return {uncapped:true,total:null,mult};
  return {uncapped:false,total:Math.round((agg.total||0)*mult),mult};
}
function modeLabel(){
  const nA=rosterA.length, nB=rosterB.length;
  if(nA<=1&&nB<=1) return t('mode1v1');
  return t('modeTeam',{nA,nB});
}

function cmpCard(r, side){
  if(!r) return '<div class="cmp-card empty">未选择</div>';
  const av=avatarHtml(r,'cmp-av');
  return `<div class="cmp-card ${side}">
    ${av}
    <div class="cmp-name">${esc(dispName(r))}</div>
    <div class="badges"><span class="badge sys">${esc(sysName(r.system))}</span><span class="badge">${esc(r.tier)}${seqMap[r.name]?` · #${seqMap[r.name]}`:''}</span></div>
    <div class="cmp-total">${fmtPower(r)}</div>
    <div class="cmp-bars">${axisBars(r.score)}</div>
    <p class="cmp-ability">${esc(r.ability)}</p>
  </div>`;
}

// 逐项六维对比行
function axisVs(a,b){
  return AXES.map(([k,label,,enL])=>{
    const va=a.score[k]||0, vb=b.score[k]||0;
    const d=va-vb;
    let cls='tie', lead=lang==='en'?'Tied':'持平';
    if(d>0){cls='lead-a';lead=`${esc(dispName(a))} ${lang==='en'?'leads':'领先'}`;}
    else if(d<0){cls='lead-b';lead=`${esc(dispName(b))} ${lang==='en'?'leads':'领先'}`;}
    const gap=Math.abs(d);
    const gapTxt=gap>=20?(lang==='en'?'clear lead':'显著领先'):(gap>0?(lang==='en'?'slight edge':'小幅领先'):(lang==='en'?'tie':'持平'));
    const gapTxt2=gap?` ${fmtAxis(gap)} 点（${gapTxt}）`:'';
    const why=d>0?`${esc(dispName(a))} ${lang==='en'?'leads in ':'在'}${axisReason(k)}${gapTxt2}`
      :d<0?`${esc(dispName(b))} ${lang==='en'?'leads in ':'在'}${axisReason(k)}${gapTxt2}`
      :`${lang==='en'?'Both tie on ':'双方在'}${axisReason(k)}`;
    return `<div class="axis-vs ${cls}">
      <span class="axis-num">${fmtAxis(va)}</span>
      <div class="axis-mid"><span class="axis-label">${lang==='en'?enL:label}</span><span class="axis-why">${why}</span></div>
      <span class="axis-num">${fmtAxis(vb)}</span>
    </div>`;
  }).join('');
}

const WEAK_CUE=/脱甲|凡人|短板|弱点|仍为人类|举不起|上限|消耗|失误|受限于|失去|裸装|无装备/;
function featList(r){
  const rawM=(r.moves&&r.moves.length)?r.moves:[];
  const rawP=(r.powers&&r.powers.length)?r.powers:[r.ability];
  const good=[...rawM,...rawP].filter(p=>!WEAK_CUE.test(p));
  const pick=(good.length?good:[...rawM,...rawP]).filter(Boolean).slice(0,3);
  return pick.join('；');
}
function weaknessOf(r){
  const split=s=>(s||'').split(/[；;]/).map(x=>x.trim()).filter(Boolean);
  const inAb=split(r.ability).find(x=>WEAK_CUE.test(x));
  if(inAb) return inAb;
  const inNote=split(r.note).find(x=>WEAK_CUE.test(x) && !/^T\d/.test(x));
  return inNote||'';
}
function scenarioOf(r){
  const t=((r.ability||'')+' '+((r.powers||[]).join(' '))+' '+(r.note||'')).toLowerCase();
  const s=[];
  if(/装甲|装备|科技|天才|智谋|发明|战甲|机甲|武器|物品/.test(t)) s.push(lang==='en'?'gear/tech & preparation':'装备科技与准备');
  if(/飞行|远程|能量|射线|导弹|光束|空战|炮击|射程/.test(t)) s.push(lang==='en'?'range/air control':'远程与空中压制');
  if(/时间|空间|因果|现实|规则|权能|抹除|归零|改写|瞬移|潜行|速度|预知|重生|不死/.test(t)) s.push(lang==='en'?'reality/hax or special mechanic':'规则权能与特殊机制');
  if(/再生|自愈|不朽|耐久|防御|护盾/.test(t)) s.push(lang==='en'?'defense/regeneration':'防御与再生');
  const sep=lang==='en'?', ':'、';
  return s.length?s.join(sep):(lang==='en'?'favorable terrain and timing':'有利场地与时机');
}


function profileOf(r){
  return {
    name:r.name, en:enName(r), system:r.system, version:r.version, tier:r.tier,
    ability:r.ability||'', bio:r.bio||r.story||'', powers:(r.powers||[]).slice(),
    moves:(r.moves||[]).slice(),
    peer:r.peer||'', note:r.note||'',
    score:{ pow:r.score.pow, spe:r.score.spe, dur:r.score.dur, enr:r.score.enr, int:r.score.int, real:r.score.real, total:r.score.total, uncapped:!!r.score.uncapped },
    wiki:r.wiki||''
  };
}
function aiInline(s){
  return s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
}
function renderAiText(text){
  const lines=String(text||'').trim().split(/\r?\n/);
  const html=[]; let list=null;
  const closeList=()=>{ if(list){ html.push('</'+list+'>'); list=null; } };
  for(const raw of lines){
    let line=raw.trim().replace(/^#+\s*/,'');
    if(!line){ closeList(); continue; }
    if(/^[-*•·=—]{3,}$/.test(line)){ closeList(); continue; }
    let m=line.match(/^[-*•·]\s+(.*)/);
    if(m){
      if(list!=='ul'){ closeList(); html.push('<ul class="ai-list">'); list='ul'; }
      html.push('<li>'+aiInline(esc(m[1]))+'</li>'); continue;
    }
    m=line.match(/^\d+[.、)]\s+(.*)/);
    if(m){
      if(list!=='ol'){ closeList(); html.push('<ol class="ai-list">'); list='ol'; }
      html.push('<li>'+aiInline(esc(m[1]))+'</li>'); continue;
    }
    closeList();
    const h=line.match(/^\*\*([^*]+)\*\*[:：]?\s*(.*)$/);
    if(h && line.length<=42){
      html.push('<h4 class="ai-head">'+esc(h[1])+(h[2]?'<span>'+aiInline(esc(h[2]))+'</span>':'')+'</h4>');
      continue;
    }
    html.push('<p>'+aiInline(esc(line))+'</p>');
  }
  closeList();
  return html.join('');
}
function renderQuotaChip(chip, q){
  if(!chip) return;
  if(!q || q.remaining == null){ chip.textContent=t('quotaUnknown'); chip.className='quota-chip unknown'; chip.title=''; return; }
  const total=q.limit==null?'–':q.limit;
  chip.textContent=t('quotaLeft',{n:q.remaining,m:total});
  chip.className='quota-chip '+(q.remaining<=0?'empty':(q.remaining<=15?'low':'ok'));
  chip.title=(q.model||'')+(q.reset?(' · reset '+q.reset):'');
}
function renderModel(tag, q){
  if(!tag) return;
  if(!q || !q.model){ tag.textContent=""; tag.style.display="none"; return; }
  const short=String(q.model).split("/").pop();
  const provider=String(q.model).toLowerCase().startsWith("gemini")?"Gemini":"Groq";
  tag.textContent=t("modelTag",{p:provider,m:short});
  tag.style.display="inline-block";
}
async function refreshQuota(){
  const chip=document.getElementById('cmpQuota'); if(!chip) return;
  chip.classList.add('loading');
  try{
    const g=await fetch('/api/quota');
    const j=await g.json().catch(()=>({}));
    if(!g.ok||j.error){ renderQuotaChip(chip,null); return; }
    renderQuotaChip(chip,j);
  }catch(e){ renderQuotaChip(chip,null); }
}
function renderSources(sources){
  if(!sources) return "";
  const lines=String(sources).split("\n").map(x=>x.trim()).filter(Boolean);
  if(!lines.length) return "";
  const items=lines.map(ln=>{
    const tm=ln.match(/^\[(.*?)\]\s*/);
    const tag=tm?tm[1]:"";
    const rest=tm?ln.slice(tm[0].length):ln;
    const em=rest.indexOf(" — ");
    let title=rest, url="";
    if(em>-1){ title=rest.slice(0,em); const tail=rest.slice(em+3); const ci=tail.indexOf(": "); url=ci>-1?tail.slice(0,ci):tail; }
    const body=url?`<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a>`:esc(title);
    return `<li><span class="src-tag">${esc(tag)}</span>${body}</li>`;
  }).join("");
  return `<h4>${esc(t("srcHead"))}</h4><ul>${items}</ul>`;
}
async function hydrateAI(recsA, recsB, local){
  const box=document.getElementById('cmpAI'); if(!box) return;
  box.innerHTML='<p class="web-empty">'+esc(t('aiLoading'))+'</p>';
  try{
    const g=await fetch('/api/compare',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({
      lang, mode: modeLabel(),
      teams:{a:recsA.map(profileOf), b:recsB.map(profileOf)},
      local
    })});
    const j=await g.json().catch(()=>({error:'bad_json'}));
    if(g.status===503||j.error==='unconfigured'){ box.innerHTML='<p class="web-empty">'+esc(t('aiUnconfigured'))+'</p>'; return; }
    if(!g.ok){ box.innerHTML='<p class="web-empty">'+esc(t('aiFail'))+'</p>'; return; }
    box.innerHTML=renderAiText(j.analysis||'');
    const srcBox=document.getElementById('cmpSources'); if(srcBox) srcBox.innerHTML=renderSources(j.sources||'');
    if(j.quota){const qchip=document.getElementById('cmpQuota'); if(qchip) renderQuotaChip(qchip,j.quota); const mchip=document.getElementById('cmpModel'); renderModel(mchip,j.quota);}
  }catch(e){ box.innerHTML='<p class="web-empty">'+esc(t('aiFail'))+'</p>'; }
}

function axisVsAgg(aggA, aggB, labelA, labelB){
  return AXES.map(([k,label,,enL])=>{
    const va=aggA.axes[k]||0, vb=aggB.axes[k]||0;
    const d=va-vb;
    let cls='tie', lead=lang==='en'?'Tied':'持平';
    if(d>0){cls='lead-a';lead=`${esc(labelA)} ${lang==='en'?'leads':'领先'}`;}
    else if(d<0){cls='lead-b';lead=`${esc(labelB)} ${lang==='en'?'leads':'领先'}`;}
    const gap=Math.abs(d);
    const gapTxt=gap>=20?(lang==='en'?'clear lead':'显著领先'):(gap>0?(lang==='en'?'slight edge':'小幅领先'):(lang==='en'?'tie':'持平'));
    const gapTxt2=gap?` ${fmtAxis(gap)} 点（${gapTxt}）`:'';
    const why=d>0?`${esc(labelA)} ${lang==='en'?'leads in ':'在'}${axisReason(k)}${gapTxt2}`
      :d<0?`${esc(labelB)} ${lang==='en'?'leads in ':'在'}${axisReason(k)}${gapTxt2}`
      :`${lang==='en'?'Both tie on ':'双方在'}${axisReason(k)}`;
    return `<div class="axis-vs ${cls}">
      <span class="axis-num">${fmtAxis(va)}</span>
      <div class="axis-mid"><span class="axis-label">${lang==='en'?enL:label}</span><span class="axis-why">${why}</span></div>
      <span class="axis-num">${fmtAxis(vb)}</span>
    </div>`;
  }).join('');
}
function aggScore(agg){return {pow:agg.axes.pow,spe:agg.axes.spe,dur:agg.axes.dur,enr:agg.axes.enr,int:agg.axes.int,real:agg.axes.real,total:agg.total,uncapped:agg.uncapped};}
function teamBrief(list){
  return list.map(r=>`${dispName(r)}（${featList(r)}）`).join(lang==='en'? '; ':'；');
}

function renderCompare(){
  const A=rosterRecs('A'), B=rosterRecs('B');
  if(!A.length||!B.length){cmpResult.innerHTML='';return;}
  const aggA=aggregate(A), aggB=aggregate(B);
  const bondA=bondReport(A), bondB=bondReport(B);
  const cnt=counterReport(A,B);
  const netA=cnt.aToB.length*0.10-cnt.bToA.length*0.10;
  const netB=-netA;
  const compA=compositeScore(aggA,bondA.pct,netA);
  const compB=compositeScore(aggB,bondB.pct,netB);
  const aUnc=compA.uncapped, bUnc=compB.uncapped;
  let verdict, cls='', sideAWin;
  if(aUnc && !bUnc){sideAWin=true;verdict=`${t('rosterA')} ${t('cmpVerdict')}`;cls='win-a';}
  else if(bUnc && !aUnc){sideAWin=false;verdict=`${t('rosterB')} ${t('cmpVerdict')}`;cls='win-b';}
  else if(aUnc && bUnc){sideAWin=true;verdict=t('cmpTie');cls='tie';}
  else if((compA.total||0)>(compB.total||0)){sideAWin=true;verdict=`${t('rosterA')} ${t('cmpVerdict')}`;cls='win-a';}
  else if((compB.total||0)>(compA.total||0)){sideAWin=false;verdict=`${t('rosterB')} ${t('cmpVerdict')}`;cls='win-b';}
  else{sideAWin=true;verdict=t('cmpTie');cls='tie';}

  let ratioTxt='';
  if(aUnc||bUnc){ratioTxt=t('uncapped');}
  else if((compB.total||0)>0&&(compA.total||0)>0){
    const r=Math.round((Math.max(compA.total,compB.total)/Math.min(compA.total,compB.total))*10)/10;
    ratioTxt=r>1?t('cmpRatio',{n:r.toLocaleString('en-US')}):t('cmpTie2');
  }

  let leadA=0, leadB=0, axesA=[], axesB=[];
  AXES.forEach(([k,label, ,enL])=>{
    const d=aggA.axes[k]-aggB.axes[k];
    const lx=lang==='en'?enL:label;
    if(d>0){leadA++;axesA.push(lx);} else if(d<0){leadB++;axesB.push(lx);}
  });
  const sep=lang==='en'?', ':'、';
  const tierOf=list=>TIER_ORDER.indexOf(list.map(r=>r.tier).sort((x,y)=>TIER_ORDER.indexOf(x)-TIER_ORDER.indexOf(y))[0]||'T7');
  const ta=tierOf(A), tb=tierOf(B);
  const tierNote=t('tierTemp');
  const dominant=sideAWin?axesA:axesB;
  const realGap=Math.abs(aggA.axes.real-aggB.axes.real);
  const haxNote = realGap>=15 ? t('hax') : t('hax2');

  let prob;
  if(aUnc&&bUnc){prob={pa:50,pb:50};}
  else if(aUnc){prob={pa:95,pb:5};}
  else if(bUnc){prob={pa:5,pb:95};}
  else{
    const tierAdv=(tb-ta)/(TIER_ORDER.length-1);
    const ratioAdv=Math.log10((compA.total||1)/(compB.total||1))/6;
    const axisAdv=(leadA-leadB)/6;
    const realAdv=(aggA.axes.real-aggB.axes.real)/100;
    let adv=0.45*tierAdv+0.25*ratioAdv+0.18*axisAdv+0.12*realAdv;
    adv=Math.max(-1,Math.min(1,adv));
    let pa=Math.max(5,Math.min(95,Math.round(50+50*adv)));
    prob={pa,pb:100-pa};
  }

  const isTeam=A.length>1||B.length>1;
  const favSide=sideAWin?A:B, undSide=sideAWin?B:A;
  const favCond=cls==='tie'?t('tieCond'):teamBrief(favSide);
  const undCond=cls==='tie'?t('tieCond'):teamBrief(undSide);
  const settingLine=t('settingCompare',{a:teamBrief(A),aAb:'',b:teamBrief(B),bAb:'',assump:t('assumption')});

  const gq=lang==='en'
    ? encodeURIComponent(`Battle simulation: ${A.map(enName).join(' and ')} versus ${B.map(enName).join(' and ')}. Analyze the team fight, who wins, and multiple possible outcomes.`)
    : encodeURIComponent(`战力对比：${A.map(dispName).join('、')} 对阵 ${B.map(dispName).join('、')}，分析团队战胜负与多种可能性。`);

  const rosterHtml=(list,side,clsSide,comp,bond)=>{
    const compTxt=comp.uncapped?'∞':'×'+Number(comp.total).toLocaleString('en-US');
    const bondTxt=bond.pct>0?t('synergyPct',{p:Math.round(bond.pct*100)}):'';
    return `
    <div class="cmp-roster ${clsSide}">
      <div class="cmp-roster-head">${t(side==='A'?'rosterA':'rosterB')} · ${list.length}</div>
      <div class="cmp-roster-cards">${list.map(r=>cmpCard(r,clsSide)).join('')}</div>
      <div class="cmp-roster-agg">
        <div class="cmp-comp"><span class="comp-label">${t('compScore')}</span><span class="comp-total">${compTxt}</span></div>
        <div class="cmp-bars">${axisBars(aggScore(side==='A'?aggA:aggB))}</div>
        <div class="cmp-agg-label">${t('aggLabel')}</div>
        ${bondTxt?`<div class="cmp-bond">🔗 ${esc(bondTxt)}</div>`:''}
      </div>
    </div>`;
  };

  const nameOf=n=>{const r=findByName(n);return r?dispName(r):n;};
  const bondTxtA=bondA.groups.map(g=>`${g.group}（${g.members.map(nameOf).join('、')}）`).join('；');
  const bondTxtB=bondB.groups.map(g=>`${g.group}（${g.members.map(nameOf).join('、')}）`).join('；');
  const counterTxtA=cnt.aToB.map(c=>`${nameOf(c.from)} ${lang==='en'?'counters':'克制'} ${nameOf(c.to)}（${c.why}）`).join('；');
  const counterTxtB=cnt.bToA.map(c=>`${nameOf(c.from)} ${lang==='en'?'counters':'克制'} ${nameOf(c.to)}（${c.why}）`).join('；');

  const possBlock=isTeam?`<li>${t('teamSynergy')} · ${t('teamPossibilities')}：分别评估先手集火、远程空中压制、防御与再生续航、规则权能先手等不同路线下的胜负走向。</li>`:'';

  cmpResult.innerHTML=`
    <div class="cmp-grid ${cls}">
      ${rosterHtml(A,'A','a',compA,bondA)}
      <div class="cmp-mid"><div class="cmp-verdict">${verdict}</div><div class="cmp-gap">${ratioTxt}</div></div>
      ${rosterHtml(B,'B','b',compB,bondB)}
    </div>

    <div class="cmp-section">
      <h3>${t('headToHead')}</h3>
      <div class="axis-head"><span>${esc(t('rosterA'))}</span><span>${lang==='en'?'Axis / basis':'维度 / 依据'}</span><span>${esc(t('rosterB'))}</span></div>
      ${axisVsAgg(aggA, aggB, t('rosterA'), t('rosterB'))}
    </div>

    <div class="cmp-section">
      <h3>${t('process')}</h3>
      <ul class="analysis-list">
        <li>${tierNote}；${lang==='en'?'raw multiplier':'原始倍率合计'} ${fmtNum(aggA.total)} : ${fmtNum(aggB.total)}；${t('compScore')} ${fmtNum(compA.total)} : ${fmtNum(compB.total)}${ratioTxt?`，${ratioTxt}`:''}。</li>
        <li>${settingLine}</li>
        ${(bondTxtA||bondTxtB)?`<li>🔗 <b>${t('bondTag')}</b>：${t('rosterA')} ${bondTxtA||(lang==='en'?'no bonded member':'无同队羁绊')}；${t('rosterB')} ${bondTxtB||(lang==='en'?'no bonded member':'无同队羁绊')}。</li>`:''}
        ${(counterTxtA||counterTxtB)?`<li>⚔ <b>${t('counterTag')}</b>：${counterTxtA||(lang==='en'?'no counter to opponent':'无对位克制')}${counterTxtB?`；${counterTxtB}`:''}。</li>`:''}
        <li>${t('axesLead',{a:t('rosterA'),ax:axesA.length?axesA.join(sep):(lang==='en'?'none':'无'),b:t('rosterB'),bx:axesB.length?axesB.join(sep):(lang==='en'?'none':'无')})}</li>
        <li>${cls==='tie'?t('judgeTie'):t('judge',{w:t(sideAWin?'rosterA':'rosterB'),ax:dominant.length?dominant.join(sep):(lang==='en'?'balanced loadout':'更均衡的配置'),l:t(sideAWin?'rosterB':'rosterA')})}</li>
        ${possBlock}
        <li>${haxNote}</li>
      </ul>
    </div>

    <div class="cmp-section">
      <h3>${t('winRateTitle')}</h3>
      <div class="rate-line">${t('winRateLine',{a:t('rosterA'),pa:prob.pa,pb:prob.pb,b:t('rosterB')})}</div>
      <div class="rate-bar"><span class="rate-a" style="width:${prob.pa}%"></span><span class="rate-b" style="width:${prob.pb}%"></span></div>
      <ul class="analysis-list">
        <li>${t('condWin',{n:t(sideAWin?'rosterA':'rosterB'),cond:favCond})}</li>
        <li>${t('condLose',{n:t(sideAWin?'rosterB':'rosterA'),cond:undCond})}</li>
        <li>${t('rateCaveat')}</li>
      </ul>
    </div>

    <div class="cmp-section">
      <h3>${t('aiHead')} <span id="cmpQuota" class="quota-chip"></span>
      <span id="cmpModel" class="model-tag"></span></h3>
      <div id="cmpAI" class="cmp-ai"></div>
      <div id="cmpSources" class="cmp-sources"></div>
      <p class="web-note">${t('aiNote')}</p>
    </div>

    <div class="cmp-search">
      <span class="cmp-search-label">${t('external')}</span>
      <a class="btn" href="https://www.google.com/search?q=${gq}" target="_blank" rel="noopener">${t('google')}</a>
      <a class="btn" href="https://www.baidu.com/s?wd=${gq}" target="_blank" rel="noopener">${t('baidu')}</a>
    </div>
    <p class="cmp-note">${t('cmpNote')}`;
  hydrateAI(A,B,{winner:t(sideAWin?'rosterA':'rosterB'),loser:t(sideAWin?'rosterB':'rosterA'),pa:prob.pa,pb:prob.pb,cls,team:isTeam,
    bonds:{a:bondA.groups,b:bondB.groups},
    counters:{aToB:cnt.aToB,bToA:cnt.bToA},
    comp:{a:compA.total,b:compB.total}});
  refreshQuota();
}

function ensureOption(sel,name){
  if(![...sel.options].some(o=>o.value===name)){
    const rec=findByName(name);
    const sys=rec?rec.system:t('tempSystem');
    const o=document.createElement('option');o.value=name;o.textContent=`${sys} · ${name}`;sel.appendChild(o);
  }
}
function openCompare(presetName, slot){
  cmpPanel.classList.remove('hidden');
  if(presetName){
    ensureTemp(presetName);
    const side=String(slot||'A').toUpperCase()==='B'?'B':'A';
    const other=side==='B'?'A':'B';
    const ol=rosterList(other);
    if(ol.includes(presetName)) ol.splice(ol.indexOf(presetName),1);
    const list=rosterList(side);
    if(!list.includes(presetName)) list.push(presetName);
    renderChips();
  }
  renderCompare();
  document.getElementById('cmpMode').textContent=modeLabel();
  const pickers=cmpPanel.querySelector('.cmp-pickers');
  (pickers||cmpPanel).scrollIntoView({behavior:'smooth',block:'start'});
}
document.getElementById('cmpToggle').addEventListener('click',()=>{
  if(cmpPanel.classList.contains('hidden')) openCompare();
  else cmpPanel.classList.add('hidden');
});
function randomCompare(){
  const pool=ordered.filter(r=>!isHidden(r.name)).map(r=>r.name);
  if(pool.length<2) return;
  const shuffled=pool.slice();
  for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
  rosterA.length=0; rosterB.length=0;
  const nA=1+Math.floor(Math.random()*Math.min(2,MAX_ROSTER));
  const nB=1+Math.floor(Math.random()*Math.min(2,MAX_ROSTER));
  let i=0;
  while(rosterA.length<nA && i<shuffled.length) rosterA.push(shuffled[i++]);
  while(rosterB.length<nB && i<shuffled.length) rosterB.push(shuffled[i++]);
  openCompare();
  renderChips();
  document.getElementById('cmpMode').textContent=modeLabel();
  renderCompare();
}
document.getElementById('randomCmp').addEventListener('click',randomCompare);
document.getElementById('newCharBtn').addEventListener('click',()=>openEdit(null));
document.getElementById('cmpClose').addEventListener('click',()=>cmpPanel.classList.add('hidden'));
document.getElementById('addA').addEventListener('click',()=>addToRoster('A'));
document.getElementById('addB').addEventListener('click',()=>addToRoster('B'));
cmpA.addEventListener('change',()=>{ if(cmpA.value) addToRoster('A'); });
cmpB.addEventListener('change',()=>{ if(cmpB.value) addToRoster('B'); });

homeBtn.addEventListener('click',()=>{
  search.value=''; tierFilter.value=''; sysFilter.value=''; render();
  window.scrollTo({top:0,behavior:'smooth'});
});
backTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
window.addEventListener('scroll',()=>{backTop.classList.toggle('hidden',window.scrollY<300);},{passive:true});

// ---------- language toggle ----------
const langBtn=document.getElementById('langToggle');
function applyLang(){
  document.documentElement.lang = lang==='en'?'en':'zh-CN';
  document.getElementById('siteTitle').textContent=t('title');
  document.getElementById('siteSub').textContent=t('sub');
  document.getElementById('cmpToggle').textContent=t('compare');
  document.getElementById('randomCmp').textContent=t('randomCmp');
  document.getElementById('newCharBtn').textContent=t('newChar');
  homeBtn.textContent=t('home');
  document.getElementById('version').textContent=t('version',{v:VERSION});
  backTop.setAttribute('aria-label',t('backTop'));
  document.getElementById('search').placeholder=t('searchPh');
  tierFilter.options[0].textContent=t('allTiers');
  sysFilter.options[0].textContent=t('allSystems');
  buildCountryOptions(countryFilter.value);
  buildSystemOptions(sysFilter.value);
  if(cmpA.options[0]) cmpA.options[0].textContent=t('pickChar');
  if(cmpB.options[0]) cmpB.options[0].textContent=t('pickChar');
  const cmpTitle=document.getElementById('cmpTitle');
  if(cmpTitle) cmpTitle.textContent=t('cmpTitle');
  const cmpMode=document.getElementById('cmpMode');
  if(cmpMode) cmpMode.textContent=modeLabel();
  langBtn.textContent=lang==='en'?'中':'EN';
  document.getElementById('legend').textContent=t('legend');
  renderGuide();
  render(); renderCompare();
}
document.getElementById('axisGuideToggle').addEventListener('click',()=>{
  openGuide=!openGuide;
  localStorage.setItem('mr_guide',openGuide?'1':'0');
  renderGuide();
});
langBtn.addEventListener('click',()=>{
  lang = lang==='en'?'zh':'en';
  localStorage.setItem('mr_lang',lang);
  applyLang();
});

// ---------- modal close ----------
modal.addEventListener('click',e=>{if(e.target.hasAttribute('data-close'))modal.classList.add('hidden');});
document.addEventListener('keydown',e=>{if(e.key==='Escape')modal.classList.add('hidden');});

let toastTimer;
function showToast(msg){
  toast.textContent=msg; toast.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.add('hidden'),2600);
}

search.addEventListener('input',render);
tierFilter.addEventListener('change',render);
sysFilter.addEventListener('change',render);
countryFilter.addEventListener('change',()=>{buildSystemOptions('');render();});
applyLang();
// ===== 专项榜（辅助/控制/爆发/速度/耐久/智谋/军势）=====
// 每榜：权重公式 + 主导维度 + 能力关键词（命中即作为"专项能力"证据）
const BOARDS = [
  {key:'support', zh:'辅助能力榜', en:'Support', axis:'int', second:'enr', w:[0.6,0.4],
   kw:/治疗|治愈|回复|再生|赋予|增幅|增益|强化|赋予能力|能量供给|补给|守护|庇护|复活|分身|召唤|支援/g,
   desc:{zh:'治疗、增益与续航的综合权重（int 0.6 + enr 0.4）；主导维度 int，能量供给为辅',
         en:'Healing, buffs and sustain weight (int .6 + enr .4); primary axis int'}},
  {key:'control', zh:'控场与规则榜', en:'Control & Rules', axis:'real', second:'int', w:[0.7,0.3],
   kw:/规则|现实改写|因果|时间|空间|命运|概念|领域|次元|维度|法则|权柄|抹除|改写|封印|禁锢|时间停止|无下限|领域展开/g,
   desc:{zh:'规则/现实改写与场域控制权重（real 0.7 + int 0.3）；主导维度 规则现实',
         en:'Rule and reality-warping control weight (real .7 + int .3); primary axis real'}},
  {key:'burst', zh:'爆发输出榜', en:'Burst', axis:'enr', second:'pow', w:[0.6,0.4],
   kw:/能量|爆破|射线|炮|炎|雷|等离子|核|熔岩|风暴|冲击|毁灭|湮灭|射线|轰炸|一击/g,
   desc:{zh:'瞬时破坏力权重（enr 0.6 + pow 0.4）；主导维度 能量，力量为辅',
         en:'Instant destructive output (enr .6 + pow .4); primary axis enr'}},
  {key:'speed', zh:'速度榜', en:'Speed', axis:'spe', second:null, w:[1,0],
   kw:/速度|光速|超音速|瞬移|闪现|神速|极速|闪避|加速|高速|瞬间移动|时间加速/g,
   desc:{zh:'机动与反应速度（spe）；单一维度定序',
         en:'Mobility and reaction (spe); single-axis ordering'}},
  {key:'tank', zh:'防御耐久榜', en:'Durability', axis:'dur', second:null, w:[1,0],
   kw:/耐久|不死|再生|自愈|不坏|金刚|铁壁|护盾|装甲|无敌|坚不可摧|防御|虚化/g,
   desc:{zh:'抗打击、护甲与再生（dur）；单一维度定序',
         en:'Damage soak, armor and regen (dur); single-axis ordering'}},
  {key:'tactics', zh:'智谋榜', en:'Tactics', axis:'int', second:null, w:[1,0],
   kw:/智|战术|谋略|科学|科技|计算|分析|情报|指挥|发明|天才|布局|计划|策略/g,
   desc:{zh:'战术、科技与谋略（int）；单一维度定序',
         en:'Tactics, tech and strategy (int); single-axis ordering'}},
  {key:'army', zh:'军势统率榜', en:'Command', axis:'int', second:null, w:[1,0],
   kw:/军团|军队|帝国|王国|势力|种族|统治|统率|仆从|大军|部下|麾下|族群|天兵|佛兵/g,
   desc:{zh:'带军团/种族/势力者 int×1.2，无军势者 int×0.5（统率力权重）',
         en:'Command weight: int x1.2 with army keywords, x0.5 without'}}
];

const AXIS_LABEL = {
  zh: {pow:'力量', spe:'速度', dur:'耐久', enr:'能量', int:'技巧/智谋', real:'规则现实'},
  en: {pow:'Power', spe:'Speed', dur:'Durability', enr:'Energy', int:'Skill', real:'Reality'}
};

function kwRx(b){
  if (!b.kw) return null;
  if (!b._rx) b._rx = new RegExp(b.kw.source, b.kw.flags.replace('g', ''));
  return b._rx;
}

const BOARD_SCENE = {
  support: {
    zh: { scene: '队友被集火倒地、或被规则/概念直接抹除，必须当场救回', verb: '当场把人救回、把状态倒回', win: '能否在倒地瞬间把战局拉回来' },
    en: { scene: 'an ally is focused down or erased by a rule effect and must be saved on the spot', verb: 'pull the ally back and rewind the state', win: 'whether the collapse can be reversed on the spot' }
  },
  control: {
    zh: { scene: '对手先手展开领域/规则结界，我方必须在数秒内破局', verb: '直接压掉或改写对方的规则层', win: '能否剥夺对方的先手优势' },
    en: { scene: 'the opponent opens a domain/rule field first and must be broken within seconds', verb: 'override or rewrite the rule layer', win: 'whether the first-move advantage can be stripped' }
  },
  burst: {
    zh: { scene: '对上高耐久目标，需要在一轮内打出决定性伤害', verb: '一轮把全部输出倾泻出去', win: '能否一轮破防' },
    en: { scene: 'facing a high-durability target that must be broken within one exchange', verb: 'dump the full output in one exchange', win: 'whether the guard breaks in one round' }
  },
  speed: {
    zh: { scene: '遭遇战开局抢先后手', verb: '抢先落位、先手出招', win: '能否抢到先手' },
    en: { scene: 'an encounter opening where initiative decides the exchange', verb: 'take position and strike first', win: 'whether initiative is seized' }
  },
  tank: {
    zh: { scene: '被对方全力一击加持续消耗围攻', verb: '硬扛并维持战力', win: '能否扛过对方第一轮峰值' },
    en: { scene: 'eating a full-power opener plus sustained pressure', verb: 'absorb it and keep fighting', win: 'whether the first peak can be survived' }
  },
  tactics: {
    zh: { scene: '情报不全、对方还藏有未知底牌的遭遇战', verb: '用有限情报推演底牌并布阵', win: '能否算到对方后手' },
    en: { scene: 'an encounter with incomplete intel and an unknown trump card', verb: 'deduce the hidden card from partial intel and set the plan', win: 'whether the opponent\'s follow-up is anticipated' }
  },
  army: {
    zh: { scene: '军团级会战，需要同时调度兵力与阵线', verb: '调动麾下兵力与阵型', win: '能否压住整条阵线' },
    en: { scene: 'a legion-scale battle needing simultaneous troop and line management', verb: 'move troops and formations', win: 'whether the whole line can be held' }
  }
};

function actsOf(r, n){
  const raw = [].concat(r.powers || [], r.moves || [], [r.ability || '', r.version || '']);
  const toks = [];
  raw.forEach(x=>{
    String(x).split(/[、,，;；\/|]+/).forEach(t=>{
      const v = String(t).replace(/[\s。.!！?？]+/g, '').trim();
      if (v.length >= 2 && v.length <= 12 && !/^(常态|峰值|本体|传说|角色)$/.test(v) && toks.indexOf(v) < 0) toks.push(v);
    });
  });
  return toks.slice(0, n || 4);
}

function boardScenario(b, r, list, idx){
  const sc = (BOARD_SCENE[b.key] || BOARD_SCENE.support)[lang === 'en' ? 'en' : 'zh'];
  const en = lang === 'en';
  const L = AXIS_LABEL[lang] || AXIS_LABEL.zh;
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx < list.length - 1 ? list[idx + 1] : null;
  const meTok = actsOf(r, 4);
  const A = meTok[0] || '—', B = meTok[1] || '';
  const build = (o, isPrev)=>{
    const oTok = actsOf(o, 4);
    const U = oTok[0] || '—', V = oTok[1] || '';
    const rows = decideAxes(b, r, o);
    const main = rows[0];
    const winMe = main.d > 0; // 本角色在该榜口径下占优
    const mv = Number(r.score[main.k]).toFixed(1), ov = Number(o.score[main.k]).toFixed(1), dd = Math.abs(main.d).toFixed(1);
    const who = dispName(o) + '（' + o.tier + ' #' + o.rank + '）';
    if (en){
      return '【vs ' + who + '】Scenario: ' + sc.scene + '. Step 1 — ' + dispName(r) + ' uses 「' + A + '」' + (B ? ', step 2 — 「' + B + '」 to close it out' : ' (single layer)') + '; ' + dispName(o) + ' answers with 「' + U + '」' + (V ? ' / 「' + V + '」' : '') + '. '
        + (winMe ? dispName(r) + ' keeps a two-step chain that lands on「' + sc.win + '」; ' + dispName(o) + ' stays on 「' + U + '」, so the exchange goes to ' + dispName(r) + '.'
                 : dispName(o) + ' closes it with 「' + U + '」→「' + V + '」and covers「' + sc.win + '」; ' + dispName(r) + ' also has 「' + A + '」→「' + B + '」 but both sit on the weaker side of ' + L[main.k] + ' (' + mv + ' vs ' + ov + '), never reaching the 「' + V + '」 layer, so the exchange goes to ' + dispName(o) + '.')
        + ' This is what ' + L[main.k] + ' ' + mv + ' vs ' + ov + ' (weighted gap ' + dd + ') measures.';
    }
    const nm = (x)=>String(dispName(x)).trim();
    return '【对位 ' + nm(o) + '（' + o.tier + ' #' + o.rank + '）】场景：' + sc.scene + '。第一步 ' + nm(r) + '用「' + A + '」'
      + (B ? '，第二步接「' + B + '」' : '（只有单层手段）') + '；' + nm(o) + '的应对是「' + U + '」' + (V ? '，再接「' + V + '」' : '') + '。'
      + (winMe
        ? '两步合起来看，' + nm(r) + '的手段链能落到「' + sc.win + '」这一环节，' + nm(o) + '的把戏停在「' + U + '」这一层'
          + (V ? '（另一层「' + V + '」不覆盖该环节）' : '，没有第二层') + '，所以这一关判给' + nm(r) + '。'
        : nm(o) + ' 用「' + U + '」→「' + V + '」两步闭环完成「' + sc.win + '」；' + nm(r) + '虽然也摆出「' + A + '」→「' + B + '」，'
          + '但这两步都压在' + L[main.k] + '较弱的一端（' + mv + ' vs ' + ov + '），够不到对方「' + V + '」那一层，所以这一关判给' + nm(o) + '。')
      + '对应 ' + L[main.k] + ' ' + mv + ' vs ' + ov + '（加权差 ' + dd + '）。';
  };
  const segs = [];
  if (prev) segs.push(build(prev.r, true));
  if (next) segs.push(build(next.r, false));
  if (!segs.length) segs.push(en ? 'Single-entry board, no adjacent pairing to simulate.' : '本榜仅一条，无可对位推演。');
  return segs.join(' ');
}

function boardScore(b, r){
  const s = r.score;
  if (b.key === 'army'){
    const has = !!(kwRx(b) && kwRx(b).test((r.name||'') + (r.ability||'') + (r.note||'') + ((r.powers||[]).join(''))));
    return { v: s.int * (has ? 1.2 : 0.5), army: has };
  }
  if (b.key === 'speed') return { v: s.spe };
  if (b.key === 'tank') return { v: s.dur };
  if (b.key === 'tactics') return { v: s.int };
  return { v: s[b.axis] * b.w[0] + s[b.second] * b.w[1] };
}

function axisRankAll(axis, r){
  const all = RANK_DATA.filter(x=>x && x.score && !isHidden(x.name)).map(x=>x.score[axis]);
  const val = r.score[axis];
  return all.filter(v=>v > val).length + 1;
}

function boardCapability(b, r){
  const L = AXIS_LABEL[lang] || AXIS_LABEL.zh;
  const ax = b.axis, v = r.score[ax];
  const head = L[ax] + ' ' + Number(v).toFixed(1) + (lang === 'en' ? ' (#' + axisRankAll(ax, r) + ' overall)' : '（全表第 ' + axisRankAll(ax, r) + '）');
  const txt = [].concat(r.powers || [], [r.ability || '', r.version || '', r.note || '']).join(' | ');
  const hits = (txt.match(kwRx(b) || /$^/) || []).filter((x, i, a)=>a.indexOf(x) === i).slice(0, 4);
  const second = b.second ? (L[b.second] + ' ' + Number(r.score[b.second]).toFixed(1)) : '';
  const tail = hits.length
    ? (lang === 'en' ? '；keywords: ' + hits.join(' / ') : '；对应设定：' + hits.join(' / '))
    : (lang === 'en' ? '；no explicit keyword, scored by axis value' : '；无明确关键词，按该维数值定级');
  return head + (second ? (lang === 'en' ? '，' : '，') + second : '') + tail;
}

function contribOf(b, r, k){
  if (b.key === 'army') return k === 'int' ? (r._army ? r.score.int * 1.2 : r.score.int * 0.5) : 0;
  if (k === b.axis) return r.score[k] * b.w[0];
  if (b.second && k === b.second) return r.score[k] * b.w[1];
  return 0;
}

function digestOf(r, n){
  const pool = [].concat(r.powers || [], [r.ability || '', r.version || '']);
  const t = (pool.filter(Boolean)[0] || '').toString().replace(/\s+/g, ' ').trim();
  if (!t) return '—';
  const cap = n || 34;
  return t.length > cap ? t.slice(0, cap) + '…' : t;
}

// 找出双方加权贡献差最大的两个维度（一正一负），用于解释名次差从哪来
function decideAxes(b, me, other){
  const keys = b.second ? [b.axis, b.second] : (b.key === 'army' ? ['int'] : [b.axis]);
  const rows = keys.map(k=>({ k: k, d: contribOf(b, me, k) - contribOf(b, other, k) }));
  rows.sort((x, y)=>Math.abs(y.d) - Math.abs(x.d));
  return rows;
}

function compareWith(b, me, other, idxGap, ahead, L, l){
  const rows = decideAxes(b, me, other);
  const main = rows[0];
  const other_ = rows.length > 1 ? rows.find(x=>x !== main) : null;
  const meV = Number(me.score[main.k]).toFixed(1), otV = Number(other.score[main.k]).toFixed(1);
  const who = dispName(other) + '（' + other.tier + ' #' + other.rank + '）';
  const gapv = (ahead ? (me._v - other._v) : (other._v - me._v)).toFixed(1);
  let t = '';
  if (l === 'en'){
    t = (ahead ? 'Ahead of ' : 'Behind ') + who + ' by ' + gapv + ': the margin comes mainly from ' + L[main.k] +
      ' (' + meV + ' vs ' + otV + ', weighted gap ' + Math.abs(main.d).toFixed(1) + '). ' + dispName(me) + ' reads as「' + digestOf(me) + '」, ' +
      dispName(other) + ' as「' + digestOf(other) + '」, so on this board the ' + L[main.k] + ' axis goes ' + (main.d > 0 ? 'to ' + dispName(me) : 'to ' + dispName(other)) + '.';
    if (other_) t += ' On ' + L[other_.k] + ' the reverse (' + Number(me.score[other_.k]).toFixed(1) + ' vs ' + Number(other.score[other_.k]).toFixed(1) + '), worth only ' + Math.abs(other_.d).toFixed(1) + ' weighted — not enough to flip the order.';
  } else {
    t = (ahead ? '领先' : '落后') + who + gapv + ' 分：差值主要落在' + L[main.k] + '（' + meV + ' vs ' + otV + '，加权差 ' + Math.abs(main.d).toFixed(1) + '），' +
      '本角色设定「' + digestOf(me) + '」，对方设定「' + digestOf(other) + '」，在该榜的' + L[main.k] + '维度上' + (main.d > 0 ? '本角色占优' : '对方占优') + '；';
    if (other_){
      const mv = Number(me.score[other_.k]).toFixed(1), ov = Number(other.score[other_.k]).toFixed(1), dd = Math.abs(other_.d).toFixed(1);
      let verdict;
      if (other_.d > 0) verdict = ahead ? ('加权差 ' + dd + '，进一步拉开差距') : ('但加权差仅 ' + dd + '，不足以反超');
      else verdict = ahead ? ('但对方加权差仅 ' + dd + '，不足以翻位') : ('差距因此进一步扩大');
      t += '另一方面，' + L[other_.k] + '（' + mv + ' vs ' + ov + '）本角色' + (other_.d > 0 ? '更强' : '更弱') + '，' + verdict + '。';
    }
  }
  return t;
}

function boardReason(b, r, list, idx){
  const s = r.score, L = AXIS_LABEL[lang] || AXIS_LABEL.zh, l = lang === 'en' ? 'en' : 'zh';
  const kv = (k)=>Number(s[k]).toFixed(1);
  r._v = list[idx].v;
  r._army = !!list[idx].army;
  let formula;
  if (b.key === 'army'){
    formula = l === 'en'
      ? 'int ' + kv('int') + (r._army ? ' x1.2' : ' x0.5') + ' = ' + r._v.toFixed(1)
      : '技巧 ' + kv('int') + (r._army ? ' ×1.2（设定含军团/种族/势力）' : ' ×0.5（无军势，只算个人统率）') + ' = ' + r._v.toFixed(1);
  } else if (b.key === 'speed' || b.key === 'tank' || b.key === 'tactics'){
    formula = L[b.axis] + ' ' + kv(b.axis) + ' = ' + r._v.toFixed(1);
  } else {
    formula = L[b.axis] + ' ' + kv(b.axis) + '×' + b.w[0] + ' + ' + L[b.second] + ' ' + kv(b.second) + '×' + b.w[1] + ' = ' + r._v.toFixed(1);
  }
  const prev = idx > 0 ? list[idx - 1] : null;
  const next = idx < list.length - 1 ? list[idx + 1] : null;
  if (prev) { prev.r._v = prev.v; prev.r._army = !!prev.army; }
  if (next) { next.r._v = next.v; next.r._army = !!next.army; }

  const parts = [];
  parts.push((l === 'en' ? 'Formula: ' : '算式：') + formula);
  if (prev) parts.push(compareWith(b, r, prev.r, idx, false, L, l));
  else parts.push(l === 'en' ? 'Rank 1 of this board — no one above; the formula itself is the reason it tops the list.' : '本榜第 1 名，上方无对位者，登顶理由即算式本身满分项。');
  if (next) parts.push(compareWith(b, r, next.r, idx, true, L, l));
  else parts.push(l === 'en' ? 'Tail of the top-12 list — no one below, so this is the cut line.' : '本榜第 12 位（榜尾），下方无入选者，理由为算式与上方差距。');

  const axisOnly = RANK_DATA.filter(x=>x && x.score && !isHidden(x.name)).map(x=>x.score[b.axis]);
  const top = Math.max.apply(null, axisOnly);
  if (r.score[b.axis] >= top - 3) parts.push(l === 'en' ? 'Its primary axis is within 3 points of the table maximum.' : '该主导维度距全表上限不足 3 分。');
  parts.push(l === 'en' ? 'Overall rank ' + r.tier + ' #' + r.rank + ' (' + fmtPower(r) + ').'
    : '综合位次 ' + r.tier + ' #' + r.rank + '（' + fmtPower(r) + '）。');
  return parts.join(' ');
}

function boardHit(b, r){
  if (!b.kw) return false;
  const txt = [r.name||'', r.ability||'', r.version||'', r.note||'', (r.powers||[]).join(' '), (r.moves||[]).join(' ')].join(' ');
  const rx = kwRx(b);
  return !!(rx && rx.test(txt));
}

function boardTop(key, n){
  const b = BOARDS.find(x=>x.key === key);
  const pool = RANK_DATA.filter(r=>r && r.score && !isHidden(r.name))
    .map(r=>{ const o = boardScore(b, r); return { r: r, v: o.v, army: o.army, hit: boardHit(b, r) }; })
    .sort((a, z)=>z.v - a.v);
  // 语义类榜单（辅助/军势）先取命中设定关键词者，不足再按分值补齐
  if (key === 'support') {
    const hit = pool.filter(x=>x.hit);
    if (hit.length >= 8) return hit.slice(0, n || 12);
  }
  if (key === 'army') {
    const hit = pool.filter(x=>x.army);
    if (hit.length >= 8) return hit.slice(0, n || 12);
  }
  return pool.slice(0, n || 12);
}

const BOARD_AI = {};      // 内存缓存：key|lang -> {items, model}
const BOARD_AI_BUSY = {};

function boardFormulaText(b){
  const L = AXIS_LABEL[lang] || AXIS_LABEL.zh;
  if (b.key === 'army') return lang === 'en' ? 'int x1.2 when the profile carries legions/species/factions, x0.5 otherwise' : '技巧/智谋×1.2（设定含军团/种族/势力），无军势则×0.5';
  if (!b.second) return L[b.axis] + (lang === 'en' ? ' only (single axis orders the board)' : '（单一维度直接定序）');
  return L[b.axis] + '×' + b.w[0] + ' + ' + L[b.second] + '×' + b.w[1] + (lang === 'en' ? ' (primary ' + L[b.axis] + ')' : '（主导 ' + L[b.axis] + '）');
}

function boardAITag(b, list){
  return 'mrb3:' + lang + ':' + b.key + ':' + list.map(x=>x.r.name + '@' + x.v.toFixed(1)).join(',').slice(0, 1200);
}

function boardAIGet(b, list){
  const k = boardAITag(b, list);
  if (BOARD_AI[k]) return BOARD_AI[k];
  try {
    const raw = localStorage.getItem(k);
    if (raw) { const o = JSON.parse(raw); if (o && o.items && o.items.length) { BOARD_AI[k] = o; return o; } }
  } catch (e) { /* ignore */ }
  return null;
}

function boardAISet(b, list, obj){
  const k = boardAITag(b, list);
  BOARD_AI[k] = obj;
  try { localStorage.setItem(k, JSON.stringify(obj)); } catch (e) { /* quota */ }
}

function boardPayload(b, list){
  const sc = (BOARD_SCENE[b.key] || BOARD_SCENE.support)[lang === 'en' ? 'en' : 'zh'];
  return {
    lang: lang,
    board: { key: b.key, label: lang === 'en' ? b.en : b.zh, formula: boardFormulaText(b), scene: sc.scene },
    items: list.map((x, i)=>({
      idx: i + 1,
      name: String(dispName(x.r)).trim(),
      tier: x.r.tier, rank: x.r.rank, v: Number(x.v.toFixed(1)),
      axes: x.r.score,
      ability: x.r.ability || '',
      powers: (x.r.powers || []).slice(0, 4),
      moves: (x.r.moves || []).slice(0, 3),
      note: x.r.note || ''
    }))
  };
}

function boardAIRequest(b, list, done){
  const key = b.key + '|' + lang;
  if (BOARD_AI_BUSY[key]) return;
  BOARD_AI_BUSY[key] = true;
  const size = 3;
  const groups = [];
  for (let i = 0; i < list.length; i += size) groups.push(list.slice(i, i + size));
  const base = boardPayload(b, list);
  const ask = (group)=>{
    const names = group.map(g => String(dispName(g.r)).trim());
    const payload = Object.assign({}, base, { items: base.items.filter(o => names.indexOf(o.name) >= 0) });
    return fetch('/api/board', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(r=>r.ok ? r.json() : Promise.reject(r.status))
      .then(j=>{
        if (!j || !Array.isArray(j.items) || !j.items.length) throw 0;
        return j;
      });
  };
  const pause = (ms)=>new Promise(r=>setTimeout(r, ms));
  const merged = [];
  let model = '';
  const step = (i)=>{
    if (i >= groups.length) {
      if (merged.length) {
        boardAISet(b, list, { items: merged, model: model || 'Groq', partial: merged.length < list.length });
        done(true);
      } else {
        done(false);
      }
      BOARD_AI_BUSY[key] = false;
      return;
    }
    ask(groups[i])
      .catch(()=>pause(1600).then(()=>ask(groups[i])))
      .then(j=>{
        merged.push.apply(merged, j.items);
        if (!model && j.model) model = j.model;
        return pause(400);
      })
      .catch(()=>null)
      .then(()=>step(i + 1));
  };
  step(0);
}

function boardItemHTML(b, list, aiMap, i){
  const x = list[i], r = x.r;
  const hit = aiMap[String(dispName(r)).trim()];
  const cap = (hit && hit.capability) || boardCapability(b, r);
  const reason = (hit && hit.reason) || boardReason(b, r, list, i);
  const sim = (hit && hit.sim) || boardScenario(b, r, list, i);
  return '<div class="board-item' + (hit ? ' ai' : '') + '" data-name="' + esc(r.name) + '" role="button" tabindex="0">' +
    '<div class="bi-head">' +
      '<span class="bi-rank">' + (i + 1) + '</span>' +
      '<img class="bi-av" src="' + esc(bust(r.av)) + '" alt="">' +
      '<span class="bi-name">' + esc(dispName(r)) + '</span>' +
      '<span class="bi-tier">' + r.tier + ' #' + r.rank + '</span>' +
      '<span class="bi-v">' + x.v.toFixed(1) + '</span>' +
    '</div>' +
    '<div class="bi-row"><b>' + (lang === 'en' ? 'Specialty' : '专项能力') + '：</b>' + esc(cap) + '</div>' +
    '<div class="bi-row"><b>' + (lang === 'en' ? 'Why this rank' : '上榜理由') + '：</b>' + esc(reason) + '</div>' +
    '<div class="bi-row"><b>' + (lang === 'en' ? 'Simulation' : '推演举例') + '：</b>' + esc(sim) + '</div>' +
  '</div>';
}

function renderBoards(b, list, ai, state){
  const active = b.key;
  const tabs = BOARDS.map(x=>'<button class="board-tab' + (x.key === active ? ' on' : '') + '" data-board="' + x.key + '" type="button">' + (lang === 'en' ? x.en : x.zh) + '</button>').join('');
  const aiMap = {};
  ((ai && ai.items) || []).forEach(o=>{ aiMap[String(o.name).trim()] = o; });
  const items = list.map((x, i)=>boardItemHTML(b, list, aiMap, i)).join('');
  const status = state === 'loading'
    ? (lang === 'en' ? ' · AI reasoning generating…' : ' · AI 推演生成中…')
    : state === 'ai'
      ? ((lang === 'en' ? ' · AI reasoning · ' : ' · AI 推演 · 模型 ') + (ai && ai.model ? ai.model : 'Groq'))
      : (lang === 'en' ? ' · offline reasoning (AI unavailable)' : ' · 离线推演（AI 暂不可用）');
  modalBody.innerHTML = '<h2 class="modal-h">' + (lang === 'en' ? 'Specialty Boards' : '专项榜') + '</h2>' +
    '<div class="board-tabs">' + tabs + '</div>' +
    '<p class="board-desc">' + (lang === 'en' ? b.desc.en : b.desc.zh) +
      (lang === 'en' ? ' · top 12 · click a character for the full profile' : ' · 取前 12 名 · 点击人物查看完整档案') +
      '<span class="board-status">' + esc(status) + '</span></p>' +
    '<div class="board-list">' + items + '</div>';
  modal.classList.remove('hidden');
  modalBody.querySelectorAll('.board-tab').forEach(el=>el.addEventListener('click', ()=>openBoards(el.dataset.board)));
  modalBody.querySelectorAll('.board-item').forEach(el=>{
    const go = ()=>openDetail(el.dataset.name);
    el.addEventListener('click', go);
    el.addEventListener('keydown', e=>{ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

function openBoards(key){
  const active = key || 'support';
  const b = BOARDS.find(x=>x.key === active);
  const list = boardTop(active, 12);
  const cached = boardAIGet(b, list);
  renderBoards(b, list, cached, cached ? 'ai' : 'loading');
  if (cached) return;
  if (lang === 'en') { renderBoards(b, list, null, 'fallback'); }
  boardAIRequest(b, list, ok=>{
    if (modal.classList.contains('hidden')) return;
    const cur = modalBody.querySelector('.board-tab.on');
    if (!cur || cur.dataset.board !== active) return;
    const got = boardAIGet(b, list);
    renderBoards(b, list, got, ok && got ? 'ai' : 'fallback');
  });
}

const boardBtn = document.getElementById('boardBtn');
if (boardBtn) boardBtn.addEventListener('click', ()=>openBoards('support'));
