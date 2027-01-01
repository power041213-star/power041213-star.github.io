// 위쪽 '언어' 버튼을 누르면 나오는 창입니다. 세 페이지가 함께 씁니다.
// 위 칸은 화면 글의 언어, 아래 칸은 방문자가 쓸 수 있는 언어(mine)입니다. 둘은 서로 영향을 주지 않습니다.
// 화면 글의 언어 더하기: lang/ko.json과 lang/tools.ko.json을 번역하고 LANGS에 한 줄을 더합니다.
export const LANGS=[['en','English'],['ko','한국어']];
// sites.json의 언어 태그 순서와 같게 둡니다.
const USE=['en','ko','ja','zh','more'];
const read=()=>{try{const v=JSON.parse(localStorage.getItem('mine'));return Array.isArray(v)?v.filter(x=>USE.includes(x)):[]}catch{return []}};
export const mine=new Set(read());

const box=document.createElement('dialog'); box.id='langbox'; box.setAttribute('aria-labelledby','langt'); document.body.append(box);
let o;
const chip=(attr,id,name,on)=>`<button type="button" class="chip tag lang" data-${attr}="${id}" aria-pressed="${on}"><span>${name}</span></button>`;
const draw=()=>{const {T,lang}=o; box.innerHTML=`<h2 id="langt">${T('language')}</h2>
<section aria-labelledby="langa"><h3 id="langa">${T('langs.say')}</h3><div>${LANGS.map(([id,n])=>chip('say',id,n,id===lang())).join('')}</div></section>
<section aria-labelledby="langb"><h3 id="langb">${T('langs.use')}</h3><p>${T('langs.how')}</p><div>${USE.map(id=>chip('use',id,T('tag.'+id),mine.has(id))).join('')}</div><p role="status">${T('langs.'+(mine.size?'on':'off'),{list:names(o)})}</p></section>
<button type="button" class="shut">${T('album.close')}</button>`};
export const names=({t})=>USE.filter(id=>mine.has(id)).map(id=>t('tag.'+id)).join(', ');
// 위쪽 메뉴에 들어가는 버튼. 쓸 수 있는 언어를 골라 두면 개수가 붙습니다.
export const langBtn=({T,lang})=>`<label class="pick"><span>${T('language')}</span><button type="button" id="lang" aria-haspopup="dialog" aria-label="${T('language')}: ${LANGS.find(l=>l[0]===lang())[1]}${mine.size?'. '+T('langs.use')+': '+mine.size:''}">${LANGS.find(l=>l[0]===lang())[1]}${mine.size?`<i>${mine.size}</i>`:''}</button></label>`;
// say(언어): 화면 글을 바꿉니다. use(): 쓸 수 있는 언어가 바뀐 뒤 화면을 다시 그립니다.
export const openLangs=x=>{o=x;draw();box.showModal();box.scrollTop=0};
box.addEventListener('click',async e=>{
  const b=e.target.closest('button'), y=box.scrollTop;
  if(e.target===box||b?.matches('.shut')) return box.close();
  if(!b) return;
  const {say,use}=b.dataset;
  if(say) await o.say(say);
  else{
    mine.has(use)?mine.delete(use):mine.add(use);
    try{localStorage.setItem('mine',JSON.stringify([...mine]))}catch{}
    o.use();
  }
  if(!box.open) return;
  draw(); box.scrollTop=y; box.querySelector(say?`[data-say="${say}"]`:`[data-use="${use}"]`).focus({preventScroll:true});
});
box.addEventListener('close',()=>document.querySelector('#lang')?.focus({preventScroll:true}));
