// 디자인마다 쓰는 사이트 그림입니다. 새 사이트에 그림이 없으면 이름을 보고 자동으로 만들어 줍니다.
const seed=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};

// ---- 문방구 딱지: 몸, 눈, 입, 머리 장식, 팔을 조합합니다.
const BODY=[
 'M110 300C90 210 120 130 200 128S312 210 290 300Z',
 'M110 150h180v136q0 14-14 14H124q-14 0-14-14Z',
 'M200 128c72 0 108 40 108 88s-38 86-108 86S92 264 92 216s36-88 108-88Z',
 'M138 304V178a62 50 0 0 1 124 0v126Z',
 'M200 126c14 0 22 10 30 26l76 124c10 16 2 28-16 28H110c-18 0-26-12-16-28l76-124c8-16 16-26 30-26Z',
 'M118 296c-46 0-50-62-8-72-8-60 58-82 90-52 32-30 98-8 90 52 42 10 38 72-8 72Z'];
const EYE=[
 {w:'M166 194a17 17 0 1 0 .1 0M234 194a17 17 0 1 0 .1 0',k:'M168 204a8 8 0 1 0 .1 0M232 204a8 8 0 1 0 .1 0'},
 {w:'M200 176a34 34 0 1 0 .1 0',k:'M206 196a15 15 0 1 0 .1 0'},
 {w:'M166 200a16 16 0 1 0 .1 0M234 200a16 16 0 1 0 .1 0',k:'M169 210a7 7 0 1 0 .1 0M231 210a7 7 0 1 0 .1 0',l:'M150 180l36 14M250 180l-36 14'},
 {l:'M148 214q18 16 36 0M216 214q18 16 36 0'},
 {w:'M158 204a13 13 0 1 0 .1 0M200 186a15 15 0 1 0 .1 0M242 204a13 13 0 1 0 .1 0',k:'M160 211a6 6 0 1 0 .1 0M200 195a7 7 0 1 0 .1 0M240 211a6 6 0 1 0 .1 0'},
 {w:'M160 184a24 24 0 1 0 .1 0M238 192a16 16 0 1 0 .1 0',k:'M164 200a9 9 0 1 0 .1 0M236 201a7 7 0 1 0 .1 0'}];
const MOUTH=[
 {w:'M152 244h96l-13 36h-70Z',k:'M170 246l8 15 8-15zM214 246l8 15 8-15z'},
 {w:'M156 248h88v28h-88Z',l:'M178 248v28M200 248v28M222 248v28'},
 {l:'M168 250q32 32 64 0'},
 {k:'M200 246a14 17 0 1 0 .1 0'},
 {l:'M158 264l14-14 14 14 14-14 14 14 14-14 14 14'},
 {w:'M184 246h32l-16 24Z'},
 {w:'M160 248h80q-4 32-40 32t-40-32Z',k:'M184 268q16-12 32 0-16 16-32 0Z'}];
const TOP={
 horn:{f:'M128 166 92 84l72 52ZM272 166l36-82-72 52Z'},
 antenna:{l:'M200 140V96',f:'M200 64a17 17 0 1 0 .1 0'},
 hat:{f:'M116 164 200 56l84 108Z',l:'M160 110l58 20M138 138l96 14'},
 roof:{f:'M84 160c56-4 94-28 116-72 22 44 60 68 116 72q-116 22-232 0Z',l:'M200 88V66'},
 sprout:{l:'M200 140V108',f:'M200 110c-8-30-34-36-52-32 4 26 28 38 52 32ZM200 110c8-30 34-36 52-32-4 26-28 38-52 32Z'},
 crown:{f:'M134 156l-10-68 42 28 34-46 34 46 42-28-10 68Z'},
 phones:{l:'M104 216c-8-150 200-150 192 0',f:'M86 200h34v56H86ZM280 200h34v56h-34Z'},
 mic:{f:'M200 58a26 30 0 1 0 .1 0',l:'M178 82h44M178 94h44M200 118v18'},
 pencil:{f:'M172 148V92l28-36 28 36v56Z',l:'M190 70l20 0M200 96v48'},
 ears:{f:'M146 152c-26-44-20-92-2-92s28 48 24 84ZM254 152c26-44 20-92 2-92s-28 48-24 84Z'},
 cap:{f:'M118 160c0-50 36-76 82-76s82 26 82 76ZM250 142h72v20H118Z'},
 bolt:{f:'M206 60l-34 48h24l-8 38 40-52h-24Z'},
 flame:{f:'M200 52c8 26 44 44 34 84-6 22-62 22-68 0-6-26 14-30 10-54 14 6 18 14 20 22 8-14 8-32 4-52Z'},
 house:{f:'M120 160V122l80-56 80 56v38Z',l:'M186 160v-28h28v28'},
 globe:{f:'M200 60a40 40 0 1 0 .1 0',l:'M160 100h80M200 60c-26 20-26 60 0 80M200 60c26 20 26 60 0 80'}};
const ARM=['','M104 232c-46-6-50 42-12 44M296 232c46-6 50 42 12 44','M104 240c-34 0-44-26-34-56M296 240c34 0 44-26 34-56'];
// [몸, 눈, 입, 장식, 팔, 바탕색, 몸 색, 장식 색]
const Y='#ffdd1f',W='#fffef8',C='#41c7e8',P='#ff8db9',O='#ff9a3d',R='#ff5a3d',G='#58c98a',V='#a98bf0';
const TOY={
 'text-battle':[0,2,0,'horn',1,Y,R,O],'card-battle':[1,0,2,'crown',2,C,W,Y],'doodle-fighter':[5,5,4,'pencil',2,P,W,O],
 'text-battle-rpg':[3,2,1,'hat',1,V,G,Y],'webattle':[1,1,1,'antenna',1,O,C,R],'whowins':[2,2,6,'bolt',2,R,Y,W],
 'infinite-craft':[2,4,3,'flame',0,C,G,R],'quick-draw':[4,5,6,'pencil',1,Y,C,P],'kkomantle':[3,3,3,'antenna',0,P,V,Y],
 'what-beats-rock':[5,2,4,'',1,G,'#c9c3b4',W],'rent':[1,3,1,'house',1,W,O,R],'word-chain':[2,0,5,'ears',0,V,P,W],
 'choseong':[4,4,2,'cap',2,O,W,C],'tiny-skies':[0,2,1,'globe',3,C,W,G],'vibesail':[1,1,2,'cap',0,W,C,O],'kanso':[4,0,0,'sprout',0,G,Y,O],'capybara':[5,4,3,'hat',1,O,Y,G],'fly':[3,3,5,'antenna',3,Y,V,C],'say-what':[5,4,2,'phones',0,Y,P,C],'draw-fish':[2,1,3,'pencil',3,C,O,W],'time-portal':[3,5,2,'antenna',0,V,C,Y],'wenware':[2,2,2,'globe',1,G,W,O],
 'moral-machine':[1,0,4,'cap',2,R,C,W],'talking-tours':[0,1,6,'mic',2,O,Y,C],'drum-machine':[1,4,0,'phones',1,P,V,Y],'sicha':[4,5,5,'hat',0,'#7fa7ff',O,W],
 'halcyon':[4,3,2,'sprout',3,O,G,C],'sakura':[3,3,5,'roof',0,P,W,R],'gravity':[2,5,3,'',1,V,'#c9c3b4',W],'doomscroll':[5,2,0,'horn',2,R,G,Y],'ferro':[1,3,3,'bolt',0,W,C,R],
 'judge':[3,2,0,'cap',2,Y,R,W],'cymbal':[2,0,3,'bolt',1,C,Y,O],
 'ochibo2':[2,4,0,'sprout',3,O,Y,G],'milkmaid':[2,0,3,'cap',1,C,W,O],'slider':[5,2,6,'bolt',3,C,Y,R],'yukimaki':[2,2,4,'hat',3,V,W,R],'deer':[0,0,2,'ears',1,G,O,W],'boss':[1,4,0,'cap',2,Y,'#7fa7ff',R],
 'biri':[3,4,4,'bolt',3,Y,V,R],'umpscount':[2,2,1,'cap',2,G,W,R],'selfregi':[1,0,4,'antenna',3,P,Y,G],'peanuts':[4,3,2,'sprout',1,G,O,Y],'iceberger':[4,1,0,'cap',1,C,'#fffef8',Y],'nut-ring':[1,2,3,'bolt',2,O,'#c9cfdb',Y],'cutpass':[5,0,2,'antenna',1,P,W,Y],'floppy-punch':[2,2,3,'cap',2,O,R,W],'pixel-garage':[1,0,1,'roof',0,C,R,Y],'color-match':[5,0,2,'pencil',1,Y,V,C],'cornerstone':[1,4,0,'house',2,G,W,O],'still':[2,3,3,'cap',1,C,Y,R],'faceless':[0,3,2,'cap',0,G,W,O],'bismuth':[1,1,2,'crown',0,V,Y,P],'doodle-qr':[1,2,1,'pencil',0,P,C,Y],'shoji-smash':[3,1,3,'house',1,C,Y,R],'montage':[0,4,2,'cap',0,R,W,C],'antenna-sim':[1,3,1,'antenna',1,V,C,Y],'bubble-wrap':[3,2,1,'sprout',2,P,C,Y],'eat-earth':[2,0,0,'globe',2,O,C,G],
 'casefile':[1,2,5,'cap',0,V,W,O],'break-the-suspect':[3,2,4,'bolt',1,O,V,Y],'yesno-detective':[1,3,1,'hat',0,V,Y,O],'caseroom':[0,1,3,'cap',2,Y,C,V],'jiraksil':[4,2,5,'ears',1,C,O,Y],'jack-mani':[2,4,0,'hat',3,G,V,O],'hito':[5,0,2,'horn',2,V,W,C],'haigui':[3,5,1,'sprout',1,Y,G,O],'alibia':[1,4,4,'globe',0,O,W,V],'ai-judge':[4,1,6,'crown',3,V,C,Y],'boke':[2,3,3,'flame',1,W,O,V],'honghong':[0,5,5,'ears',2,G,O,W],
 'ai-or-not':[4,0,3,'globe',1,G,P,W],'doodle-duel':[0,4,0,'pencil',2,P,C,Y],'dream':[5,3,2,'hat',0,'#7fa7ff',W,V],'voice-age':[2,0,6,'mic',1,P,Y,W],
 'dori':[3,1,2,'crown',1,C,P,Y],'one-in-8b':[0,5,3,'globe',2,Y,G,C],'sansa':[0,3,2,'roof',0,G,W,R],
 'ballon':[2,0,2,'cap',2,O,W,C],'hexagen':[4,1,2,'sprout',1,C,Y,G],'death-by-ai':[3,4,4,'horn',2,V,W,R],
 'outwit':[1,5,6,'ears',1,Y,P,W],'human-or-not':[2,1,3,'phones',0,W,C,O],'fake-ai':[1,2,4,'phones',1,R,W,Y]};
const N=24,ring=(()=>{let d='';for(let k=0;k<N;k++){const p=(a,r)=>[200+r*Math.cos(a),200+r*Math.sin(a)].map(v=>v.toFixed(0)).join(' '),t=2*Math.PI/N;d+=(k?'':'M'+p(0,178))+'Q'+p((k+.5)*t,212)+' '+p((k+1)*t,178)}return d+'Z'})();
export const toy=x=>{
  const h=seed(x.id),tops=Object.keys(TOP);
  const [b,e,m,t,a,bg,fg,tc]=TOY[x.id]||[h%6,(h>>>3)%6,(h>>>6)%7,tops[(h>>>9)%tops.length],(h>>>13)%3,[Y,C,P,O,G,V][(h>>>15)%6],W,R];
  const E=EYE[e],M=MOUTH[m],T=TOP[t]||{},ink='#1c2a8c',ln=d=>d?`<path d="${d}" fill="none"/>`:'',fl=(d,c)=>d?`<path d="${d}" fill="${c}"/>`:'';
  return `<svg viewBox="0 0 400 400" aria-hidden="true" class="toy"><path d="${ring}" fill="${ink}" transform="translate(9 10)"/><path d="${ring}" fill="${bg}" stroke="${ink}" stroke-width="4"/><circle cx="200" cy="200" r="158" fill="url(#dots)" stroke="${ink}" stroke-width="6"/>
<g transform="translate(6 5)">${fl(T.f,tc)}${fl(BODY[b],fg)}</g><g stroke="${ink}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${fl(T.f,'none')}${ln(T.l)}${ln(ARM[a])}${ln(BODY[b])}${ln(E.l)}${ln(M.l&&!M.w?M.l:'')}
<g stroke-width="7">${fl(E.w,'#fffef8')}${fl(M.w,'#fffef8')}${ln(M.w?M.l:'')}</g></g>${fl((E.k||'')+(M.k||''),ink)}</svg>`;
};

// ---- 주머니 오락기: 왼쪽 절반(6칸 x 12줄)만 적으면 오른쪽은 거울처럼 채웁니다. 1 진함, 2 중간, 3 밝음
const PIX={
'text-battle':'..1... .121.. .12211 .12222 122122 122132 122222 .12211 .12233 ..1222 .121.. .11...',
'card-battle':'1.1..1 121.12 122122 122222 111111 .12122 .12122 .12222 .12212 ..1221 ...122 ....11',
'doodle-fighter':'.....1 ....13 ...133 ...122 ..1222 .12212 .12212 112222 .12211 ..1222 ..121. .111..',
'text-battle-rpg':'.....1 ....12 ...122 ..1222 .12222 111111 ..1212 ..1222 1.1221 121222 .11222 ..1111',
'webattle':'.....1 .....1 ..1111 .12222 .12112 .12132 112222 1.1211 1.1222 ..1111 ..12.. ..11..',
'whowins':'....11 ...122 ..1122 .12112 .12132 .12222 111221 122122 .11222 ..1221 ..121. .111..',
'infinite-craft':'....11 ....13 ....13 ....13 ...133 ..1333 .12222 .12322 122223 122222 122222 .11111',
'quick-draw':'.....1 ....13 ....13 ...133 ...122 ...122 ...122 ...122 ...122 ...122 ....12 .....1',
'kkomantle':'...111 ..1222 .12211 1221.1 121... 11..11 ...122 ...121 ...111 ...... ....11 ....11',
'what-beats-rock':'...... ....11 ..1122 .12222 .12322 122222 121122 121322 122222 122211 .12222 ..1111',
'rent':'.....1 ....12 ...122 ..1222 .12222 111111 .13333 .13113 .13113 .13331 .13331 .11111',
'word-chain':'.111.. 122211 121121 121.12 122211 .11121 ..1222 .12211 .121.. .121.1 .12222 ..1111',
'choseong':'111111 133333 131113 133313 133313 133333 133333 131111 131333 131111 133333 111111',
'dream':'...111 ..1222 .12221 .1221. 1221.. 1221.. 1221.. 1221.. .1221. .12221 ..1222 ...111',
'voice-age':'....11 ...122 ...131 ...122 ...131 1..122 1..122 .1..11 ..1111 .....1 .....1 ...111',
'dori':'...... ...111 .11333 133312 133121 131213 131222 133121 133312 .11333 ...111 ......',
'one-in-8b':'...111 ..1322 .13222 .12233 122333 123322 122232 122233 .12232 .13222 ..1322 ...111',
'sansa':'.....1 .....1 ....12 ..1122 112222 .11111 ..1222 ..1212 111111 .12333 .12311 .11111',
'ballon':'...111 ..1333 .13311 .13112 131112 133112 133311 113333 .13331 .13331 ..1333 ...111',
'hexagen':'....11 ..1122 112222 122222 121222 123322 122322 122222 121222 112222 ..1122 ....11',
'death-by-ai':'...111 ..1333 .13333 .13333 .11133 .11133 .13331 ..1333 ..1131 ..1313 ...131 ....11',
'outwit':'.....1 ...113 ..1333 ..1333 .13333 .13313 .13331 ..1333 ...133 ...111 ...122 ....11',
'human-or-not':'..1111 .12222 122222 122211 122121 122222 122222 122221 122222 .12222 ..1211 ..11..',
'fake-ai':'...... .11111 122222 121112 121312 122222 .12222 .12121 .12222 ..1222 ...111 ......'};
export const pixel=x=>{
  let rows=PIX[x.id]?.split(' ');
  if(!rows){let h=seed(x.id);rows=Array.from({length:12},(_,y)=>Array.from({length:6},(_,c)=>{h=(h*1103515245+12345)>>>0;return c+y%11<2||(h>>>16)%7<2?'.':(h>>>20)%3?'2':'1'}).join(''))}
  const d={1:'',2:'',3:''};
  rows.forEach((r,y)=>[...r,...[...r].reverse()].forEach((c,i)=>{if(d[c]!==undefined)d[c]+=`M${i} ${y}h1.03v1.03h-1.03z`}));
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true" class="pixel"><path d="${d[1]}" fill="#0f380f"/><path d="${d[2]}" fill="#5b8a16"/><path d="${d[3]}" fill="#eaf5b8"/></svg>`;
};

// ---- 수상한 서류함: 연필로 두 번 그은 것처럼 보이게 합니다.
export const sketch=x=>`<svg viewBox="2 2 28 28" aria-hidden="true" class="sketch" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#8b9099" stroke-width=".5"><path d="${x.icon}" transform="rotate(2.6 16 16) translate(.5 .3)"/><path d="M7 28.6h17M10 29.6h9M24 6l2-2M26 8.5l2.4-1.5M5 7.5 3.4 5.6"/></g><path d="${x.icon}" stroke="#22252b" stroke-width="1.05"/></svg>`;
