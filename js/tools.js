// 분야별 AI 도구 페이지입니다. 도구는 tools.json, 글은 lang/tools.en.json과 lang/tools.ko.json에 있습니다.
// 디자인과 언어 이름은 첫 화면과 같은 lang/en.json, lang/ko.json을 함께 씁니다.
import {LANGS,langBtn,openLangs} from './langs.js?v=43';
const SKINS=['toys','arcade','cabinet'], V='?v=43';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const root=document.documentElement, app=$('#app');
const getJSON=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error(p+' '+r.status);return r.json()};
const words=async l=>{const [a,b]=await Promise.all([getJSON(`lang/${l}.json`),getJSON(`lang/tools.${l}.json`)]);return {...a,...b}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const want=k=>{let v=new URLSearchParams(location.search).get(k);try{v=v||localStorage.getItem(k)}catch{}return v};

let data, en, dict, lang; const turn={design:0,lang:0};
const picked=new Set(), kind={};
const t=(k,v={})=>String(dict[k]??en[k]??k).replace(/\{(\w+)\}/g,(m,n)=>v[n]??m), T=(k,v)=>esc(t(k,v));

// 쓸 수 있는 언어는 사이트 목록에만 쓰이므로 여기서는 버튼의 개수만 다시 그립니다.
const L={T,t,lang:()=>lang,say:v=>change('lang',v),use:()=>{$('#lang').closest('.pick').outerHTML=langBtn(L)}};
// 위쪽 메뉴: js/app.js의 links와 같은 순서로 둡니다.
const links=here=>[['./','to.home'],['list.html','to.list'],['tools.html','tools']].map(([u,k])=>`<a class="jump" href="${u}"${u===here?' aria-current="page"':''}>${T(k)}</a>`).join('');
const select=(id,label,opts,val)=>`<label class="pick"><span>${T(label)}</span><select id="${id}">${opts.map(([v,n])=>`<option value="${v}"${v===val?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
const card=x=>`<article role="listitem" data-id="${x.id}"><h3>${T(x.id+'.n')}</h3><p>${T(x.id+'.d')}</p>
<dl><div><dt>${T('free')}</dt><dd>${T(x.id+'.f')}</dd></div><div><dt>${T('paid')}</dt><dd>${T(x.id+'.p')}</dd></div><div><dt>${T('note')}</dt><dd>${T(x.id+'.w')}</dd></div></dl>
<span class="tags">${x.tags.map(id=>`<button type="button" class="tag ${kind[id]}" data-tag="${id}">${T('tag.'+id)}</button>`).join('')}</span>
<p class="end"><a class="open" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" aria-label="${T(x.id+'.n')} ${T('open')}">${T('open')}</a><a class="src" href="${esc(x.source)}" target="_blank" rel="noopener noreferrer">${T(x.guide?'src2':'src')}</a></p></article>`;

// 같은 줄의 태그는 하나만 맞아도 되고, 다른 줄끼리는 모두 맞아야 합니다.
const match=(x,set=picked)=>data.tagGroups.every(g=>{const on=g.tags.filter(a=>set.has(a.id));return !on.length||on.some(a=>x.tags.includes(a.id))});
const update=()=>{
  const hit=data.tools.filter(x=>match(x));
  for(const a of $$('article')) a.hidden=!hit.some(x=>x.id===a.dataset.id);
  for(const c of data.categories){const off=!hit.some(x=>x.cat===c.id);$('#'+c.id).hidden=off;$(`nav [href="#${c.id}"]`).hidden=off}
  for(const b of $$('[data-chip]')){
    const id=b.dataset.chip, g=data.tagGroups.find(g=>g.tags.some(a=>a.id===id));
    const rest=new Set([...picked].filter(p=>!g.tags.some(a=>a.id===p)).concat(id));
    b.setAttribute('aria-pressed',picked.has(id)); b.disabled=!picked.has(id)&&!data.tools.some(x=>match(x,rest));
  }
  $('#count').textContent=t(hit.length?'count':'empty',{n:hit.length}); $('#all').hidden=!picked.size;
};
const render=()=>{
  root.lang=lang; document.title=t('title'); $('meta[name=description]').content=t('lead',{n:data.tools.length});
  app.innerHTML=`<div class="hero top"><div class="bar">${select('design','design',SKINS.map(d=>[d,t('design.'+d)]),root.dataset.design)}${langBtn(L)}${links('tools.html')}</div>
<div class="head"><h1>${T('h')}</h1><p class="lead">${T('lead',{n:data.tools.length})}</p></div></div>
<nav aria-label="${T('cats')}"><div>${data.categories.map(c=>`<a href="#${c.id}">${T(c.id+'.t')}</a>`).join('')}</div></nav>
<main><div class="find" id="find"><div class="fh"><h2>${T('find')}</h2><p id="count" role="status"></p><button id="all" type="button" hidden>${T('all')}</button></div><p class="how">${T('how')}</p>
${data.tagGroups.map(g=>`<div class="row" role="group" aria-label="${T(g.id)}"><b>${T(g.id)}</b>${g.tags.map(a=>`<button type="button" class="chip tag ${a.kind}" data-chip="${a.id}"><span>${T('tag.'+a.id)}</span> <small>${data.tools.filter(x=>x.tags.includes(a.id)).length}</small></button>`).join('')}</div>`).join('')}</div>
${data.categories.map(c=>`<section id="${c.id}" style="--c:${c.color}"><header><h2>${T(c.id+'.t')}</h2><p>${T(c.id+'.s')}</p></header><div class="cards" role="list">${data.tools.filter(x=>x.cat===c.id).map(card).join('')}</div></section>`).join('')}
</main><footer><p>${T('foot1')}</p><p>${T('foot2')}</p><p>${T('foot3')}</p></footer>`;
  update();
};
const css=d=>new Promise(done=>{
  const old=$('#skin'); if(old.dataset.of===d) return done(()=>{});
  const l=document.createElement('link'); l.rel='stylesheet'; l.href=`css/${d}.css${V}`; l.media='not all'; l.dataset.of=d;
  l.onload=l.onerror=()=>done(use=>{if(use){l.media='all';l.id='skin';old.remove()}else l.remove()}); old.after(l);
});
const change=async(id,v)=>{
  const me=++turn[id], y=scrollY;
  if(id==='design'){const apply=await css(v); if(me!==turn[id]) return apply(false); apply(true); root.dataset.design=v}
  else{let d; try{d=v==='en'?en:await words(v)}catch{return} if(me!==turn[id]) return; dict=d; lang=v}
  save(id,v);
  const u=new URL(location); if(u.searchParams.has(id)){u.searchParams.delete(id);history.replaceState(null,'',u)}
  render(); scrollTo({top:y,behavior:'instant'}); $('#'+id).focus({preventScroll:true});
};
app.addEventListener('change',e=>{if(e.target.id==='design') change('design',e.target.value)});
app.addEventListener('click',e=>{
  const tag=e.target.closest('[data-tag]'), chip=e.target.closest('[data-chip]');
  if(e.target.closest('#lang')) openLangs(L);
  else if(tag){picked.clear();picked.add(tag.dataset.tag);update();$('#find').scrollIntoView();$(`[data-chip="${tag.dataset.tag}"]`).focus({preventScroll:true})}
  else if(chip){const id=chip.dataset.chip;picked.has(id)?picked.delete(id):picked.add(id);update()}
  else if(e.target.closest('#all')){picked.clear();update();$('[data-chip]').focus({preventScroll:true})}
});
try{
  lang=LANGS.some(l=>l[0]===want('lang'))?want('lang'):'en';
  let extra; [data,en,extra]=await Promise.all([getJSON('tools.json'),words('en'),lang==='en'?null:words(lang).catch(()=>null)]);
  dict=extra||en; if(!extra) lang='en';
  for(const g of data.tagGroups) for(const a of g.tags) kind[a.id]=a.kind;
  render();
  if(location.hash.length>1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}catch(e){
  console.error(e);
  app.innerHTML='<p style="padding:24px">The page could not load. Please refresh.<br>화면을 불러오지 못했어요. 새로고침해 주세요.</p>';
}
