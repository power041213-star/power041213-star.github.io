# BoredPop AI

https://power041213-star.github.io/

## 고칠 때
- **사이트 더하기, 빼기**: `sites.json`에서 한 항목을 더하거나 뺍니다. 이름(`아이디.n`), 설명(`아이디.d`), 한 줄 평(`아이디.v`), 주의 문구(`아이디.w`, 없어도 됨)는 `lang` 폴더의 모든 파일에 적습니다. `tried`는 AI가 직접 해 본 곳에만 붙입니다. 실제 화면은 `shots/아이디.webp`(640x400)로 넣고 `shot`을 붙입니다. 그림은 자동으로 만들어지며, 직접 정하려면 `js/art.js`에 더합니다.
- **글 고치기**: `lang/en.json`과 `lang/ko.json`을 함께 고칩니다. 세 디자인에 모두 반영됩니다.
- **언어 더하기**: `lang/ko.json`을 복사해 번역하고 `js/app.js` 위쪽의 `LANGS`에 한 줄을 더합니다.
- **처음 보이는 디자인 바꾸기**: `index.html` 둘째 줄의 `data-design`을 `toys`, `arcade`, `cabinet` 중 하나로 바꿉니다.
- **디자인 고치기**: 색과 글꼴은 `css` 폴더의 같은 이름 파일, 아래쪽 목록의 배치는 `css/list.css`를 고칩니다. 고친 뒤에는 주소 끝의 `?v=` 숫자를 올립니다.

글꼴 Galmuri11은 SIL Open Font License를 따릅니다 (`fonts/Galmuri-LICENSE.txt`).
