#!/usr/bin/env node
/**
 * script.js의 Hackathon 데이터로 hackathon.html에
 *   구조화 데이터(JSON-LD: CollectionPage + ItemList)
 * 를 생성해 넣는 스크립트 (화면에 보이는 정적 목록은 화면 목록과 겹쳐서 없앴습니다)
 *
 * 대회 데이터(script.js의 Hackathon)를 수정한 뒤 실행해 주세요.
 *
 * 사용법:
 *   node scripts/build-hackathon-seo.js                    # hackathon.html 갱신
 *   node scripts/build-hackathon-seo.js --today 2027-01-10 # 기준일 지정 (테스트용)
 *   node scripts/build-hackathon-seo.js --check            # 갱신이 필요하면 exit 1 (파일은 수정하지 않음)
 *
 * hackathon.html 안의 아래 마커 사이만 교체합니다.
 *   <!-- HACKATHON_JSONLD:START --> ... <!-- HACKATHON_JSONLD:END -->
 *   <!-- HACKATHON_STATIC_LIST:START --> ... <!-- HACKATHON_STATIC_LIST:END -->
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const SCRIPT_PATH = path.join(ROOT, "script.js");
const HTML_PATH = path.join(ROOT, "hackathon.html");
const PAGE_URL = "https://teca-official.co.kr/hackathon";
const PAGE_NAME = "해커톤·프로그래밍 대회 추천·일정·상금·수상작 | 대학생 IT 공모전 사이트 TECA";
const PAGE_DESCRIPTION = "해커톤·프로그래밍 대회의 접수 일정과 상금, 지난 수상작을 한곳에 모은 IT 공모전 사이트예요. 대학생 공모전부터 개발자 해커톤, AI 대회까지 마감 빠른 순으로 비교하고 온라인·오프라인, 분야, 모집 월별로 골라 보세요.";
const DAY_MS = 24 * 60 * 60 * 1000;

function parseArgs(argv) {
    const args = {};
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === "--today") args.today = argv[++i];
        else if (argv[i] === "--check") args.check = true;
    }
    return args;
}

// 한국 시간 기준 오늘 날짜 (UTC 자정으로 표현)
function todayKST() {
    const now = new Date(Date.now() + 9 * 60 * 60 * 1000);
    return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

// script.js의 parseDate()와 동일한 형식: "3월 13일 2026" 또는 "3월 13일 2026 18:00"
function parseDate(str) {
    const m = (str || "").match(/^(\d+)월 (\d+)일 (\d{4})/);
    if (!m) return null;
    return Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
}

function fmt(utc, sep = "-") {
    const d = new Date(utc);
    return [d.getUTCFullYear(), String(d.getUTCMonth() + 1).padStart(2, "0"), String(d.getUTCDate()).padStart(2, "0")].join(sep);
}

// script.js 앞부분(데이터 정의)만 실행해 Hackathon 객체를 가져온다
function loadHackathons() {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");
    const header = "const Hackathon = {";
    const start = source.indexOf(header);
    if (start < 0) throw new Error("script.js에서 Hackathon 데이터를 찾지 못했습니다.");
    const end = source.indexOf("\n};", start);
    const dataSource = source.slice(0, end + 3) + "\n({ Hackathon });";
    const { Hackathon } = vm.runInNewContext(dataSource, {}, { filename: "script.js" });
    // 상세 페이지 주소(/hackathon/키)를 쓰기 위해 키를 같이 넘김 (scripts/build-detail-pages.js 와 같은 규칙)
    return Object.entries(Hackathon).map(([key, item]) => ({ ...item, key }));
}

function splitByDeadline(items, today) {
    const withDates = items.map((item) => ({ ...item, start: parseDate(item.recruitStart), end: parseDate(item.recruitEnd) }));
    const valid = withDates.filter((item) => item.start !== null && item.end !== null);
    const open = valid.filter((item) => item.end >= today).sort((a, b) => a.end - b.end);
    const past = valid.filter((item) => item.end < today).sort((a, b) => b.end - a.end);
    return { open, past };
}

// 화면 목록(script.js가 그리는 목록)과 겹쳐 보이던 정적 목록은 운영자 요청으로 없앴습니다.
// 검색엔진용 대회 정보는 JSON-LD(ItemList)에만 넣습니다. 마커는 그대로 둡니다.
function renderStaticList() {
    return "<!-- 정적 목록 없음: 대회 정보는 위 JSON-LD에 있습니다 -->";
}

function renderJsonLd({ open, past }, today) {
    const ordered = [...open, ...past];
    const data = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: PAGE_NAME,
        description: PAGE_DESCRIPTION,
        url: PAGE_URL,
        inLanguage: "ko-KR",
        dateModified: fmt(today),
        isPartOf: { "@type": "WebSite", name: "teca", url: "https://teca-official.co.kr/" },
        mainEntity: {
            "@type": "ItemList",
            name: "해커톤·대회 접수 일정",
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            numberOfItems: ordered.length,
            itemListElement: ordered.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: item.name,
                url: `https://teca-official.co.kr/hackathon/${item.key.toLowerCase().replace(/_/g, "-")}`,
                description: `접수 ${fmt(item.start)} ~ ${fmt(item.end)}. ${item.description}`,
            })),
        },
    };
    // </script> 조기 종료 방지
    const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
    return `<script type="application/ld+json">\n${json}\n</script>`;
}

function replaceBetween(html, name, content) {
    const startMarker = `<!-- ${name}:START -->`;
    const endMarker = `<!-- ${name}:END -->`;
    const start = html.indexOf(startMarker);
    const end = html.indexOf(endMarker);
    if (start < 0 || end < 0 || end < start) throw new Error(`hackathon.html에서 ${name} 마커를 찾지 못했습니다.`);
    return html.slice(0, start + startMarker.length) + "\n" + content + "\n" + html.slice(end);
}

function main() {
    const args = parseArgs(process.argv.slice(2));
    const today = args.today
        ? parseDate(args.today.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => `${Number(m)}월 ${Number(d)}일 ${y}`))
        : todayKST();
    if (today === null) {
        console.error("--today 형식은 YYYY-MM-DD 입니다.");
        process.exit(1);
    }

    const groups = splitByDeadline(loadHackathons(), today);
    const html = fs.readFileSync(HTML_PATH, "utf8");
    let next = replaceBetween(html, "HACKATHON_JSONLD", renderJsonLd(groups, today));
    next = replaceBetween(next, "HACKATHON_STATIC_LIST", renderStaticList(groups, today));

    // --check: 날짜(갱신일) 차이는 무시하고 목록 내용만 비교
    const normalize = (s) => s.replace(/\d{4}-\d{2}-\d{2}/g, "DATE");
    if (args.check) {
        if (normalize(next) !== normalize(html)) {
            console.error("hackathon.html의 정적 대회 목록이 script.js와 다릅니다. node scripts/build-hackathon-seo.js 를 실행해 주세요.");
            process.exit(1);
        }
        console.log("hackathon.html 정적 대회 목록이 최신입니다.");
        return;
    }

    fs.writeFileSync(HTML_PATH, next);
    console.log(`hackathon.html 갱신 완료 · 접수 중/예정 ${groups.open.length}건 · 지난 대회 ${groups.past.length}건 · 기준일 ${fmt(today)}`);
}

main();
