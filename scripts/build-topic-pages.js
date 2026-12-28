#!/usr/bin/env node
/**
 * "AI 해커톤", "AI 공모전"처럼 검색이 많은 말로 들어오는 고정 주소 페이지를 만드는 스크립트
 *   hackathon-ai.html          → https://teca-official.co.kr/hackathon/ai          (AI 해커톤)
 *   hackathon-ai-contest.html  → https://teca-official.co.kr/hackathon/ai-contest  (AI 공모전·경진대회)
 *
 * 내용은 해커톤·대회 목록(hackathon.html)과 같고, 대회 분야 필터를 켠 채로 엽니다.
 * 페이지마다 자기 <title>, 설명, canonical, h1, 소개 글, 구조화 데이터(JSON-LD)를 따로 둡니다.
 * 이 스크립트는 hackathon.html 을 틀로 머리말과 JSON-LD 만 바꿉니다. HTML 에 미리 넣는 목록은
 * scripts/build-list-html.js 가 채우므로 여기서는 지금 파일에 있는 목록을 그대로 둡니다 (새 파일이면 빈 목록).
 * sitemap.xml 의 TOPIC_PAGES 마커 사이도 같이 갱신합니다.
 *
 * hackathon.html 이나 대회(Hackathon) 데이터를 고친 뒤 실행해 주세요.
 * (node scripts/build-hackathon-seo.js 다음에 실행)
 *
 * 사용법:
 *   node scripts/build-topic-pages.js          # 생성·갱신
 *   node scripts/build-topic-pages.js --check  # 갱신이 필요하면 exit 1 (파일은 바꾸지 않음)
 *
 * 주소를 추가할 때는 아래 TOPICS 에 넣고 vercel.json 에 /hackathon/<slug> 경로를 일반 상세 경로보다 앞에 넣어 주세요.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { copyListSlots } = require("./lib/list-slots.js");

const ROOT = path.join(__dirname, "..");
const SITE = "https://teca-official.co.kr";
const TEMPLATE_PATH = path.join(ROOT, "hackathon.html");
const SCRIPT_PATH = path.join(ROOT, "script.js");
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const GENERATED_MARK = "<!-- 자동 생성 파일: scripts/build-topic-pages.js 가 만듭니다. 직접 고치지 말고 hackathon.html 이나 script.js 를 고친 뒤 다시 실행하세요. -->";

const TOPICS = [
    {
        id: "ai-hackathon",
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

const slugOf = (key) => key.toLowerCase().replace(/_/g, "-");

// script.js 앞부분(데이터 정의)만 실행해 Hackathon, FilterCategory 를 가져옴 (build-hackathon-seo.js 와 같은 방식)
function loadData() {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");
    const start = source.indexOf("const Hackathon = {");
    if (start < 0) throw new Error("script.js 에서 Hackathon 데이터를 찾지 못했습니다.");
    const end = source.indexOf("\n};", start);
    const { Hackathon, FilterCategory } = vm.runInNewContext(source.slice(0, end + 3) + "\n({ Hackathon, FilterCategory });", {}, { filename: "script.js" });
    return { items: Object.entries(Hackathon).map(([key, item]) => ({ ...item, key })), FilterCategory };
}

function matches(item, topic, FilterCategory) {
    const names = new Set(topic.fields.flatMap((c) => FilterCategory[c] || []));
    return (item.fields || []).some((f) => names.has(f.name));
}

// 접수 중·예정(마감 빠른 순) 다음 지난 대회(최근 마감 순). hackathon.html 의 JSON-LD 와 같은 순서
function ordered(items, today) {
    const valid = items
        .map((item) => ({ ...item, start: parseDate(item.recruitStart), end: parseDate(item.recruitEnd) }))
        .filter((item) => item.start !== null && item.end !== null);
    const open = valid.filter((item) => item.end >= today).sort((a, b) => a.end - b.end);
    const past = valid.filter((item) => item.end < today).sort((a, b) => b.end - a.end);
    return [...open, ...past];
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function renderJsonLd(topic, url, list, today) {
    const data = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: topic.title,
        description: topic.description,
        url,
        inLanguage: "ko-KR",
        dateModified: fmt(today),
        isPartOf: { "@type": "WebSite", name: "teca", url: `${SITE}/` },
        breadcrumb: {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "해커톤·대회", item: `${SITE}/hackathon` },
                { "@type": "ListItem", position: 2, name: topic.crumb, item: url },
            ],
        },
        mainEntity: {
            "@type": "ItemList",
            name: topic.listName,
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            numberOfItems: list.length,
            itemListElement: list.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: item.name,
                url: `${SITE}/hackathon/${slugOf(item.key)}`,
                description: `접수 ${fmt(item.start)} ~ ${fmt(item.end)}. ${item.description}`,
            })),
        },
    };
    const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
    return `<script type="application/ld+json">\n${json}\n</script>`;
}

function setOnce(html, re, value, label) {
    if (!re.test(html)) throw new Error(`hackathon.html 에서 ${label} 을(를) 찾지 못했습니다.`);
    return html.replace(re, (m, a, b) => `${a}${value}${b}`);
}

function replaceBetween(html, name, content) {
    const startMarker = `<!-- ${name}:START -->`;
    const endMarker = `<!-- ${name}:END -->`;
    const start = html.indexOf(startMarker);
    const end = html.indexOf(endMarker);
    if (start < 0 || end < 0 || end < start) throw new Error(`hackathon.html 에서 ${name} 마커를 찾지 못했습니다.`);
    return html.slice(0, start + startMarker.length) + "\n" + content + "\n" + html.slice(end);
}

function buildPage(template, topic, list, today) {
    const url = `${SITE}/hackathon/${topic.slug}`;
    let html = template;
    html = setOnce(html, /(<title>)[^<]*(<\/title>)/, esc(topic.title), "title");
    html = setOnce(html, /(<meta name="description" content=")[^"]*("\/>)/, esc(topic.description), "description");
    html = setOnce(html, /(<link rel="canonical" href=")[^"]*("\/>)/, url, "canonical");
    html = setOnce(html, /(<meta property="og:title" content=")[^"]*("\/>)/, esc(topic.title), "og:title");
    html = setOnce(html, /(<meta property="og:description" content=")[^"]*("\/>)/, esc(topic.ogDescription), "og:description");
    html = setOnce(html, /(<meta property="og:url" content=")[^"]*("\/>)/, url, "og:url");
    html = setOnce(html, /(<meta name="twitter:title" content=")[^"]*("\/>)/, esc(topic.title), "twitter:title");
    html = setOnce(html, /(<meta name="twitter:description" content=")[^"]*("\/>)/, esc(topic.ogDescription), "twitter:description");
    html = replaceBetween(html, "HACKATHON_JSONLD", renderJsonLd(topic, url, list, today));

    // 제목 위에 해커톤·대회 목록으로 가는 경로 표시
    const crumb = `<nav aria-label="현재 위치" class="w-full text-[13px] text-slate-500 dark:text-slate-400"><a href="/hackathon" class="hover:text-slate-900 dark:hover:text-white">해커톤·대회</a> <span aria-hidden="true">/</span> ${esc(topic.crumb)}</nav>\n`;
    html = setOnce(html, /(<h1 class="[^"]*">)[^<]*(<\/h1>)/, esc(topic.h1), "h1");
    html = html.replace(/(<h1 class=")/, `${crumb}$1`);
    html = replaceBetween(html, "LIST_INTRO", `<p class="-mt-2 mb-5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">${esc(topic.intro)}</p>`);

    // /hackathon/ai 처럼 하위 주소에서도 열리도록 상대 주소를 루트 기준으로
    html = html.replace(/(\s(?:src|href)=")(?!https?:|\/|#|mailto:|data:|javascript:)([^"]+)"/g, '$1/$2"');

    const preset = { page: "hackathon", id: topic.id, fields: topic.fields, listPath: `/hackathon/${topic.slug}`, listTitle: topic.title };
    const flag = `<script>window.tecaListPreset = ${JSON.stringify(preset).replace(/</g, "\\u003c")};</script>\n`;
    if (!html.includes('<script src="/script.js"></script>')) throw new Error("hackathon.html 에서 script.js 태그를 찾지 못했습니다.");
    html = html.replace('<script src="/script.js"></script>', `${flag}<script src="/script.js"></script>`);
    html = html.replace(/(<body[^>]*>)/, `$1\n${GENERATED_MARK}`);
    return html;
}

function main() {
    const check = process.argv.includes("--check");
    const today = todayKST();
    const { items, FilterCategory } = loadData();
    const template = fs.readFileSync(TEMPLATE_PATH, "utf8");

    const keySlugs = new Set(items.map((item) => slugOf(item.key)));
    const outputs = new Map();
    const counts = [];
    for (const topic of TOPICS) {
        if (keySlugs.has(topic.slug)) throw new Error(`대회 키 주소 /hackathon/${topic.slug} 가 고정 주소 페이지와 겹칩니다. 대회 키를 바꿔 주세요.`);
        const list = ordered(items.filter((item) => matches(item, topic, FilterCategory)), today);
        const file = path.join(ROOT, topic.file);
        const current = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
        outputs.set(file, copyListSlots(buildPage(template, topic, list, today), current));
        counts.push(`${topic.crumb} ${list.length}건`);
    }

    const sitemap = fs.readFileSync(SITEMAP_PATH, "utf8");
    const sm = /(<!-- TOPIC_PAGES:START -->\n)[\s\S]*?(\n?  <!-- TOPIC_PAGES:END -->)/;
    if (!sm.test(sitemap)) throw new Error("sitemap.xml 에서 TOPIC_PAGES 마커를 찾지 못했습니다.");
    const entries = TOPICS.map((t) => `  <url>\n    <loc>${SITE}/hackathon/${t.slug}</loc>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>`).join("\n");
    outputs.set(SITEMAP_PATH, sitemap.replace(sm, (m, a) => `${a}${entries}\n  <!-- TOPIC_PAGES:END -->`));

    // --check: 갱신일(날짜) 차이는 무시
    const normalize = (s) => s.replace(/\d{4}-\d{2}-\d{2}/g, "DATE");
    const changed = [...outputs].filter(([p, c]) => !fs.existsSync(p) || normalize(fs.readFileSync(p, "utf8")) !== normalize(c)).map(([p]) => p);
    if (check) {
        if (changed.length) {
            console.error("고정 주소 페이지가 hackathon.html·script.js 와 다릅니다. node scripts/build-topic-pages.js 를 실행해 주세요.");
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
