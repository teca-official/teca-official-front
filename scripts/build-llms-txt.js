#!/usr/bin/env node
/**
 * AI 도우미(ChatGPT, Gemini, Claude 등)가 읽는 llms.txt 의 접수 중 목록을 script.js 데이터로 만드는 스크립트
 *   llms.txt → https://teca-official.co.kr/llms.txt
 *
 * 접수(모집) 중이거나 곧 시작하는 해커톤·대회, 부트캠프, IT 동아리를 마감 빠른 순으로 넣습니다.
 * 접수 상태와 순서는 화면(script.js)과 같은 함수로 계산하므로 사람이 보는 목록과 내용이 같습니다.
 * llms.txt 의 OPEN_ITEMS 마커 사이만 바꿉니다. 사이트 소개 글은 llms.txt 에서 직접 고치면 됩니다.
 *
 * 날짜가 지나면 접수 상태가 바뀌므로 .github/workflows/llms-txt.yml 이 매일, 그리고 main 의 script.js 가 바뀔 때 실행해서 커밋합니다.
 * PR 마다 갱신하면 매일 도는 자동 커밋과 충돌하므로 데이터 수정 PR 에는 llms.txt 를 넣지 않습니다.
 *
 * 사용법:
 *   node scripts/build-llms-txt.js             # 갱신 (목록이 그대로면 파일을 바꾸지 않음)
 *   node scripts/build-llms-txt.js --dry-run   # 파일은 두고 결과만 출력
 *   node scripts/build-llms-txt.js --date 2027-01-05 --dry-run   # 다른 날짜 기준으로 확인
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { isAggregator } = require("./lib/hackathon-submission.js");

const ROOT = path.join(__dirname, "..");
const SITE = "https://teca-official.co.kr";
const LLMS_PATH = path.join(ROOT, "llms.txt");
const START = "<!-- OPEN_ITEMS:START -->";
const END = "<!-- OPEN_ITEMS:END -->";
const UPCOMING_DAYS = 60; // 이 기간 안에 접수를 시작하는 곳만 '곧 시작' 으로 넣음

const SECTIONS = [
    { page: "hackathon", title: "해커톤·대회", word: "접수", list: "/hackathon" },
    { page: "bootcamp", title: "부트캠프", word: "모집", list: "/bootcamp" },
    { page: "club", title: "IT 동아리", word: "모집", list: "/" },
];

// script.js 를 화면 없이 실행해 데이터와 상태 계산 함수를 가져옴 (build-monthly-pages.js 와 같은 방식)
function loadSite() {
    const source = fs.readFileSync(path.join(ROOT, "script.js"), "utf8");
    const noop = () => {};
    const fakeDocument = {
        addEventListener: noop,
        querySelector: () => null,
        querySelectorAll: () => [],
        getElementById: () => null,
        createElement: () => ({ style: {}, classList: { add: noop, remove: noop }, appendChild: noop }),
        body: { appendChild: noop },
    };
    const context = vm.createContext({ window: {}, document: fakeDocument, console, Date, Intl, URLSearchParams });
    vm.runInContext(source, context, { filename: "script.js" });
    return vm.runInContext("({ ItemDetails, getDetailSource, getItemPath, getItemStatusInfo, parseDate, parseRecruitDateTime, sortHackathonsByStatus, sortBootcampsByStatus })", context);
}

// 한국 시간 기준 오늘 0시. script.js 의 날짜 계산과 같이 실행 환경의 현지 시각으로 표현
function referenceDay() {
    const i = process.argv.indexOf("--date");
    let y, m, d;
    if (i >= 0) {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(process.argv[i + 1] || "");
        if (!match) throw new Error("--date 는 YYYY-MM-DD 로 적어 주세요.");
        [y, m, d] = match.slice(1).map(Number);
    } else {
        const now = new Date(Date.now() + 9 * 60 * 60 * 1000);
        [y, m, d] = [now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate()];
    }
    return new Date(y, m - 1, d);
}

const pad = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// 줄바꿈·꺾쇠·대괄호가 마크다운 구조를 깨지 않게 정리
const text = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().replace(/</g, "＜").replace(/>/g, "＞");
const label = (s) => text(s).replace(/\[/g, "(").replace(/\]/g, ")");
const mdUrl = (u) => String(u).replace(/\(/g, "%28").replace(/\)/g, "%29").replace(/\s/g, "%20");

// "1월 7일 2027 18:00" → "2027년 1월 7일 18:00"
function dateText(site, str) {
    const d = site.parseDate(str || "");
    if (!d) return "";
    const time = String(str).match(/(\d{1,2}:\d{2})\s*$/);
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일${time ? ` ${time[1]}` : ""}`;
}

function monthsText(item) {
    const months = (item.activity || []).filter((m) => /^\d+월$/.test(m));
    if (!months.length) return "";
    return months.length === 1 ? months[0] : `${months[0]}~${months[months.length - 1]}`;
}

function renderItem(site, section, key, item, status) {
    const det = (site.ItemDetails[section.page] || {})[key] || {};
    const start = dateText(site, item.recruitStart);
    const end = dateText(site, item.recruitEnd);
    const facts = [];
    if (status === "upcoming") facts.push(`${section.word} ${start}${end ? ` ~ ${end}` : " 시작"}`);
    else facts.push(end ? `${section.word} 마감 ${end}` : status === "always" ? `상시 ${section.word}` : `${section.word} 중 (마감일 미정)`);

    if (section.page === "hackathon") {
        const prizes = item.prize || [];
        const others = prizes.filter((p) => p !== "상금");
        if (item.prizeAmount) facts.push(`상금 ${text(item.prizeAmount)}`);
        else if (prizes.includes("상금")) facts.push("상금·상품 있음");
        if (others.length) facts.push(`시상·혜택 ${others.map(text).join(", ")}`);
    }
    if (section.page === "bootcamp") {
        const cost = [(item.cost || []).map(text).join(", "), text(det.cost)].filter(Boolean);
        if (cost.length) facts.push(`비용 ${cost.join(", ")}`);
    }
    const who = (item.eligibility || []).map(text).join(", ");
    const condition = text(det.eligibility);
    // 부트캠프 상세의 대상 글은 지원 조건 위주라 대상 뒤에 따로 적음
    if (section.page === "bootcamp") {
        if (who) facts.push(`대상 ${who}`);
        if (condition) facts.push(`지원 조건: ${condition}`);
    } else if (condition || who) facts.push(`대상 ${condition || who}`);
    const organizer = text(det.organizer).replace(/ 주최(?= \(|$)/, "");
    if (organizer) facts.push(/^주최/.test(organizer) ? organizer : `${section.page === "hackathon" ? "주최" : "운영"} ${organizer}`);
    if (item.mode) facts.push(`방식 ${text(item.mode)}`);
    if (section.page !== "hackathon" && monthsText(item)) facts.push(`${section.page === "club" ? "활동" : "교육"} ${monthsText(item)}`);
    const fields = [...new Set((item.fields || []).map((f) => text(f.name)))];
    if (fields.length) facts.push(`분야 ${fields.join(", ")}`);
    if (/^https?:\/\//.test(item.link || "")) {
        // 공식 페이지만 연결. 모음 사이트 주소는 넣지 않음
        if (isAggregator(item.link)) console.error(`모음 사이트 링크라 뺐습니다: ${section.page} ${key}`);
        else facts.push(`[공식 페이지](${mdUrl(item.link)})`);
    }
    const lines = [`- [${label(item.name)}](${SITE}${site.getItemPath(section.page, key)}): ${facts.join(" · ")}`];
    if (item.description) lines.push(`  ${text(item.description)}`);
    return lines.join("\n");
}

function renderSection(site, section, today) {
    const source = site.getDetailSource(section.page);
    const keyOf = new Map(Object.entries(source).map(([key, item]) => [item, key]));
    const sort = section.page === "hackathon" ? site.sortHackathonsByStatus : site.sortBootcampsByStatus;
    const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate() + UPCOMING_DAYS);
    const open = [], upcoming = [];
    for (const item of sort(Object.values(source), today)) {
        const info = site.getItemStatusInfo(section.page, item, today);
        const key = keyOf.get(item);
        if (info.status === "open") open.push(renderItem(site, section, key, item, info.label === "상시" ? "always" : "open"));
        // 오늘 안에 접수를 시작하는 곳은 시작 시각이 적혀 있으므로 '곧 시작' 에 둠
        if (info.status === "upcoming" && site.parseRecruitDateTime(item.recruitStart, false) <= limit) upcoming.push(renderItem(site, section, key, item, "upcoming"));
    }
    const out = [`## ${section.word} 중인 ${section.title}`, ""];
    out.push(open.length ? open.join("\n") : `지금 ${section.word} 중으로 확인된 곳이 없어요. 전체 일정: ${SITE}${section.list}`);
    if (upcoming.length) out.push("", `## 곧 ${section.word}를 시작하는 ${section.title}`.replace("모집를", "모집을"), "", upcoming.join("\n"));
    return { body: out.join("\n"), open: open.length, upcoming: upcoming.length, title: section.title };
}

function main() {
    const site = loadSite();
    const today = referenceDay();
    const current = fs.readFileSync(LLMS_PATH, "utf8");
    const s = current.indexOf(START), e = current.indexOf(END);
    if (s < 0 || e < s) throw new Error("llms.txt 에서 OPEN_ITEMS 마커를 찾지 못했습니다.");

    const sections = SECTIONS.map((section) => renderSection(site, section, today));
    const note = `목록 기준일: ${isoDay(today)} (한국 시간). 매일 접수 상태를 확인하고, 바뀐 내용이 있으면 갱신해요.`;
    const next = `${current.slice(0, s + START.length)}\n${note}\n\n${sections.map((x) => x.body).join("\n\n")}\n${current.slice(e)}`;
    const summary = sections.map((x) => `${x.title} ${x.open}건${x.upcoming ? `(+예정 ${x.upcoming})` : ""}`).join(", ");

    if (process.argv.includes("--dry-run")) {
        process.stdout.write(next);
        console.error(`접수 중: ${summary}`);
        return;
    }
    // 기준일만 다르면 그대로 둠 (매일 빈 커밋이 쌓이지 않게)
    const normalize = (t) => t.replace(/목록 기준일: \d{4}-\d{2}-\d{2}/, "목록 기준일: DATE");
    if (normalize(next) === normalize(current)) {
        console.log(`llms.txt 가 최신입니다 (${summary}).`);
        return;
    }
    fs.writeFileSync(LLMS_PATH, next);
    console.log(`llms.txt 갱신 (${summary})`);
}

main();
