// 항목별 주소(/hackathon/키 등), 상세 페이지 제목·설명, 캘린더 링크

// 목록에서 항목을 누르면 오른쪽에서 상세 패널이 열리고 주소가 /hackathon/키 또는 /bootcamp/키 로 바뀝니다.
// 그 주소로 바로 들어오면(검색 등) 목록 위에 패널이 열린 채로 보입니다.
// 항목별 페이지(/hackathon/<키>, /bootcamp/<키>, /club/<키>)는 배포할 때 src/lib/detail-pages.js 가 script.js 데이터로 만듭니다.
// IT 동아리는 /club/키 (목록은 /). 개발 직군이 있는 동아리만 만들고, 마케팅·경영 동아리는 공식 홈페이지로 바로 갑니다.
// 키 → 주소: SWIFT_CHALLENGE → /hackathon/swift-challenge (데이터의 키를 바꾸면 주소도 바뀌니 키는 되도록 그대로 두세요)
// 사진(선택): 항목에 images: ["공식 이미지 주소", ...] 를 넣으면 패널에 차례로 보입니다. banner.image 가 있으면 함께 씁니다.
//   공식 페이지에 있는 공식 이미지 주소만 넣습니다 (링커리어 같은 모음 사이트 이미지 금지).
// 통계: 패널을 열면 detail_open, '홈페이지로 가기'를 누르면 link_click(section: 'detail_panel'), 캘린더 추가는 calendar_add(calendar: google|apple|outlook_web|outlook_app)
const DETAIL_PAGES = {
    hackathon: { base: '/hackathon', label: '해커톤·대회', listTitle: '2027 해커톤·프로그래밍 대회 추천·일정·상금·수상작 실시간 총정리 | TECA', unit: '대회', listAnchor: '해커톤·대회 일정 전체 보기' },
    bootcamp: { base: '/bootcamp', label: '부트캠프', listTitle: '부트캠프 추천 순위 2027 · 국비지원·무료 비교 | TECA', unit: '부트캠프', listAnchor: '부트캠프 추천·비교 전체 보기' },
    // IT 동아리 목록은 / 에 있어서 목록 주소(listPath)를 따로 둡니다. 개발 직군이 있는 동아리만 (마케팅·경영 동아리 제외)
    club: { base: '/club', listPath: '/', label: 'IT 동아리', listTitle: 'IT 연합동아리 모음 추천 순위 | TECA', unit: '동아리', listAnchor: 'IT 연합동아리 전체 보기' },
};

function getItemListPath(page) {
    return DETAIL_PAGES[page].listPath || DETAIL_PAGES[page].base;
}

function getItemSlug(key) {
    return String(key).toLowerCase().replace(/_/g, '-');
}

function getItemPath(page, key) {
    return `${DETAIL_PAGES[page].base}/${getItemSlug(key)}`;
}

function findItemKeyBySlug(page, slug) {
    return Object.keys(getDetailSource(page)).find(key => getItemSlug(key) === slug) || null;
}

// 목록·사이드바 링크: 상세 주소로 (패널이 가로채서 열고, 새 탭으로 열면 상세 페이지)
function getItemLinkAttrs(club) {
    const ref = getItemRef(club);
    if (ref) return `href="${getItemPath(ref.page, ref.key)}" data-item-key="${escapeAttr(ref.key)}" data-item-page="${ref.page}"`;
    return club.link ? `href="${club.link}" target="_blank" rel="noopener"` : '';
}

// 마감일 캘린더 파일(.ics, 애플·아웃룩 캘린더) 주소. 마감일이 날짜로 있는 항목만 src/lib/detail-pages.js 가 만듭니다.
function getItemIcsPath(page, key) {
    return `${getItemPath(page, key)}.ics`;
}

// 마감 일정의 날짜 값. 마감 시각이 있으면(23:59 제외) 한국 시간 그 시각에 30분짜리 일정, 없으면 마감일 하루 종일 일정
// { allDay, start, end } — allDay 면 "YYYYMMDD", 아니면 UTC "YYYYMMDDTHHMMSSZ"
function getItemDeadlineRange(club) {
    const d = parseDate(club.recruitEnd || '');
    if (!d) return null;
    const pad = n => String(n).padStart(2, '0');
    const t = (club.recruitEnd.match(/(\d{1,2}):(\d{2})\s*$/) || []);
    if (t[0] && !(t[1] === '23' && t[2] === '59')) {
        const utc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), parseInt(t[1], 10) - 9, parseInt(t[2], 10));
        const f = ms => { const x = new Date(ms); return `${x.getUTCFullYear()}${pad(x.getUTCMonth() + 1)}${pad(x.getUTCDate())}T${pad(x.getUTCHours())}${pad(x.getUTCMinutes())}00Z`; };
        return { allDay: false, start: f(utc - 30 * 60000), end: f(utc) };
    }
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    const ymd = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}`;
    return { allDay: true, start: ymd(d), end: ymd(next) };
}

// 구글 캘린더 '일정 추가' 주소
function getGoogleCalendarUrl(page, key) {
    const club = getDetailSource(page)[key];
    const range = getItemDeadlineRange(club);
    if (!range) return '';
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: getItemCalendarTitle(page, club),
        dates: `${range.start}/${range.end}`,
        details: getItemCalendarDetails(page, key),
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// Outlook.com(웹) '일정 추가' 주소
function getOutlookWebCalendarUrl(page, key) {
    const club = getDetailSource(page)[key];
    const range = getItemDeadlineRange(club);
    if (!range) return '';
    const iso = v => range.allDay
        ? `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`
        : `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T${v.slice(9, 11)}:${v.slice(11, 13)}:00Z`;
    const params = new URLSearchParams({
        path: '/calendar/action/compose',
        rru: 'addevent',
        subject: getItemCalendarTitle(page, club),
        startdt: iso(range.start),
        enddt: iso(range.end),
        body: getItemCalendarDetails(page, key),
    });
    if (range.allDay) params.set('allday', 'true');
    return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

function getItemCalendarTitle(page, club) {
    return `[마감] ${club.name} ${page === 'hackathon' ? '접수' : '모집'} 마감`;
}

function getItemCalendarDetails(page, key) {
    const club = getDetailSource(page)[key];
    return [
        `${page === 'hackathon' ? '접수' : '모집'} 기간: ${getRecruitPeriodText(club)}`,
        `상세 정보: https://teca-official.co.kr${getItemPath(page, key)}`,
        club.link ? `공식 홈페이지: ${club.link}` : '',
    ].filter(Boolean).join('\n');
}

// 상세 페이지 <title>: 이름 + 연도 + 마감일 + 상금(대회) / 비용(부트캠프). 데이터에 없는 값은 뺍니다.
// 구글은 한 줄(PC 약 600px)보다 긴 제목을 자르고 뒤에 사이트 이름을 붙입니다.
// 쓴 그대로 보이도록 한 줄을 넘으면 사이트 이름, 상금·비용, 마감일 순으로 뺍니다.
const DETAIL_TITLE_MAX_PX = 580;

// 구글 검색 제목(20px)으로 그렸을 때의 대략적인 너비
function getSearchTitleWidth(text) {
    return [...text].reduce((sum, ch) => sum + (
        /[ -~·]/.test(ch) ? (/[ .,:;!|'()\[\]\/·\-fijlrtI]/.test(ch) ? 6 : /[MW@%mw]/.test(ch) ? 17 : /[A-Z&+]/.test(ch) ? 14 : 11) : 17.5
    ), 0);
}

// 제목에 붙이는 연도: 대회·교육이 열리는 해 (정확한 시작일 → 활동 첫 달 → 마감일 순)
function getItemPageYear(club) {
    if (/20\d{2}/.test(club.name)) return '';
    const start = /^(\d{4})-\d{2}-\d{2}$/.exec(getItemDetails(club).eventStart || '');
    if (start) return start[1];
    const base = parseDate(club.recruitStart || '') || parseDate(club.recruitEnd || '');
    const first = (club.activity || []).find((m) => /^\d+월$/.test(m));
    if (base && first) {
        const m = parseInt(first, 10);
        return String(m >= base.getMonth() + 1 ? base.getFullYear() : base.getFullYear() + 1);
    }
    const end = parseDate(club.recruitEnd || '') || base;
    return end ? String(end.getFullYear()) : '';
}

function getItemPageTitle(page, club) {
    const end = parseDate(club.recruitEnd || '');
    const conf = DETAIL_PAGES[page];
    const year = getItemPageYear(club);
    // 사람들이 다른 이름으로도 찾는 항목은 searchName 을 검색 제목에만 씀 (화면 이름은 name 그대로)
    const name = club.searchName || club.name;
    const head = page === 'hackathon'
        ? `${name}${year ? ` ${year}` : ''}`
        : `${name}${year ? ` ${year}` : ''} 모집`;
    // 붙인 연도와 마감 연도가 다르면 마감일에 연도를 같이 적음 (예: 2027 대회, 2026년 12월 24일 마감)
    const endYear = end && year && String(end.getFullYear()) !== year ? `${end.getFullYear()}년 ` : '';
    const deadline = end ? `${endYear}${end.getMonth() + 1}월 ${end.getDate()}일 마감` : (page === 'hackathon' ? '접수 일정' : '모집 일정');
    const extra = page === 'hackathon' ? (club.prizeAmount ? `총상금 ${club.prizeAmount}` : '')
        : page === 'bootcamp' ? (club.cost || []).join('·') : '';
    const short = `${head} · ${deadline}`;
    const full = extra ? `${short} · ${extra}` : short;
    return [`${full} | ${conf.label} 일정 TECA`, `${full} | TECA`, full, short]
        .find((title) => getSearchTitleWidth(title) <= DETAIL_TITLE_MAX_PX) || head;
}

// 상세 페이지 meta description: 기간·상금(비용)을 앞에, 소개는 뒤에. 155자를 넘으면 자릅니다.
function getItemPageDescription(page, club) {
    const s = parseDate(club.recruitStart || ''), e = parseDate(club.recruitEnd || '');
    const ymd = (d, withYear) => `${withYear ? `${d.getFullYear()}년 ` : ''}${d.getMonth() + 1}월 ${d.getDate()}일`;
    const period = s && e ? `${ymd(s, true)}~${ymd(e, e.getFullYear() !== s.getFullYear())}`
        : e ? `~${ymd(e, true)}` : getRecruitPeriodText(club);
    const extra = page === 'hackathon'
        ? (club.prizeAmount ? `총상금 ${club.prizeAmount}` : '')
        : page === 'club' ? (club.eligibility || []).join('·')
        : (club.cost || []).join('·');
    const head = `${club.name} ${page === 'hackathon' ? '접수' : '모집'} ${period}${extra ? `, ${extra}` : ''}.`;
    const tail = page === 'hackathon' && club.mode ? ` (${club.mode})` : '';
    let text = `${head} ${club.description || ''}${tail}`.replace(/\s+/g, ' ').trim();
    if (text.length > 155) text = text.slice(0, 152).replace(/\s+\S*$/, '') + '…';
    return text;
}
