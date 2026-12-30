# BoredPop AI

https://power041213-star.github.io/

## 고칠 때
- **사이트 더하기, 빼기**: `sites.json`에서 한 항목을 더하거나 뺍니다. 이름(`아이디.n`), 설명(`아이디.d`), 한 줄 평(`아이디.v`), 주의 문구(`아이디.w`, 없어도 됨)는 `lang` 폴더의 모든 파일에 적습니다. `tried`는 AI가 직접 해 본 곳에만 붙입니다. 섬네일 그림은 `shots/아이디.webp`(640x400)로 넣고 `shot`을 붙입니다. 그림은 자동으로 만들어지며, 직접 정하려면 `js/art.js`에 더합니다.
- **글 고치기**: `lang/en.json`과 `lang/ko.json`을 함께 고칩니다. 세 디자인에 모두 반영됩니다.
- **언어 더하기**: `lang/ko.json`을 복사해 번역하고 `js/app.js` 위쪽의 `LANGS`에 한 줄을 더합니다.
- **처음 보이는 디자인 바꾸기**: `index.html` 둘째 줄의 `data-design`을 `toys`, `arcade`, `cabinet` 중 하나로 바꿉니다.
- **디자인 고치기**: 색과 글꼴은 `css` 폴더의 같은 이름 파일, 아래쪽 목록의 배치는 `css/list.css`를 고칩니다. 고친 뒤에는 주소 끝의 `?v=` 숫자를 올립니다 (`index.html`과 `js/app.js`의 모든 `?v=`를 함께, `js/art.js`를 고쳤을 때도).
- **앨범과 해 봤어요 표시**: 방문자의 브라우저에만 저장됩니다. 화면은 `css/album.css`에서 고칩니다.
- **공유 주소**: 주소 뒤에 `?card=아이디&lang=ko`를 붙이면 그 카드가 먼저 나옵니다.
- **매주 링크 검사**: `.github/workflows/links.yml`이 매주 월요일 아침(한국 시간)에 `sites.json`의 주소를 열어 봅니다. 이상한 곳이 있으면 이 저장소의 Issues에 글이 올라오고, 모두 괜찮아지면 스스로 닫힙니다. 바로 해 보려면 Actions 탭에서 "Check links"의 Run workflow를 누릅니다.

글꼴 Galmuri11은 SIL Open Font License를 따릅니다 (`fonts/Galmuri-LICENSE.txt`).
