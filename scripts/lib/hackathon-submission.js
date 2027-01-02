/**
 * 주최 측이 직접 넣는 해커톤·대회 등록 요청을 검사하고 script.js 데이터로 바꾸는 공용 모듈
 *   - api/hackathon-submissions.js (Vercel 함수): 제출을 검사하고 GitHub 이슈로 남김
 *   - scripts/apply-hackathon-submission.js (GitHub Actions): 이슈 내용을 다시 검사해 script.js 에 넣음
 * 두 곳이 같은 규칙을 쓰도록 여기 한 곳에만 둡니다.
 */

const crypto = require("crypto");

// 화면 선택지 → script.js enum 이름 (허용 목록. 여기 없는 값은 버림)
const ELIGIBILITY = { "대학생": "Eligibility.UNIVERSITY", "현직자": "Eligibility.WORKER" };
const PRIZE = { "상금": "HackathonPrize.PRIZE", "채용우대": "HackathonPrize.RECRUITMENT", "연구지원": "HackathonPrize.RESEARCH", "수료증": "HackathonPrize.CERTIFICATE" };
const MODE = { "온라인": "HackathonMode.ONLINE", "오프라인": "HackathonMode.OFFLINE", "온·오프라인": "HackathonMode.HYBRID" };
const FIELDS = {
    AI: "AI", LLM: "LLM", DATA_ANALYSIS: "데이터 분석", WEB: "WEB", APP: "앱", IOS: "iOS", ANDROID: "Android",
    BACKEND: "Backend", CLOUD: "클라우드", DESIGN: "Design", PM: "PM", DEVELOPER: "Developer", MARKETING: "Marketing", MANAGEMENT: "경영",
};
const PAST_WINNER_TYPE = { "공식 발표": "PastWinnerType.OFFICIAL", "기사·인터뷰": "PastWinnerType.INTERVIEW", "블로그": "PastWinnerType.BLOG" };

// 공식 페이지가 아닌 모음 사이트 (링크는 반드시 공식 페이지로)
const AGGREGATOR_HOSTS = [
    "linkareer.com", "allcon.or.kr", "all-con.co.kr", "wevity.com", "thinkcontest.com", "thinkgood.com", "campuspick.com",
    "contestkorea.com", "detizen.com", "spec.co.kr", "dev-event.vercel.app", "hackathon.kr", "gongmo.kr",
];

const LIMITS = { name: 80, link: 300, description: 150, text: 500, theme: 800, rowLabel: 60, rowValue: 80, listItem: 120 };

class SubmissionError extends Error {
    constructor(field, message) { super(message); this.field = field; }
}

function clean(v, max) {
    if (v == null) return "";
    // 제어문자 제거, 줄바꿈은 공백으로
    const s = String(v).replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim()
        // 페이지에 HTML 로 끼어들지 않게 꺾쇠는 전각 문자로
        .replace(/</g, "＜").replace(/>/g, "＞");
    if (s.length > max) throw new SubmissionError("", `${max}자 이하로 적어 주세요.`);
    return s;
}

function cleanField(obj, key, max, { required = false, label = key, min = 0 } = {}) {
    let s;
    try { s = clean(obj[key], max); } catch (e) { throw new SubmissionError(key, `${label}: ${e.message}`); }
    if (required && !s) throw new SubmissionError(key, `${label}을(를) 적어 주세요.`);
    if (s && s.length < min) throw new SubmissionError(key, `${label}을(를) ${min}자 이상 적어 주세요.`);
    return s;
}

function hostOf(url) {
    try { return new URL(url).hostname.toLowerCase(); } catch { return ""; }
}

function isAggregator(url) {
    const h = hostOf(url);
    return AGGREGATOR_HOSTS.some(a => h === a || h.endsWith("." + a));
}

function cleanUrl(v, field, label, { required = false } = {}) {
    const s = cleanField({ v }, "v", LIMITS.link, { required, label });
    if (!s) return "";
    let u;
    try { u = new URL(s); } catch { throw new SubmissionError(field, `${label}: 주소 형식이 맞지 않아요.`); }
    if (u.protocol !== "https:" && u.protocol !== "http:") throw new SubmissionError(field, `${label}: http(s) 주소만 넣을 수 있어요.`);
    if (u.username || u.password) throw new SubmissionError(field, `${label}: 주소 형식이 맞지 않아요.`);
    if (isAggregator(s)) throw new SubmissionError(field, `${label}: 모음 사이트가 아닌 공식 페이지 주소를 넣어 주세요.`);
    return u.toString();
}

// 한국 시간으로 오늘 "YYYY-MM-DD" (Vercel 과 GitHub Actions 는 UTC 로 돌아가서, 그대로 쓰면 오전 9시 전에는 어제가 됨)
const todayInKorea = (now = Date.now()) => new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function cleanDate(v, field, label, { required = false } = {}) {
    const s = cleanField({ v }, "v", 10, { required, label });
    if (!s) return "";
    const m = DATE_RE.exec(s);
    const d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (!m || d.getUTCMonth() !== +m[2] - 1 || +m[1] < 2020 || +m[1] > 2100) throw new SubmissionError(field, `${label}: 날짜를 골라 주세요.`);
    return s;
}

function cleanTime(v, field, label) {
    const s = cleanField({ v }, "v", 5, { label });
    if (!s) return "";
    if (!TIME_RE.test(s)) throw new SubmissionError(field, `${label}: 시간 형식이 맞지 않아요.`);
    return s;
}

function pick(list, allowed) {
    return [...new Set((Array.isArray(list) ? list : []).map(String))].filter(x => Object.prototype.hasOwnProperty.call(allowed, x));
}

function rows(list, max, map) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, max).map(map).filter(Boolean);
}

// 화면 주소(슬러그) → script.js 키. 예: seoul-ai-hackathon-2027 → SEOUL_AI_HACKATHON_2027
function slugToKey(slug) {
    return slug.toUpperCase().replace(/-/g, "_");
}

/**
 * 제출 값을 검사하고 정리한 등록 요청을 돌려줍니다. 문제가 있으면 SubmissionError.
 * @param {object} input 폼 값 (JSON)
 * @param {{ today?: string }} opts today: "YYYY-MM-DD" (검사 기준일)
 */
function normalizeSubmission(input, opts = {}) {
    if (!input || typeof input !== "object") throw new SubmissionError("", "제출 내용이 비어 있어요.");
    const today = opts.today || todayInKorea();

    const slug = cleanField(input, "slug", 40, { required: true, label: "페이지 주소" }).toLowerCase();
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug) || slug.length < 3) throw new SubmissionError("slug", "페이지 주소는 영문 소문자·숫자·하이픈(-)으로 3자 이상 적어 주세요.");
    if (["submit", "index", "api", "ai", "ai-contest", "game", "robot", "winter"].includes(slug)) throw new SubmissionError("slug", "다른 페이지 주소를 적어 주세요.");

    const name = cleanField(input, "name", LIMITS.name, { required: true, label: "대회 이름", min: 2 });
    const link = cleanUrl(input.link, "link", "공식 페이지", { required: true });
    const description = cleanField(input, "description", LIMITS.description, { required: true, label: "한 줄 소개", min: 10 });
    const organizer = cleanField(input, "organizer", 150, { required: true, label: "주최·주관", min: 2 });

    const recruitStart = cleanDate(input.recruitStart, "recruitStart", "접수 시작일", { required: true });
    const recruitEnd = cleanDate(input.recruitEnd, "recruitEnd", "접수 마감일", { required: true });
    const recruitEndTime = cleanTime(input.recruitEndTime, "recruitEndTime", "마감 시각");
    if (recruitEnd < recruitStart) throw new SubmissionError("recruitEnd", "접수 마감일이 시작일보다 빨라요.");
    if (recruitEnd < today) throw new SubmissionError("recruitEnd", "이미 접수가 끝난 대회는 등록할 수 없어요.");
    const eventStart = cleanDate(input.eventStart, "eventStart", "대회 시작일");
    const eventEnd = cleanDate(input.eventEnd, "eventEnd", "대회 종료일") || eventStart;
    if (eventStart && eventEnd < eventStart) throw new SubmissionError("eventEnd", "대회 종료일이 시작일보다 빨라요.");

    const eligibility = pick(input.eligibility, ELIGIBILITY);
    if (!eligibility.length) throw new SubmissionError("eligibility", "참가 대상을 하나 이상 골라 주세요.");
    const prize = pick(input.prize, PRIZE);
    const mode = Object.prototype.hasOwnProperty.call(MODE, input.mode) ? input.mode : "";
    const fields = pick(input.fields, FIELDS);
    if (!fields.length) throw new SubmissionError("fields", "모집 분야를 하나 이상 골라 주세요.");
    const prizeAmount = cleanField(input, "prizeAmount", 40, { label: "총상금" });

    const detail = {
        organizer,
        eligibility: cleanField(input, "eligibilityText", LIMITS.text, { label: "참가 자격" }),
        team: cleanField(input, "team", 150, { label: "팀 구성" }),
        location: cleanField(input, "location", 150, { label: "장소" }),
        theme: cleanField(input, "theme", LIMITS.theme, { label: "대회 주제" }),
        howToApply: cleanField(input, "howToApply", LIMITS.text, { label: "접수 방법" }),
        selection: cleanField(input, "selection", LIMITS.text, { label: "선발 절차" }),
        prizeNote: cleanField(input, "prizeNote", LIMITS.text, { label: "시상 참고" }),
    };
    detail.schedule = rows(input.schedule, 12, (r, i) => {
        const label = cleanField(r || {}, "label", LIMITS.rowLabel, { label: `일정 ${i + 1} 단계` });
        const date = cleanField(r || {}, "date", LIMITS.rowValue, { label: `일정 ${i + 1} 날짜` });
        return label && date ? { label, date } : null;
    });
    detail.prizes = rows(input.prizes, 12, (r, i) => {
        const rank = cleanField(r || {}, "rank", LIMITS.rowLabel, { label: `시상 ${i + 1} 등수` });
        const amount = cleanField(r || {}, "amount", LIMITS.rowValue, { label: `시상 ${i + 1} 상금` });
        return rank && amount ? { rank, amount } : null;
    });
    detail.benefits = rows(input.benefits, 10, (b, i) => cleanField({ b }, "b", LIMITS.listItem, { label: `혜택 ${i + 1}` }) || null);
    detail.images = rows(input.images, 3, (u, i) => cleanUrl(u, "images", `공식 이미지 ${i + 1}`) || null);
    if (detail.images.some(u => !u.startsWith("https://"))) throw new SubmissionError("images", "공식 이미지는 https 주소만 넣을 수 있어요.");
    if (eventStart) { detail.eventStart = eventStart; detail.eventEnd = eventEnd; }

    const pastWinners = rows(input.pastWinners, 10, (r, i) => {
        r = r || {};
        const title = cleanField(r, "title", 100, { label: `지난 수상작 ${i + 1} 제목` });
        const url = cleanUrl(r.url, "pastWinners", `지난 수상작 ${i + 1} 주소`);
        if (!title && !url) return null;
        if (!title || !url) throw new SubmissionError("pastWinners", `지난 수상작 ${i + 1}: 제목과 주소를 같이 넣어 주세요.`);
        const edition = cleanField(r, "edition", 10, { label: `지난 수상작 ${i + 1} 회차·연도` }) || "";
        const type = Object.prototype.hasOwnProperty.call(PAST_WINNER_TYPE, r.type) ? r.type : "공식 발표";
        return { edition, type, title, url };
    });

    // 빈 칸은 빼서 패널에 안 보이게
    for (const k of Object.keys(detail)) {
        if (detail[k] === "" || (Array.isArray(detail[k]) && !detail[k].length)) delete detail[k];
    }

    return {
        version: 1,
        slug, key: slugToKey(slug),
        name, link, description, organizer,
        recruitStart, recruitEnd, recruitEndTime,
        eventStart, eventEnd,
        eligibility, prize, prizeAmount, mode, fields,
        detail, pastWinners,
    };
}

// "2027-02-08" (+ "23:59") → "2월 8일 2027" / "2월 8일 2027 23:59" (script.js 날짜 형식)
function toSiteDate(iso, time) {
    const [y, m, d] = iso.split("-").map(Number);
    return `${m}월 ${d}일 ${y}${time ? " " + time : ""}`;
}

function activityMonths(sub) {
    const from = sub.eventStart || sub.recruitEnd;
    const to = sub.eventEnd || from;
    const out = [];
    let [y, m] = from.split("-").map(Number);
    const [ty, tm] = to.split("-").map(Number);
    while ((y < ty || (y === ty && m <= tm)) && out.length < 12) {
        out.push(`${m}월`);
        m++; if (m > 12) { m = 1; y++; }
    }
    return [...new Set(out)];
}

const js = v => JSON.stringify(v);

// Hackathon 항목 한 줄
function buildHackathonLine(sub, today) {
    const parts = [
        `name: ${js(sub.name)}`,
        `link: ${js(sub.link)}`,
        `dots: "🌕"`,
        `icon: "🏆"`,
        `themeColor: "slate-500"`,
        `recruitStart: ${js(toSiteDate(sub.recruitStart))}`,
        `recruitEnd: ${js(toSiteDate(sub.recruitEnd, sub.recruitEndTime))}`,
        `activity: ${js(activityMonths(sub))}`,
        `eligibility: [${sub.eligibility.map(e => ELIGIBILITY[e]).join(", ")}]`,
        `prize: [${sub.prize.map(p => PRIZE[p]).join(", ")}]`,
        `prizeAmount: ${js(sub.prizeAmount)}`,
    ];
    if (sub.mode) parts.push(`mode: ${MODE[sub.mode]}`);
    parts.push(`description: ${js(sub.description)}`);
    parts.push(`fields: [${sub.fields.map(f => `Field.${f}`).join(", ")}]`);
    if (today) parts.push(`addedAt: ${js(today)}`);
    return `    ${sub.key}: { ${parts.join(", ")} },`;
}

// ItemDetails.hackathon 항목 한 줄
function buildDetailLine(sub, { today, issueNumber } = {}) {
    const d = { ...sub.detail, sources: [sub.link], memo: `${today} 주최 측 직접 등록${issueNumber ? ` (이슈 #${issueNumber})` : ""}. 검토 후 반영.` };
    return `        ${sub.key}: ${JSON.stringify(d)},`;
}

function buildPastWinnersBlock(sub) {
    if (!sub.pastWinners.length) return "";
    const items = sub.pastWinners.map(w => `        { edition: ${js(w.edition)}, type: ${PAST_WINNER_TYPE[w.type]}, title: ${js(w.title)}, url: ${js(w.url)} },`);
    return `    ${sub.key}: [\n${items.join("\n")}\n    ],`;
}

// 블록(시작 문자열 ~ 들여쓰기 맞는 닫는 줄) 바로 앞에 줄을 넣는다
function insertBeforeClose(source, startMarker, closeLine, text) {
    const start = source.indexOf(startMarker);
    if (start < 0) throw new Error(`script.js 에서 '${startMarker}' 를 찾지 못했습니다.`);
    const close = source.indexOf(`\n${closeLine}\n`, start);
    if (close < 0) throw new Error(`script.js 에서 '${startMarker}' 의 끝을 찾지 못했습니다.`);
    // 앞 항목 끝에 쉼표가 없으면 붙인다
    let before = source.slice(0, close).replace(/\s+$/, "");
    if (!/[,{\[]$/.test(before)) before += ",";
    return before + "\n" + text + source.slice(close);
}

/** script.js 소스에 등록 요청을 넣은 새 소스를 돌려줍니다. */
function applyToScript(source, sub, { today, issueNumber } = {}) {
    const keyRe = new RegExp(`\\n\\s+${sub.key}:\\s`);
    const hackStart = source.indexOf("const Hackathon = {");
    const hackEnd = source.indexOf("\n};\n", hackStart);
    if (keyRe.test(source.slice(hackStart, hackEnd))) throw new SubmissionError("slug", `페이지 주소 '${sub.slug}' 는 이미 쓰고 있어요.`);

    let out = insertBeforeClose(source, "const Hackathon = {", "};", buildHackathonLine(sub, today));
    const detailsStart = out.indexOf("const ItemDetails = {");
    const hackDetailsMarker = out.indexOf("    hackathon: {", detailsStart);
    if (detailsStart < 0 || hackDetailsMarker < 0) throw new Error("script.js 에서 ItemDetails.hackathon 을 찾지 못했습니다.");
    out = out.slice(0, hackDetailsMarker) + insertBeforeClose(out.slice(hackDetailsMarker), "    hackathon: {", "    },", buildDetailLine(sub, { today, issueNumber }));
    const winners = buildPastWinnersBlock(sub);
    if (winners) out = insertBeforeClose(out, "const HackathonPastWinners = {", "};", winners);
    return out;
}

// 정리된 등록 요청 → 폼 값 모양 (이슈에 저장했다가 Actions 에서 normalizeSubmission 으로 다시 검사)
function toFormShape(sub) {
    const d = sub.detail || {};
    return {
        slug: sub.slug, name: sub.name, link: sub.link, description: sub.description, organizer: sub.organizer,
        recruitStart: sub.recruitStart, recruitEnd: sub.recruitEnd, recruitEndTime: sub.recruitEndTime,
        eventStart: sub.eventStart, eventEnd: sub.eventEnd,
        eligibility: sub.eligibility, prize: sub.prize, prizeAmount: sub.prizeAmount, mode: sub.mode, fields: sub.fields,
        eligibilityText: d.eligibility || "", team: d.team || "", location: d.location || "", theme: d.theme || "",
        howToApply: d.howToApply || "", selection: d.selection || "", prizeNote: d.prizeNote || "",
        schedule: d.schedule || [], prizes: d.prizes || [], benefits: d.benefits || [], images: d.images || [],
        pastWinners: sub.pastWinners || [],
    };
}

// 이슈 본문에 넣고 꺼내는 표시 (값은 base64 JSON 이라 마크다운이 깨지지 않음)
const MARK_START = "<!-- teca-submission:v1:";
const MARK_END = ":teca-submission -->";

function encodeForIssue(sub) {
    return MARK_START + Buffer.from(JSON.stringify(toFormShape(sub)), "utf8").toString("base64") + MARK_END;
}

function decodeFromIssue(body) {
    const s = String(body || "");
    const a = s.indexOf(MARK_START);
    const b = s.indexOf(MARK_END, a);
    if (a < 0 || b < 0) return null;
    const b64 = s.slice(a + MARK_START.length, b);
    if (!/^[A-Za-z0-9+/=]+$/.test(b64)) return null;
    return JSON.parse(Buffer.from(b64, "base64").toString("utf8"));
}

// 사람이 읽는 요약 (코드 블록 안에 넣어 멘션·링크가 동작하지 않게)
function summaryText(sub) {
    const lines = [
        `대회 이름: ${sub.name}`,
        `페이지 주소: /hackathon/${sub.slug}`,
        `공식 페이지: ${sub.link}`,
        `주최·주관: ${sub.organizer}`,
        `접수: ${sub.recruitStart} ~ ${sub.recruitEnd}${sub.recruitEndTime ? " " + sub.recruitEndTime : ""}`,
        sub.eventStart ? `대회 기간: ${sub.eventStart} ~ ${sub.eventEnd}` : "",
        `대상: ${sub.eligibility.join(", ")} / 진행: ${sub.mode || "-"} / 분야: ${sub.fields.map(f => FIELDS[f]).join(", ")}`,
        `총상금: ${sub.prizeAmount || "-"} / 혜택 종류: ${sub.prize.join(", ") || "-"}`,
        `한 줄 소개: ${sub.description}`,
        sub.detail.theme ? `대회 주제: ${sub.detail.theme}` : "",
        sub.detail.schedule ? `일정: ${sub.detail.schedule.map(x => `${x.label} ${x.date}`).join(" / ")}` : "",
        sub.detail.prizes ? `시상: ${sub.detail.prizes.map(x => `${x.rank} ${x.amount}`).join(" / ")}` : "",
        sub.detail.benefits ? `혜택: ${sub.detail.benefits.join(" / ")}` : "",
        sub.pastWinners.length ? `지난 수상작: ${sub.pastWinners.length}건` : "",
    ].filter(Boolean);
    const text = lines.join("\n");
    const longest = Math.max(2, ...(text.match(/`+/g) || []).map(x => x.length));
    const fence = "`".repeat(longest + 1);
    return `${fence}text\n${text}\n${fence}`;
}

function issueTitle(sub) {
    return `[대회 등록 요청] ${sub.name}`;
}

function issueBody(sub) {
    return [
        "주최 측이 TECA 등록 폼(/hackathon/submit)으로 보낸 대회 정보예요. 자동으로 PR이 만들어지고, 검토 후 머지하면 목록과 상세 페이지에 올라가요.",
        "",
        summaryText(sub),
        "",
        "공식 페이지와 내용이 맞는지 확인한 뒤 머지해 주세요.",
        "",
        encodeForIssue(sub),
    ].join("\n");
}

// ── 연락 이메일 (등록 완료 안내용) ──
// 이슈는 공개라 이메일은 암호화한 값만 이슈 본문 주석에 넣습니다. 키는 SUBMISSION_EMAIL_KEY (Vercel·GitHub Actions 비밀값).
const CONTACT_START = "<!-- teca-contact:v1:";
const CONTACT_END = ":teca-contact -->";
const EMAIL_RE = /^[^\s@＜＞(),;:"]+@[^\s@＜＞(),;:"]+\.[A-Za-z]{2,}$/;

function cleanEmail(v) {
    const s = cleanField({ v }, "v", 120, { label: "연락 이메일" });
    if (!s) return "";
    if (!EMAIL_RE.test(s)) throw new SubmissionError("contactEmail", "연락 이메일 형식이 맞지 않아요.");
    return s;
}

function contactKey(secret) {
    return secret ? crypto.createHash("sha256").update(String(secret)).digest() : null;
}

// 이메일 → 이슈 본문에 넣을 암호화 표시. 키가 없으면 빈 문자열 (이메일을 남기지 않음)
function encryptContact(email, secret) {
    const key = contactKey(secret);
    if (!key || !email) return "";
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv("aes-256-gcm", key, iv);
    const ct = Buffer.concat([c.update(String(email), "utf8"), c.final()]);
    return CONTACT_START + Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64") + CONTACT_END;
}

// 이슈 본문 → 이메일. 표시가 없거나 키가 틀리면 빈 문자열
function decryptContact(body, secret) {
    const key = contactKey(secret);
    const s = String(body || "");
    const a = s.indexOf(CONTACT_START);
    const b = s.indexOf(CONTACT_END, a);
    if (!key || a < 0 || b < 0) return "";
    const b64 = s.slice(a + CONTACT_START.length, b);
    if (!/^[A-Za-z0-9+/=]+$/.test(b64)) return "";
    try {
        const buf = Buffer.from(b64, "base64");
        const d = crypto.createDecipheriv("aes-256-gcm", key, buf.subarray(0, 12));
        d.setAuthTag(buf.subarray(12, 28));
        const email = Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString("utf8");
        return EMAIL_RE.test(email) ? email : "";
    } catch {
        return "";
    }
}

module.exports = {
    SubmissionError, normalizeSubmission, applyToScript, buildHackathonLine, buildDetailLine,
    encodeForIssue, decodeFromIssue, toFormShape, issueTitle, issueBody, summaryText, isAggregator, slugToKey,
    cleanEmail, encryptContact, decryptContact, todayInKorea,
    ISSUE_TITLE_PREFIX: "[대회 등록 요청] ",
    OPTIONS: { ELIGIBILITY, PRIZE, MODE, FIELDS, PAST_WINNER_TYPE },
};
