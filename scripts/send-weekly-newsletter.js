#!/usr/bin/env node
/**
 * 새 대회 주간 메일을 만들어 Resend 구독자에게 보냅니다 (.github/workflows/weekly-newsletter.yml 이 매주 일요일 저녁 8시에 실행).
 *
 * 새 대회 = 지난 메일을 보낸 때의 script.js 에는 없고 지금은 있는, 접수 중이거나 접수 예정인 대회.
 *   git 기록으로 비교하므로 PR 이 늦게 머지돼도 빠지거나 두 번 실리지 않습니다. (전체 기록이 필요: fetch-depth 0)
 * 새 대회가 없거나 구독자가 없으면 보내지 않습니다. 같은 날에는 한 번만 보냅니다.
 * 수신을 거부한 구독자는 보내기 전에 Resend 에서 지웁니다.
 *
 * 사용법:
 *   node scripts/send-weekly-newsletter.js --dry-run                     # 보내지 않고 내용만 출력 (최근 7일 기준)
 *   node scripts/send-weekly-newsletter.js --dry-run --since 2026-12-26  # 그날 0시(한국 시간) 이후 기준
 *   node scripts/send-weekly-newsletter.js --dry-run --html out.html     # HTML 도 파일로 저장
 *   node scripts/send-weekly-newsletter.js                               # 실제 발송
 *
 * 환경 변수: RESEND_API_KEY (Full access), NEWSLETTER_FROM, NEWSLETTER_REPLY_TO, SITE_URL
 */

process.env.TZ = "Asia/Seoul";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { execFileSync } = require("child_process");
const news = require("./lib/newsletter.js");

const ROOT = path.join(__dirname, "..");
const SITE = (process.env.SITE_URL || "https://teca-official.co.kr").replace(/\/+$/, "");
const SHOW = 5; // 메일에 직접 싣는 대회 수. 나머지는 사이트에서 보기
const DAY = 86400000;
const MAX_BACK_DAYS = 28;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const arg = (name) => {
    const i = process.argv.indexOf(name);
    return i >= 0 ? process.argv[i + 1] || "" : "";
};
const pad = (n) => String(n).padStart(2, "0");
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Resend 가 {{{ }}} 를 변수로 읽으므로 데이터에 있는 중괄호 묶음은 풀어 둠
const plain = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().replace(/\{\{+|\}\}+/g, "");

// script.js 를 화면 없이 실행해 데이터와 상태 계산 함수를 가져옴 (build-llms-txt.js 와 같은 방식)
function loadSite(source) {
    const noop = () => {};
    const fakeDocument = {
        addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null,
        createElement: () => ({ style: {}, classList: { add: noop, remove: noop }, appendChild: noop }),
        body: { appendChild: noop },
    };
    const context = vm.createContext({ window: {}, document: fakeDocument, console, Date, Intl, URLSearchParams });
    vm.runInContext(source, context, { filename: "script.js" });
    return context;
}

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

function keysAt(since) {
    const rev = git("rev-list", "-1", "--first-parent", `--before=${since.toISOString()}`, "HEAD").trim();
    if (!rev) throw new Error(`${isoDay(since)} 이전 커밋이 없습니다. 전체 git 기록(fetch-depth: 0)이 필요합니다.`);
    return new Set(vm.runInContext("Object.keys(Hackathon)", loadSite(git("show", `${rev}:script.js`))));
}

function collectNew(since, now) {
    const before = keysAt(since);
    const site = loadSite(fs.readFileSync(path.join(ROOT, "script.js"), "utf8"));
    const { Hackathon, sort, status, path: itemPath, parseDate } = vm.runInContext(
        "({ Hackathon, sort: sortHackathonsByStatus, status: getDdayInfo, path: getItemPath, parseDate })", site);
    const keyOf = new Map(Object.entries(Hackathon).map(([k, v]) => [v, k]));
    return sort(Object.values(Hackathon), now)
        .map(item => ({ item, key: keyOf.get(item), status: status(item, now).status }))
        .filter(x => !before.has(x.key) && x.status !== "closed")
        .map(x => ({
            name: plain(x.item.name),
            desc: plain(x.item.description),
            when: whenText(x.item, x.status, parseDate),
            prize: plain(x.item.prizeAmount) || (x.item.prize || []).map(plain).join(", "),
            mode: plain(x.item.mode),
            path: itemPath("hackathon", x.key),
        }));
}

function dateText(str, parseDate) {
    const d = parseDate(str || "");
    if (!d) return "";
    const time = (String(str).match(/(\d{1,2}:\d{2})\s*$/) || [])[1];
    return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]})${time && time !== "23:59" ? ` ${time}` : ""}`;
}

function whenText(item, status, parseDate) {
    if (status === "upcoming") return `${dateText(item.recruitStart, parseDate)} 접수 시작`;
    const end = dateText(item.recruitEnd, parseDate);
    return end ? `${end} 마감` : "접수 중";
}

function render(items, day) {
    const link = (p) => `${SITE}${p}?utm_source=newsletter&utm_medium=email&utm_campaign=weekly-${day}`;
    const shown = items.slice(0, SHOW);
    const rest = items.length - shown.length;
    const subject = `새 해커톤·대회 ${items.length}개가 올라왔어요`;
    const meta = (x) => [x.when, x.prize, x.mode].filter(Boolean).join(" · ");
    const more = rest > 0 ? `나머지 ${rest}개 TECA에서 보기` : "TECA에서 전체 일정 보기";
    const why = "TECA 해커톤·대회 페이지에서 신청하셔서 보내 드려요. 새 대회가 없는 주에는 보내지 않아요.";
    const font = "font-family:-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic',sans-serif";
    const rows = shown.map(x => `
<tr><td style="padding:16px 0;border-top:1px solid #e2e8f0">
<a href="${esc(link(x.path))}" style="color:#0f172a;text-decoration:none;font-size:17px;line-height:1.4;font-weight:700">${esc(x.name)}</a>
<div style="margin-top:4px;color:#475569;font-size:15px;line-height:1.55">${esc(x.desc)}</div>
<div style="margin-top:6px;color:#0f172a;font-size:14px;line-height:1.5;font-weight:600">${esc(meta(x))}</div>
</td></tr>`).join("");
    const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;word-break:keep-all">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${font}"><tr><td align="center" style="padding:28px 20px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;text-align:left">
<tr><td style="font-size:20px;font-weight:800;letter-spacing:.02em;color:#0f172a">TECA</td></tr>
<tr><td style="padding:14px 0 20px;font-size:23px;line-height:1.35;font-weight:700;color:#0f172a">${esc(subject)}</td></tr>${rows}
<tr><td style="padding:12px 0 24px;border-top:1px solid #e2e8f0"><a href="${esc(link("/hackathon"))}" style="display:block;padding:13px 16px;border-radius:8px;background:#0f172a;color:#ffffff;text-align:center;text-decoration:none;font-size:15px;font-weight:600">${esc(more)}</a></td></tr>
<tr><td style="font-size:13px;line-height:1.6;color:#64748b">${esc(why)}<br>일정과 조건은 바뀔 수 있어요. 지원 전에 공식 페이지를 확인해 주세요.<br><a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#64748b">수신 거부</a></td></tr>
</table></td></tr></table></body></html>`;
    const text = [subject, "", ...shown.flatMap(x => [x.name, x.desc, meta(x), link(x.path), ""]), `${more}: ${link("/hackathon")}`, "", why, "수신 거부: {{{RESEND_UNSUBSCRIBE_URL}}}"].join("\n");
    return { subject, html, text };
}

async function main() {
    const dryRun = process.argv.includes("--dry-run");
    const now = new Date();
    const day = isoDay(now);
    let since = new Date(now.getTime() - 7 * DAY);
    const sinceArg = arg("--since");
    if (sinceArg) {
        if (!dryRun) throw new Error("--since 는 --dry-run 과 같이 써 주세요.");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(sinceArg)) throw new Error("--since 는 YYYY-MM-DD 로 적어 주세요.");
        since = new Date(`${sinceArg}T00:00:00+09:00`);
    }

    if (dryRun) {
        const items = collectNew(since, now);
        if (!items.length) return console.log("새 대회가 없어 보내지 않습니다.");
        const mail = render(items, day);
        if (arg("--html")) fs.writeFileSync(arg("--html"), mail.html);
        return console.log(mail.text);
    }

    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY 가 없습니다.");

    // 지난번에 보낸 주간 메일을 찾아 그 뒤에 새로 생긴 대회만 실음
    const name = `${news.SEGMENT_NAME} ${day}`;
    const past = (await news.listAll(key, "/broadcasts")).filter(b => String(b.name || "").startsWith(news.SEGMENT_NAME));
    if (past.some(b => b.name === name)) return console.log("오늘 메일은 이미 만들었습니다. 다시 보내지 않습니다.");
    const last = Math.max(0, ...past.map(b => Date.parse(b.created_at)).filter(Number.isFinite));
    if (last) since = new Date(Math.max(last, now.getTime() - MAX_BACK_DAYS * DAY));

    const segment = await news.findSegment(key);
    if (!segment) return console.log("아직 구독자가 없어 보내지 않습니다.");
    let active = 0;
    for (const c of await news.listAll(key, `/segments/${segment}/contacts`)) {
        if (c.unsubscribed) {
            await news.resend(key, "DELETE", `/contacts/${c.id}`);
            await new Promise(r => setTimeout(r, 150)); // Resend 는 1초에 10번까지
        } else active++;
    }
    if (!active) return console.log("받을 구독자가 없어 보내지 않습니다.");

    const items = collectNew(since, now);
    if (!items.length) return console.log("새 대회가 없어 보내지 않습니다.");
    const mail = render(items, day);
    const body = { segment_id: segment, name, from: process.env.NEWSLETTER_FROM || news.DEFAULT_FROM, ...mail, send: true };
    if (process.env.NEWSLETTER_REPLY_TO) body.reply_to = process.env.NEWSLETTER_REPLY_TO;
    await news.resend(key, "POST", "/broadcasts", body);
    console.log(`새 대회 ${items.length}개를 구독자 ${active}명에게 보냈습니다.`);
}

if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = { collectNew, render, main };
