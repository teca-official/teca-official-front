// 목록 거르기와 정렬. 화면(DOM)이나 저장소를 읽지 않고, 받은 값으로만 계산합니다.
//   filterItems(items, { page: 'hackathon', search: 'ai', status: 'open', filters: { fields: new Set(['AI']) } })
//   sortItems(items, 'prize')

const QUARTER_MONTHS = { '1~3월': [1, 2, 3], '4~6월': [4, 5, 6], '7~9월': [7, 8, 9], '10~12월': [10, 11, 12] };

const hasAny = (values, picked) => values.some(v => picked.has(v));

function matchesSearch(item, search) {
    return [item.name, item.description, ...(item.themes || []), ...item.fields.map(f => f.name)].join(' ').toLowerCase().includes(search);
}

// 분야 칩은 분류(예: '백엔드')라서, 고른 분류에 든 분야를 하나라도 모집하면 통과
function matchesFieldCategories(item, categories) {
    const names = new Set([...categories].flatMap(category => FilterCategory[category] || []));
    return hasAny(item.fields.map(f => f.name), names);
}

function matchesClubEligibility(item, picked) {
    const labels = [];
    if (item.eligibility.includes(Eligibility.UNIVERSITY) || item.eligibility.includes(Eligibility.SINCHON)) labels.push('대학생');
    if (item.eligibility.includes(Eligibility.WORKER)) labels.push('현직자');
    return hasAny(labels, picked);
}

// 온·오프라인 혼합 대회는 둘 다에 포함
function matchesHackathonMode(item, picked) {
    if (!item.mode) return false;
    return hasAny(item.mode === HackathonMode.HYBRID ? [HackathonMode.ONLINE, HackathonMode.OFFLINE] : [item.mode], picked);
}

// 총상금 규모: 고른 조건 중 하나라도 맞으면 통과
function matchesPrizeSize(item, picked) {
    const manwon = prizeToManwon(item.prizeAmount);
    return [...picked].some(label => PRIZE_SIZE_FILTERS[label] && manwon >= PRIZE_SIZE_FILTERS[label]);
}

// 해커톤·부트캠프: 고른 달에 접수(모집)할 수 있는 것만. 이미 마감한 건 빼고, 접수 중·예정인 것의 기간이 걸친 달로 봅니다.
// 상시 모집은 어느 달에나 지원할 수 있어서 포함, 날짜가 없는 곳(공고 확인·일정 미정)은 뺍니다.
function matchesRecruitMonths(item, status, picked) {
    if (status === 'closed' || status === 'tbd') return false;
    const start = parseDate(item.recruitStart || ''), end = parseDate(item.recruitEnd || '');
    const from = start || end, to = end || start;
    if (!from) return false;
    const spanned = [];
    for (let k = from.getFullYear() * 12 + from.getMonth(); k <= to.getFullYear() * 12 + to.getMonth() && spanned.length < 12; k++) spanned.push(`${(k % 12) + 1}월`);
    return hasAny(spanned, picked);
}

// 방학처럼 기간을 정해 모으는 페이지(/hackathon/winter): 접수 기간이 그 사이에 걸치거나, 대회가 그 사이의 달에 열리는 것.
// activity 에는 연도가 없어서 접수를 시작한 뒤 처음 오는 그 달로 봅니다. season: { from: '2027-01-01', to: '2027-02-28' }
function matchesSeason(item, season) {
    const start = parseDate(item.recruitStart || ''), end = parseDate(item.recruitEnd || '');
    if (!start || !end) return false;
    const day = text => { const [y, m, d] = text.split('-').map(Number); return new Date(y, m - 1, d); };
    const from = day(season.from), to = day(season.to);
    if (start <= to && end >= from) return true;
    const monthNo = date => date.getFullYear() * 12 + date.getMonth();
    return (item.activity || []).some(text => {
        const month = /^(\d+)월$/.exec(text);
        if (!month) return false;
        const first = monthNo(start) + ((Number(month[1]) - 1 - start.getMonth() + 12) % 12);
        return first >= monthNo(from) && first <= monthNo(to);
    });
}

// 동아리: 모집을 시작하는 달이 고른 분기에 드는 것
function matchesRecruitQuarters(item, picked) {
    const month = item.recruitStart.match(/(\d+)월/);
    return !!month && [...picked].some(quarter => (QUARTER_MONTHS[quarter] || []).includes(parseInt(month[1])));
}

// 종류마다 다른 규칙. 새 종류의 목록을 만들 때 여기에 더합니다.
const LIST_RULES = {
    hackathon: {
        status: (item, now) => getRecruitStatus(item, now),
        eligibility: (item, picked) => hasAny(item.prize, picked), // 상금/혜택
        themes: (item, picked) => hasAny(item.themes || [], picked), // 대회 분야
        months: (item, picked, now) => matchesRecruitMonths(item, getRecruitStatus(item, now), picked),
    },
    bootcamp: {
        status: (item, now) => getBootcampStatus(item, now),
        eligibility: (item, picked) => hasAny(item.cost, picked), // 비용
        months: (item, picked, now) => isAlwaysOpen(item) || matchesRecruitMonths(item, getBootcampStatus(item, now), picked),
    },
    club: {
        status: null, // 상태 탭 없음
        eligibility: matchesClubEligibility,
        months: matchesRecruitQuarters,
    },
};

// 모든 종류가 같이 쓰는 필터 (그 값이 없는 페이지에서는 고를 수 없어서 켜지지 않습니다)
const COMMON_FILTERS = {
    fields: matchesFieldCategories,
    tiers: (item, picked) => picked.has(item.dots),
    mode: matchesHackathonMode,
    prizeSize: matchesPrizeSize,
    // 부트캠프: 진행 방식(하나라도) · 혜택(모두 갖춘 곳) · 지역(하나라도)
    bcMode: (item, picked) => picked.has(getBootcampInfo(item).mode),
    bcTags: (item, picked) => [...picked].every(tag => (getBootcampInfo(item).tags || []).includes(tag)),
    bcRegion: (item, picked) => hasAny(getBootcampRegions(item), picked),
};

/**
 * 조건에 모두 맞는 항목만 순서대로 돌려줍니다.
 * @param {object[]} items
 * @param {object} query
 * @param {'hackathon'|'bootcamp'|'club'} query.page
 * @param {string} [query.search] 이름·소개·분야에서 찾을 말
 * @param {string} [query.status] 'all' | 'open' | 'upcoming' | 'closed' | 'tbd' | 'saved'
 * @param {object} [query.filters] { 필터 이름: 고른 값 Set }. 비어 있으면 거르지 않음
 * @param {boolean} [query.freeOnly] 내는 돈이 없는 부트캠프만
 * @param {{ from: string, to: string }} [query.season] 이 기간에 접수하거나 열리는 대회만
 * @param {(item: object) => boolean} [query.isSaved] status 가 'saved' 일 때 관심 저장한 항목인지
 */
function filterItems(items, { page, search = '', status = 'all', filters = {}, freeOnly = false, season = null, isSaved = () => false, now = new Date() }) {
    const { status: statusOf, ...ownFilters } = LIST_RULES[page];
    const rules = { ...COMMON_FILTERS, ...ownFilters };
    const active = Object.entries(filters).filter(([, picked]) => picked.size > 0);
    const term = search.toLowerCase();
    return items.filter(item => {
        if (status === 'saved' ? !isSaved(item) : statusOf && status !== 'all' && statusOf(item, now) !== status) return false;
        if (freeOnly && !isFreeBootcamp(item)) return false;
        if (season && !matchesSeason(item, season)) return false;
        if (term && !matchesSearch(item, term)) return false;
        return active.every(([name, picked]) => rules[name](item, picked, now));
    });
}

// 'default'(받은 순서) | 'prize'(상금 높은 순) | 'eduStart'(교육 시작 빠른 순) | 'desc'·'asc'(티어). 값이 같으면 받은 순서를 지킵니다.
function sortItems(items, order, now = new Date()) {
    if (order === 'default') return items;
    const sorted = [...items];
    if (order === 'prize') return sorted.sort((a, b) => prizeToManwon(b.prizeAmount) - prizeToManwon(a.prizeAmount));
    if (order === 'eduStart') {
        // 오늘(한국 시간) 이후 시작만 앞에, 날짜 없는 곳은 뒤
        const today = new Date(getKstDayNumber(now) * 86400000).toISOString().slice(0, 10);
        const startOf = item => { const day = getBootcampInfo(item).eduStart; return day && day >= today ? day : '9999'; };
        return sorted.sort((a, b) => startOf(a).localeCompare(startOf(b)));
    }
    const sign = order === 'desc' ? -1 : 1;
    return sorted.sort((a, b) => sign * (calculateScore(a.dots) - calculateScore(b.dots)));
}
