// sites.json과 tools.json의 주소를 하나씩 열어 보고 결과를 report.md에 적습니다. 문제가 있으면 bad=true를 알려 줍니다.
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs';

const read=p=>JSON.parse(readFileSync(p,'utf8'));
const sites=[...read('sites.json').sites,...read('tools.json').tools];
const names={...read('lang/ko.json'),...read('lang/tools.ko.json')};
const base=h=>h.replace(/^www\./,'').split('.').slice(-2).join('.');
// 문은 열리지만 안에 이런 글이 있으면 닫았거나 주인이 바뀐 곳일 수 있습니다.
const CLOSED=/DEPLOYMENT_(PAUSED|NOT_FOUND|DISABLED)|domain (is|may be) for sale|buy this domain|this domain is parked|service has (ended|been discontinued)|서비스(가|를)? ?종료(되었|했|합)|サービスを終了しました/i;

const once=async url=>{
  try{
    const r=await fetch(url,{redirect:'follow',signal:AbortSignal.timeout(30000),headers:{'user-agent':'Mozilla/5.0 (compatible; link-check)','accept':'text/html,*/*'}});
    const text=(await r.text()).slice(0,300000), from=new URL(url).hostname, to=new URL(r.url).hostname;
    if([404,410].includes(r.status)) return {bad:`페이지가 없다고 나와요 (${r.status})`};
    if(CLOSED.test(text)) return {bad:'문을 닫았다는 글이나 도메인 판매 글이 보여요'};
    // 로봇을 막는 곳은 사람에게는 열릴 수 있어서 문제로 세지 않습니다.
    if([401,403,405,406,429].includes(r.status)) return {skip:`자동 검사를 막아 두어 확인하지 못했어요 (${r.status})`};
    if(r.status>=400) return {bad:`서버 오류가 나요 (${r.status})`};
    if(base(from)!==base(to)) return {bad:`다른 주소로 넘어가요 (${to})`};
    return {};
  }catch(e){
    // 응답은 왔지만 머리말이 너무 길어 검사기가 못 읽는 곳입니다 (Gemini).
    if(e.cause?.code==='UND_ERR_HEADERS_OVERFLOW') return {skip:'응답은 왔지만 자동으로는 읽지 못했어요'};
    return {bad:`열리지 않아요 (${e.cause?.code||e.name})`}}
};
const check=async s=>{
  let r=await once(s.url);
  for(let i=0;r.bad&&i<2;i++){await new Promise(f=>setTimeout(f,20000));r=await once(s.url)}
  return {...r,line:`- [${names[s.id+'.n']}](${s.url})`};
};
const all=await Promise.all(sites.map(check)), bad=all.filter(r=>r.bad), skip=all.filter(r=>r.skip);
const report=[
  `소개하는 ${sites.length}곳을 자동으로 열어 봤어요.`,'',
  bad.length?`### 직접 확인해 주세요 (${bad.length}곳)`:'### 문제가 보이는 곳은 없어요',
  ...bad.map(r=>`${r.line}: ${r.bad}`),
  ...(skip.length?['',`### 자동으로는 확인하지 못한 곳 (${skip.length}곳)`,'눌러서 열리면 괜찮은 곳이에요.','',...skip.map(r=>`${r.line}: ${r.skip}`)]:[])
].join('\n')+'\n';
writeFileSync('report.md',report); console.log(report);
if(process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,report);
if(process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT,`bad=${bad.length>0}\n`);
