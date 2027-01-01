/**
 * 월별 모아보기 페이지(/monthly, /monthly/hackathon-01, /monthly/bootcamp-01, /monthly/club-01 …)의 내용
 * "1월 해커톤", "2월 IT 동아리 모집"처럼 월로 검색하는 사람이 들어오는 입구 페이지입니다.
 * 올해 그 달에 접수(모집)하는 곳을 모읍니다. 해커톤은 그 달에 열리는 대회, 부트캠프는 그 달에 개강하는 과정도 함께 보여 줍니다.
 * 작년 일정은 맨 아래 "작년에 열린 대회"로 따로 둡니다. 해커톤은 올해 대회가 아직 없는 달에만 남깁니다.
 * 날짜에 따라 바뀌는 접수 상태(접수 중·마감 등)와 마감된 곳의 흐린 표시는 화면에서 그립니다 (src/components/MonthlyPage.astro).
 */
import { SITE, loadSite, escapeHtml as esc } from "./site.js";

const site = loadSite(["getDetailSource", "ItemDetails", "getItemPath", "parseDate", "getRecruitStatus"]);
const THIS_YEAR = new Date().getFullYear(); // 빌드한 날의 연도 (매일 다시 배포됨)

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
        recruitTitle: (y, m) => `${y}년 ${m}월에 접수하는 해커톤·대회`,
        secondTitle: (y, m) => `${y}년 ${m}월에 열리는 해커톤·대회`,
        status: { open: "접수 중", upcoming: "접수 예정", closed: "접수 마감" },
        periodLabel: "접수",
        unit: "대회",
        pageTitle: (y, m) => `${y}년 ${m}월 해커톤·공모전·대회 일정 모음 | TECA`,
        h1: (y, m) => `${y}년 ${m}월 해커톤·대회 모아보기`,
        pastTitle: (when) => `${when}에 열린 대회`,
        pastNote: (y, m) => `${y}년 ${m}월에 접수하거나 열린 대회예요.`,
        carryTitle: (when, y) => `${when}에 접수를 시작해 ${y}년에 열리는 대회`,
        pastOnlyWhenEmpty: true, // 올해 대회가 있는 달에는 작년 대회를 보여 주지 않음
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
        recruitTitle: (y, m) => `${y}년 ${m}월에 모집하는 부트캠프`,
        secondTitle: (y, m) => `${y}년 ${m}월에 개강하는 부트캠프`,
        status: { open: "모집 중", upcoming: "모집 예정", closed: "모집 마감" },
        periodLabel: "모집",
        unit: "곳",
        pageTitle: (y, m) => `${y}년 ${m}월 부트캠프 모집 일정 모음 (국비지원·무료) | TECA`,
        h1: (y, m) => `${y}년 ${m}월 부트캠프 모아보기`,
        pastTitle: (when) => `${when}에 모집한 부트캠프`,
        pastNote: (y, m) => `${y}년 ${m}월에 모집하거나 개강한 과정이에요.`,
        undatedTitle: (y) => `${y}년 공고 확인이 필요한 부트캠프`,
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
        recruitTitle: (y, m) => `${y}년 ${m}월에 모집하는 IT 연합 동아리`,
        secondTitle: null,
        status: { open: "모집 중", upcoming: "모집 예정", closed: "모집 마감" },
        periodLabel: "모집",
        unit: "곳",
        pageTitle: (y, m) => `${y}년 ${m}월 IT 동아리 모집 일정 모음 (연합 동아리) | TECA`,
        h1: (y, m) => `${y}년 ${m}월 IT 동아리 모아보기`,
        pastTitle: (when) => `${when}에 모집한 동아리`,
        pastNote: (y, m) => `${y}년 ${m}월에 모집한 동아리예요.`,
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

const pad = (n) => String(n).padStart(2, "0");
const ymKey = (d) => d.getFullYear() * 12 + d.getMonth();
const monthSlug = (cat, m) => `${cat}-${pad(m)}`;
const monthPath = (cat, m) => `/monthly/${monthSlug(cat, m)}`;
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// "1월 7일 2027 18:00" → "2027-01-07T18:00" (화면 스크립트가 상태를 계산할 때 씀)
function toIso(str, endOfDay) {
    const d = site.parseDate(str || "");
    if (!d) return "";
    const t = String(str).match(/(\d{1,2}):(\d{2})\s*$/);
    const time = t ? `${pad(t[1])}:${t[2]}` : endOfDay ? "23:59" : "00:00";
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${time}`;
}
function fmtDate(d, withYear) {
    return `${withYear ? `${d.getFullYear()}년 ` : ""}${d.getMonth() + 1}월 ${d.getDate()}일(${WEEKDAYS[d.getDay()]})`;
}
function periodText(item) {
    const s = site.parseDate(item.recruitStart || ""), e = site.parseDate(item.recruitEnd || "");
    if (s && e) return `${fmtDate(s, true)} ~ ${fmtDate(e, e.getFullYear() !== s.getFullYear())}`;
    if (e) return `~ ${fmtDate(e, true)}`;
    if (s) return `${fmtDate(s, true)} ~`;
    return [item.recruitStart, item.recruitEnd].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(" · ") || "일정 미정";
}

// 아래 recruit·second 는 달 하나를 숫자 하나로 적습니다 (ymKey: 연도 × 12 + 달 - 1). 그래야 2026년 10월과 2027년 10월이 구분됩니다.
const range = (from, to) => Array.from({ length: Math.min(Math.max(to - from + 1, 0), 12) }, (_, i) => from + i);

// 접수(모집) 기간이 걸친 달들
function recruitMonths(item) {
    const s = site.parseDate(item.recruitStart || ""), e = site.parseDate(item.recruitEnd || "");
    return s || e ? range(ymKey(s || e), ymKey(e || s)) : [];
}
// 활동하는 달들. activity 에는 연도가 없어서("12월", "1월") 첫 달은 접수 시작에 가장 가까운 해로 보고, 나머지는 그 뒤로 이어서 셉니다.
function activityMonths(item, eventStart) {
    const months = (item.activity || []).filter((v) => /^\d+월$/.test(v)).map((v) => parseInt(v, 10) - 1);
    const anchor = eventStart ? ymKey(eventStart) : recruitMonths(item)[0];
    if (!months.length || anchor === undefined) return [];
    // 접수 시작 3달 전 ~ 8달 뒤 사이에서 첫 달을 찾음
    let key = anchor - 3 + ((((months[0] - (anchor - 3)) % 12) + 12) % 12);
    return months.map((m, i) => (key += i ? (((m - months[i - 1]) % 12) + 12) % 12 : 0));
}
const isoDate = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") ? new Date(`${v}T00:00`) : null);
const detailOf = (page, key) => (site.ItemDetails[page] || {})[key] || {};

// 해커톤이 열리는 달: 상세 정보의 실제 날짜가 있으면 그것, 없으면 activity 의 달
function eventMonths(key, item) {
    const det = detailOf("hackathon", key);
    const s = isoDate(det.eventStart);
    return s ? range(ymKey(s), ymKey(isoDate(det.eventEnd) || s)) : activityMonths(item);
}

function collect() {
    const list = (page, second) => Object.entries(site.getDetailSource(page))
        .map(([key, item]) => ({ key, item, href: site.getItemPath(page, key), internal: true, recruit: recruitMonths(item), second: second(key, item) }));
    const bootcamp = list("bootcamp", (key, item) => activityMonths(item, isoDate(detailOf("bootcamp", key).eventStart)).slice(0, 1));
    // 모집 일정도 개강일도 없어서 연도를 알 수 없는 부트캠프는 보통 개강하는 달(activity 의 첫 달)만 적어 둠
    for (const e of bootcamp) {
        const first = (e.item.activity || []).find((v) => /^\d+월$/.test(v));
        if (!e.recruit.length && !e.second.length && first) e.undated = parseInt(first, 10);
    }
    // 동아리는 IT 동아리 목록(/)·상세 페이지(/club/<키>)와 같은 기준: 개발 직군이 있는 동아리
    return { hackathon: list("hackathon", eventMonths), bootcamp, club: list("club", () => []) };
}

// 목록 페이지와 같은 순서: 접수 중(마감 임박 순) → 접수 예정(시작 빠른 순) → 마감(최근 마감 순) → 날짜 없음
function sortEntries(list) {
    const rank = { open: 0, upcoming: 1, closed: 2 };
    return list.map((e) => {
        const s = site.parseDate(e.item.recruitStart || ""), d = site.parseDate(e.item.recruitEnd || "") || s;
        const status = site.getRecruitStatus(e.item);
        return { e, rank: d ? rank[status] : 3, t: !d ? 0 : status === "closed" ? -d : status === "upcoming" ? +s : +d };
    }).sort((a, b) => a.rank - b.rank || a.t - b.t || a.e.item.name.localeCompare(b.e.item.name, "ko")).map((x) => x.e);
}

// 그 달 페이지가 보여 줄 연도: 올해. 이미 지난 달은 내년 일정이 올라오면 내년으로 넘어갑니다.
function targetYear(list, m) {
    const next = (THIS_YEAR + 1) * 12 + m - 1;
    return m - 1 < new Date().getMonth() && list.some((e) => e.recruit.includes(next) || e.second.includes(next)) ? THIS_YEAR + 1 : THIS_YEAR;
}

// 한 달 페이지에 들어갈 곳을 나눕니다. 어느 해에도 일정이 없던 달이면 null (페이지를 만들지 않음)
function pickMonth(cat, list, m) {
    const conf = CATS[cat];
    const known = (e) => e.undated === m || [...e.recruit, ...e.second].some((k) => k % 12 === m - 1);
    if (!list.some(known)) return null;
    const y = targetYear(list, m), now = y * 12 + m - 1, before = now - 12;
    const recruit = sortEntries(list.filter((e) => e.recruit.includes(now)));
    const second = sortEntries(list.filter((e) => e.second.includes(now)));
    const current = new Set([...recruit, ...second]);
    const old = conf.pastOnlyWhenEmpty && current.size ? []
        : sortEntries(list.filter((e) => !current.has(e) && (e.recruit.includes(before) || e.second.includes(before))));
    // 작년 이 달에 접수했지만 접수 마감이나 대회 시작이 올해인 곳은 "작년에 열린 대회"가 아니므로 따로 둡니다
    const carries = (e) => Boolean(conf.carryTitle) && Math.max(e.recruit.at(-1) ?? 0, e.second[0] ?? 0) >= y * 12;
    return {
        cat, y, m, recruit, second, count: current.size,
        carry: old.filter(carries),
        undated: sortEntries(list.filter((e) => e.undated === m)),
        past: old.filter((e) => !carries(e)),
    };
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

function renderItem(cat, e) {
    const conf = CATS[cat];
    const it = e.item;
    const linkAttrs = e.internal ? `href="${e.href}"` : `href="${esc(e.href)}" target="_blank" rel="noopener"`;
    const start = toIso(it.recruitStart, false), end = toIso(it.recruitEnd, true);
    return `<li class="py-4 border-b border-slate-200 dark:border-border-dark">
<div class="flex flex-wrap items-center gap-x-2 gap-y-1">
<span aria-hidden="true">${esc(it.icon || "")}</span>
<a ${linkAttrs} class="font-semibold text-slate-900 dark:text-white hover:underline">${esc(it.name)}</a>
<span class="monthly-status" data-start="${start}" data-end="${end}"></span>
</div>
<p class="mt-1 text-sm text-slate-700 dark:text-slate-300"><span class="text-slate-500 dark:text-slate-400">${conf.periodLabel}</span> ${esc(periodText(it))}</p>
${it.description ? `<p class="mt-1 text-sm text-slate-500 dark:text-slate-400">${esc(it.description)}</p>` : ""}
<div class="mt-2 flex flex-wrap gap-1.5">${renderTags(cat, it)}</div>
</li>`;
}

function renderSection(cat, title, list, id, note) {
    if (!list.length) return "";
    return `<section class="mb-10" aria-labelledby="${id}">
<h2 id="${id}" class="text-lg font-bold break-keep border-b border-slate-900 dark:border-slate-300 pb-2 flex items-baseline gap-2">${esc(title)} <span class="shrink-0 text-sm font-normal text-slate-400">${list.length}${CATS[cat].unit}</span></h2>
${note ? `<p class="mt-3 text-sm text-slate-500 dark:text-slate-400">${esc(note)}</p>` : ""}
<ul>
${list.map((e) => renderItem(cat, e)).join("\n")}
</ul>
</section>`;
}

// 아직 접수가 끝나지 않은 곳 중에서 마감이 가장 빠른 곳
function earliestDeadline(list) {
    return list.map((e) => ({ e, d: site.parseDate(e.item.recruitEnd || "") }))
        .filter((x) => x.d && site.getRecruitStatus(x.e.item) !== "closed")
        .sort((a, b) => a.d - b.d)[0] || null;
}

function buildIntro(page) {
    const { cat, y, m, recruit, second, carry, past } = page;
    const conf = CATS[cat];
    const parts = [MONTH_NOTES[cat][m]];
    if (!recruit.length && !second.length) {
        const noun = { hackathon: "대회는", bootcamp: "부트캠프는", club: "동아리 모집 일정은" }[cat];
        parts.push(`아직 TECA에 올라온 ${y}년 ${m}월 ${noun} 없어요. 공고가 나오면 이 페이지에 추가할게요.`);
        if (carry.length || past.length) parts.push(`그때까지 ${y - 1}년 ${m}월 일정을 참고해 보세요.`);
        return parts.join(" ");
    }
    if (cat === "hackathon") {
        const counts = [recruit.length ? `${m}월에 접수하는 대회 ${recruit.length}개` : "", second.length ? `${m}월에 열리는 대회 ${second.length}개` : ""].filter(Boolean).join(", ");
        parts.push(`TECA가 정리한 ${y}년 ${counts}를 한 페이지에 모았어요.`);
        const prized = new Set([...recruit, ...second].filter((e) => e.item.prizeAmount)).size;
        if (prized) parts.push(`그중 ${prized}개는 상금 규모가 공개돼 있어요.`);
    } else if (cat === "bootcamp") {
        const counts = [recruit.length ? `${m}월에 모집하는 과정 ${recruit.length}곳` : "", second.length ? `${m}월에 개강하는 과정 ${second.length}곳` : ""].filter(Boolean).join(", ");
        parts.push(`TECA가 정리한 ${y}년 ${counts}을 한 페이지에 모았어요.`);
        const free = recruit.filter((e) => (e.item.cost || []).some((c) => c === "무료" || c === "국비지원")).length;
        if (free) parts.push(free === recruit.length ? `${m}월에 모집하는 곳은 모두 무료이거나 국비지원 과정이에요.` : `${m}월에 모집하는 곳 가운데 ${free}곳이 무료이거나 국비지원 과정이에요.`);
    } else {
        parts.push(`TECA가 정리한 ${y}년 ${m}월 모집 IT 연합 동아리 ${recruit.length}곳을 한 페이지에 모았어요.`);
        const workers = recruit.filter((e) => (e.item.eligibility || []).includes("현직자")).length;
        if (workers) parts.push(workers === recruit.length ? `모두 직장인(현직자)도 지원할 수 있어요.` : `그중 ${workers}곳은 직장인(현직자)도 지원할 수 있어요.`);
    }
    const first = earliestDeadline(recruit);
    if (first) parts.push(`가장 먼저 마감하는 일정은 ${fmtDate(first.d, true)}에 끝나는 ${first.e.item.name} ${conf.periodLabel === "접수" ? "접수예요" : "모집이에요"}.`);
    return parts.join(" ");
}

function buildDescription(page) {
    const { cat, y, m, recruit, second, carry, past } = page;
    const conf = CATS[cat];
    const namesOf = (list) => list.map((e) => e.item.name).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4).join(", ");
    const head = cat === "hackathon" ? `${y}년 ${m}월에 접수하거나 열리는 해커톤·공모전·대회 일정을 한눈에.`
        : cat === "bootcamp" ? `${y}년 ${m}월에 모집하거나 개강하는 부트캠프(국비지원·무료) 일정을 한눈에.`
        : `${y}년 ${m}월에 모집하는 IT 연합 동아리 일정을 한눈에.`;
    const names = namesOf([...recruit, ...second]), before = namesOf([...carry, ...past]);
    const tail = names ? `${names} 등 ${conf.periodLabel} 기간과 마감일을 비교해 보세요.`
        : `공고가 나오는 대로 추가해요.${before ? ` ${y - 1}년 ${m}월에는 ${before} 등이 있었어요.` : ""}`;
    let text = `${head} ${tail}`.replace(/\s+/g, " ").trim();
    if (text.length > 160) text = text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
    return text;
}

function monthNav(cat, years, current) {
    const conf = CATS[cat];
    const y = years.get(current);
    const chips = [`<span class="py-1.5 mr-1 text-sm font-bold text-slate-900 dark:text-white">${y}년</span>`];
    for (let m = 1; m <= 12; m++) {
        if (!years.has(m)) {
            chips.push(`<span class="px-3 py-1.5 rounded border border-slate-200 dark:border-border-dark text-slate-300 dark:text-slate-600 text-sm">${m}월</span>`);
        } else if (m === current) {
            chips.push(`<span aria-current="page" class="px-3 py-1.5 rounded border-2 ${conf.border} ${conf.accent} font-bold text-sm">${m}월</span>`);
        } else {
            chips.push(`<a href="${monthPath(cat, m)}" class="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-900 dark:hover:border-white text-sm">${years.get(m) === y ? "" : `${years.get(m)}년 `}${m}월</a>`);
        }
    }
    return `<nav aria-label="${y}년 ${conf.label} 월별 모아보기" class="flex flex-wrap gap-2">${chips.join("")}</nav>`;
}

function breadcrumb(items) {
    return {
        "@type": "BreadcrumbList",
        itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: it.url })),
    };
}

function buildMonthPage(page, yearsByCat) {
    const { cat, y, m, recruit, second, carry, undated, past } = page;
    const conf = CATS[cat];
    const url = `${SITE}${monthPath(cat, m)}`;
    const title = conf.pageTitle(y, m);
    const description = buildDescription(page);
    const intro = buildIntro(page);
    const all = [...new Set([...recruit, ...second, ...carry, ...undated, ...past])];
    const when = y === THIS_YEAR ? "작년" : `${y - 1}년`;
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
                isPartOf: { "@type": "WebSite", name: "TECA", url: `${SITE}/` },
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
                { name: conf.h1(y, m), url },
            ]),
        ],
    };

    const others = CAT_ORDER.filter((c) => c !== cat && yearsByCat[c].has(m))
        .map((c) => `<a href="${monthPath(c, m)}" class="underline hover:text-slate-900 dark:hover:text-white">${yearsByCat[c].get(m)}년 ${m}월 ${CATS[c].short}</a>`);
    // 바로 앞뒤 달. 연도까지 이어질 때만 넣습니다 (2027년 1월의 이전 달로 2027년 12월이 나오지 않게)
    const neighbor = (step) => {
        const k = y * 12 + m - 1 + step, ny = Math.floor(k / 12), nm = (k % 12) + 1;
        if (yearsByCat[cat].get(nm) !== ny) return "<span></span>";
        const name = `${ny}년 ${nm}월 ${conf.short}`;
        return `<a href="${monthPath(cat, nm)}" class="hover:underline">${step < 0 ? `← ${name}` : `${name} →`}</a>`;
    };

    const body = `<div class="px-4 sm:px-6 max-w-4xl mx-auto w-full pt-8 pb-12">
<nav aria-label="현재 위치" class="text-sm text-slate-500 dark:text-slate-400">${conf.listPath === "/" ? "" : `<a href="/" class="hover:underline">TECA</a> › `}<a href="${conf.listPath}" class="hover:underline">${conf.listPath === "/" ? "TECA IT 동아리" : conf.label}</a> › <a href="/monthly" class="hover:underline">${THIS_YEAR}년 월별 모아보기</a></nav>
<h1 class="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">${esc(conf.h1(y, m))}</h1>
<p class="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">${esc(intro)}</p>
<p class="mt-2 text-sm text-slate-400">일정은 바뀔 수 있으니 지원하기 전에 공식 페이지에서 꼭 확인해 주세요.</p>
<div class="mt-6">${monthNav(cat, yearsByCat[cat], m)}</div>
<div class="mt-8">
${renderSection(cat, conf.recruitTitle(y, m), recruit, "recruit")}
${conf.secondTitle ? renderSection(cat, conf.secondTitle(y, m), second, "second") : ""}
${conf.carryTitle ? renderSection(cat, conf.carryTitle(when, y), carry, "carry") : ""}
${conf.undatedTitle ? renderSection(cat, conf.undatedTitle(y), undated, "undated", `보통 ${m}월 무렵에 개강하지만 이번 모집 일정이 아직 확인되지 않은 곳이에요.`) : ""}
${renderSection(cat, conf.pastTitle(when), past, "past", conf.pastNote(y - 1, m))}
</div>
<div class="flex justify-between text-sm ${conf.accent}">${neighbor(-1)}${neighbor(1)}</div>
${others.length ? `<p class="mt-6 text-sm text-slate-500 dark:text-slate-400">같은 달 다른 일정: ${others.join(" · ")}</p>` : ""}
<p class="mt-2 text-sm text-slate-500 dark:text-slate-400"><a href="${conf.listPath}" class="underline hover:text-slate-900 dark:hover:text-white">${conf.listAnchor}</a> (필터·정렬로 더 찾아보기)</p>
</div>`;
    return { title, description, path: monthPath(cat, m), primary: conf.primary, nav: conf.navHref, jsonLd, body, status: conf.status };
}

function buildHub(picked, yearsByCat) {
    const pageOf = (cat, m) => picked.find((p) => p.cat === cat && p.m === m);
    const url = `${SITE}/monthly`;
    const title = `${THIS_YEAR}년 월별 해커톤·IT 동아리·부트캠프 일정 모아보기 | TECA`;
    const description = `${THIS_YEAR}년 1월부터 12월까지, 달마다 접수하는 해커톤·대회, 모집하는 IT 연합 동아리와 부트캠프를 한눈에 모아 봤어요.`;
    const cols = CAT_ORDER.map((cat) => {
        const conf = CATS[cat];
        const links = [];
        for (let m = 1; m <= 12; m++) {
            if (!yearsByCat[cat].has(m)) continue;
            links.push(`<li><a href="${monthPath(cat, m)}" class="flex justify-between py-2 border-b border-slate-200 dark:border-border-dark hover:underline"><span>${yearsByCat[cat].get(m)}년 ${m}월 ${conf.short}</span><span class="text-slate-400 text-sm">${pageOf(cat, m).count || "공고 전"}</span></a></li>`);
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
                isPartOf: { "@type": "WebSite", name: "TECA", url: `${SITE}/` },
                hasPart: CAT_ORDER.flatMap((cat) => [...yearsByCat[cat]].map(([m, y]) => ({ "@type": "CollectionPage", name: CATS[cat].h1(y, m), url: `${SITE}${monthPath(cat, m)}` }))),
            },
            breadcrumb([{ name: "TECA", url: `${SITE}/` }, { name: `${THIS_YEAR}년 월별 모아보기`, url }]),
        ],
    };
    const body = `<div class="px-4 sm:px-6 max-w-5xl mx-auto w-full pt-8 pb-12">
<h1 class="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">${THIS_YEAR}년 월별 모아보기</h1>
<p class="mt-3 text-slate-600 dark:text-slate-300 leading-relaxed">해커톤·대회, IT 연합 동아리, 부트캠프를 달별로 모았어요. 궁금한 달을 누르면 그 달에 접수·모집하는 곳과 마감일을 한 번에 볼 수 있어요. 오른쪽 숫자는 지금까지 올라온 일정의 수예요.</p>
<div class="mt-8 grid gap-8 sm:grid-cols-3">
${cols.join("\n")}
</div>
</div>`;
    return { title, description, path: "/monthly", primary: "#c2410c", nav: "", jsonLd, body };
}

/** 모음 페이지(hub)와 달마다 한 페이지씩(months). 한 번도 일정이 없던 달은 만들지 않습니다. */
export function getMonthlyPages() {
    const entries = collect();
    const picked = [];
    for (const cat of CAT_ORDER) {
        for (let m = 1; m <= 12; m++) {
            const page = pickMonth(cat, entries[cat], m);
            if (page) picked.push(page);
        }
    }
    // 분야마다 { 달 → 그 달 페이지의 연도 }. 페이지가 있는 달만 들어 있습니다.
    const yearsByCat = Object.fromEntries(CAT_ORDER.map((cat) => [cat, new Map(picked.filter((p) => p.cat === cat).map((p) => [p.m, p.y]))]));
    return {
        hub: buildHub(picked, yearsByCat),
        months: picked.map((page) => ({ slug: monthSlug(page.cat, page.m), ...buildMonthPage(page, yearsByCat) })),
    };
}
