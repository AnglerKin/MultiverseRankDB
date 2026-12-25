// RANK_DATA 由 data.js 提供：[{tier,rank,name,system,version,ability,peer,note,av,ty}]
const board = document.getElementById('board');
const search = document.getElementById('search');
const tierFilter = document.getElementById('tierFilter');
const sysFilter = document.getElementById('sysFilter');
const count = document.getElementById('count');

const TIER_ORDER = ['T0','T1','T2','T2.5','T3','T4','T5','T6','T7'];
const TIER_DESC = {
  T0:'叙事/本源层', T1:'宇宙级 / 法庭级', T2:'宇宙实体 / 顶级概念', 'T2.5':'亚全能 / 改写现实',
  T3:'单体宇宙顶级', T4:'行星·强者级', T5:'英雄天花板', T6:'常规英雄 / 中坚', T7:'杂兵 / 低层'
};

function uniq(arr){return [...new Set(arr)].filter(Boolean).sort()}
const systems = uniq(RANK_DATA.map(r=>r.system));
systems.forEach(s=>{ const o=document.createElement('option');o.value=s;o.textContent=s;sysFilter.appendChild(o); });
TIER_ORDER.forEach(t=>{ const o=document.createElement('option');o.value=t;o.textContent=t;tierFilter.appendChild(o); });

function esc(s){return (s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}

function render(){
  const q=search.value.trim().toLowerCase(), tf=tierFilter.value, sf=sysFilter.value;
  const rows=RANK_DATA.filter(r=>{
    if(tf && r.tier!==tf) return false;
    if(sf && r.system!==sf) return false;
    if(q){ const hay=(r.name+' '+r.system+' '+r.version+' '+r.ability).toLowerCase(); if(!hay.includes(q)) return false; }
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
      const av=r.av?`<img class="av" src="${r.av}" alt="${esc(r.name)}" loading="lazy">`:`<div class="av"></div>`;
      const ty=r.ty?`<div class="toyline"><img src="${r.ty}" alt="玩具" loading="lazy"><span>量产人偶</span></div>`:'';
      const peer=r.peer?`<div class="meta"><b>同级对位：</b>${esc(r.peer)}</div>`:'';
      const note=r.note?`<div class="meta"><b>备注：</b>${esc(r.note)}</div>`:'';
      card.innerHTML=`${av}
        <div class="body">
          <div class="name">${esc(r.name)}</div>
          <div class="badges"><span class="badge sys">${esc(r.system)}</span><span class="badge">${esc(r.version)}</span></div>
          <p class="ability">${esc(r.ability)}</p>
          ${peer}${note}${ty}
        </div>`;
      grid.appendChild(card);
    });
    sec.appendChild(grid); board.appendChild(sec);
  });
  if(!board.children.length){ board.innerHTML='<div class="empty">没有匹配的角色</div>'; }
}
search.addEventListener('input',render);
tierFilter.addEventListener('change',render);
sysFilter.addEventListener('change',render);
render();
