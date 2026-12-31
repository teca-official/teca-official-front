# CLAUDE.md

## 페이지 생성 규칙

- 새로운 페이지를 만들 때는 반드시 `index.html`을 기준(템플릿)으로 생성할 것
- CSS(`style.css`)는 직접 수정하지 말 것 (Tailwind 클래스만 사용)

## 데이터 수정 규칙

- 새로운 동아리/부트캠프/대회를 추가하거나 일정을 수정할 때는 `script.js`의 데이터만 수정할 것
- HTML 파일이나 CSS 파일은 수정하지 말 것
- 대회(`Hackathon`) 데이터를 수정한 뒤에는 `node scripts/build-hackathon-seo.js`를 실행해 `hackathon.html`의 정적 대회 목록과 구조화 데이터(JSON-LD)를 갱신할 것 (스크립트가 마커 사이만 바꾸므로 예외로 허용)
- 대회(`Hackathon`)·부트캠프(`Bootcamp`)·동아리(`Club`) 데이터나 `hackathon.html`·`bootcamp.html`·`index.html`을 수정한 뒤에는 `node scripts/build-detail-pages.js`를 실행해 항목별 상세 페이지(`hackathon/*.html`, `bootcamp/*.html`, `club/*.html`)와 `sitemap.xml`을 갱신할 것 (자동 생성 파일이므로 예외로 허용, 직접 고치지 말 것). 항목 키가 곧 주소(`SWIFT_CHALLENGE` → `/hackathon/swift-challenge`, `UMC_1` → `/club/umc-1`)이므로 이미 있는 키는 바꾸지 말 것
- 대회·부트캠프·동아리 데이터를 수정한 뒤에는 `node scripts/build-monthly-pages.js`도 실행해 월별 모아보기 페이지(`monthly/*.html`)와 `sitemap.xml`을 갱신할 것 (자동 생성 파일이므로 예외로 허용, 직접 고치지 말 것)
- 대회(`Hackathon`)·부트캠프(`Bootcamp`) 데이터나 `hackathon.html`·`bootcamp.html`을 수정한 뒤에는 `node scripts/build-topic-pages.js`도 실행해 조건별 고정 주소 페이지(`/hackathon/ai`, `/hackathon/ai-contest`, `/bootcamp/government-funded`, `/bootcamp/ai`, `/bootcamp/free` → `hackathon-ai.html`, `hackathon-ai-contest.html`, `bootcamp-government-funded.html`, `bootcamp-ai.html`, `bootcamp-free.html`)와 `sitemap.xml`을 갱신할 것 (자동 생성 파일이므로 예외로 허용, 직접 고치지 말 것). 이 주소의 마지막 부분(`ai`, `ai-contest`, `free`, `government-funded`)은 대회·부트캠프 키로 쓰지 말 것
- AI 도우미가 읽는 `llms.txt`의 접수 중 목록(`OPEN_ITEMS` 마커 사이)은 `scripts/build-llms-txt.js`가 만들고, GitHub Actions(`llms-txt.yml`)가 매일 그리고 main의 `script.js`가 바뀔 때 자동으로 갱신해 커밋합니다. 직접 고치지 말고, 자동 커밋과 충돌하지 않게 데이터 수정 PR에는 `llms.txt`를 넣지 말 것 (확인만 할 때는 `node scripts/build-llms-txt.js --dry-run`). 마커 밖의 사이트 소개 글은 직접 고쳐도 됩니다
- `hackathon.html`·`hackathon-ai.html`·`hackathon-ai-contest.html`·`bootcamp.html`·`bootcamp-government-funded.html`·`bootcamp-ai.html`·`bootcamp-free.html`·`index.html`(IT 동아리)의 목록(`#club-list` 표, 요약 문구, 사이드바 목록)은 검색 로봇이 읽도록 `scripts/build-list-html.js`가 화면과 같은 함수로 미리 넣고, 위와 같은 GitHub Actions가 매일 그리고 main의 데이터가 바뀔 때 갱신해 커밋합니다. 직접 고치지 말고, 자동 커밋과 충돌하지 않게 데이터 수정 PR에는 이 목록 변경을 넣지 말 것 (확인만 할 때는 `node scripts/build-list-html.js --dry-run`). 목록 모양을 바꿀 때는 `js/list-view.js`의 `renderHackathonTable`·`renderBootcampTable`·`renderTable`만 고치면 됩니다
- 대회(`Hackathon`)를 새로 추가할 때는 항목에 `addedAt: "YYYY-MM-DD"`(추가한 날, 한국 시간)를 넣을 것. 해커톤 목록의 NEW 표시와 홈 메뉴의 "이번 주 +N" 배지가 이 값으로 최근 7일 안에 추가된 대회를 셉니다
- 상세 패널 사진은 항목에 `images: ["공식 이미지 주소"]`로 넣을 것 (공식 페이지 이미지만, 모음 사이트 이미지 금지)

## 코드 구조

- `script.js`에는 데이터만 둘 것 (동아리·부트캠프·대회, 필터 값, 상세 정보). 계산과 화면 코드는 `js/`에 역할별로 둡니다
  - `store.js` 데이터 읽기 창구. `js/`의 다른 파일은 `Hackathon`·`Bootcamp`·`Club` 같은 `script.js`의 데이터 객체를 직접 쓰지 말고 `getItems()`·`getItemMap()` 등으로만 읽을 것
  - `analytics.js` 테스트 모드와 GA 이벤트 / `format.js` 날짜·글자 / `items.js` 목록 고르기·상태·관심 저장(HTML 없음) / `filters.js` 거르기·정렬(화면을 읽지 않음) / `item-pages.js` 주소·상세 제목·캘린더
  - `list-view.js` 표와 카드 / `sidebar.js` 다가오는 일정·사이드바·배너 / `detail-view.js` 상세 패널 / `page.js` 페이지 시작과 이벤트 연결
- 파일 사이에 `import`는 없고, HTML의 `<script>` 순서대로 읽어 같은 전역 이름을 나눠 씁니다. `js/`에 파일을 더하면 `scripts/lib/site.js`의 `LOGIC_FILES`와 `script.js`를 쓰는 HTML의 `<script>` 태그에 같은 순서로 넣을 것
- 화면 코드를 바꾸는 작업은 `js/`를 고치면 되고, 위의 "데이터 수정 규칙"은 데이터만 바꿀 때의 규칙입니다

## 스크립트와 테스트

- `scripts/`의 빌드 스크립트가 `script.js`와 `js/`를 실행하거나 날짜·JSON-LD를 다룰 때는 `scripts/lib/site.js`의 함수를 쓸 것 (스크립트마다 새로 만들지 말 것)
- 수정한 뒤에는 `node --test tests/*.test.js`를 실행할 것. PR마다 GitHub Actions(`test.yml`)도 같은 테스트를 돌립니다

## 로직 수정 금지

- `renderDeadlines()` 함수(`js/sidebar.js`)의 다가오는 일정 표시 로직은 수정하지 말 것

## 깃 허브 규칙

- 수정이 들어가는 모든 행위에 대해 이슈를 파고 브랜치를 만들어서 이동한 뒤, 작업을 진행하고 PR을 날려. 메인에서 작업하지마.

`init` : 가장 처음 Initial Commit에 태그 붙이기

`feat` : 새로운 기능 구현 시 사용

`fix` : 버그나 오류 해결 시 사용

`docs` : README, 템플릿 등 프로젝트 내 문서 수정 시 사용

`setting` : 프로젝트 관련 설정 변경 시 사용

`add` : 사진 등 에셋이나 라이브러리 추가 시 사용

`refactor` : 기존 코드를 리팩토링하거나 수정할 시 사용

`chore` : 별로 중요한 수정이 아닐 시 사용

### 커밋 컨벤션

태그는 반드시 **소문자**로 작성합니다.

내용은 한글로 작성합니다.

제목이 **50자**를 넘지 않도록, 간단하게 명령조로 작성합니다. 설명이 필요한 경우 description에 작성!

```markdown
[feat] 로그인 기능 구현
```

### 브랜치 컨벤션

태그/#이슈번호-작업하는 파일

```markdown
feat/#1-loginUI
```