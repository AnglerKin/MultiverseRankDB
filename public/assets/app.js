// RANK_DATA 由 data.js 提供
const board = document.getElementById('board');
const search = document.getElementById('search');
const tierFilter = document.getElementById('tierFilter');
const sysFilter = document.getElementById('sysFilter');
const count = document.getElementById('count');
const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const toast = document.getElementById('toast');

const TIER_ORDER = ['T0','T1','T2','T2.5','T3','T4','T5','T6','T7'];
const TIER_DESC = {
  T0:'叙事/本源层', T1:'宇宙级 / 法庭级', T2:'宇宙实体 / 顶级概念', 'T2.5':'亚全能 / 改写现实',
  T3:'单体宇宙顶级', T4:'行星·强者级', T5:'英雄天花板', T6:'常规英雄 / 中坚', T7:'杂兵 / 低层'
};
const AXES = [['pow','力量'],['spe','速度'],['dur','耐久'],['enr','能量'],['int','技巧'],['real','规则/现实']];

function uniq(arr){return [...new Set(arr)].filter(Boolean).sort();}
function esc(s){return (s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function findByName(n){return RANK_DATA.find(r=>r.name===n);}

const systems = uniq(RANK_DATA.map(r=>r.system));
systems.forEach(s=>{const o=document.createElement('option');o.value=s;o.textContent=s;sysFilter.appendChild(o);});
TIER_ORDER.forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;tierFilter.appendChild(o);});

// ordered list for comparison dropdowns
const ordered = RANK_DATA.slice().sort((a,b)=>{
  const ta=TIER_ORDER.indexOf(a.tier), tb=TIER_ORDER.indexOf(b.tier);
  if(ta!==tb) return ta-tb;
  return (parseInt(a.rank)||0)-(parseInt(b.rank)||0);
});

function axisBars(score){
  return AXES.map(([k,label])=>{
    const v=score[k]||0;
    return `<div class="bar-row"><span class="bar-label">${label}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${v}%"></span></span>
      <span class="bar-val">${v}</span></div>`;
  }).join('');
}

function scoreLine(r){
  return `<div class="score-line"><span class="score-total">综合 <b>${r.score.total}</b></span></div>`;
}

function render(){
  const q=search.value.trim().toLowerCase(), tf=tierFilter.value, sf=sysFilter.value;
  const rows=RANK_DATA.filter(r=>{
    if(tf && r.tier!==tf) return false;
    if(sf && r.system!==sf) return false;
    if(q){const hay=(r.name+' '+r.system+' '+r.version+' '+r.ability).toLowerCase();if(!hay.includes(q))return false;}
    return true;
  });
  count.textContent=`共 ${rows.length} 名`;
  board.innerHTML='';
  TIER_ORDER.forEach(t=>{
    const list=rows.filter(r=>r.tier===t);
    if(!list.length) return;
    const sec=document.createElement('section');
    sec.className='tier tier-'+t.replace('.','\\.');
    const head=document.createElement('div'); head.className='tier-head';
    head.innerHTML=`<h2>${t}</h2><span class="desc">${TIER_DESC[t]||''}</span>`;
    sec.appendChild(head);
    const grid=document.createElement('div'); grid.className='grid';
    list.forEach(r=>{
      const card=document.createElement('article'); card.className='card';
      card.dataset.name=r.name;
      const av=r.av?`<img class="av" src="${r.av}" alt="${esc(r.name)}" loading="lazy">`:`<div class="av"></div>`;
      const ty=r.ty?`<div class="toyline"><img src="${r.ty}" alt="玩具" loading="lazy"><span>量产人偶</span></div>`:'';
      card.innerHTML=`${av}
        <div class="body">
          <div class="name">${esc(r.name)}</div>
          <div class="badges"><span class="badge sys">${esc(r.system)}</span><span class="badge">${esc(r.version)}</span></div>
          ${scoreLine(r)}
          <p class="ability">${esc(r.ability)}</p>
          ${ty}
        </div>`;
      card.addEventListener('click',()=>openDetail(r.name));
      grid.appendChild(card);
    });
    sec.appendChild(grid); board.appendChild(sec);
  });
  if(!board.children.length){board.innerHTML='<div class="empty">没有匹配的角色</div>';}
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

function openDetail(name){
  const r=findByName(name); if(!r) return;
  const av=r.av?`<img class="modal-av" src="${r.av}" alt="${esc(r.name)}">`:`<div class="modal-av empty"></div>`;
  const ty=r.ty?`<div class="meta"><b>量产人偶：</b><img class="toy-mini" src="${r.ty}" alt="玩具"></div>`:'';
  const rels=(r.rels||[]).map(n=>relChip(n,true));
  const miss=(r.missingRels||[]).map(n=>relChip(n,false));
  modalBody.innerHTML=`
    <div class="modal-head">${av}
      <div>
        <div class="modal-name">${esc(r.name)}</div>
        <div class="badges"><span class="badge sys">${esc(r.system)}</span><span class="badge">${esc(r.version)}</span><span class="badge">${r.tier} · 档位 ${esc(r.rank)}</span></div>
        <div class="score-line big"><span class="score-total">综合战力 <b>${r.score.total}</b> / 1000</span></div>
      </div>
    </div>
    <div class="modal-score">${axisBars(r.score)}</div>
    <div class="modal-section"><b>故事背景</b><p>${esc(r.story||r.ability)}</p></div>
    <div class="modal-section"><b>核心能力</b><p>${esc(r.ability)||'—'}</p></div>
    ${r.peer?`<div class="modal-section"><b>同级对位</b><p>${esc(r.peer)}</p></div>`:''}
    ${r.note?`<div class="modal-section"><b>备注</b><p>${esc(r.note)}</p></div>`:''}
    ${ty}
    ${rels.length||miss.length?`<div class="modal-section"><b>关联角色</b><div class="chips">${rels.map(c=>c.outerHTML).join('')}${miss.map(c=>c.outerHTML).join('')}</div></div>`:''}
  `;
  // rebind relation chips (outerHTML strips listeners)
  modalBody.querySelectorAll('.chip-link').forEach((c,i)=>{const n=r.rels[i];c.addEventListener('click',()=>openDetail(n));});
  let mi=0; modalBody.querySelectorAll('.chip-add').forEach(c=>{const n=r.missingRels[mi++];c.addEventListener('click',()=>openAddPrompt(n));});
  modal.classList.remove('hidden');
}

function openAddPrompt(name){
  const wish=getWishlist();
  const already=wish.includes(name);
  modalBody.innerHTML=`
    <div class="modal-head"><div class="modal-av empty">?</div>
      <div><div class="modal-name">${esc(name)}</div><div class="meta">尚未收录进当前排行榜</div></div>
    </div>
    <div class="modal-section"><p>「${esc(name)}」目前不在战力榜中。是否加入<b>待添加清单</b>，方便后续补录？</p></div>
    <div class="modal-actions">
      <button id="wishAdd" class="btn btn-primary" type="button">${already?'已在清单中':'加入待添加清单'}</button>
      <button class="btn btn-ghost" data-close type="button">关闭</button>
    </div>`;
  const addBtn=document.getElementById('wishAdd');
  addBtn.addEventListener('click',()=>{
    if(!already){wish.push(name);saveWishlist(wish);showToast(`已把「${name}」记入待添加清单`);}
    else showToast('该角色已在待添加清单中');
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

ordered.forEach(r=>{
  const oa=document.createElement('option');oa.value=r.name;oa.textContent=`${r.tier} · ${r.name}`;cmpA.appendChild(oa);
  const ob=document.createElement('option');ob.value=r.name;ob.textContent=`${r.tier} · ${r.name}`;cmpB.appendChild(ob);
});
cmpA.value=ordered[0].name; cmpB.value=ordered[Math.min(1,ordered.length-1)].name;

function cmpCard(r, side){
  if(!r) return '<div class="cmp-card empty">未选择</div>';
  const av=r.av?`<img class="cmp-av" src="${r.av}" alt="${esc(r.name)}">`:`<div class="cmp-av empty"></div>`;
  return `<div class="cmp-card ${side}">
    ${av}
    <div class="cmp-name">${esc(r.name)}</div>
    <div class="badges"><span class="badge sys">${esc(r.system)}</span><span class="badge">${r.tier}</span></div>
    <div class="cmp-total">${r.score.total}<span>/1000</span></div>
    <div class="cmp-bars">${axisBars(r.score)}</div>
  </div>`;
}

function renderCompare(){
  const a=findByName(cmpA.value), b=findByName(cmpB.value);
  if(!a||!b){cmpResult.innerHTML='';return;}
  let verdict, cls='';
  if(a.score.total>b.score.total){verdict=`${a.name} 综合占优`;cls='win-a';}
  else if(b.score.total>a.score.total){verdict=`${b.name} 综合占优`;cls='win-b';}
  else{verdict='双方综合战力持平';cls='tie';}
  const gap=Math.abs(a.score.total-b.score.total);
  cmpResult.innerHTML=`
    <div class="cmp-grid ${cls}">
      ${cmpCard(a,'a')}
      <div class="cmp-mid"><div class="cmp-verdict">${verdict}</div><div class="cmp-gap">${gap?`分差 ${gap}`:'平局'}</div></div>
      ${cmpCard(b,'b')}
    </div>
    <p class="cmp-note">注：分值为按梯队与档位生成的综合估算（含力量/速度/耐久/能量/技巧/规则现实），仅供同口径参考，不代表实战必胜。</p>`;
}

document.getElementById('cmpToggle').addEventListener('click',()=>{cmpPanel.classList.toggle('hidden');renderCompare();});
document.getElementById('cmpClose').addEventListener('click',()=>cmpPanel.classList.add('hidden'));
cmpA.addEventListener('change',renderCompare);
cmpB.addEventListener('change',renderCompare);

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
render();
