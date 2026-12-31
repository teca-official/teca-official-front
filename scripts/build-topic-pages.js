#!/usr/bin/env node
/**
 * "AI 해커톤", "국비지원 부트캠프"처럼 검색이 많은 말로 들어오는 고정 주소 페이지를 만드는 스크립트
 *   hackathon-ai.html                → https://teca-official.co.kr/hackathon/ai                  (AI 해커톤)
 *   hackathon-ai-contest.html        → https://teca-official.co.kr/hackathon/ai-contest          (AI 공모전·경진대회)
 *   bootcamp-government-funded.html  → https://teca-official.co.kr/bootcamp/government-funded    (국비지원 부트캠프)
 *   bootcamp-ai.html                 → https://teca-official.co.kr/bootcamp/ai                   (AI 부트캠프)
 *   bootcamp-free.html               → https://teca-official.co.kr/bootcamp/free                 (무료 부트캠프)
 *
 * 내용은 전체 목록(hackathon.html, bootcamp.html)과 같고, 조건(분야·비용)을 건 채로 엽니다.
 * 페이지마다 자기 <title>, 설명, canonical, h1, 소개 글, 구조화 데이터(JSON-LD)를 따로 둡니다.
 * 이 스크립트는 전체 목록 HTML 을 틀로 머리말과 JSON-LD 만 바꿉니다. HTML 에 미리 넣는 목록은
 * scripts/build-list-html.js 가 채우므로 여기서는 지금 파일에 있는 목록을 그대로 둡니다 (새 파일이면 빈 목록).
 * sitemap.xml 의 TOPIC_PAGES 마커 사이도 같이 갱신합니다.
 *
 * hackathon.html·bootcamp.html 이나 대회(Hackathon)·부트캠프(Bootcamp) 데이터를 고친 뒤 실행해 주세요.
 * (node scripts/build-hackathon-seo.js 다음에 실행)
 *
 * 사용법:
 *   node scripts/build-topic-pages.js          # 생성·갱신
 *   node scripts/build-topic-pages.js --check  # 갱신이 필요하면 exit 1 (파일은 바꾸지 않음)
 *
 * 주소를 추가할 때는 아래 TOPICS 에 넣고, vercel.json 에 일반 상세 경로보다 앞에 경로를 넣고,
 * build-list-html.js 의 PAGES 와 워크플로(detail-pages, llms-txt, listing-submission)의 파일 목록에도 넣어 주세요.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { copyListSlots } = require("./lib/list-slots.js");

const ROOT = path.join(__dirname, "..");
const SITE = "https://teca-official.co.kr";
const SCRIPT_PATH = path.join(ROOT, "script.js");
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const generatedMark = (template) => `<!-- 자동 생성 파일: scripts/build-topic-pages.js 가 만듭니다. 직접 고치지 말고 ${template} 이나 script.js 를 고친 뒤 다시 실행하세요. -->`;

// 목록 종류별 틀과 말
const BASES = {
    hackathon: { template: "hackathon.html", path: "/hackathon", crumb: "해커톤·대회", word: "접수" },
    bootcamp: { template: "bootcamp.html", path: "/bootcamp", crumb: "부트캠프", word: "모집" },
};

const TOPICS = [
    {
        id: "ai-hackathon",
        page: "hackathon",
        slug: "ai",
        file: "hackathon-ai.html",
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
        file: "hackathon-ai-contest.html",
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
        id: "bootcamp-government-funded",
        page: "bootcamp",
        slug: "government-funded",
        file: "bootcamp-government-funded.html",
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
        file: "bootcamp-ai.html",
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
        file: "bootcamp-free.html",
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

// 한국 시간 기준 오늘 (UTC 자정으로 표현)
function todayKST() {
    const now = new Date(Date.now() + 9 * 60 * 60 * 1000);
    return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

// script.js 의 parseDate() 와 같은 형식: "3월 13일 2026" 또는 "3월 13일 2026 18:00"
function parseDate(str) {
    const m = (str || "").match(/^(\d+)월 (\d+)일 (\d{4})/);
    if (!m) return null;
    return Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
}

function fmt(utc) {
    const d = new Date(utc);
    return [d.getUTCFullYear(), String(d.getUTCMonth() + 1).padStart(2, "0"), String(d.getUTCDate()).padStart(2, "0")].join("-");
}

// 브라우저 없이 script.js 를 실행해 데이터와 조건 함수(matchesPreset)를 가져옴. 화면과 같은 함수라 목록이 같습니다.
function loadSite() {
    const noop = () => {};
    const document = { addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };
    const context = vm.createContext({ window: {}, document, console, Date, Intl, URLSearchParams });
    vm.runInContext(fs.readFileSync(SCRIPT_PATH, "utf8"), context, { filename: "script.js" });
    return vm.runInContext("({ getDetailSource, getItemSlug, matchesPreset })", context);
}

// 대회: 접수 중·예정(마감 빠른 순) 다음 지난 대회(최근 마감 순). hackathon.html 의 JSON-LD 와 같은 순서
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

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function renderJsonLd(topic, base, url, list, today) {
    const data = {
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
    const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
    return `<script type="application/ld+json">\n${json}\n</script>`;
}

function setOnce(html, re, value, label) {
    if (!re.test(html)) throw new Error(`틀 HTML 에서 ${label} 을(를) 찾지 못했습니다.`);
    return html.replace(re, (m, a, b) => `${a}${value}${b}`);
}

function replaceBetween(html, name, content) {
    const startMarker = `<!-- ${name}:START -->`;
    const endMarker = `<!-- ${name}:END -->`;
    const start = html.indexOf(startMarker);
    const end = html.indexOf(endMarker);
    if (start < 0 || end < 0 || end < start) throw new Error(`틀 HTML 에서 ${name} 마커를 찾지 못했습니다.`);
    return html.slice(0, start + startMarker.length) + "\n" + content + "\n" + html.slice(end);
}

// 같은 종류의 다른 조건 페이지로 가는 글자 링크 (부트캠프)
function siblingLinks(topic) {
    if (topic.page !== "bootcamp") return "";
    const links = TOPICS.filter((t) => t.page === topic.page && t !== topic)
        .map((t) => `<a href="${BASES[t.page].path}/${t.slug}" class="font-medium text-slate-900 dark:text-slate-100 underline underline-offset-4">${esc(t.crumb)}</a>`);
    return ` ${links.join(", ")}도 따로 모아 두었어요.`;
}

function buildPage(template, topic, list, today) {
    const base = BASES[topic.page];
    const url = `${SITE}${base.path}/${topic.slug}`;
    let html = template;
    html = setOnce(html, /(<title>)[^<]*(<\/title>)/, esc(topic.title), "title");
    html = setOnce(html, /(<meta name="description" content=")[^"]*("\/>)/, esc(topic.description), "description");
    html = setOnce(html, /(<link rel="canonical" href=")[^"]*("\/>)/, url, "canonical");
    html = setOnce(html, /(<meta property="og:title" content=")[^"]*("\/>)/, esc(topic.title), "og:title");
    html = setOnce(html, /(<meta property="og:description" content=")[^"]*("\/>)/, esc(topic.ogDescription), "og:description");
    html = setOnce(html, /(<meta property="og:url" content=")[^"]*("\/>)/, url, "og:url");
    html = setOnce(html, /(<meta name="twitter:title" content=")[^"]*("\/>)/, esc(topic.title), "twitter:title");
    html = setOnce(html, /(<meta name="twitter:description" content=")[^"]*("\/>)/, esc(topic.ogDescription), "twitter:description");
    const jsonLd = renderJsonLd(topic, base, url, list, today);
    // bootcamp.html 에는 구조화 데이터 자리가 없어서 머리말 끝에 넣음
    if (topic.page === "hackathon") html = replaceBetween(html, "HACKATHON_JSONLD", jsonLd);
    else html = html.replace("</head>", () => `${jsonLd}\n</head>`);

    // 제목 위에 전체 목록으로 가는 경로 표시
    const crumb = `<nav aria-label="현재 위치" class="w-full text-[13px] text-slate-500 dark:text-slate-400"><a href="${base.path}" class="hover:text-slate-900 dark:hover:text-white">${base.crumb}</a> <span aria-hidden="true">/</span> ${esc(topic.crumb)}</nav>\n`;
    html = setOnce(html, /(<h1 class="[^"]*">)[^<]*(<\/h1>)/, esc(topic.h1), "h1");
    html = html.replace(/(<h1 class=")/, `${crumb}$1`);
    html = replaceBetween(html, "LIST_INTRO", `<p class="order-last md:order-none mt-6 md:-mt-2 md:mb-5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">${esc(topic.intro)}${siblingLinks(topic)}</p>`);

    // /hackathon/ai 처럼 하위 주소에서도 열리도록 상대 주소를 루트 기준으로
    html = html.replace(/(\s(?:src|href)=")(?!https?:|\/|#|mailto:|data:|javascript:)([^"]+)"/g, '$1/$2"');

    const preset = { page: topic.page, id: topic.id, fields: topic.fields, cost: topic.cost, freeOnly: topic.freeOnly, listPath: `${base.path}/${topic.slug}`, listTitle: topic.title };
    const flag = `<script>window.tecaListPreset = ${JSON.stringify(preset).replace(/</g, "\\u003c")};</script>\n`;
    if (!html.includes('<script src="/script.js"></script>')) throw new Error("틀 HTML 에서 script.js 태그를 찾지 못했습니다.");
    html = html.replace('<script src="/script.js"></script>', `${flag}<script src="/script.js"></script>`);
    html = html.replace(/(<body[^>]*>)/, `$1\n${generatedMark(base.template)}`);
    return html;
}

function main() {
    const check = process.argv.includes("--check");
    const today = todayKST();
    const site = loadSite();

    const outputs = new Map();
    const counts = [];
    for (const topic of TOPICS) {
        const base = BASES[topic.page];
        const template = fs.readFileSync(path.join(ROOT, base.template), "utf8");
        const source = Object.entries(site.getDetailSource(topic.page));
        if (source.some(([key]) => site.getItemSlug(key) === topic.slug)) throw new Error(`${base.path}/${topic.slug} 가 상세 페이지 주소와 겹칩니다. 데이터의 키를 바꿔 주세요.`);
        const picked = source.filter(([, item]) => site.matchesPreset(item, topic)).map(([key, item]) => ({ ...item, slug: site.getItemSlug(key) }));
        const list = topic.page === "hackathon" ? ordered(picked, today) : withDates(picked);
        if (!list.length) throw new Error(`${topic.crumb} 에 맞는 항목이 없습니다.`);
        const file = path.join(ROOT, topic.file);
        const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
        outputs.set(file, copyListSlots(buildPage(template, topic, list, today), current));
        counts.push(`${topic.crumb} ${list.length}건`);
    }

    const sitemap = fs.readFileSync(SITEMAP_PATH, "utf8");
    const sm = /(<!-- TOPIC_PAGES:START -->\n)[\s\S]*?(\n?  <!-- TOPIC_PAGES:END -->)/;
    if (!sm.test(sitemap)) throw new Error("sitemap.xml 에서 TOPIC_PAGES 마커를 찾지 못했습니다.");
    const entries = TOPICS.map((t) => `  <url>\n    <loc>${SITE}${BASES[t.page].path}/${t.slug}</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>`).join("\n");
    outputs.set(SITEMAP_PATH, sitemap.replace(sm, (m, a) => `${a}${entries}\n  <!-- TOPIC_PAGES:END -->`));

    // --check: 갱신일(날짜) 차이는 무시
    const normalize = (s) => s.replace(/\d{4}-\d{2}-\d{2}/g, "DATE");
    const changed = [...outputs].filter(([p, c]) => !fs.existsSync(p) || normalize(fs.readFileSync(p, "utf8")) !== normalize(c)).map(([p]) => p);
    if (check) {
        if (changed.length) {
            console.error("고정 주소 페이지가 hackathon.html·bootcamp.html·script.js 와 다릅니다. node scripts/build-topic-pages.js 를 실행해 주세요.");
            changed.forEach((p) => console.error(`  ${path.relative(ROOT, p)}`));
            process.exit(1);
        }
        console.log(`고정 주소 페이지가 최신입니다 (${counts.join(", ")}).`);
        return;
    }
    for (const p of changed) fs.writeFileSync(p, outputs.get(p));
    console.log(`고정 주소 페이지 ${TOPICS.length}개 (${counts.join(", ")}) · 바뀜 ${changed.length}`);
}

main();
