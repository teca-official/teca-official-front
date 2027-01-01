// 항목(대회·부트캠프·동아리) 읽기와 계산: 목록 고르기, 접수 상태, D-day, 정렬, 관심 저장. HTML 은 만들지 않습니다.

function getPageName() {
    if (window.isHackathonPage) return 'hackathon';
    if (window.isBootcampPage) return 'bootcamp';
    if (window.isMarketingPage) return 'marketing';
    return 'it';
}

const NON_DEV_FIELDS = new Set([
    Field.MARKETING.name, Field.MANAGEMENT.name,
    Field.PM.name, Field.DESIGN.name, Field.UX.name
]);

function hasDevPosition(club) {
    return club.fields.some(f => !NON_DEV_FIELDS.has(f.name));
}

function getMarketingClubs() {
    return getItems('club').filter(club =>
        club.fields.some(f => f.name === Field.MARKETING.name || f.name === Field.MANAGEMENT.name || f.name === Field.PM.name)
    ).sort((a, b) => {
        const dateA = parseMonthDay(a.recruitStart);
        const dateB = parseMonthDay(b.recruitStart);
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        if (dateA.month !== dateB.month) return dateA.month - dateB.month;
        return dateA.day - dateB.day;
    });
}

function getAllClubs() {
    if (window.isHackathonPage) return sortHackathonsByStatus(getItems('hackathon'));
    if (window.isBootcampPage) return sortBootcampsByStatus(getItems('bootcamp'));
    if (window.isMarketingPage) return getMarketingClubs();
    return getItems('club').filter(club => hasDevPosition(club)).sort((a, b) => {
        const dateA = parseMonthDay(a.recruitStart);
        const dateB = parseMonthDay(b.recruitStart);
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        if (dateA.month !== dateB.month) return dateA.month - dateB.month;
        return dateA.day - dateB.day;
    });
}

function calculateScore(dots) {
    let score = 0;
    for (const char of dots) {
        if (char === '🌕') score += 1;
        if (char === '🌗') score += 0.5;
    }
    return score;
}

// 'open'(접수중) | 'upcoming'(접수예정) | 'closed'(마감)
function getRecruitStatus(club, now = new Date()) {
    const start = parseRecruitDateTime(club.recruitStart, false);
    const end = parseRecruitDateTime(club.recruitEnd, true);
    if (end && now > end) return 'closed';
    if (start && now < start) return 'upcoming';
    return 'open';
}

// 접수중(마감 임박 순) → 접수예정(시작 빠른 순) → 마감(최근 마감 순)
function sortHackathonsByStatus(list, now = new Date()) {
    const rank = { open: 0, upcoming: 1, closed: 2 };
    const time = d => (d ? d.getTime() : 0);
    return list.map(club => ({
        club,
        status: getRecruitStatus(club, now),
        start: parseRecruitDateTime(club.recruitStart, false),
        end: parseRecruitDateTime(club.recruitEnd, true)
    })).sort((a, b) => {
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        if (a.status === 'open') return time(a.end) - time(b.end);
        if (a.status === 'upcoming') return time(a.start) - time(b.start);
        return time(b.end) - time(a.end);
    }).map(x => x.club);
}

// 접수 마감까지 남은 날짜. 접수 예정이면 시작일, 마감이면 '마감'
function getDdayInfo(club, now = new Date()) {
    const status = getRecruitStatus(club, now);
    if (status === 'upcoming') {
        const start = parseRecruitDateTime(club.recruitStart, false);
        return { status, label: start ? `${start.getMonth() + 1}.${String(start.getDate()).padStart(2, '0')} 시작` : '접수 예정', days: null };
    }
    if (status === 'closed') return { status, label: '마감', days: null };
    const end = parseRecruitDateTime(club.recruitEnd, true);
    if (!end) return { status, label: '접수 중', days: null };
    const days = Math.round((startOfDay(end) - startOfDay(now)) / 86400000);
    return { status, label: days <= 0 ? 'D-day' : `D-${days}`, days };
}

// ── 대회 총상금 · 접수 상태 ──
// 정렬용 근사 환율(1달러 ≈ 1,400원). 화면에는 원문 금액을 그대로 보여 주고, 순서를 정할 때만 씁니다.
const USD_TO_MANWON = 0.14;

// "4,000만원", "약 1억원", "$30,000", "2,000만원 + $1,000" → 만원 단위 숫자 (없으면 0)
// 총상금 규모 필터: 라벨 → 최소 금액(만원)
const PRIZE_SIZE_FILTERS = {
    '1,000만원 이상': 1000,
    '100만원 이상': 100,
    '상금 금액 공개': 0.0001,
};

function prizeToManwon(amount) {
    if (!amount) return 0;
    let total = 0;
    for (const part of amount.split('+')) {
        const p = part.replace(/,/g, '').replace(/약/g, '').trim();
        let m;
        if ((m = p.match(/\$\s*([\d.]+)/))) {
            total += parseFloat(m[1]) * USD_TO_MANWON;
        } else if ((m = p.match(/([\d.]+)\s*억/))) {
            total += parseFloat(m[1]) * 10000;
            const rest = p.match(/억\s*([\d.]+)\s*만/);
            if (rest) total += parseFloat(rest[1]);
        } else if ((m = p.match(/([\d.]+)\s*만/))) {
            total += parseFloat(m[1]);
        }
    }
    return total;
}

// ── 이번 주 추가(NEW 표시) · 관심 저장 (해커톤 페이지) ──
// 이번 주 추가: 항목의 addedAt("YYYY-MM-DD", 한국 시간 기준 추가한 날)이 오늘 포함 최근 7일 안이면 새 항목으로 봅니다.
// 관심 저장: 로그인 없이 이 브라우저(localStorage)에만 대회 키를 저장합니다.
const NEW_ITEM_DAYS = 7;

function isNewItem(club, now = new Date()) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(club.addedAt || '');
    if (!m) return false;
    const added = Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
    const diff = getKstDayNumber(now) - added;
    return diff >= 0 && diff < NEW_ITEM_DAYS;
}

const SAVED_HACKATHONS_STORAGE_KEY = 'teca:saved-hackathons';

function getSavedHackathonKeys() {
    try {
        const list = JSON.parse(localStorage.getItem(SAVED_HACKATHONS_STORAGE_KEY) || '[]');
        return Array.isArray(list) ? list.filter(key => Object.prototype.hasOwnProperty.call(getItemMap('hackathon'), key)) : [];
    } catch (e) {
        return [];
    }
}

function setSavedHackathonKeys(keys) {
    try {
        localStorage.setItem(SAVED_HACKATHONS_STORAGE_KEY, JSON.stringify(keys));
        return true;
    } catch (e) {
        return false;
    }
}

function getHackathonKey(club) {
    const ref = getItemRef(club);
    if (ref && ref.page === 'hackathon') return ref.key;
    const map = getItemMap('hackathon');
    return Object.keys(map).find(key => map[key] === club) || null;
}

function isSavedHackathon(club) {
    const key = getHackathonKey(club);
    return !!key && getSavedHackathonKeys().includes(key);
}

// ── 부트캠프 모집 상태 ──
// 'open'(모집 중) | 'upcoming'(모집 예정) | 'tbd'(일정 미정: 공고 확인·추후 공지) | 'closed'(마감)
// '상시 지원'처럼 날짜 없이 늘 받는 곳은 모집 중으로 봅니다.
function isAlwaysOpen(club) {
    return /상시/.test(club.recruitStart || '') || /상시/.test(club.recruitEnd || '');
}

function getBootcampStatus(club, now = new Date()) {
    if (isAlwaysOpen(club)) return 'open';
    const start = parseRecruitDateTime(club.recruitStart, false);
    const end = parseRecruitDateTime(club.recruitEnd, true);
    if (end && now > end) return 'closed';
    if (start && now < start) return 'upcoming';
    if (end || start) return 'open';
    return 'tbd';
}

// 모집 중(마감 임박 순, 상시는 뒤) → 모집 예정(시작 빠른 순) → 일정 미정 → 마감(최근 마감 순)
function sortBootcampsByStatus(list, now = new Date()) {
    const rank = { open: 0, upcoming: 1, tbd: 2, closed: 3 };
    const time = d => (d ? d.getTime() : Infinity);
    return list.map((club, i) => ({
        club,
        i,
        status: getBootcampStatus(club, now),
        start: parseRecruitDateTime(club.recruitStart, false),
        end: parseRecruitDateTime(club.recruitEnd, true)
    })).sort((a, b) => {
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        if (a.status === 'open') return (time(a.end) - time(b.end)) || (a.i - b.i);
        if (a.status === 'upcoming') return (time(a.start) - time(b.start)) || (a.i - b.i);
        if (a.status === 'closed') return (b.end.getTime() - a.end.getTime()) || (a.i - b.i);
        return a.i - b.i;
    }).map(x => x.club);
}

function getBootcampDdayInfo(club, now = new Date()) {
    const status = getBootcampStatus(club, now);
    if (status === 'open' && isAlwaysOpen(club)) return { status, label: '상시', days: null };
    if (status === 'upcoming') {
        const start = parseRecruitDateTime(club.recruitStart, false);
        return { status, label: `${start.getMonth() + 1}.${String(start.getDate()).padStart(2, '0')} 시작`, days: null };
    }
    if (status === 'closed') return { status, label: '마감', days: null };
    if (status === 'tbd') return { status, label: '공고 확인', days: null };
    const end = parseRecruitDateTime(club.recruitEnd, true);
    if (!end) return { status, label: '모집 중', days: null };
    const days = Math.round((startOfDay(end) - startOfDay(now)) / 86400000);
    return { status, label: days <= 0 ? 'D-day' : `D-${days}`, days };
}

// 지금 모집 중인 항목 (메뉴의 "모집 중 N"). page: 'hackathon' | 'bootcamp' | 'club'
function getOpenItems(page, now = new Date()) {
    if (page === 'club') {
        // IT 동아리 목록에 나오는 곳 중 모집 기간이 정확히 나온 곳만. 상·하반기로 나뉜 같은 동아리는 한 번만 셉니다
        const seen = new Set();
        return getItems('club').filter(club => {
            const name = club.name.replace(/\s*\([^)]*\)\s*$/, '');
            if (seen.has(name) || !hasDevPosition(club) || !parseDate(club.recruitStart) || !parseDate(club.recruitEnd) || getRecruitStatus(club, now) !== 'open') return false;
            return seen.add(name);
        });
    }
    const getStatus = page === 'bootcamp' ? getBootcampStatus : getRecruitStatus;
    return getItems(page).filter(club => getStatus(club, now) === 'open');
}

// ── 부트캠프 필터용 지역 (BootcampInfo.location 글자로 나눕니다. 여러 곳에서 하면 여러 지역) ──
const BOOTCAMP_REGIONS = [
    ['서울', /서울|강남|마포|서초|종로|가산|구로|신촌|신림|관악|성북|동대문|중구|중랑|강동|서대문|금천/],
    ['경기', /경기|성남|판교|분당|고양|일산|용인/],
    ['부산·울산·경남', /부산|부울경|울산|창원|경남/],
    ['대구·경북', /대구|경북|포항|경산|구미/],
    ['대전·충청', /대전|충청|충남|충북|천안/],
    ['광주·전라', /광주|전남|전북|전라/],
    ['강원', /강원|춘천/],
];

function getBootcampRegions(club) {
    const loc = getBootcampInfo(club).location || '';
    // "경기 광주"는 경기로만 셉니다
    const text = loc.replace(/경기\s*광주/g, '경기');
    return BOOTCAMP_REGIONS.filter(([, re]) => re.test(text)).map(([name]) => name);
}

function getBootcampInfo(club) {
    const ref = getItemRef(club);
    return ref ? getBootcampRecord(ref.key) : {};
}

// 내는 돈이 없는 부트캠프: 교육비가 무료이거나, 국비지원으로 자부담이 0원이라고 적힌 곳.
// '최대 0원', '0원~', '최대 100% 지원'처럼 사람에 따라 돈을 낼 수 있는 곳은 뺍니다.
function isFreeBootcamp(club) {
    return (club.cost || []).includes(BootcampCost.FREE) || /^(무료|자부담 0원)(?!~)/.test(getBootcampInfo(club).costText || '');
}

// AI 해커톤(/hackathon/ai), 국비지원 부트캠프(/bootcamp/government-funded)처럼 조건을 건 채로 여는 고정 주소 페이지.
// 조건별 페이지(src/components/TopicPage.astro)가 window.tecaListPreset = { page, id, themes, season, fields, cost, freeOnly, listPath, listTitle } 를 넣습니다.
//   themes: 대회 분야 필터(해커톤), season: 이 기간에 접수하거나 열리는 대회만(해커톤, 필터 창에 없는 조건이라 늘 걸려 있음),
//   fields: 기술·분야 필터, cost: 비용 필터(부트캠프), freeOnly: 내는 돈이 없는 부트캠프만 (필터 창에 없는 조건이라 늘 걸려 있음)
function getListPreset(page) {
    const preset = window.tecaListPreset;
    return preset && preset.page === page ? preset : null;
}

function matchesListPreset(club) {
    const preset = getListPreset(getPageName());
    return !preset || matchesPreset(club, preset);
}

function matchesPreset(club, preset) {
    if ((preset.themes || []).length && !(club.themes || []).some(t => preset.themes.includes(t))) return false;
    if ((preset.fields || []).length) {
        const names = new Set(preset.fields.flatMap(category => FilterCategory[category] || []));
        if (!(club.fields || []).some(f => names.has(f.name))) return false;
    }
    if ((preset.cost || []).length && !(club.cost || []).some(c => preset.cost.includes(c))) return false;
    if (preset.freeOnly && !isFreeBootcamp(club)) return false;
    if (preset.season && !matchesSeason(club, preset.season)) return false;
    return true;
}

let detailClubSource = null;
function getDetailSource(page) {
    if (page === 'club') {
        if (!detailClubSource) detailClubSource = Object.fromEntries(Object.entries(getItemMap('club')).filter(([, c]) => hasDevPosition(c)));
        return detailClubSource;
    }
    return getItemMap(page);
}

let detailKeyByItem = null;
// 데이터 객체 → { page, key }
function getItemRef(club) {
    if (!detailKeyByItem) {
        detailKeyByItem = new Map();
        Object.keys(DETAIL_PAGES).forEach(page => {
            Object.entries(getDetailSource(page)).forEach(([key, item]) => detailKeyByItem.set(item, { page, key }));
        });
    }
    return detailKeyByItem.get(club) || null;
}

function getItemDetails(club) {
    const ref = getItemRef(club);
    return ref ? getItemDetailRecord(ref.page, ref.key) : {};
}

function getItemImages(club) {
    const list = [...(club.images || []), ...(getItemDetails(club).images || [])];
    if (club.banner && club.banner.image) list.push(club.banner.image);
    return [...new Set(list.filter(Boolean))];
}

function getItemStatusInfo(page, club, now) {
    return page === 'hackathon' ? getDdayInfo(club, now) : getBootcampDdayInfo(club, now);
}

// 같은 분야의 접수 중·예정 항목 (최대 4개). 대회는 대회 분야(themes)가 같은 것부터
function getRelatedItems(page, key, now) {
    const source = getDetailSource(page);
    const club = source[key];
    const names = new Set((club.fields || []).map(f => f.name));
    const sameTheme = c => (c.themes || []).some(t => (club.themes || []).includes(t));
    return Object.entries(source)
        .filter(([k, c]) => k !== key && (sameTheme(c) || (c.fields || []).some(f => names.has(f.name))))
        .map(([k, c]) => ({ key: k, club: c, info: getItemStatusInfo(page, c, now), far: sameTheme(c) ? 0 : 1 }))
        .filter(x => x.info.status === 'open' || x.info.status === 'upcoming')
        .sort((a, b) => {
            const ra = a.info.status === 'open' ? 0 : 1, rb = b.info.status === 'open' ? 0 : 1;
            return (a.far - b.far) || (ra - rb) || ((a.info.days ?? 999) - (b.info.days ?? 999));
        })
        .slice(0, 4);
}

function getRecruitPeriodText(club) {
    const s = club.recruitStart, e = club.recruitEnd;
    const hasS = !!parseDate(s || ''), hasE = !!parseDate(e || '');
    if (!hasS && !hasE) return s === e ? (s || '') : [s, e].filter(Boolean).join(' · ');
    return `${formatFullDate(s)} ~ ${formatFullDate(e)}`;
}

const PAST_WINNER_TYPE_ORDER = [PastWinnerType.OFFICIAL, PastWinnerType.INTERVIEW, PastWinnerType.BLOG];

let pastWinnersByName = null;
function getPastWinnersByName(name) {
    if (!pastWinnersByName) {
        pastWinnersByName = {};
        const hackathons = getItemMap('hackathon');
        Object.entries(getPastWinnerMap()).forEach(([key, items]) => {
            if (hackathons[key] && items.length) {
                pastWinnersByName[hackathons[key].name] = [...items].sort((a, b) =>
                    String(b.edition).localeCompare(String(a.edition)) ||
                    PAST_WINNER_TYPE_ORDER.indexOf(a.type) - PAST_WINNER_TYPE_ORDER.indexOf(b.type));
            }
        });
    }
    return pastWinnersByName[name] || [];
}

// 평가가 이 수보다 적으면 좋음·보통·아쉬움을 매기지 않습니다 (한두 사람 말로 정하지 않도록)
const FOOD_MIN_REVIEWS = 3;
const FOOD_GRADE_POINT = { [FoodGrade.GOOD]: 1, [FoodGrade.OK]: 0.5, [FoodGrade.BAD]: 0 };
// 평가 목록 → { grade, count }. 평균이 0.8 이상이면 좋음, 0.45 이상이면 보통, 아래면 아쉬움
function getFoodGrade(grades) {
    const points = grades.filter(Boolean).map(g => FOOD_GRADE_POINT[g]);
    const count = points.length;
    if (count < FOOD_MIN_REVIEWS) return { grade: '', count };
    const average = points.reduce((sum, p) => sum + p, 0) / count;
    return { grade: average >= 0.8 ? FoodGrade.GOOD : average >= 0.45 ? FoodGrade.OK : FoodGrade.BAD, count };
}
// 대회 키 → 먹거리 정보 (없으면 null)
function getHackathonFood(key) {
    const entry = Object.values(getFoodMap()).find(f => f.hackathons.includes(key));
    if (!entry) return null;
    const reviews = (entry.reviews || []).filter(r => /^https:\/\//.test(r.url));
    return {
        official: entry.official || '', past: entry.past || '', years: entry.years || [], tip: entry.tip || '', reviews,
        meal: getFoodGrade(reviews.map(r => r.meal)),
        snack: getFoodGrade(reviews.map(r => r.snack)),
    };
}

const CLUB_LINKS_MAX_REVIEWS = 5;
function getClubLinksKey(key) {
    return String(key || '').replace(/_(\d+|H\d|SUMMER|WINTER)$/, '');
}
function getClubLinks(key) {
    const entry = getClubLinkRecord(getClubLinksKey(key));
    const channels = (entry.channels || []).filter(c => /^https:\/\//.test(c.url));
    const reviews = (entry.reviews || [])
        .filter(r => /^https:\/\//.test(r.url))
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, CLUB_LINKS_MAX_REVIEWS);
    return { channels, reviews };
}

function getReviews(clubName) {
    return ReviewData[clubName] || [];
}
