// 데이터 읽기 창구. 화면과 계산 코드는 script.js 의 객체를 직접 쓰지 않고 이 함수들로만 읽습니다 (tests/structure.test.js 가 검사).
// 나중에 데이터를 서버(API)에서 받게 되면 이 파일만 바꾸면 됩니다. page 는 'hackathon' | 'bootcamp' | 'club'

// 그 종류의 { 키: 항목 }
function getItemMap(page) {
    return { hackathon: Hackathon, bootcamp: Bootcamp, club: Club }[page];
}

function getItems(page) {
    return Object.values(getItemMap(page));
}

// 상세 패널에 더 보여 주는 정보 (주최, 자격, 일정, 시상 등)
function getItemDetailRecord(page, key) {
    return (ItemDetails[page] && ItemDetails[page][key]) || {};
}

// 부트캠프 목록 칸의 정보 (방식, 장소, 교육 기간, 혜택)
function getBootcampRecord(key) {
    return BootcampInfo[key] || {};
}

// { 대회 키: 지난 수상작 목록 }
function getPastWinnerMap() {
    return HackathonPastWinners;
}

// 그리드 보기용 포스터 파일이 있는 대회 키
function getPosterKeys() {
    return HackathonPosters;
}

// 그리드 보기용 로고. { 파일 이름: [항목 키, ...] }. page 는 'bootcamp' | 'club'
function getLogoMap(page) {
    return LogoImages[page] || {};
}

// 지난 대회 간식·식사. { 이름: { hackathons: [대회 키], ... } }
function getFoodMap() {
    return HackathonFood;
}

// 동아리 공식 채널·후기. 키는 기수 표시를 뺀 동아리 키
function getClubLinkRecord(clubKey) {
    return ClubLinks[clubKey] || {};
}

// 그 페이지에 고정으로 띄우는 배너
function getPinnedBanners(page) {
    return SidebarBanners[page] || [];
}

// 공식 이미지 주소의 사본 { src, width, height }. 저장해 둔 게 없으면 null
function getStoredImage(url) {
    const stored = StoredImages[url];
    return stored ? { src: `/item-images/${stored[0]}`, width: stored[1], height: stored[2] } : null;
}
