#!/usr/bin/env node
/**
 * script.js의 Club / Bootcamp / Hackathon 모집 일정 중 갱신이 필요한 항목을 찾아
 * 마크다운 리포트로 출력하는 스크립트
 *
 * 사용법:
 *   node scripts/check-stale-schedules.js                 # 리포트를 stdout으로 출력
 *   node scripts/check-stale-schedules.js --out report.md # 파일로 저장
 *   node scripts/check-stale-schedules.js --today 2026-06-01 # 기준일 지정 (테스트용)
 *   node scripts/check-stale-schedules.js --json            # 예약 에이전트용: 30일 이내 다음 모집 예상 항목(JSON)
 *   node scripts/check-stale-schedules.js --json --scope all # 예약 에이전트용: 전체 항목(JSON, 전수 조사)
 *
 * 분류 기준 (모집 마감일이 이미 지난 항목만 대상):
 *   🔴 갱신 누락       : 작년 일정 기준으로 예상되는 다음 모집도 이미 끝남 (마감 + 1년 < 오늘)
 *   🟡 곧 다음 모집 예상 : 작년 모집 시작일 + 1년이 30일 이내로 다가왔거나 진행 중
 *   ⚪ 날짜 인식 불가   : "N월 N일 YYYY" 형식이 아님
 */

const fs = require("fs");
const path = require("path");

const SCRIPT_PATH = path.join(__dirname, "..", "script.js");
const SECTIONS = { Club: "동아리", Bootcamp: "부트캠프", Hackathon: "대회" };
const UPCOMING_WINDOW_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

function parseArgs(argv) {
    const args = {};
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === "--out") args.out = argv[++i];
        else if (argv[i] === "--today") args.today = argv[++i];
        else if (argv[i] === "--json") args.json = true;
        else if (argv[i] === "--scope") args.scope = argv[++i];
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
    const m = str.match(/^(\d+)월 (\d+)일 (\d{4})/);
    if (!m) return null;
    return Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
}

function addYear(utc) {
    const d = new Date(utc);
    return Date.UTC(d.getUTCFullYear() + 1, d.getUTCMonth(), d.getUTCDate());
}

function fmt(utc) {
    const d = new Date(utc);
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

function extractEntries(source) {
    const entries = [];
    let section = null;
    for (const line of source.split("\n")) {
        const header = line.match(/^const (Club|Bootcamp|Hackathon) = \{/);
        if (header) { section = header[1]; continue; }
        if (section && /^\};/.test(line)) { section = null; continue; }
        if (!section) continue;

        const m = line.match(/^\s+([A-Z0-9_]+): \{.*?name: "([^"]*)".*?link: "([^"]*)".*?recruitStart: "([^"]*)".*?recruitEnd: "([^"]*)"/);
        if (m) {
            entries.push({ section, key: m[1], name: m[2], link: m[3], recruitStart: m[4], recruitEnd: m[5] });
        } else if (/^\s+[A-Z0-9_]+: \{/.test(line)) {
            entries.push({ section, key: line.trim().split(":")[0], name: "(파싱 실패)", link: "", recruitStart: "", recruitEnd: "" });
        }
    }
    return entries;
}

function classify(entry, today) {
    const start = parseDate(entry.recruitStart);
    const end = parseDate(entry.recruitEnd);
    if (start === null || end === null) return { status: "invalid" };
    if (end >= today) return { status: "ok" };

    const nextStart = addYear(start);
    const nextEnd = addYear(end);
    if (nextEnd < today) return { status: "overdue", nextStart, nextEnd };
    if (nextStart - today <= UPCOMING_WINDOW_DAYS * DAY_MS) return { status: "upcoming", nextStart, nextEnd };
    return { status: "ok" };
}

function buildReport(entries, today) {
    const groups = { overdue: [], upcoming: [], invalid: [] };
    for (const entry of entries) {
        const result = classify(entry, today);
        if (groups[result.status]) groups[result.status].push({ ...entry, ...result });
    }
    const byExpected = (a, b) => a.nextStart - b.nextStart;
    groups.overdue.sort(byExpected);
    groups.upcoming.sort(byExpected);

    const total = groups.overdue.length + groups.upcoming.length + groups.invalid.length;
    const row = (e) => `| ${SECTIONS[e.section]} | \`${e.key}\` | [${e.name}](${e.link}) | ${e.recruitStart} ~ ${e.recruitEnd} | ${e.nextStart ? `${fmt(e.nextStart)} ~ ${fmt(e.nextEnd)}` : "-"} |`;
    const table = (list) => [
        "| 구분 | 키 | 이름 | 현재 등록된 일정 | 작년 기준 예상 일정 |",
        "|---|---|---|---|---|",
        ...list.map(row),
    ].join("\n");

    const lines = [
        `> 자동 생성 리포트 · 기준일 ${fmt(today)} (KST) · 전체 ${entries.length}개 중 확인 필요 **${total}개**`,
        "",
        "`script.js`의 모집 일정 데이터를 매주 검사한 결과입니다. 일정을 갱신하면 다음 실행 때 목록에서 자동으로 빠집니다.",
        "",
    ];
    if (total === 0) {
        lines.push("✅ 갱신이 필요한 항목이 없습니다.");
        return { markdown: lines.join("\n"), total };
    }
    if (groups.upcoming.length) {
        lines.push(`## 🟡 곧 다음 모집 예상 (${groups.upcoming.length})`, "", "작년 일정 기준으로 30일 이내에 다음 모집이 시작될 것으로 보입니다. 공고를 확인해 주세요.", "", table(groups.upcoming), "");
    }
    if (groups.overdue.length) {
        lines.push(`## 🔴 갱신 누락 (${groups.overdue.length})`, "", "작년 일정 기준으로 예상되는 다음 모집도 이미 끝났습니다. 최신 일정으로 갱신하거나, 운영이 중단됐는지 확인해 주세요.", "", table(groups.overdue), "");
    }
    if (groups.invalid.length) {
        lines.push(`## ⚪ 날짜 인식 불가 (${groups.invalid.length})`, "", "`N월 N일 YYYY` 형식이 아니어서 검사하지 못했습니다.", "", table(groups.invalid), "");
    }
    return { markdown: lines.join("\n"), total };
}

function main() {
    const args = parseArgs(process.argv.slice(2));
    const today = args.today ? parseDate(args.today.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => `${Number(m)}월 ${Number(d)}일 ${y}`)) : todayKST();
    if (today === null) {
        console.error("--today 형식은 YYYY-MM-DD 입니다.");
        process.exit(1);
    }

    const entries = extractEntries(fs.readFileSync(SCRIPT_PATH, "utf8"));

    if (args.json) {
        const items = entries
            .map((e) => {
                const r = classify(e, today);
                return { ...e, section: SECTIONS[e.section], status: r.status, expectedStart: r.nextStart ? fmt(r.nextStart) : null, expectedEnd: r.nextEnd ? fmt(r.nextEnd) : null };
            })
            .filter((e) => args.scope === "all" || e.status === "upcoming");
        console.log(JSON.stringify({ today: fmt(today), scope: args.scope === "all" ? "all" : "upcoming", count: items.length, items }, null, 2));
        return;
    }
    const { markdown, total } = buildReport(entries, today);

    if (args.out) fs.writeFileSync(args.out, markdown + "\n");
    else console.log(markdown);

    // GitHub Actions에서 후속 단계가 사용할 수 있도록 개수 출력
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `count=${total}\n`);
    console.error(`검사 ${entries.length}개 / 확인 필요 ${total}개`);
}

main();
