import {toy,pixel,sketch} from './art.js?v=42';
import {LANGS,mine,names,langBtn,openLangs} from './langs.js?v=42';

// 첫 화면(index.html)과 사이트 목록(list.html)이 이 파일을 함께 씁니다. html의 data-page가 list면 목록을 그립니다.
// 언어 더하기: lang/ko.json을 복사해 번역하고(예: lang/ja.json) js/langs.js의 LANGS에 한 줄을 더합니다.
// 사이트 더하기: sites.json에 한 줄을 더하고, lang 폴더의 모든 파일에 이름(.n)과 설명(.d)을 더합니다.

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const app=$('#app'), root=document.documentElement, onList=root.dataset.page==='list';
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const getJSON=async p=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error(p+' '+r.status);return r.json()};

// 앨범(꺼낸 카드)과 '나도 해 봤어요' 표시는 방문자의 브라우저에만 저장합니다.
const load=k=>{try{const v=JSON.parse(localStorage.getItem(k));return new Set(Array.isArray(v)?v:[])}catch{return new Set()}};
const got=load('album'), did=load('did');
const keep=()=>{save('album',JSON.stringify([...got]));save('did',JSON.stringify([...did]))};

let data, en, dict, lang, design, now, gift, deck=[], only=false;
// 목록에서 찾는 말(word)과 기분(mood). 기분은 태그 여러 개 중 하나만 맞아도 보입니다.
let word='', mood='';
const MOODS={daily:['daily'],think:['word','mystery'],rest:['watch'],friends:['friends']};
const picked=new Set();
// 고른 태그: 첫 화면은 이 탭에만 기억하고, 목록은 주소(?tag=)에 남깁니다.
const remember=()=>{
  if(onList){const u=new URL(location);for(const [k,v] of [['tag',[...picked].join()],['mood',mood],['q',word.trim()]]) v?u.searchParams.set(k,v):u.searchParams.delete(k);history.replaceState(null,'',u.href.replace(/%2C/g,','))}
  else try{sessionStorage.setItem('box',JSON.stringify({only,picked:[...picked]}))}catch{}
};
const recall=()=>{
  let s={}; try{s=onList?{picked:(new URLSearchParams(location.search).get('tag')||'').split(',')}:JSON.parse(sessionStorage.getItem('box'))||{}}catch{}
  if(onList){const u=new URLSearchParams(location.search); word=u.get('q')||''; mood=Object.hasOwn(MOODS,u.get('mood')||'')?u.get('mood'):''}
  only=!onList&&!!s.only; for(const id of s.picked||[]) if(kind[id]&&kind[id]!=='lang') picked.add(id);
};
const t=(k,v={})=>String(dict[k]??en[k]??k).replace(/\{(\w+)\}/g,(m,n)=>v[n]??m);
const T=(k,v)=>esc(t(k,v));
const kind={};
const L={T,t,lang:()=>lang,say:v=>change('lang',v),use:()=>{const y=scrollY;back.hidden=true;if(now&&!usable(now)){deck=[];now=draw()||now}render();scrollTo({top:y,behavior:'instant'})}};
const num=x=>String(data.sites.indexOf(x)+1).padStart(3,'0');
const color=x=>data.categories.find(c=>c.id===x.cat).color;

// ---- 모든 디자인이 함께 쓰는 조각
const tags=x=>`<span class="tags">${x.tags.map(id=>`<span class="tag ${kind[id]}" data-tag="${id}">${T('tag.'+id)}</span>`).join('')}</span>`;
const warn=x=>dict[x.id+'.w']||en[x.id+'.w']?`<span class="warn">${T(x.id+'.w')}</span>`:'';
const note=x=>`<span class="note"><b>${T(x.tried?'note.tried':'note.look')}</b> ${T(x.id+'.v')}</span>`;
const shot=x=>x.shot?`<img src="shots/${x.id}.webp?v=42" width="640" height="400" loading="lazy" alt="${T('shot',{name:t(x.id+'.n')})}">`:'';
// 쓸 수 있는 언어(mine)를 골라 두었으면 그 언어 중 하나로 되는 곳과 '언어 필요 없음'만 씁니다.
// 안 골랐으면 화면 글의 언어로도 영어로도 못 쓰는 곳은 목록 맨 아래로 모으고 상자에서도 뺍니다.
// 게임팩 스티커: 섬네일을 도트 그림으로 줄인 것입니다 (tools/pixel-labels.py). 섬네일이 없으면 자동 그림을 씁니다.
const label=x=>x.shot?`<img src="shots/px/${x.id}.webp?v=42" width="88" height="55" loading="lazy" alt="">`:pixel(x);
// 진열대에서는 긴 이름 대신 짧은 이름(아이디.s)이 있으면 그것을 씁니다.
const short=x=>T(x.id+'.s' in dict?x.id+'.s':x.id+'.n');
const usable=x=>[...(mine.size?mine:[lang,'en']),'nolang'].some(l=>x.tags.includes(l));
const sections=()=>[...data.categories.map(c=>({...c,sites:data.sites.filter(x=>x.cat===c.id&&usable(x))})),
  {id:'other',color:'#6b6478',sites:data.sites.filter(x=>!usable(x))}].filter(c=>c.sites.length);
// 오늘의 카드: 날짜와 아이디로 순서를 정해서, 서버 없이도 같은 날에는 모두 같은 카드가 나옵니다. 지난 2주에 나온 카드는 건너뜁니다.
const day=(back=0)=>{const d=new Date(); d.setDate(d.getDate()-back); return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const hash=s=>{let h=2166136261; for(const c of s) h=Math.imul(h^c.charCodeAt(0),16777619); h=Math.imul(h^h>>>15,2246822507); return (h^h>>>13)>>>0};
let daily={};
const today=()=>{
  const all=data.sites.filter(x=>!x.strangers&&usable(x)), d=day(), key=d+all.map(x=>x.id); if(daily.key===key) return daily.x;
  const by=d=>all.map(x=>[hash(d+x.id),x]).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);
  const past=new Set(Array.from({length:13},(_,i)=>by(day(i+1))[0]));
  const list=by(d); daily={key,x:list.find(x=>!past.has(x))||list[0]}; return daily.x;
};
const go=x=>`<a class="go" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${T('go')}</a>`;
const slots=()=>data.sites.filter(x=>!x.strangers&&(usable(x)||got.has(x.id)));
const didBtn=(x,key='did')=>`<button type="button" class="did" data-did="${x.id}" aria-pressed="${did.has(x.id)}">${T(key)}</button>`;
// 휴대폰에서는 짧은 말로 바꿔 보여 줍니다.
const two=(a,b)=>`<span class="long">${T(a)}</span><span class="short">${T(b)}</span>`;
const acts=x=>`<span class="acts"><button type="button" class="did" data-did="${x.id}" aria-pressed="${did.has(x.id)}">${two('did','did.short')}</button><button type="button" id="share">${two('share','share.short')}</button><button type="button" id="more">${T('more')}</button></span>`;
const from=x=>gift===x.id?`<p class="gift">${T('gift')}</p>`:x===today()?`<p class="gift">${T('today.'+design)}</p>`:'';
const select=(id,label,opts,val)=>`<label class="pick"><span>${T(label)}</span><select id="${id}">${opts.map(([v,n])=>`<option value="${v}"${v===val?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
// 세 페이지의 위쪽 메뉴는 순서와 위치가 같아야 합니다. 바꿀 때는 js/tools.js의 links도 함께 고칩니다.
const links=here=>[['./','to.home'],['list.html','to.list'],['tools.html','tools']].map(([u,k])=>`<a class="jump" href="${u}"${u===here?' aria-current="page"':''}>${T(k)}</a>`).join('');
const bar=()=>`<div class="bar">${select('design','design',Object.keys(DESIGNS).map(d=>[d,t('design.'+d)]),design)}${langBtn(L)}${links(onList?'list.html':'./')}<button id="album" type="button" aria-haspopup="dialog">${T('album')} <b></b></button></div>`;
const lead=()=>`<p class="lead">${T('lead',{n:data.sites.length})} ${T('how.'+design)}</p>`;
const pullBtn=()=>`<button id="pull" type="button">${T('pull.'+design)}</button>`;
const sw=()=>`<label class="sw"><input id="only" type="checkbox" role="switch"${only?' checked':''}><span>${T('only')}</span></label>`;
const hint=()=>`<p class="hint"><span id="hint" role="status"></span> <button type="button" id="choose" hidden>${T('choose')}</button></p>`;
const logo=(two)=>`<h1>${two?'Bored<br>Pop':'BoredPop'} <small>AI</small></h1>`;

// 사이트가 늘어선 진열대: 하나를 누르면 그 카드가 나옵니다. 모양은 디자인마다 다릅니다. (딱지 진열판, 팩 상자, 서류철 꽂이)
const shelf=()=>`<div class="packs"><div class="ph"><b>${T('shelf.'+design)}</b><button type="button" data-roll="-1" aria-label="${T('shelf.prev')}">◀</button><button type="button" data-roll="1" aria-label="${T('shelf.next')}">▶</button></div>
<div class="rack">${data.sites.filter(x=>!x.strangers).sort((a,b)=>(b===today())-(a===today())).map(x=>`<button type="button" class="pack" data-pack="${x.id}" style="--c:${color(x)}" title="${T(x.id+'.n')}" aria-label="${T('shelf.pick',{name:t(x.id+'.n')})}"><span>${(DESIGNS[design].label||DESIGNS[design].art)(x)}</span><b>${short(x)}</b>${x===today()?`<i class="td">${T('today.tag')}</i>`:''}</button>`).join('')}</div></div>`;

// ---- 디자인마다 다른 첫 화면. card는 꺼낸 카드의 글, big은 큰 그림입니다.
const DESIGNS={
toys:{art:toy,
  hero:()=>`${bar()}<div class="grid"><div class="say">${logo()}${lead()}
${shelf()}</div>
<div class="disc"><div id="big" class="anim"></div>
<div class="carton"><svg class="flaps" viewBox="0 0 560 100" aria-hidden="true"><g stroke="#1c2a8c" stroke-width="6" stroke-linejoin="round"><path d="M66 46 4 6l28 86 44 6zM494 46l62-40-28 86-44 6z" fill="#c98b4a"/><g stroke-width="5"><circle cx="112" cy="62" r="42" fill="#ffdd1f"/><circle cx="452" cy="60" r="42" fill="#41c7e8"/><circle cx="194" cy="72" r="42" fill="#fffef8"/><circle cx="370" cy="70" r="42" fill="#ff8b2b"/><circle cx="282" cy="78" r="44" fill="#ff8db9"/></g></g></svg>
<div class="box"><b><span class="label">${T('toys.box')}</span><span class="now" aria-hidden="true"></span></b>${pullBtn()}${sw()}${hint()}</div></div></div>
<div class="fit"><div><div id="card" class="slip" aria-live="polite"></div></div></div></div>`,
  card:x=>`${from(x)}${x.shot?`<span class="peek">${shot(x)}</span>`:''}<b class="cat">${T(x.cat+'.t')}</b><h2>${T(x.id+'.n')}</h2><p class="d">${T(x.id+'.d')}</p>${note(x)}${warn(x)}${tags(x)}${go(x)}${acts(x)}`,
  big:toy},
arcade:{art:pixel,label,
  hero:()=>`${bar()}<div class="grid"><div class="say">${logo(true)}${lead()}
${shelf()}</div>
<div class="body"><div class="bezel"><p class="power"><i></i>${T('arcade.power')}</p><div class="lcd"><div class="fit"><div><div id="card" class="anim" aria-live="polite"></div></div></div></div></div>
<div class="pad"><div class="opts">${sw()}${hint()}</div>
<div class="keys"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M42 6h36v36h36v36H78v36H42V78H6V42h36z" fill="#1a1530"/><path d="M42 6h36v36h36v30H78v36H42V72H6V42h36z" fill="#3b3555"/><circle cx="60" cy="57" r="13" fill="#2c2743"/></svg><div class="ab"><a id="goto" class="go" target="_blank" rel="noopener noreferrer">${T('go')}</a>${pullBtn()}</div></div></div></div></div>`,
  card:x=>`<div class="screen">${label(x)}<b>${T(x.cat+'.t')}</b></div><div>${from(x)}<h2>${T(x.id+'.n')}</h2><p class="d">${T(x.id+'.d')}<i class="cur"></i></p>${note(x)}${warn(x)}${tags(x)}${acts(x)}</div>`},
cabinet:{art:sketch,
  hero:()=>`${bar()}<div class="grid"><div class="say"><div class="plate"><i></i><i></i><i></i><i></i>${logo()}<p>${T('cabinet.sub')}</p></div>${lead()}
${shelf()}</div>
<div class="desk"><div class="lift fit"><div class="anim" id="paper"><svg class="clip" viewBox="0 0 40 110" aria-hidden="true"><path d="M10 34v48a11 11 0 0 0 22 0V22a9 9 0 0 0-18 0v54a4 4 0 0 0 9 0V34" fill="none" stroke="#8d979f" stroke-width="4" stroke-linecap="round"/></svg><div id="card" aria-live="polite"></div></div></div>
<div class="rackpaper" aria-hidden="true"></div><div class="drawer"><b>${T('cabinet.drawer')}</b>${pullBtn()}${sw()}${hint()}</div></div></div>`,
  card:x=>`<p class="head"><b>${T('cabinet.no',{n:num(x)})}</b><b>${T(x.cat+'.t')}</b></p>${from(x)}<div class="polaroid">${shot(x)||sketch(x)}</div><h2>${T(x.id+'.n')}</h2><p class="d">${T(x.id+'.d')}</p>${note(x)}${warn(x)}${tags(x)}${go(x)}${acts(x)}`}
};

// ---- 태그 고르기 (첫 화면에서는 '고른 태그만'을 켰을 때만 보입니다)
const rows=()=>data.tagGroups.filter(g=>g.id!=='find.lang').map(g=>`<div class="row" role="group" aria-label="${T(g.id)}"><b>${T(g.id)}</b>${g.tags.map(({id,kind})=>`<button type="button" class="chip tag ${kind}" data-chip="${id}"><span>${T('tag.'+id)}</span> <small>${data.sites.filter(x=>x.tags.includes(id)).length}</small></button>`).join('')}</div>`).join('');
// 목록에서는 이름으로 찾는 칸과 기분 버튼을 먼저 보여 주고, 태그는 접어 둡니다.
const quick=()=>`<div class="quick"><input id="q" type="search" value="${esc(word)}" placeholder="${T('find.q')}" aria-label="${T('find.q')}" autocomplete="off" enterkeyhint="search">${Object.keys(MOODS).map(m=>`<button type="button" class="chip tag" data-mood="${m}">${T('mood.'+m)}</button>`).join('')}</div>
<details id="tags"${picked.size?' open':''}><summary>${T('find.more')}</summary>${rows()}</details>`;
const find=()=>`<div class="find" id="find"><div class="fh"><h2>${T(onList?'find.t':'find')}</h2><p id="count" role="status"></p><button id="all" type="button" hidden>${T(onList?'all':'clear')}</button>${onList?'':`<a class="jump" id="see">${T('see')}</a>`}</div>
${mine.size?`<p class="mine">${T('mine',{list:names(L)})} <button type="button" data-langs>${T('mine.edit')}</button></p>`:''}
${onList?quick():rows()}</div>`;

const foot=()=>`<footer id="about"><p>${T('foot1')}</p><p>${T('foot2')}</p><p>${T('foot3')}</p></footer>`;

// ---- 첫 화면: 스크롤 없이 한 화면에 들어갑니다. 배치는 css/home.css, 카드 글 맞추기는 아래 fit이 합니다.
const home=()=>`<div class="hero">${DESIGNS[design].hero()}<p class="strip"><span>${T('strip')}</span> <a href="list.html#about">${T('strip.more')}</a></p></div>
<dialog id="tagbox" aria-label="${T('find')}">${find()}<button type="button" class="shut" data-shut>${T('album.close')}</button></dialog>`;

// ---- 사이트 목록 페이지 (세 디자인이 같은 내용을 씁니다)
const list=()=>`<div class="hero top">${bar()}<div class="head"><h1>${T('to.list')}</h1><p class="lead">${T('lead',{n:data.sites.length})}</p></div></div>
<nav aria-label="${T('kinds')}"><div>${sections().map(c=>`<a href="#${c.id}" data-sec="${c.id}">${T(c.id+'.t')}</a>`).join('')}</div></nav>
<main>${find()}
${sections().map(c=>`<section id="${c.id}" style="--c:${c.color}"><header><h2>${T(c.id+'.t')}</h2><p>${T(c.id+'.s')}</p>${c.sites.some(x=>x.strangers)?`<p class="safe">${T('safe')}</p>`:''}</header>
<ul>${c.sites.map(x=>`<li data-id="${x.id}"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="in" data-no="${num(x)}"><span class="shot${x.shot?'':' none'}">${shot(x)}<span class="pic">${DESIGNS[design].art(x)}</span></span><span class="txt"><strong>${T(x.id+'.n')}</strong><span class="stamp"${did.has(x.id)?'':' hidden'}>${T('did.on')}</span><span class="d">${T(x.id+'.d')}</span>${note(x)}${warn(x)}${tags(x)}</span></span></a></li>`).join('')}</ul></section>`).join('')}
</main>${foot()}`;

const hits=()=>data.sites.filter(x=>(!mine.size||usable(x))&&[...picked].every(id=>x.tags.includes(id)));
const pool=()=>(only&&picked.size?hits():data.sites.filter(usable)).filter(x=>!x.strangers);

const badge=()=>{const all=slots(); $('#album b').textContent=`${all.filter(x=>got.has(x.id)).length}/${all.length}`};
const show=animate=>{
  if(onList) return badge();
  const D=DESIGNS[design];
  if(!got.has(now.id)&&!now.strangers){got.add(now.id);keep()}
  badge();
  $('#card').innerHTML=D.card(now);
  if(D.big) $('#big').innerHTML=D.big(now);
  const n=$('.now'); if(n) n.textContent=t(now.id+'.n');
  const g=$('#goto'); if(g) g.href=now.url;
  for(const p of $$('.pack')){
    const on=p.dataset.pack===now.id; p.setAttribute('aria-pressed',on);
    if(on){
      const r=p.parentNode,a=p.getBoundingClientRect(),b=r.getBoundingClientRect();
      if(a.left<b.left||a.right>b.right) r.scrollLeft+=a.left-b.left-(b.width-a.width)/2;
      if(getComputedStyle(r).overflowY==='auto'&&(a.top<b.top||a.bottom>b.bottom)) r.scrollTop+=a.top-b.top-(b.height-a.height)/2;
    }
  }
  fit();
  if(animate) for(const a of $$('.anim')){a.classList.remove('play');a.getBoundingClientRect();a.classList.add('play')}
};
// 카드마다 글 길이가 달라서, 남은 자리에 들어갈 때까지 글자를 조금씩 줄입니다.
// 그래도 넘치면 태그, 한 줄 평 순서로 접고 '더 보기' 버튼을 보여 줍니다. (주의 문구는 접지 않습니다)
const fit=()=>{
  const w=$('.fit'), c=$('.fit #card'); if(!c) return;
  const pad=getComputedStyle(w), room=w.clientHeight-parseFloat(pad.paddingTop)-parseFloat(pad.paddingBottom);
  const over=()=>w.firstElementChild.offsetHeight>room;
  let z=innerWidth>1099&&innerHeight>899?1.2:1;
  c.dataset.cut=0; c.style.zoom=z;
  while(over()&&z>.8) c.style.zoom=z=Math.round((z-.04)*100)/100;
  for(let n=1;n<4&&over();n++) c.dataset.cut=n;
  while(over()&&z>.64) c.style.zoom=z=Math.round((z-.04)*100)/100;
  while(+c.dataset.cut&&z<1){c.style.zoom=z+.04; if(over()){c.style.zoom=z;break} z=Math.round((z+.04)*100)/100}
};
addEventListener('resize',fit); document.fonts?.addEventListener('loadingdone',fit);
// 카드를 섞어 두고 한 장씩 꺼냅니다. 다 꺼내면 다시 섞습니다.
const draw=()=>{
  // 아직 앨범에 없는 카드가 있으면 그중에서 먼저 꺼냅니다.
  const fresh=pool().filter(x=>!got.has(x.id)&&x!==now);
  if(fresh.length){deck=[]; return fresh[Math.floor(Math.random()*fresh.length)]}
  if(!deck.length){
    deck=pool();
    for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    if(deck.at(-1)===now) deck.unshift(deck.pop());
  }
  return deck.pop();
};
// 찾는 말은 이름, 설명, 태그에서 찾습니다. 띄어쓰기와 대소문자는 가리지 않습니다.
const flat=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const words=x=>flat([x.id+'.n',x.id+'.s',x.id+'.d'].map(k=>(dict[k]||'')+' '+(en[k]||'')).join(' ')+' '+x.tags.map(id=>t('tag.'+id)).join(' '));
const matches=x=>(!mood||MOODS[mood].some(id=>x.tags.includes(id)))&&(!word.trim()||words(x).includes(flat(word)));
const update=()=>{
  const hit=hits().filter(x=>!onList||matches(x));
  for(const b of $$('[data-chip]')){const id=b.dataset.chip;b.setAttribute('aria-pressed',picked.has(id));b.disabled=!hit.some(x=>x.tags.includes(id))}
  $('#count').textContent=t(hit.length?'count':'count.none',{n:hit.length}); $('#all').hidden=!(picked.size||word.trim()||mood);
  for(const b of $$('[data-mood]')) b.setAttribute('aria-pressed',b.dataset.mood===mood);
  if(onList){
    for(const li of $$('main li')) li.hidden=!hit.some(x=>x.id===li.dataset.id);
    $('main').classList.toggle('filtered',mine.size>0||!$('#all').hidden);
    for(const c of sections()){
      const off=!c.sites.some(x=>hit.includes(x)); $('#'+c.id).hidden=off;
      for(const a of $$(`nav [data-sec="${c.id}"]`)) a.hidden=off;
    }
  }else{
    const inBox=pool(), n=inBox.length; deck=[];
    $('#see').href='list.html'+(picked.size?'?tag='+[...picked].join():'');
    $('#pull').disabled=!n;
    $('#hint').textContent=t('box.'+(!only?(mine.size?'mine':'any'):!picked.size?(mine.size?'none.mine':'none'):n?'match':'empty'),{n}); $('#choose').hidden=!only;
    for(const p of $$('.pack')) p.hidden=!inBox.some(x=>x.id===p.dataset.pack);
    fit();
  }
  remember();
};
const render=()=>{
  root.lang=lang; root.dataset.design=design; document.title=onList?`${t('to.list')} - BoredPop AI`:t('title');
  $('meta[name=description]').content=t('lead',{n:data.sites.length});
  app.innerHTML=onList?list():home();
  update(); show(false);
};
const toggle=id=>{picked.has(id)?picked.delete(id):picked.add(id);update()};

// ---- 앨범
const book=$('#book'), toast=$('#toast');
const drawBook=()=>{
  const all=slots(), n=all.filter(x=>got.has(x.id)).length, m=all.filter(x=>did.has(x.id)).length;
  book.innerHTML=`<div class="bh"><h2 id="bookt">${T('album.t')}</h2><button type="button" data-do="close">${T('album.close')}</button></div>
<p class="bn">${n===all.length?T('album.full',{all:n}):T('album.n',{n,all:all.length})} ${m?T('album.did',{n:m}):''}</p><progress max="${all.length}" value="${n}" aria-hidden="true"></progress>
<ul>${all.map(x=>got.has(x.id)?`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer"><span class="art">${DESIGNS[design].art(x)}</span><b>${T(x.id+'.n')}</b></a>${didBtn(x,'did.short')}</li>`:`<li class="no"><span class="art" aria-hidden="true">?</span><b>${T('album.empty')}</b></li>`).join('')}</ul>
<p class="bk">${T('album.keep')}</p><div class="br"><button type="button" data-do="reset">${T('album.reset')}</button></div>`;
};
const mark=(id,b)=>{
  did.has(id)?did.delete(id):did.add(id); keep();
  for(const e of $$(`[data-did="${id}"]`)) e.setAttribute('aria-pressed',did.has(id));
  for(const s of $$(`main li[data-id="${id}"] .stamp`)) s.hidden=!did.has(id);
  if(book.open){const y=book.scrollTop; drawBook(); book.scrollTop=y; $(`[data-did="${id}"]`,book).focus({preventScroll:true})}
};
let hide;
const say=(s,ms=4000)=>{toast.textContent=s;toast.hidden=false;clearTimeout(hide);hide=setTimeout(()=>toast.hidden=true,ms)};
const share=async x=>{
  const url=`${location.origin}${location.pathname}?card=${x.id}&lang=${lang}`, text=t('share.text',{name:t(x.id+'.n')});
  if(navigator.share) try{return await navigator.share({title:'BoredPop AI',text,url})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);say(t('share.ok'))}catch{say(t('share.no',{url}),20000)}
};
const unwrap=()=>{
  if(!gift) return; gift=null;
  const u=new URL(location); u.searchParams.delete('card'); history.replaceState(null,'',u);
};
book.addEventListener('click',e=>{
  const b=e.target.closest('[data-do],[data-did]'), a=b?.dataset.do;
  if(e.target===book||a==='close') book.close();
  else if(b?.dataset.did) mark(b.dataset.did);
  else if(a==='reset'){
    $('.br',book).innerHTML=`<p role="alert">${T('album.sure')}</p><button type="button" data-do="yes">${T('album.yes')}</button><button type="button" data-do="no">${T('album.no')}</button>`;
    $('[data-do=no]',book).focus();
  }
  else if(a==='no'){drawBook();$('[data-do=reset]',book).focus()}
  else if(a==='yes'){
    got.clear(); did.clear(); keep();
    for(const s of $$('.stamp')) s.hidden=true;
    show(false); drawBook(); $('[data-do=close]',book).focus();
  }
});

// '더 보기': 카드를 통째로 창에 옮겨 보여 주고, 닫으면 제자리로 돌려놓습니다.
const full=$('#full');
const unfold=()=>{
  const c=$('#card'); c.style.zoom=1; c.dataset.cut=0; c.classList.remove('play');
  full.className=design; full.replaceChildren(c); full.insertAdjacentHTML('beforeend',`<button type="button" class="shut">${T('album.close')}</button>`);
  full.showModal(); full.scrollTop=0;
};
full?.addEventListener('close',()=>{const c=$('#card'); $('.fit').firstElementChild.append(c); full.replaceChildren(); fit(); $('#more').focus({preventScroll:true})});
full?.addEventListener('click',e=>{
  const q=x=>e.target.closest(x);
  if(e.target===full||q('.shut')) full.close();
  else if(kind[q('[data-tag]')?.dataset.tag]==='lang'){full.close();openLangs(L)}
  else if(q('[data-tag]')) location.href='list.html?tag='+q('[data-tag]').dataset.tag;
  else if(q('[data-did]')) mark(q('[data-did]').dataset.did);
  else if(q('#share')) share(now);
});

// 다른 사이트에 갔다 돌아오면 어땠는지 묻고, 첫 화면에서는 다음 카드도 바로 꺼낼 수 있게 합니다.
const back=document.createElement('div'); back.id='back'; back.hidden=true; back.setAttribute('role','status'); toast.before(back);
let away;
const pullNext=()=>{const x=draw(); if(x){unwrap();now=x;show(true)}};
const leave=e=>{
  const a=e.target.closest('a[target=_blank]'); if(!a||e.type==='auxclick'&&e.button!==1) return;
  const x=data?.sites.find(x=>x.url===a.getAttribute('href')); if(x) away={x,at:Date.now()};
};
document.addEventListener('click',leave); document.addEventListener('auxclick',leave);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||!away) return;
  const {x,at}=away; away=null;
  if(Date.now()-at<5000||book.open) return;
  if(full?.open) full.close();
  back.innerHTML=`<p>${T('back',{name:t(x.id+'.n')})}</p><div>${did.has(x.id)?'':didBtn(x,'did.short')}${onList?'':`<button type="button" data-next>${T('back.next.'+design)}</button>`}<button type="button" data-bye>${T('album.close')}</button></div>`;
  back.hidden=false;
});
back.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.did) return mark(b.dataset.did);
  back.hidden=true;
  if('next' in b.dataset){if($('#tagbox')?.open) $('#tagbox').close(); pullNext(); $('#pull').focus({preventScroll:true})}
});

const turn={design:0,lang:0};
const css=d=>new Promise(done=>{
  const old=$('#skin'); if(old.dataset.of===d) return done(()=>{});
  const l=document.createElement('link'); l.rel='stylesheet'; l.href=`css/${d}.css?v=42`; l.media='not all'; l.dataset.of=d;
  const ok=()=>done(use=>{if(use){l.media='all';l.id='skin';old.remove()}else l.remove()});
  l.onload=ok; l.onerror=ok; old.after(l);
});
const change=async(kindOf,v)=>{
  const me=++turn[kindOf], y=scrollY;
  if(kindOf==='design'){const apply=await css(v); if(me!==turn[kindOf]) return apply(false); apply(true); design=v}
  else{let d; try{d=v==='en'?en:await getJSON(`lang/${v}.json`)}catch{return} if(me!==turn[kindOf]) return; dict=d; lang=v; if(now&&!usable(now)){deck=[];now=draw()||now}}
  save(kindOf,v);
  const u=new URL(location); if(u.searchParams.has(kindOf)){u.searchParams.delete(kindOf);history.replaceState(null,'',u)}
  back.hidden=true; render(); scrollTo({top:y,behavior:'instant'}); $('#'+kindOf).focus({preventScroll:true});
};

app.addEventListener('input',e=>{if(e.target.id==='q'){word=e.target.value;update()}});
app.addEventListener('change',e=>{
  if(e.target.id==='design') change(e.target.id,e.target.value);
  if(e.target.id==='only'){only=e.target.checked;update();if(only&&!picked.size)$('#tagbox').showModal()}
});
app.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);
  const tag=q('.tags .tag'), chip=q('[data-chip]'), pack=q('[data-pack]');
  if(q('#lang,[data-langs]')||tag&&kind[tag.dataset.tag]==='lang'){e.preventDefault();$('#tagbox')?.close();openLangs(L)}
  else if(tag){
    e.preventDefault();
    if(!onList) return location.href='list.html?tag='+tag.dataset.tag;
    word=mood=$('#q').value=''; picked.clear(); picked.add(tag.dataset.tag); $('#tags').open=true; update();
    $('#find').scrollIntoView(); $(`[data-chip="${tag.dataset.tag}"]`).focus({preventScroll:true});
  }
  else if(q('#album')){drawBook();book.showModal();book.scrollTop=0}
  else if(q('[data-did]')) mark(q('[data-did]').dataset.did);
  else if(q('#share')) share(now);
  else if(chip) toggle(chip.dataset.chip);
  else if(q('[data-mood]')){const m=q('[data-mood]').dataset.mood; mood=mood===m?'':m; update()}
  else if(pack){back.hidden=true;unwrap();now=data.sites.find(x=>x.id===pack.dataset.pack);show(true)}
  else if(q('[data-roll]')){const r=$('.rack'),n=q('[data-roll]').dataset.roll*.85;r.scrollBy(r.scrollHeight>r.clientHeight+4?{top:n*r.clientHeight}:{left:n*r.clientWidth})}
  else if(q('#choose')) $('#tagbox').showModal();
  else if(q('[data-shut]')||e.target.id==='tagbox') $('#tagbox').close();
  else if(q('#more')) unfold();
  else if(q('#all')){picked.clear();if(onList){word='';mood='';$('#q').value=''}update();$(onList?'#q':'[data-chip]').focus({preventScroll:true})}
  else if(q('#pull')){back.hidden=true;pullNext()}
});

try{
  const want=k=>{let v=new URLSearchParams(location.search).get(k);try{v=v||localStorage.getItem(k)}catch{}return v};
  design=root.dataset.design; lang=LANGS.some(l=>l[0]===want('lang'))?want('lang'):'en';
  let extra; [data,en,extra]=await Promise.all([getJSON('sites.json'),getJSON('lang/en.json'),lang==='en'?null:getJSON(`lang/${lang}.json`).catch(()=>null)]);
  dict=extra||en; if(!extra) lang='en';
  // 주소로 받은 언어와 디자인은 다음 페이지에서도 이어지게 합니다. 방문자가 전에 고른 것이 있으면 그대로 둡니다.
  for(const [k,v] of [['lang',lang],['design',design]]) try{if(!localStorage.getItem(k)&&new URLSearchParams(location.search).get(k)===v) save(k,v)}catch{}
  for(const g of data.tagGroups) for(const x of g.tags) kind[x.id]=x.kind;
  // 친구가 보낸 주소(?card=아이디)로 열면 그 카드를 먼저 보여 줍니다.
  const sent=data.sites.find(x=>x.id===new URLSearchParams(location.search).get('card')&&!x.strangers);
  if(sent) gift=sent.id;
  const at=location.hash.slice(1);
  // 예전 주소(첫 화면/#묶음)로 들어오면 목록 페이지로 보냅니다.
  if(!onList&&(at==='other'||data.categories.some(c=>c.id===at))) location.replace('list.html#'+at);
  recall();
  // 그날 처음 열면 오늘의 카드가, 그다음부터는 안 본 카드가 나옵니다.
  if(!onList){
    let seen; try{seen=localStorage.getItem('today')}catch{}
    const first=!sent&&seen!==day()&&pool().includes(today()); if(first) save('today',day());
    now=sent||(first&&today())||draw()||data.sites.find(usable);
  }
  render();
  if(at) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}catch(e){
  console.error(e);
  app.innerHTML='<p style="padding:24px">The page could not load. Please refresh.<br>화면을 불러오지 못했어요. 새로고침해 주세요.</p>';
}
