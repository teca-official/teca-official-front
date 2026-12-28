#!/usr/bin/env node
/**
 * script.js 데이터로 월별 모아보기 페이지를 만드는 스크립트
 *   monthly/index.html           → https://teca-official.co.kr/monthly            (전체 월 목록)
 *   monthly/hackathon-01.html    → https://teca-official.co.kr/monthly/hackathon-01 (1월 해커톤·대회)
 *   monthly/bootcamp-01.html     → https://teca-official.co.kr/monthly/bootcamp-01  (1월 부트캠프)
 *   monthly/club-01.html         → https://teca-official.co.kr/monthly/club-01      (1월 IT 동아리)
 * "1월 해커톤", "2월 IT 동아리 모집"처럼 월로 검색하는 사람이 들어오는 입구 페이지입니다.
 * 연도와 상관없이 그 달에 접수(모집)하는 곳을 모읍니다. 해커톤은 그 달에 열리는 대회, 부트캠프는 그 달에 개강하는 과정도 함께 보여 줍니다.
 * 각 항목은 우리 상세 페이지(/hackathon/<키>, /bootcamp/<키>, /club/<키>)로 연결합니다.
 * sitemap.xml 의 MONTHLY_PAGES 마커 사이도 같이 갱신합니다. 항목이 없는 달의 페이지는 지웁니다.
 * 날짜에 따라 바뀌는 접수 상태(접수 중·마감 등)는 화면에서 그립니다 (빌드 결과는 날짜와 상관없이 같음).
 *
 * 사용법:
 *   node scripts/build-monthly-pages.js          # 생성·갱신
 *   node scripts/build-monthly-pages.js --check  # 갱신이 필요하면 exit 1 (파일은 바꾸지 않음)
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const SITE = "https://teca-official.co.kr";
const OUT_DIR = path.join(ROOT, "monthly");
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const GENERATED_MARK = "<!-- 자동 생성 파일: scripts/build-monthly-pages.js 가 만듭니다. 직접 고치지 말고 script.js 데이터를 고친 뒤 다시 실행하세요. -->";

// 분야별 설정. 색은 각 목록 페이지와 같게 (해커톤 주황, 부트캠프 초록, 동아리 파랑), 포인트에만 씁니다.
const CATS = {
    hackathon: {
        label: "해커톤·대회",
        short: "해커톤",
        listPath: "/hackathon",
        listAnchor: "해커톤·대회 일정 전체 보기",
        navHref: "/hackathon",
        primary: "#c2410c",
        accent: "text-orange-700 dark:text-orange-400",
        border: "border-orange-700 dark:border-orange-400",
        recruitTitle: (m) => `${m}월에 접수하는 해커톤·대회`,
        secondTitle: (m) => `${m}월에 열리는 해커톤·대회`,
        status: { open: "접수 중", upcoming: "접수 예정", closed: "접수 마감" },
        periodLabel: "접수",
        unit: "대회",
        pageTitle: (m) => `${m}월 해커톤·공모전·대회 일정 모음 | TECA`,
        h1: (m) => `${m}월 해커톤·대회 모아보기`,
    },
    bootcamp: {
        label: "부트캠프",
        short: "부트캠프",
        listPath: "/bootcamp",
        listAnchor: "부트캠프 추천·비교 전체 보기",
        navHref: "/bootcamp",
        primary: "#10b981",
        accent: "text-emerald-700 dark:text-emerald-400",
        border: "border-emerald-600 dark:border-emerald-400",
        recruitTitle: (m) => `${m}월에 모집하는 부트캠프`,
        secondTitle: (m) => `${m}월에 개강하는 부트캠프`,
        status: { open: "모집 중", upcoming: "모집 예정", closed: "모집 마감" },
        periodLabel: "모집",
        unit: "곳",
        pageTitle: (m) => `${m}월 부트캠프 모집 일정 모음 (국비지원·무료) | TECA`,
        h1: (m) => `${m}월 부트캠프 모아보기`,
    },
    club: {
        label: "IT 동아리",
        short: "IT 동아리",
        listPath: "/",
        listAnchor: "IT 연합동아리 전체 보기",
        navHref: "/",
        primary: "#1d4ed8",
        accent: "text-blue-700 dark:text-blue-400",
        border: "border-blue-700 dark:border-blue-400",
        recruitTitle: (m) => `${m}월에 모집하는 IT 연합 동아리`,
        secondTitle: null,
        status: { open: "모집 중", upcoming: "모집 예정", closed: "모집 마감" },
        periodLabel: "모집",
        unit: "곳",
        pageTitle: (m) => `${m}월 IT 동아리 모집 일정 모음 (연합 동아리) | TECA`,
        h1: (m) => `${m}월 IT 동아리 모아보기`,
    },
};
const CAT_ORDER = ["hackathon", "club", "bootcamp"];

// 달마다 다른 소개 첫 문장 (계절·학사 일정 기준의 일반적인 설명)
const MONTH_NOTES = {
    hackathon: {
        1: "겨울방학이 한창인 1월은 무박 해커톤과 대학 연합 대회에 도전하기 좋은 달이에요.",
        2: "새 학기를 앞둔 2월은 방학 동안 만든 프로젝트로 대회에 나가 보기 좋은 시기예요.",
        3: "개강과 함께 상반기 해커톤·공모전 공고가 하나둘 올라오는 달이에요.",
        4: "봄 학기 한가운데인 4월에는 기업이 여는 AI·SW 대회 접수가 이어져요.",
        5: "5월은 여름방학 대회를 미리 준비하는 팀들이 접수를 시작하는 시기예요.",
        6: "종강을 앞둔 6월은 여름방학에 나갈 해커톤을 정하기 좋은 때예요.",
        7: "7월은 여름방학 해커톤과 프로그래밍 경진대회가 본격적으로 열리는 달이에요.",
        8: "8월은 방학 막바지에 하반기 대회 일정을 챙겨 두기 좋은 달이에요.",
        9: "2학기가 시작되는 9월에는 하반기 해커톤·공모전 공고가 다시 올라와요.",
        10: "10월은 연말 본선을 앞둔 대회들의 접수가 이어지는 시기예요.",
        11: "11월은 한 해를 마무리하는 대회와 겨울방학 해커톤 접수가 겹치는 달이에요.",
        12: "12월은 겨울방학 해커톤과 다음 해 상반기 대회 공고가 함께 나오는 달이에요.",
    },
    bootcamp: {
        1: "1월은 2~3월에 개강하는 부트캠프 모집이 이어지는 달이에요.",
        2: "봄 개강을 앞둔 2월은 국비지원·무료 과정의 마지막 모집을 확인하기 좋은 때예요.",
        3: "3월은 상반기 과정이 시작되고 다음 기수 모집 공고가 나오기 시작하는 달이에요.",
        4: "4월은 여름에 시작하는 기업형 부트캠프 모집이 열리는 시기예요.",
        5: "5월은 하반기에 개강하는 과정에 지원서를 내기 좋은 달이에요.",
        6: "종강 후 6월은 여름·가을에 시작하는 과정을 고르기 좋은 때예요.",
        7: "7월은 여름방학 동안 하반기 과정 모집을 챙겨 보기 좋은 달이에요.",
        8: "8월은 가을에 개강하는 과정의 막바지 모집이 이어지는 시기예요.",
        9: "9월은 연말·연초에 개강하는 과정의 모집 공고가 나오기 시작하는 달이에요.",
        10: "10월은 다음 해 상반기 대형 부트캠프 모집이 열리는 시기예요.",
        11: "11월은 연초에 개강하는 부트캠프 모집이 특히 많은 달이에요.",
        12: "12월은 겨울방학에 맞춰 다음 해 과정을 정하기 좋은 달이에요.",
    },
    club: {
        1: "1월은 3월부터 활동하는 연합 동아리들이 모집을 준비하고 시작하는 시기예요.",
        2: "2월은 1학기 IT 연합 동아리 모집이 가장 많이 몰리는 달이에요.",
        3: "개강 직후인 3월에는 막바지 모집과 학회 리크루팅이 이어져요.",
        4: "4월은 일부 동아리가 새 기수나 추가 모집을 여는 시기예요.",
        5: "5월은 여름방학 동안 활동하는 동아리 모집이 시작되는 달이에요.",
        6: "6월은 여름방학·하반기 동아리 모집이 이어지는 시기예요.",
        7: "7월은 2학기 동아리 모집 공고가 하나둘 올라오는 달이에요.",
        8: "8월은 2학기 IT 연합 동아리 모집이 몰리는 달이에요.",
        9: "개강 직후인 9월에는 2학기 막바지 모집이 이어져요.",
        10: "10월은 하반기 활동이 한창이라 새로 모집하는 곳이 드문 편이에요.",
        11: "11월은 겨울방학 활동이나 다음 해 기수를 미리 모집하는 곳이 나오는 달이에요.",
        12: "12월은 다음 해 1학기 모집 일정을 미리 확인해 두기 좋은 때예요.",
    },
};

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
    return vm.runInContext("({ Hackathon, Bootcamp, Club, ItemDetails, getDetailSource, getItemPath, parseDate })", context);
}

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pad = (n) => String(n).padStart(2, "0");
const ymKey = (d) => d.getFullYear() * 12 + d.getMonth();
const monthSlug = (cat, m) => `${cat}-${pad(m)}`;
const monthPath = (cat, m) => `/monthly/${monthSlug(cat, m)}`;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// "1월 7일 2027 18:00" → "2027-01-07T18:00" (화면 스크립트가 상태를 계산할 때 씀)
function toIso(site, str, endOfDay) {
    const d = site.parseDate(str || "");
    if (!d) return "";
    const t = String(str).match(/(\d{1,2}):(\d{2})\s*$/);
    const time = t ? `${pad(t[1])}:${t[2]}` : endOfDay ? "23:59" : "00:00";
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${time}`;
}
function fmtDate(d, withYear) {
    return `${withYear ? `${d.getFullYear()}년 ` : ""}${d.getMonth() + 1}월 ${d.getDate()}일(${WEEKDAYS[d.getDay()]})`;
}
function periodText(site, item) {
    const s = site.parseDate(item.recruitStart || ""), e = site.parseDate(item.recruitEnd || "");
    if (s && e) return `${fmtDate(s, true)} ~ ${fmtDate(e, e.getFullYear() !== s.getFullYear())}`;
    if (e) return `~ ${fmtDate(e, true)}`;
    if (s) return `${fmtDate(s, true)} ~`;
    return [item.recruitStart, item.recruitEnd].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(" · ") || "일정 미정";
}

// 접수(모집) 기간이 걸친 달 번호들 (1~12)
function recruitMonths(site, item) {
    const s = site.parseDate(item.recruitStart || ""), e = site.parseDate(item.recruitEnd || "");
    const a = s || e, b = e || s;
    if (!a) return [];
    const out = new Set();
    for (let k = ymKey(a); k <= ymKey(b) && out.size < 12; k++) out.add((k % 12) + 1);
    return [...out];
}
// 해커톤이 열리는 달: 상세 정보의 실제 날짜가 있으면 그것, 없으면 activity 의 달
function eventMonths(site, page, key, item) {
    const det = (site.ItemDetails[page] || {})[key] || {};
    const iso = /^(\d{4})-(\d{2})-\d{2}$/;
    if (iso.test(det.eventStart || "")) {
        const s = det.eventStart.match(iso), e = (det.eventEnd || "").match(iso) || s;
        const out = new Set();
        for (let k = +s[1] * 12 + (+s[2] - 1); k <= +e[1] * 12 + (+e[2] - 1) && out.size < 12; k++) out.add((k % 12) + 1);
        return [...out];
    }
    return (item.activity || []).filter((m) => /^\d+월$/.test(m)).map((m) => parseInt(m, 10));
}
// 부트캠프가 개강하는 달: activity 의 첫 달
function startMonth(item) {
    const first = (item.activity || []).find((m) => /^\d+월$/.test(m));
    return first ? parseInt(first, 10) : null;
}

function collect(site) {
    const entries = { hackathon: [], bootcamp: [], club: [] };
    for (const [key, item] of Object.entries(site.Hackathon)) {
        entries.hackathon.push({ key, item, href: site.getItemPath("hackathon", key), internal: true, recruit: recruitMonths(site, item), second: eventMonths(site, "hackathon", key, item) });
    }
    for (const [key, item] of Object.entries(site.Bootcamp)) {
        const sm = startMonth(item);
        entries.bootcamp.push({ key, item, href: site.getItemPath("bootcamp", key), internal: true, recruit: recruitMonths(site, item), second: sm ? [sm] : [] });
    }
    // IT 동아리 목록(/)·상세 페이지(/club/<키>)와 같은 기준: 개발 직군이 있는 동아리
    for (const [key, item] of Object.entries(site.getDetailSource("club"))) {
        entries.club.push({ key, item, href: site.getItemPath("club", key), internal: true, recruit: recruitMonths(site, item), second: [] });
    }
    return entries;
}

// 마감 연도가 최신인 것 먼저, 같은 해 안에서는 마감(없으면 시작)이 빠른 순
function sortEntries(site, list) {
    const t = (e) => site.parseDate(e.item.recruitEnd || "") || site.parseDate(e.item.recruitStart || "") || null;
    return list.slice().sort((a, b) => {
        const da = t(a), db = t(b);
        if (!da && !db) return a.item.name.localeCompare(b.item.name, "ko");
        if (!da) return 1;
        if (!db) return -1;
        if (da.getFullYear() !== db.getFullYear()) return db.getFullYear() - da.getFullYear();
        return da - db || a.item.name.localeCompare(b.item.name, "ko");
    });
}

function renderTags(cat, item) {
    const tags = [];
    if (cat === "hackathon") {
        if (item.prizeAmount) tags.push(`💰 ${item.prizeAmount}`);
        if (item.mode) tags.push(item.mode);
    }
    if (cat === "bootcamp") (item.cost || []).forEach((c) => tags.push(c));
    (item.eligibility || []).forEach((e) => tags.push(e));
    const fields = [...new Set((item.fields || []).map((f) => f.name))].slice(0, 4);
    fields.forEach((f) => tags.push(f));
    return tags.map((t) => `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs">${esc(t)}</span>`).join("");
}

function renderItem(site, cat, e) {
    const conf = CATS[cat];
    const it = e.item;
    const linkAttrs = e.internal ? `href="${e.href}"` : `href="${esc(e.href)}" target="_blank" rel="noopener"`;
    const start = toIso(site, it.recruitStart, false), end = toIso(site, it.recruitEnd, true);
    return `<li class="py-4 border-b border-slate-200 dark:border-border-dark">
<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
<span aria-hidden="true">${esc(it.icon || "")}</span>
<a ${linkAttrs} class="font-semibold text-slate-900 dark:text-white hover:underline">${esc(it.name)}</a>
<span class="monthly-status" data-start="${start}" data-end="${end}"></span>
</div>
<p class="mt-1 text-sm text-slate-700 dark:text-slate-300"><span class="text-slate-500 dark:text-slate-400">${conf.periodLabel}</span> ${esc(periodText(site, it))}</p>
${it.description ? `<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">${esc(it.description)}</p>` : ""}
<div class="mt-2 flex flex-wrap gap-1.5">${renderTags(cat, it)}</div>
</li>`;
}

function renderSection(site, cat, title, list, id) {
    if (!list.length) return "";
    return `<section class="mb-10" aria-labelledby="${id}">
<h2 id="${id}" class="text-lg font-bold border-b border-slate-900 dark:border-slate-300 pb-2 flex items-baseline gap-2">${esc(title)} <span class="text-sm font-normal text-slate-400">${list.length}${CATS[cat].unit}</span></h2>
<ul>
${list.map((e) => renderItem(site, cat, e)).join("\n")}
</ul>
</section>`;
}

function earliestDeadline(site, list) {
    // 가장 최신 연도의 항목 중에서 마감이 가장 빠른 곳
    const withEnd = list.map((e) => ({ e, d: site.parseDate(e.item.recruitEnd || "") })).filter((x) => x.d);
    if (!withEnd.length) return null;
    const maxYear = Math.max(...withEnd.map((x) => x.d.getFullYear()));
    return withEnd.filter((x) => x.d.getFullYear() === maxYear).sort((a, b) => a.d - b.d)[0];
}

function buildIntro(site, cat, m, recruit, second) {
    const conf = CATS[cat];
    const parts = [MONTH_NOTES[cat][m]];
    if (cat === "hackathon") {
        const counts = [recruit.length ? `${m}월에 접수하는 대회 ${recruit.length}개` : "", second.length ? `${m}월에 열리는 대회 ${second.length}개` : ""].filter(Boolean).join(", ");
        parts.push(`TECA가 정리한 ${counts}를 한 페이지에 모았어요.`);
        const prized = recruit.filter((e) => e.item.prizeAmount).length;
        if (prized) parts.push(`그중 ${prized}개는 상금 규모가 공개돼 있어요.`);
    } else if (cat === "bootcamp") {
        const counts = [recruit.length ? `${m}월에 모집하는 과정 ${recruit.length}곳` : "", second.length ? `${m}월에 개강하는 과정 ${second.length}곳` : ""].filter(Boolean).join(", ");
        parts.push(`TECA가 정리한 ${counts}을 한 페이지에 모았어요.`);
        const free = recruit.filter((e) => (e.item.cost || []).some((c) => c === "무료" || c === "국비지원")).length;
        if (free) parts.push(free === recruit.length ? `${m}월에 모집하는 곳은 모두 무료이거나 국비지원 과정이에요.` : `${m}월에 모집하는 곳 가운데 ${free}곳이 무료이거나 국비지원 과정이에요.`);
    } else {
        parts.push(`TECA가 정리한 ${m}월 모집 IT 연합 동아리 ${recruit.length}곳을 한 페이지에 모았어요.`);
        const workers = recruit.filter((e) => (e.item.eligibility || []).includes("현직자")).length;
        if (workers) parts.push(workers === recruit.length ? `모두 직장인(현직자)도 지원할 수 있어요.` : `그중 ${workers}곳은 직장인(현직자)도 지원할 수 있어요.`);
    }
    const first = earliestDeadline(site, recruit);
    if (first) parts.push(`가장 먼저 마감하는 일정은 ${fmtDate(first.d, true)}에 끝나는 ${first.e.item.name} ${conf.periodLabel === "접수" ? "접수예요" : "모집이에요"}.`);
    return parts.join(" ");
}

function buildDescription(site, cat, m, recruit, second) {
    const conf = CATS[cat];
    const names = [...recruit, ...second].map((e) => e.item.name).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4).join(", ");
    const head = cat === "hackathon" ? `${m}월에 접수하거나 열리는 해커톤·공모전·대회 일정을 한눈에.`
        : cat === "bootcamp" ? `${m}월에 모집하거나 개강하는 부트캠프(국비지원·무료) 일정을 한눈에.`
        : `${m}월에 모집하는 IT 연합 동아리 일정을 한눈에.`;
    let text = `${head} ${names}${names ? " 등" : ""} ${conf.periodLabel} 기간과 마감일을 비교해 보세요.`;
    text = text.replace(/\s+/g, " ").trim();
    if (text.length > 160) text = text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
    return text;
}

// 화면에서 접수 상태 배지 그리기 (오늘 날짜 기준)
function statusScript(conf) {
    const s = conf.status;
    return `<script>
(function(){
var T={open:${JSON.stringify(s.open)},upcoming:${JSON.stringify(s.upcoming)},closed:${JSON.stringify(s.closed)}};
var C={open:'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',upcoming:'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',closed:'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'};
var now=new Date();
function p(v){if(!v)return null;var m=v.match(/^(\\d{4})-(\\d{2})-(\\d{2})T(\\d{2}):(\\d{2})$/);return m?new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5],59):null;}
document.querySelectorAll('.monthly-status').forEach(function(el){
var s=p(el.dataset.start),e=p(el.dataset.end);if(!s&&!e)return;
var st=e&&now>e?'closed':(s&&now<s?'upcoming':'open');
var t=T[st];
if(st==='open'&&e){var d=Math.ceil((new Date(e.getFullYear(),e.getMonth(),e.getDate())-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);t+=d===0?' · 오늘 마감':' · D-'+d;}
el.className='px-1.5 py-0.5 rounded text-xs font-semibold whitespace-nowrap '+C[st];el.textContent=t;
});
})();
</script>`;
}

// index.html 의 머리말·헤더를 가져와서 쓰기 (CLAUDE.md: 새 페이지는 index.html 기준)
function makeShell(template, { title, description, url, primary, activeNav, jsonLd, body }) {
    const headEnd = template.indexOf("</head>");
    const headerEnd = template.indexOf("</header>");
    const analyticsStart = template.indexOf('<script type="module">');
    const analyticsEnd = template.indexOf("</script>", analyticsStart);
    if (headEnd < 0 || headerEnd < 0 || analyticsStart < 0) throw new Error("index.html 구조를 찾지 못했습니다.");

    let head = template.slice(0, headEnd);
    const set = (re, value, label) => {
        if (!re.test(head)) throw new Error(`index.html 에서 ${label} 를 찾지 못했습니다.`);
        head = head.replace(re, (mm, a, b) => `${a}${value}${b}`);
    };
    set(/(<title>)[^<]*(<\/title>)/, esc(title), "title");
    set(/(<meta name="description" content=")[^"]*("\/>)/, esc(description), "description");
    set(/(<link rel="canonical" href=")[^"]*("\/>)/, url, "canonical");
    set(/(<meta property="og:title" content=")[^"]*("\/>)/, esc(title), "og:title");
    set(/(<meta property="og:description" content=")[^"]*("\/>)/, esc(description), "og:description");
    set(/(<meta property="og:url" content=")[^"]*("\/>)/, url, "og:url");
    set(/(<meta name="twitter:title" content=")[^"]*("\/>)/, esc(title), "twitter:title");
    set(/(<meta name="twitter:description" content=")[^"]*("\/>)/, esc(description), "twitter:description");
    set(/(primary: ")[^"]*(")/, primary, "primary 색");
    // 네이버 소유 확인 태그는 홈 페이지에만 있으면 되므로 뺌
    head = head.replace(/<meta name="naver-site-verification"[^>]*>\n?/, "");
    // 사이트 이름(WebSite) JSON-LD 는 홈 페이지에만 둠
    head = head.replace(/<!-- SITE_JSONLD:START -->[\s\S]*?<!-- SITE_JSONLD:END -->\n?/, "");

    let header = template.slice(headEnd, headerEnd + "</header>".length);
    // 메뉴: 현재 분야만 굵게
    header = header.replace(/<nav aria-label="카테고리"[\s\S]*?<\/nav>/, (nav) =>
        nav.replace(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g, (mm, href, label) =>
            href === activeNav
                ? `<a href="${href}" class="py-3 font-bold text-slate-900 dark:text-white border-b-2 border-slate-900 dark:border-white">${label}</a>`
                : `<a href="${href}" class="py-3 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">${label}</a>`
        )
    );
    header = header.replace(/(<body[^>]*>)/, `$1\n${GENERATED_MARK}`);

    let analytics = template.slice(analyticsStart, analyticsEnd + "</script>".length);
    analytics = analytics.replace(/setDefaultEventParameters\(\{ page: '[^']*' \}\)/, "setDefaultEventParameters({ page: 'monthly' })");

    let html = `${head}<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2).replace(/</g, "\\u003c")}\n</script>\n${header}\n${body}\n</div>\n${analytics}\n<script src="/visit-check.js"></script>\n</body></html>\n`;
    // 하위 폴더에서도 열리도록 상대 주소를 루트 기준으로
    html = html.replace(/(\s(?:src|href)=")(?!https?:|\/|#|mailto:|data:|javascript:)([^"]+)"/g, '$1/$2"');
    return html;
}

function monthNav(cat, months, current) {
    const conf = CATS[cat];
    const chips = [];
    for (let m = 1; m <= 12; m++) {
        if (!months.has(m)) {
            chips.push(`<span class="px-3 py-1.5 rounded border border-slate-200 dark:border-border-dark text-slate-300 dark:text-slate-600 text-sm">${m}월</span>`);
        } else if (m === current) {
            chips.push(`<span aria-current="page" class="px-3 py-1.5 rounded border-2 ${conf.border} ${conf.accent} font-bold text-sm">${m}월</span>`);
        } else {
            chips.push(`<a href="${monthPath(cat, m)}" class="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-900 dark:hover:border-white text-sm">${m}월</a>`);
        }
    }
    return `<nav aria-label="${conf.label} 월별 모아보기" class="flex flex-wrap gap-2">${chips.join("")}</nav>`;
}

function breadcrumb(items) {
    return {
        "@type": "BreadcrumbList",
        itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
    };
}

function buildMonthPage(site, template, cat, m, recruit, second, monthsByCat) {
    const conf = CATS[cat];
    const url = `${SITE}${monthPath(cat, m)}`;
    const title = conf.pageTitle(m);
    const description = buildDescription(site, cat, m, recruit, second);
    const intro = buildIntro(site, cat, m, recruit, second);
    const all = [...recruit, ...second].filter((e, i, a) => a.indexOf(e) === i);
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CollectionPage",
                "@id": url,
                url,
                name: title,
                description,
                inLanguage: "ko-KR",
                isPartOf: { "@type": "WebSite", name: "teca", url: `${SITE}/` },
                mainEntity: {
                    "@type": "ItemList",
                    numberOfItems: all.length,
                    itemListElement: all.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.item.name, url: e.internal ? `${SITE}${e.href}` : e.href })),
                },
            },
            // 목록 페이지(/hackathon, /bootcamp, /)를 상위로 (동아리 목록은 첫 화면이라 두 단계)
            breadcrumb([
                ...(conf.listPath === "/"
                    ? [{ name: "TECA IT 동아리", url: `${SITE}/` }]
                    : [{ name: "TECA", url: `${SITE}/` }, { name: conf.label, url: `${SITE}${conf.listPath}` }]),
                { name: conf.h1(m), url },
            ]),
        ],
    };

    const others = CAT_ORDER.filter((c) => c !== cat && monthsByCat[c].has(m))
        .map((c) => `<a href="${monthPath(c, m)}" class="underline hover:text-slate-900 dark:hover:text-white">${m}월 ${CATS[c].short}</a>`);
    const prev = ((m + 10) % 12) + 1, next = (m % 12) + 1;
    const prevNext = [
        monthsByCat[cat].has(prev) ? `<a href="${monthPath(cat, prev)}" class="hover:underline">← ${prev}월 ${conf.short}</a>` : "<span></span>",
        monthsByCat[cat].has(next) ? `<a href="${monthPath(cat, next)}" class="hover:underline">${next}월 ${conf.short} →</a>` : "<span></span>",
    ];

    const body = `<div class="px-4 sm:px-6 max-w-4xl mx-auto w-full pt-8 pb-12">
<nav aria-label="현재 위치" class="text-sm text-slate-500 dark:text-slate-400">${conf.listPath === "/" ? "" : `<a href="/" class="hover:underline">TECA</a> › `}<a href="${conf.listPath}" class="hover:underline">${conf.listPath === "/" ? "TECA IT 동아리" : conf.label}</a> › <a href="/monthly" class="hover:underline">월별 모아보기</a></nav>
<h1 class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">${esc(conf.h1(m))}</h1>
<p class="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">${esc(intro)}</p>
<p class="mt-2 text-sm text-slate-400">연도와 상관없이 ${m}월에 ${conf.periodLabel}하는 곳을 모았어요. 아직 올해 공고가 안 나온 곳은 지난 일정으로 남아 있으니 공식 페이지에서 꼭 확인해 주세요.</p>
<div class="mt-6">${monthNav(cat, monthsByCat[cat], m)}</div>
<div class="mt-8">
${renderSection(site, cat, conf.recruitTitle(m), recruit, "recruit")}
${conf.secondTitle ? renderSection(site, cat, conf.secondTitle(m), second, "second") : ""}
</div>
<div class="flex justify-between text-sm ${conf.accent}">${prevNext.join("")}</div>
${others.length ? `<p class="mt-6 text-sm text-slate-500 dark:text-slate-400">같은 달 다른 일정: ${others.join(" · ")}</p>` : ""}
<p class="mt-2 text-sm text-slate-500 dark:text-slate-400"><a href="${conf.listPath}" class="underline hover:text-slate-900 dark:hover:text-white">${conf.listAnchor}</a> (필터·정렬로 더 찾아보기)</p>
</div>
${statusScript(conf)}`;
    return makeShell(template, { title, description, url, primary: conf.primary, activeNav: conf.navHref, jsonLd, body });
}

function buildHub(template, counts, monthsByCat) {
    const url = `${SITE}/monthly`;
    const title = "월별 해커톤·IT 동아리·부트캠프 일정 모아보기 | TECA";
    const description = "1월부터 12월까지, 달마다 접수하는 해커톤·대회, 모집하는 IT 연합 동아리와 부트캠프를 한눈에 모아 봤어요.";
    const cols = CAT_ORDER.map((cat) => {
        const conf = CATS[cat];
        const links = [];
        for (let m = 1; m <= 12; m++) {
            if (!monthsByCat[cat].has(m)) continue;
            links.push(`<li><a href="${monthPath(cat, m)}" class="flex justify-between py-2 border-b border-slate-200 dark:border-border-dark hover:underline"><span>${m}월 ${conf.short}</span><span class="text-slate-400 text-sm">${counts[cat][m]}</span></a></li>`);
        }
        return `<section aria-labelledby="hub-${cat}">
<h2 id="hub-${cat}" class="text-lg font-bold border-b-2 ${conf.border} pb-2 ${conf.accent}">${conf.label}</h2>
<ul>${links.join("")}</ul>
<p class="mt-3 text-sm"><a href="${conf.listPath}" class="underline text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">${conf.listAnchor}</a></p>
</section>`;
    });
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CollectionPage",
                "@id": url,
                url,
                name: title,
                description,
                inLanguage: "ko-KR",
                isPartOf: { "@type": "WebSite", name: "teca", url: `${SITE}/` },
                hasPart: CAT_ORDER.flatMap((cat) => [...monthsByCat[cat]].sort((a, b) => a - b).map((m) => ({ "@type": "CollectionPage", name: CATS[cat].h1(m), url: `${SITE}${monthPath(cat, m)}` }))),
            },
            breadcrumb([{ name: "TECA", url: `${SITE}/` }, { name: "월별 모아보기", url }]),
        ],
    };
    const body = `<div class="px-4 sm:px-6 max-w-5xl mx-auto w-full pt-8 pb-12">
<h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">월별 모아보기</h1>
<p class="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">해커톤·대회, IT 연합 동아리, 부트캠프를 달별로 모았어요. 궁금한 달을 누르면 그 달에 접수·모집하는 곳과 마감일을 한 번에 볼 수 있어요. 오른쪽 숫자는 그 달 페이지에 있는 곳의 수예요.</p>
<div class="mt-8 grid gap-8 sm:grid-cols-3">
${cols.join("\n")}
</div>
</div>`;
    return makeShell(template, { title, description, url, primary: "#c2410c", activeNav: null, jsonLd, body });
}

function main() {
    const check = process.argv.includes("--check");
    const site = loadSite();
    const template = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
    const entries = collect(site);

    const outputs = new Map();
    const monthsByCat = {};
    const counts = {};
    const pagesByCat = {};
    for (const cat of CAT_ORDER) {
        monthsByCat[cat] = new Set();
        counts[cat] = {};
        pagesByCat[cat] = {};
        for (let m = 1; m <= 12; m++) {
            const recruit = sortEntries(site, entries[cat].filter((e) => e.recruit.includes(m)));
            const second = CATS[cat].secondTitle ? sortEntries(site, entries[cat].filter((e) => e.second.includes(m))) : [];
            const total = new Set([...recruit, ...second]).size;
            if (!total) continue;
            monthsByCat[cat].add(m);
            counts[cat][m] = total;
            pagesByCat[cat][m] = { recruit, second };
        }
    }
    for (const cat of CAT_ORDER) {
        for (const m of [...monthsByCat[cat]]) {
            const { recruit, second } = pagesByCat[cat][m];
            outputs.set(path.join(OUT_DIR, `${monthSlug(cat, m)}.html`), buildMonthPage(site, template, cat, m, recruit, second, monthsByCat));
        }
    }
    outputs.set(path.join(OUT_DIR, "index.html"), buildHub(template, counts, monthsByCat));

    // sitemap
    const urls = [`${SITE}/monthly`, ...CAT_ORDER.flatMap((cat) => [...monthsByCat[cat]].sort((a, b) => a - b).map((m) => `${SITE}${monthPath(cat, m)}`))];
    const sitemap = fs.readFileSync(SITEMAP_PATH, "utf8");
    const sm = /(<!-- MONTHLY_PAGES:START -->\n)[\s\S]*?(\n?  <!-- MONTHLY_PAGES:END -->)/;
    if (!sm.test(sitemap)) throw new Error("sitemap.xml 에서 MONTHLY_PAGES 마커를 찾지 못했습니다.");
    const entriesXml = urls.map((u) => `  <url>\n    <loc>${u}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${u.endsWith("/monthly") ? "0.8" : "0.7"}</priority>\n  </url>`).join("\n");
    outputs.set(SITEMAP_PATH, sitemap.replace(sm, (mm, a) => `${a}${entriesXml}\n  <!-- MONTHLY_PAGES:END -->`));

    const stale = fs.existsSync(OUT_DIR) ? fs.readdirSync(OUT_DIR).map((f) => path.join(OUT_DIR, f)).filter((p) => p.endsWith(".html") && !outputs.has(p)) : [];
    const changed = [...outputs].filter(([p, c]) => !fs.existsSync(p) || fs.readFileSync(p, "utf8") !== c).map(([p]) => p);
    const summary = CAT_ORDER.map((c) => `${CATS[c].label} ${monthsByCat[c].size}`).join(", ");
    if (check) {
        if (changed.length || stale.length) {
            console.error(`월별 모아보기 페이지가 script.js 와 다릅니다 (바뀜 ${changed.length}, 지울 것 ${stale.length}). node scripts/build-monthly-pages.js 를 실행해 주세요.`);
            [...changed, ...stale].slice(0, 20).forEach((p) => console.error(`  ${path.relative(ROOT, p)}`));
            process.exit(1);
        }
        console.log(`월별 모아보기 페이지가 최신입니다 (${summary}).`);
        return;
    }
    fs.mkdirSync(OUT_DIR, { recursive: true });
    for (const p of changed) fs.writeFileSync(p, outputs.get(p));
    for (const p of stale) fs.unlinkSync(p);
    console.log(`월별 모아보기 페이지 (${summary}) + 모음 페이지 · 바뀜 ${changed.length} · 지움 ${stale.length}`);
}

main();
