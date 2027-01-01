/**
 * "AI 해커톤", "국비지원 부트캠프"처럼 검색이 많은 말로 들어오는 고정 주소 페이지
 *   /hackathon/ai, /hackathon/ai-contest, /hackathon/game, /hackathon/robot, /hackathon/winter, /bootcamp/government-funded, /bootcamp/ai, /bootcamp/free
 * 내용은 전체 목록과 같고, 조건(대회 분야·기술·비용)을 건 채로 엽니다. 제목, 설명, 소개 글, 구조화 데이터(JSON-LD)는 따로 둡니다.
 * 주소를 추가할 때는 아래 TOPICS 에만 넣으면 됩니다. 페이지는 src/components/TopicPage.astro 가 그립니다.
 * 새 주소의 slug 는 항목 키와 겹치면 안 되므로 scripts/lib/hackathon-submission.js·listing-submission.js 의 금지 목록과 tests/data.test.js 의 RESERVED 에도 넣을 것.
 */
import { SITE, loadSite, todayKST, parseDay as parseDate, formatDay as fmt } from "./site.js";

// 목록 종류별 주소와 말
export const BASES = {
    hackathon: { path: "/hackathon", crumb: "해커톤·대회", word: "접수" },
    bootcamp: { path: "/bootcamp", crumb: "부트캠프", word: "모집" },
};

export const TOPICS = [
    {
        id: "ai-hackathon",
        page: "hackathon",
        slug: "ai",
        fields: ["AI"],
        title: "AI 해커톤 일정 모음 2027 · 상금·마감 한눈에 | TECA",
        description: "AI 해커톤과 LLM·AI 에이전트 해커톤, 데이터·머신러닝 대회의 접수 일정과 상금을 마감 빠른 순으로 모았어요. 온라인·오프라인, 대학생·개발자 대상 AI 해커톤을 한눈에 비교하세요.",
        ogDescription: "AI 해커톤 접수 일정과 상금을 마감 빠른 순으로 한눈에",
        h1: "AI 해커톤 일정 모음",
        crumb: "AI 해커톤",
        intro: "AI 해커톤, LLM·AI 에이전트 해커톤, 데이터·머신러닝 대회의 접수 일정과 상금을 마감 빠른 순으로 모았어요. 진행 방식, 상금 규모, 모집 시기 필터로 원하는 대회만 골라 볼 수 있어요.",
        listName: "AI 해커톤 접수 일정",
    },
    {
        id: "ai-contest",
        page: "hackathon",
        slug: "ai-contest",
        fields: ["AI"],
        title: "AI 공모전 일정 모음 2027 · AI 경진대회·챌린지 상금 비교 | TECA",
        description: "AI 공모전과 AI 경진대회, 생성형 AI·데이터 챌린지의 접수 일정과 상금을 마감 빠른 순으로 모았어요. 대학생·일반인이 참가할 수 있는 AI 공모전을 한눈에 확인하세요.",
        ogDescription: "AI 공모전·AI 경진대회 접수 일정과 상금을 한눈에",
        h1: "AI 공모전·경진대회 일정 모음",
        crumb: "AI 공모전",
        intro: "AI 공모전, AI 경진대회, 생성형 AI·데이터 활용 챌린지의 접수 일정과 상금을 마감 빠른 순으로 모았어요. 진행 방식, 상금 규모, 모집 시기 필터로 원하는 대회만 골라 볼 수 있어요.",
        listName: "AI 공모전·경진대회 접수 일정",
    },
    {
        id: "game-hackathon",
        page: "hackathon",
        slug: "game",
        themes: ["게임"],
        title: "게임잼·게임 해커톤 일정 2027 · 게임 개발 공모전 상금·마감 | TECA",
        description: "글로벌 게임잼, 게임 제작 해커톤, 게임 개발 공모전의 접수 일정과 상금을 마감 빠른 순으로 모았어요. 대학생·일반인이 참가할 수 있는 국내·온라인 게임잼을 한눈에 비교하세요.",
        ogDescription: "게임잼, 게임 해커톤, 게임 개발 공모전 일정과 상금을 한눈에",
        h1: "게임잼·게임 해커톤 일정 모음",
        crumb: "게임잼·게임 해커톤",
        intro: "정해진 시간 안에 게임을 만드는 게임잼과 게임 해커톤, 완성한 게임을 내는 게임 개발 공모전의 접수 일정과 상금을 마감 빠른 순으로 모았어요.",
        listName: "게임잼·게임 해커톤 접수 일정",
    },
    {
        id: "robot-contest",
        page: "hackathon",
        slug: "robot",
        themes: ["로봇·피지컬 AI"],
        title: "로봇 대회·피지컬 AI 해커톤 일정 2027 · 자율주행 경진대회 상금 | TECA",
        description: "대학생 로봇 대회, 피지컬 AI 해커톤과 메이커톤, 자율주행 경진대회의 접수 일정과 상금을 마감 빠른 순으로 모았어요. 참가 자격과 팀 구성, 지난 대회 일정까지 한눈에 비교하세요.",
        ogDescription: "로봇 대회, 피지컬 AI 해커톤, 자율주행 경진대회 일정과 상금을 한눈에",
        h1: "로봇·피지컬 AI 대회 일정 모음",
        crumb: "로봇·피지컬 AI 대회",
        intro: "로봇 경진대회, 피지컬 AI 해커톤과 메이커톤, 자율주행 경진대회처럼 직접 움직이는 결과물을 만드는 대회의 접수 일정과 상금을 마감 빠른 순으로 모았어요.",
        listName: "로봇·피지컬 AI 대회 접수 일정",
    },
    {
        // 다음 겨울에는 기간과 글의 연도만 바꿉니다. 1월·2월 모아보기(/monthly/hackathon-01, -02)와 소개 글에서 서로 연결합니다.
        id: "winter-hackathon",
        page: "hackathon",
        slug: "winter",
        season: { from: "2027-01-01", to: "2027-02-28" },
        title: "2027 겨울방학 해커톤, TECA가 추천해요 · 1~2월 일정·상금",
        description: "겨울방학에 도전할 수 있는 해커톤을 TECA가 모아 추천해요. 2027년 1월과 2월에 접수하거나 열리는 온라인·오프라인 해커톤의 마감일, 상금, 참가 대상을 한눈에 비교하세요.",
        ogDescription: "2027년 1~2월 겨울방학에 도전할 수 있는 해커톤 일정과 상금을 한눈에",
        h1: "TECA가 추천하는 2027 겨울방학 해커톤",
        crumb: "겨울방학 해커톤",
        intro: "겨울방학인 2027년 1월과 2월에 접수하거나 열리는 해커톤을 마감 빠른 순으로 모았어요. 접수가 끝난 대회는 아래에 흐리게 나와요.",
        monthly: [["/monthly/hackathon-01", "1월"], ["/monthly/hackathon-02", "2월"]],
        listName: "2027 겨울방학 해커톤 일정",
    },
    {
        id: "bootcamp-government-funded",
        page: "bootcamp",
        slug: "government-funded",
        cost: ["국비지원"],
        title: "국비지원 부트캠프 비교 2027 · 내일배움카드 모집 일정·자부담 | TECA",
        description: "내일배움카드로 듣는 KDT 등 국비지원 부트캠프를 모집 마감일, 자부담 금액, 교육 기간과 시간, 온·오프라인, 채용 연계 혜택으로 비교해 보세요. 개발·AI·클라우드·디자인 과정의 2027 모집 일정을 모았어요.",
        ogDescription: "국비지원 부트캠프의 모집 마감일, 자부담, 교육 시간을 한눈에 비교",
        h1: "국비지원 부트캠프 비교",
        crumb: "국비지원 부트캠프",
        intro: "내일배움카드 등 국비로 교육비를 지원받는 부트캠프의 모집 마감일, 자부담 금액, 교육 기간과 시간을 비교해 보세요. 자부담은 카드 유형이나 수강 이력에 따라 달라질 수 있으니 지원 전에 공식 페이지에서 확인하세요.",
        listName: "국비지원 부트캠프 모집 일정",
    },
    {
        id: "bootcamp-ai",
        page: "bootcamp",
        slug: "ai",
        fields: ["AI"],
        title: "AI 부트캠프 비교 2027 · 국비지원·무료 모집 일정 | TECA",
        description: "AI 엔지니어, LLM·AI 에이전트, 머신러닝, 데이터 분석 부트캠프를 모집 마감일, 비용, 교육 기간과 시간, 온·오프라인, 채용 연계 혜택으로 비교해 보세요. 국비지원·무료 AI 부트캠프의 2027 모집 일정을 모았어요.",
        ogDescription: "AI·LLM·데이터 부트캠프의 모집 마감일, 비용, 교육 시간을 한눈에 비교",
        h1: "AI 부트캠프 비교",
        crumb: "AI 부트캠프",
        intro: "AI 엔지니어, LLM·AI 에이전트, 머신러닝, 데이터 분석을 배우는 부트캠프의 모집 마감일, 비용, 교육 기간과 시간을 비교해 보세요. 진행 방식, 혜택, 비용, 지역 필터로 원하는 과정만 골라 볼 수 있어요.",
        listName: "AI 부트캠프 모집 일정",
    },
    {
        id: "bootcamp-free",
        page: "bootcamp",
        slug: "free",
        freeOnly: true,
        title: "무료 부트캠프 비교 2027 · 자부담 0원 모집 일정 | TECA",
        description: "교육비가 무료이거나 국비지원으로 자부담이 0원인 개발·AI·클라우드 부트캠프를 모집 마감일, 교육 기간과 시간, 온·오프라인, 채용 연계·지원금 혜택으로 비교해 보세요. 2027 모집 일정을 모았어요.",
        ogDescription: "교육비 무료, 자부담 0원 부트캠프의 모집 마감일과 교육 시간을 한눈에 비교",
        h1: "무료 부트캠프 비교",
        crumb: "무료 부트캠프",
        intro: "교육비가 무료이거나 국비지원으로 자부담이 0원인 부트캠프만 모았어요. 국비지원 과정의 자부담은 카드 유형이나 수강 이력에 따라 달라질 수 있으니 지원 전에 공식 페이지에서 확인하세요.",
        listName: "무료 부트캠프 모집 일정",
    },
];

// 대회: 접수 중·예정(마감 빠른 순) 다음 지난 대회(최근 마감 순). src/lib/hackathon-jsonld.js 와 같은 순서
function ordered(items, today) {
    const valid = items
        .map((item) => ({ ...item, start: parseDate(item.recruitStart), end: parseDate(item.recruitEnd) }))
        .filter((item) => item.start !== null && item.end !== null);
    const open = valid.filter((item) => item.end >= today).sort((a, b) => a.end - b.end);
    const past = valid.filter((item) => item.end < today).sort((a, b) => b.end - a.end);
    return [...open, ...past];
}

// 부트캠프: 마감일이 없는 곳(공고 확인·상시)도 많고, 날이 바뀔 때마다 순서가 달라지지 않게 데이터 순서대로
function withDates(items) {
    return items.map((item) => ({ ...item, start: parseDate(item.recruitStart), end: parseDate(item.recruitEnd) }));
}

function renderJsonLd(topic, base, url, list, today) {
    return {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: topic.title,
        description: topic.description,
        url,
        inLanguage: "ko-KR",
        dateModified: fmt(today),
        isPartOf: { "@type": "WebSite", name: "TECA", url: `${SITE}/` },
        breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: base.crumb, item: `${SITE}${base.path}` },
                { "@type": "ListItem", position: 2, name: topic.crumb, item: url },
            ],
        },
        mainEntity: {
            "@type": "ItemList",
            name: topic.listName,
            itemListOrder: `https://schema.org/${topic.page === "hackathon" ? "ItemListOrderAscending" : "ItemListUnordered"}`,
            numberOfItems: list.length,
            itemListElement: list.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: item.name,
                url: `${SITE}${base.path}/${item.slug}`,
                description: `${item.start !== null && item.end !== null ? `${base.word} ${fmt(item.start)} ~ ${fmt(item.end)}. ` : ""}${item.description}`,
            })),
        },
    };
}

export const getTopics = (page) => TOPICS.filter((topic) => topic.page === page);
export const getTopicPath = (topic) => `${BASES[topic.page].path}/${topic.slug}`;

/** 화면(js/page.js)이 읽는 조건. window.tecaListPreset 으로 넣습니다. */
export function getTopicPreset(topic) {
    return JSON.parse(JSON.stringify({ page: topic.page, id: topic.id, themes: topic.themes, season: topic.season, fields: topic.fields, cost: topic.cost, freeOnly: topic.freeOnly, listPath: getTopicPath(topic), listTitle: topic.title }));
}

export function getTopicJsonLd(topic) {
    const base = BASES[topic.page];
    const today = todayKST();
    const site = loadSite(["getDetailSource", "getItemSlug", "matchesPreset"]);
    const source = Object.entries(site.getDetailSource(topic.page));
    if (source.some(([key]) => site.getItemSlug(key) === topic.slug)) throw new Error(`${getTopicPath(topic)} 가 상세 페이지 주소와 겹칩니다. 데이터의 키를 바꿔 주세요.`);
    const picked = source.filter(([, item]) => site.matchesPreset(item, topic)).map(([key, item]) => ({ ...item, slug: site.getItemSlug(key) }));
    const list = topic.page === "hackathon" ? ordered(picked, today) : withDates(picked);
    if (!list.length) throw new Error(`${topic.crumb} 에 맞는 항목이 없습니다.`);
    return renderJsonLd(topic, base, SITE + getTopicPath(topic), list, today);
}
