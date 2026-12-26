#!/usr/bin/env node
/**
 * script.js의 Hackathon 데이터로 hackathon.html에
 *   1) 검색엔진이 스크립트 실행 없이도 읽을 수 있는 대회 목록(정적 HTML)
 *   2) 구조화 데이터(JSON-LD: CollectionPage + ItemList)
 * 를 생성해 넣는 스크립트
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
const PAGE_NAME = "해커톤·대회 일정 모음 | TECA";
const PAGE_DESCRIPTION = "해커톤, AI 대회, 공모전 등 대학생·직장인이 참가할 수 있는 국내외 IT 대회 접수 일정을 한눈에 비교하세요.";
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

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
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
    return Object.values(Hackathon);
}

function splitByDeadline(items, today) {
    const withDates = items.map((item) => ({ ...item, start: parseDate(item.recruitStart), end: parseDate(item.recruitEnd) }));
    const valid = withDates.filter((item) => item.start !== null && item.end !== null);
    const open = valid.filter((item) => item.end >= today).sort((a, b) => a.end - b.end);
    const past = valid.filter((item) => item.end < today).sort((a, b) => b.end - a.end);
    return { open, past };
}

function renderItem(item) {
    const period = `${fmt(item.start, ".")} ~ ${fmt(item.end, ".")}`;
    const fields = (item.fields || []).map((f) => f.name).join(", ");
    const prize = (item.prize || []).join(", ");
    const meta = [`접수 ${period}`, item.prizeAmount && `총상금 ${item.prizeAmount}`, prize && `혜택 ${prize}`, fields && `분야 ${fields}`].filter(Boolean).join(" · ");
    return [
        `<li class="py-3">`,
        `<a href="${escapeHtml(item.link)}" target="_blank" rel="noopener" class="font-semibold text-slate-900 dark:text-slate-100 hover:text-violet-500">${escapeHtml(item.name)}</a>`,
        `<p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">${escapeHtml(meta)}</p>`,
        `<p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">${escapeHtml(item.description)}</p>`,
        `</li>`,
    ].join("");
}

function renderStaticList({ open, past }, today) {
    const list = (items) => `<ul class="divide-y divide-slate-200 dark:divide-border-dark">${items.map(renderItem).join("\n")}</ul>`;
    const parts = [
        `<section class="mt-8 md:mt-10 max-w-7xl mx-auto" id="hackathon-schedule-text" aria-labelledby="hackathon-schedule-text-title">`,
        `<div class="p-4 sm:p-6 bg-white dark:bg-card-dark border border-slate-200 dark:border-border-dark rounded-2xl">`,
        `<h2 class="text-lg sm:text-xl font-bold mb-1" id="hackathon-schedule-text-title">해커톤·대회 접수 일정 (마감일 순)</h2>`,
        `<p class="text-xs sm:text-sm text-slate-400 mb-3">목록 갱신일 ${fmt(today)} · 마감일이 가까운 대회부터 정리했습니다.</p>`,
    ];
    if (open.length) {
        parts.push(`<h3 class="text-sm font-semibold text-violet-500 mt-2">접수 중이거나 접수 예정인 대회 (${open.length})</h3>`, list(open));
    } else {
        parts.push(`<p class="text-sm text-slate-500">목록 갱신일 기준으로 접수 중이거나 예정된 대회가 없습니다.</p>`);
    }
    if (past.length) {
        parts.push(
            `<details class="mt-4">`,
            `<summary class="cursor-pointer text-sm font-semibold text-slate-500 dark:text-slate-400">지난 대회 일정 보기 (${past.length})</summary>`,
            list(past),
            `</details>`
        );
    }
    parts.push(`</div>`, `</section>`);
    return parts.join("\n");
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
        isPartOf: { "@type": "WebSite", name: "TECA", url: "https://teca-official.co.kr/" },
        mainEntity: {
            "@type": "ItemList",
            name: "해커톤·대회 접수 일정",
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            numberOfItems: ordered.length,
            itemListElement: ordered.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: item.name,
                url: item.link,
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
