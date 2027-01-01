# BoredPop AI

https://power041213-star.github.io/

## 페이지
- `index.html`: 카드를 뽑는 첫 화면. 스크롤 없이 한 화면에 들어가게 `css/home.css`가 자리를 잡고, 카드 글이 길면 `js/app.js`의 `fit`이 글자를 줄이거나 '더 보기'로 접습니다
- `list.html`: 사이트 목록. 주소 뒤에 `?tag=rank`처럼 붙이면 그 태그만 보입니다.
- `tools.html`: 분야별 AI 도구

첫 화면과 목록은 `js/app.js`와 `sites.json`을 함께 써서, 사이트를 더하면 두 곳에 모두 나옵니다.

## 고칠 때
- **사이트 더하기, 빼기**: `sites.json`에서 한 항목을 더하거나 뺍니다. 이름(`아이디.n`), 설명(`아이디.d`), 한 줄 평(`아이디.v`), 주의 문구(`아이디.w`, 없어도 됨)는 `lang` 폴더의 모든 파일에 적습니다. `tried`는 AI가 직접 해 본 곳에만 붙입니다. 섬네일 그림은 `shots/아이디.webp`(640x400)로 넣고 `shot`을 붙입니다. 그림을 넣거나 바꾼 뒤에는 `tools/pixel-labels.py`를 실행해 게임팩 스티커(`shots/px`)도 만듭니다. 이름이 길면 진열대에 쓸 짧은 이름(`아이디.s`)을 더합니다. 그림은 자동으로 만들어지며, 직접 정하려면 `js/art.js`에 더합니다.
- **글 고치기**: `lang/en.json`과 `lang/ko.json`을 함께 고칩니다. 세 디자인에 모두 반영됩니다.
- **분야별 AI 도구 페이지**(`tools.html`): 도구와 요금 태그는 `tools.json`, 글은 `lang/tools.en.json`과 `lang/tools.ko.json`을 함께 고칩니다. 도구마다 이름(`.n`), 설명(`.d`), 무료(`.f`), 유료(`.p`), 알아두기(`.w`)를 적고, `source`에는 요금을 확인한 주소를 넣습니다. 공식 페이지가 아니면 `"guide": true`를 붙입니다. 요금을 다시 확인하면 `foot1`의 날짜도 고칩니다.
- **내가 쓸 수 있는 언어**: 위쪽 언어 버튼의 창(`js/langs.js`)에서 고르고 브라우저에 `mine`으로 저장합니다. `sites.json`의 언어 태그(`en`, `ko`, `ja`, `zh`, `more`)로 거릅니다.
- **언어 더하기**: `lang/ko.json`과 `lang/tools.ko.json`을 복사해 번역하고 `js/langs.js`의 `LANGS`에 한 줄을 더합니다.
- **처음 보이는 디자인 바꾸기**: `index.html`, `list.html`, `tools.html` 둘째 줄의 `data-design`을 `toys`, `arcade`, `cabinet` 중 하나로 바꿉니다.
- **디자인 고치기**: 색과 글꼴은 `css` 폴더의 같은 이름 파일, 목록의 배치는 `css/list.css`를 고칩니다. 고친 뒤에는 주소 끝의 `?v=` 숫자를 올립니다 (`index.html`, `list.html`, `tools.html`, `js/app.js`, `js/tools.js`의 모든 `?v=`를 함께, `js/art.js`를 고쳤을 때도).
- **앨범과 해 봤어요 표시**: 방문자의 브라우저에만 저장됩니다. 화면은 `css/album.css`에서 고칩니다.
- **꺼내는 순서와 오늘의 카드**: 앨범에 없는 카드부터 나옵니다. 오늘의 카드는 날짜로 정해져서 같은 날, 같은 언어로 보면 모두 같습니다 (`js/app.js`의 `draw`와 `today`).
- **목록의 기분 버튼**: `js/app.js`의 `MOODS`에서 기분마다 태그를 정하고, 글은 `mood.`으로 시작하는 줄을 고칩니다. 주소 뒤에 `?mood=rest`나 `?q=고양이`를 붙여도 됩니다.
- **공유 주소**: 주소 뒤에 `?card=아이디&lang=ko`를 붙이면 그 카드가 먼저 나옵니다.
- **매주 링크 검사**: `.github/workflows/links.yml`이 매주 월요일 아침(한국 시간)에 `sites.json`과 `tools.json`의 주소를 열어 봅니다. 이상한 곳이 있으면 이 저장소의 Issues에 글이 올라오고, 모두 괜찮아지면 스스로 닫힙니다. 바로 해 보려면 Actions 탭에서 "Check links"의 Run workflow를 누릅니다.

글꼴 Galmuri11은 SIL Open Font License를 따릅니다 (`fonts/Galmuri-LICENSE.txt`).
