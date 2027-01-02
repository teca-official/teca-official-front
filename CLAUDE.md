# CLAUDE.md

## 화면 구조 (Astro)

이 사이트는 [Astro](https://docs.astro.build)로 만듭니다. `src/pages/`의 파일 하나가 주소 하나이고, 배포할 때 Vercel이 `npm run build`로 모든 페이지를 HTML로 만들어 `dist/`에 넣습니다. 만들어진 HTML은 저장소에 넣지 않습니다.

```
npm ci          # 처음 한 번
npm run dev     # 내 컴퓨터에서 보기 (http://localhost:4321)
npm test        # 전체 빌드 + 테스트
```

- 새로운 페이지는 `src/pages/`에 만들고 틀은 반드시 `src/layouts/Base.astro`를 쓸 것 (제목·설명·canonical·공유 정보, 글꼴, 광고, Clarity, GA, 메뉴가 들어 있음)
- 운영자 테스트 모드와 미리보기 주소의 방문을 통계에서 빼는 표시는 `src/components/InternalTraffic.astro`에 있습니다. `Base.astro`를 쓰지 않는 페이지에 GA를 넣으면 이것도 `<head>`에 넣을 것
- 위쪽 메뉴는 `src/components/Header.astro` 한 곳만 고치면 모든 페이지에 들어갑니다
- 목록·조건별·상세 페이지는 `src/components/ListPage.astro`를 같이 씁니다. 화면 뼈대는 `HackathonList.astro`·`BootcampList.astro`·`ClubList.astro`, 표와 카드 모양은 `public/js/list-view.js`에 있습니다
- `src/lib/`는 빌드할 때 데이터로 페이지 내용을 만드는 곳입니다: `lists.js` 미리 넣는 목록 / `detail-pages.js` 상세 페이지와 `.ics` / `topic-pages.js` 조건별 페이지(`TOPICS`에 넣으면 주소·사이트맵까지 생김) / `monthly-pages.js` 월별 / `sitemap.js` / `llms-txt.js`
- 이미지·CSS처럼 그대로 내보낼 파일은 `public/`에 둡니다. CSS(`public/style.css`)는 직접 수정하지 말 것 (Tailwind 클래스만 사용)
- `<script>`에는 `is:inline`을 붙일 것 (없으면 Astro가 묶어서 전역 이름을 못 씀)
- 이미 있는 주소는 바꾸지 말 것. 꼭 바꿔야 하면 `vercel.json`의 `redirects`에 옛 주소를 넣을 것

## 데이터 수정 규칙

- 새로운 동아리/부트캠프/대회를 추가하거나 일정을 수정할 때는 저장소 맨 위 `script.js`의 데이터만 수정할 것. 목록, 상세 페이지, 월별 페이지, 사이트맵, `llms.txt`는 배포할 때 자동으로 만들어지므로 따로 실행할 스크립트가 없습니다. PR에는 `script.js`만 넣고 `npm test`로 확인할 것
- 부트캠프(`Bootcamp`)도 대회와 똑같이 `addedAt: "YYYY-MM-DD"`(추가한 날, 한국 시간)를 꼭 넣을 것
- 메뉴의 "모집 중 N" 배지는 `addedAt`이 아니라 `recruitStart`·`recruitEnd`로 지금 모집 중인 항목을 셉니다. `addedAt`은 해커톤 목록의 NEW 표시에만 씁니다 ("이번 주 +N" 배지는 없앴음)
- 항목 키가 곧 주소(`SWIFT_CHALLENGE` → `/hackathon/swift-challenge`, `UMC_1` → `/club/umc-1`)이므로 이미 있는 키는 바꾸지 말 것. 조건별 페이지의 주소(`ai`, `ai-contest`, `game`, `robot`, `winter`, `free`, `government-funded`)와 `submit`은 키로 쓰지 말 것
- 상세 페이지의 구글용 행사 정보(JSON-LD)에서 접수 상태는 접수 기간으로 자동 계산됩니다. 새 대회·부트캠프를 넣을 때 아래 세 가지는 공식 페이지에서 확인된 것만 같이 넣고, 모르면 비워 둘 것 (경고를 없애려고 추측한 값 금지)
  - 주최 기관의 공식 홈페이지: `EventHosts`에 항목 키를 넣을 것 (행사 페이지가 아니라 기관 홈페이지, 모음 사이트 금지)
  - 참가비: 대회는 `ItemDetails`의 `cost`, 부트캠프는 `BootcampInfo`의 `costText`에 `"참가비 무료"`, `"참가비 2만원"`, `"자부담 60만원"`처럼 적을 것. 이 모양일 때만 금액으로 읽습니다
  - 장소: 대회는 `ItemDetails`의 `location`, 부트캠프는 `BootcampInfo`의 `location`에 실제 장소를 적을 것. 문구에 "온라인"이나 "추후 공지"가 섞이면 본선·본행사 장소만 `EventPlaces`에 따로 넣을 것. 온라인으로만 하거나 장소를 모르는 곳은 구글 기준에 맞지 않아 행사 정보가 자동으로 빠집니다
- D-day와 접수 상태는 배포한 날 기준으로 미리 그려집니다. GitHub Actions(`daily-build.yml`)가 매일 0시 무렵 날짜 파일을 커밋해 사이트를 다시 배포합니다
- `llms.txt`의 사이트 소개 글은 `src/lib/llms-template.txt`에서 고칩니다
- 대회(`Hackathon`)를 새로 추가할 때는 항목에 `addedAt: "YYYY-MM-DD"`(추가한 날, 한국 시간)를 넣을 것. 해커톤 목록의 NEW 표시와 홈 메뉴의 "이번 주 +N" 배지가 이 값으로 최근 7일 안에 추가된 대회를 셉니다
- 대회(`Hackathon`)에는 대회 분야 `themes: [Theme.GAME]`도 넣을 것. 공식 페이지의 주제를 보고 `Theme`에서 1~2개를 고르고, 딱 맞는 게 없으면 넣지 않음 (그때는 분야 칸에 `fields`가 나옴). `fields`는 전처럼 기술·직군을 적음
- 해커톤의 간식·식사 정보는 `HackathonFood`에 넣을 것. 참가자가 직접 쓴 후기는 `reviews`에 한 줄씩 더하면 평가가 자동으로 계산되고, 후기가 없으면 주최 안내를 `official`에 적음. 글쓴이 이름·문장·사진은 옮기지 말 것
- 목록 세 곳(해커톤·부트캠프·IT 동아리)은 PC 에서 창 크기와 상관없이 목록, 휴대폰에서 그리드가 먼저 나오고, 직접 고르면 세 곳 모두 마지막에 고른 보기로 엽니다 (정하는 곳은 `src/components/ItemGrid.astro`)
- 해커톤 그리드 보기의 사진은 항목의 `images` 첫 주소를 그대로 씁니다. 공식 포스터를 세로 3:4(480×640) webp 로 줄여 `public/posters/<주소>.webp`에 넣고 `HackathonPosters`에 키를 더하면 그 파일을 먼저 써서 더 빨리 뜹니다. 공식 이미지의 가로나 세로가 2000px 을 넘으면 아주 늦게 뜰 수 있으니 꼭 줄여서 넣을 것. 사진이 없으면 대회 이름을 적은 칸이 나옵니다
- 부트캠프와 IT 동아리 그리드 보기의 사진은 공식 로고입니다. 새 항목을 넣을 때 같은 곳의 로고가 `LogoImages`에 이미 있으면 그 줄에 키만 더하고, 없으면 공식 홈페이지·공식 인스타그램·공식 GitHub의 로고를 가로 3:2(480×320) webp 로 가운데에 놓아(IT 동아리 배경은 한 가지로 맞추지 않고, 동아리마다 공식 홈페이지·인스타그램에서 쓰는 자기 색으로) `public/logos/<이름>.webp`에 넣고 `LogoImages`에 줄을 더할 것. 로고가 없으면 항목의 `images` 첫 주소, 그것도 없으면 이름을 적은 칸이 나옵니다
- 상세 패널 사진은 항목에 `images: ["공식 이미지 주소"]`로 넣을 것 (공식 페이지 이미지만, 모음 사이트 이미지 금지)

## 브라우저에서 도는 코드

- `script.js`에는 데이터만 둘 것 (동아리·부트캠프·대회, 필터 값, 상세 정보). 계산과 화면 코드는 `public/js/`에 역할별로 둡니다
  - `store.js` 데이터 읽기 창구. `public/js/`의 다른 파일은 `Hackathon`·`Bootcamp`·`Club` 같은 `script.js`의 데이터 객체를 직접 쓰지 말고 `getItems()`·`getItemMap()` 등으로만 읽을 것
  - `analytics.js` GA 이벤트 / `format.js` 날짜·글자 / `items.js` 목록 고르기·상태·관심 저장(HTML 없음) / `filters.js` 거르기·정렬(화면을 읽지 않음) / `item-pages.js` 주소·상세 제목·캘린더
  - `list-view.js` 표와 카드 / `grid-view.js` 그리드(해커톤 포스터, 부트캠프·동아리 로고)와 보기 바꾸기 / `sidebar.js` 다가오는 일정·사이드바·배너 / `detail-view.js` 상세 패널 / `page.js` 페이지 시작과 이벤트 연결
- 파일 사이에 `import`는 없고, 순서대로 읽어 같은 전역 이름을 나눠 씁니다. `public/js/`에 파일을 더하면 `scripts/lib/site.js`의 `LOGIC_FILES`에 순서에 맞게 넣을 것 (페이지의 `<script>` 태그는 자동으로 생김)

## 스크립트와 테스트

- `scripts/`에는 등록 폼 처리와 일정 점검처럼 GitHub Actions가 돌리는 것만 둡니다. `script.js`를 실행하거나 날짜를 다룰 때는 `scripts/lib/site.js`의 함수를 쓸 것
- 상세 페이지와 배너의 공식 이미지는 공식 링크를 먼저 보여 주고, 오류가 나거나 화면에 들어온 뒤 3초 안에 안 뜨면 저장해 둔 사본으로 바꿉니다 (`public/js/image-fallback.js`)
  - 새 항목을 넣을 때는 전처럼 `images`·`banner`에 공식 주소만 적으면 됩니다. main 에 합쳐지면 `store-images.yml`이 사본을 만들어 `public/item-images/`와 목록(`public/js/stored-images.js`)에 커밋합니다. 사본이 생기기 전이거나 공식 사이트가 내려받기를 막으면 공식 링크만 쓰고, 못 불러오면 사진이 빠집니다
  - 직접 만들 때는 `node scripts/store-images.js`. 목록 파일은 손으로 고치지 말 것. 같은 주소에서 사진만 바뀌었으면 그 줄을 지우고 다시 실행 (파일 이름이 내용으로 정해져서, 브라우저에 1년 저장해도 옛 사진이 남지 않음)
- 수정한 뒤에는 `npm test`를 실행할 것. PR마다 GitHub Actions(`test.yml`)도 같은 테스트를 돌립니다

## 로직 수정 금지

- `renderDeadlines()` 함수(`public/js/sidebar.js`)의 다가오는 일정 표시 로직은 수정하지 말 것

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