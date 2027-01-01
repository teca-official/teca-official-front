/**
 * 부트캠프 운영 기관·동아리 운영진이 직접 넣는 등록 요청을 검사하고 script.js 데이터로 바꾸는 공용 모듈
 *   - api/listing-submissions.js (Vercel 함수): 제출을 검사하고 GitHub 이슈로 남김
 *   - scripts/apply-listing-submission.js (GitHub Actions): 이슈 내용을 다시 검사해 script.js 에 넣음
 * 대회 등록(scripts/lib/hackathon-submission.js)과 같은 방식이고, 연락 이메일 암호화·모음 사이트 검사는 그 모듈 것을 씁니다.
 */

const hack = require("./hackathon-submission.js");

const { SubmissionError } = hack;

// 종류별 설정. 이슈 제목 앞머리와 라벨은 워크플로(.github/workflows/listing-submission.yml)·완료 메일과 같아야 합니다.
const KINDS = {
    bootcamp: {
        label: "부트캠프 등록 폼",
        titlePrefix: "[부트캠프 등록 요청] ",
        object: "Bootcamp",
        details: "bootcamp", // ItemDetails.bootcamp
        noun: "부트캠프",
        nameLabel: "과정 이름",
        icon: "🎓",
        path: slug => `/bootcamp/${slug}`,
        submitPath: "/bootcamp/submit",
    },
    club: {
        label: "동아리 등록 폼",
        titlePrefix: "[동아리 등록 요청] ",
        object: "Club",
        details: null, // 동아리는 상세 페이지가 없음
        noun: "IT 동아리",
        nameLabel: "동아리 이름",
        icon: "🧩",
        path: () => "/",
        submitPath: "/club/submit",
    },
};

// 화면 선택지 → script.js enum 이름 (허용 목록. 여기 없는 값은 버림)
const ELIGIBILITY = { "대학생": "Eligibility.UNIVERSITY", "현직자": "Eligibility.WORKER" };
const COST = { "무료": "BootcampCost.FREE", "국비지원": "BootcampCost.GOV_FUNDED", "유료": "BootcampCost.PAID" };
const FIELDS = {
    PM: "PM", DESIGN: "Design", UX: "UX", WEB: "WEB", APP: "앱", IOS: "iOS", ANDROID: "Android", FLUTTER: "Flutter", REACT_NATIVE: "ReactNative",
    BACKEND: "Backend", SPRING: "SpringBoot", NODE: "Node.js", CLOUD: "클라우드", AI: "AI", ML: "머신러닝", LLM: "LLM",
    DATA_ANALYSIS: "데이터 분석", DATA_ENGINEERING: "데이터 엔지니어링", DEVELOPER: "Developer", MARKETING: "Marketing", MANAGEMENT: "경영", NONE: "무관",
};

const LIMITS = { name: 80, link: 300, description: 150, text: 500, curriculum: 800, rowLabel: 60, rowValue: 80, listItem: 120 };

function clean(v, max) {
    if (v == null) return "";
    const s = String(v).replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, " ").replace(/\s+/g, " ").trim()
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

function cleanUrl(v, field, label, { required = false } = {}) {
    let s;
    try { s = clean(v, LIMITS.link); } catch (e) { throw new SubmissionError(field, `${label}: ${e.message}`); }
    if (!s) { if (required) throw new SubmissionError(field, `${label}을(를) 적어 주세요.`); return ""; }
    let u;
    try { u = new URL(s); } catch { throw new SubmissionError(field, `${label}: 주소 형식이 맞지 않아요.`); }
    if (u.protocol !== "https:" && u.protocol !== "http:") throw new SubmissionError(field, `${label}: http(s) 주소만 넣을 수 있어요.`);
    if (u.username || u.password) throw new SubmissionError(field, `${label}: 주소 형식이 맞지 않아요.`);
    if (hack.isAggregator(s)) throw new SubmissionError(field, `${label}: 모음 사이트가 아닌 공식 페이지 주소를 넣어 주세요.`);
    return u.toString();
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function cleanDate(v, field, label, { required = false } = {}) {
    let s;
    try { s = clean(v, 10); } catch (e) { throw new SubmissionError(field, `${label}: ${e.message}`); }
    if (!s) { if (required) throw new SubmissionError(field, `${label}을(를) 골라 주세요.`); return ""; }
    const m = DATE_RE.exec(s);
    const d = m && new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (!m || d.getUTCMonth() !== +m[2] - 1 || +m[1] < 2020 || +m[1] > 2100) throw new SubmissionError(field, `${label}: 날짜를 골라 주세요.`);
    return s;
}

function cleanTime(v, field, label) {
    let s;
    try { s = clean(v, 5); } catch (e) { throw new SubmissionError(field, `${label}: ${e.message}`); }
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

function getKind(kind) {
    if (!Object.prototype.hasOwnProperty.call(KINDS, kind)) throw new SubmissionError("kind", "등록 종류를 알 수 없어요.");
    return KINDS[kind];
}

/**
 * 제출 값을 검사하고 정리한 등록 요청을 돌려줍니다. 문제가 있으면 SubmissionError.
 * @param {string} kind "bootcamp" | "club"
 * @param {object} input 폼 값 (JSON)
 * @param {{ today?: string }} opts
 */
function normalizeSubmission(kind, input, opts = {}) {
    const conf = getKind(kind);
    if (!input || typeof input !== "object") throw new SubmissionError("", "제출 내용이 비어 있어요.");
    const today = opts.today || new Date().toISOString().slice(0, 10);

    const slug = cleanField(input, "slug", 40, { required: true, label: "영문 이름" }).toLowerCase();
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug) || slug.length < 3) throw new SubmissionError("slug", "영문 이름은 영문 소문자·숫자·하이픈(-)으로 3자 이상 적어 주세요.");
    if (["submit", "index", "api", "ai", "free", "government-funded"].includes(slug)) throw new SubmissionError("slug", "다른 영문 이름을 적어 주세요.");

    const name = cleanField(input, "name", LIMITS.name, { required: true, label: conf.nameLabel, min: 2 });
    const link = cleanUrl(input.link, "link", kind === "club" ? "공식 지원 페이지" : "공식 모집 페이지", { required: true });
    const description = cleanField(input, "description", LIMITS.description, { required: true, label: "한 줄 소개", min: 10 });

    const recruitStart = cleanDate(input.recruitStart, "recruitStart", "모집 시작일", { required: true });
    const recruitEnd = cleanDate(input.recruitEnd, "recruitEnd", "모집 마감일", { required: true });
    const recruitEndTime = cleanTime(input.recruitEndTime, "recruitEndTime", "마감 시각");
    if (recruitEnd < recruitStart) throw new SubmissionError("recruitEnd", "모집 마감일이 시작일보다 빨라요.");
    if (recruitEnd < today) throw new SubmissionError("recruitEnd", "이미 모집이 끝난 기수는 등록할 수 없어요.");
    const activityStart = cleanDate(input.activityStart, "activityStart", "활동 시작일", { required: true });
    const activityEnd = cleanDate(input.activityEnd, "activityEnd", "활동 종료일", { required: true });
    if (activityEnd < activityStart) throw new SubmissionError("activityEnd", "활동 종료일이 시작일보다 빨라요.");

    const eligibility = pick(input.eligibility, ELIGIBILITY);
    if (!eligibility.length) throw new SubmissionError("eligibility", "대상을 하나 이상 골라 주세요.");
    const fields = pick(input.fields, FIELDS);
    if (!fields.length) throw new SubmissionError("fields", "모집 분야를 하나 이상 골라 주세요.");

    const out = {
        version: 1, kind,
        slug, key: hack.slugToKey(slug),
        name, link, description,
        recruitStart, recruitEnd, recruitEndTime,
        activityStart, activityEnd,
        eligibility, fields,
        cost: [], detail: {},
    };

    if (kind === "bootcamp") {
        out.cost = pick(input.cost, COST);
        if (!out.cost.length) throw new SubmissionError("cost", "비용을 하나 이상 골라 주세요.");
        const detail = {
            organizer: cleanField(input, "organizer", 150, { required: true, label: "운영 기관", min: 2 }),
            eligibility: cleanField(input, "eligibilityText", LIMITS.text, { label: "지원 자격" }),
            location: cleanField(input, "location", 150, { label: "장소" }),
            curriculum: cleanField(input, "curriculum", LIMITS.curriculum, { label: "교육 내용" }),
            cost: cleanField(input, "costText", 150, { label: "비용 안내" }),
            howToApply: cleanField(input, "howToApply", LIMITS.text, { label: "지원 방법" }),
            selection: cleanField(input, "selection", LIMITS.text, { label: "선발 절차" }),
        };
        detail.schedule = rows(input.schedule, 12, (r, i) => {
            const label = cleanField(r || {}, "label", LIMITS.rowLabel, { label: `일정 ${i + 1} 단계` });
            const date = cleanField(r || {}, "date", LIMITS.rowValue, { label: `일정 ${i + 1} 날짜` });
            return label && date ? { label, date } : null;
        });
        detail.benefits = rows(input.benefits, 10, (b, i) => cleanField({ b }, "b", LIMITS.listItem, { label: `혜택 ${i + 1}` }) || null);
        detail.images = rows(input.images, 3, (u, i) => cleanUrl(u, "images", `공식 이미지 ${i + 1}`) || null);
        if (detail.images.some(u => !u.startsWith("https://"))) throw new SubmissionError("images", "공식 이미지는 https 주소만 넣을 수 있어요.");
        detail.eventStart = activityStart;
        detail.eventEnd = activityEnd;
        for (const k of Object.keys(detail)) {
            if (detail[k] === "" || (Array.isArray(detail[k]) && !detail[k].length)) delete detail[k];
        }
        out.detail = detail;
    }
    return out;
}

// "2027-02-08" (+ "23:59") → "2월 8일 2027" / "2월 8일 2027 23:59" (script.js 날짜 형식)
function toSiteDate(iso, time) {
    const [y, m, d] = iso.split("-").map(Number);
    return `${m}월 ${d}일 ${y}${time ? " " + time : ""}`;
}

function activityMonths(sub) {
    const out = [];
    let [y, m] = sub.activityStart.split("-").map(Number);
    const [ty, tm] = sub.activityEnd.split("-").map(Number);
    while ((y < ty || (y === ty && m <= tm)) && out.length < 12) {
        out.push(`${m}월`);
        m++; if (m > 12) { m = 1; y++; }
    }
    return [...new Set(out)];
}

const js = v => JSON.stringify(v);

// Bootcamp / Club 항목 한 줄
function buildItemLine(sub, today) {
    const conf = getKind(sub.kind);
    const parts = [
        `name: ${js(sub.name)}`,
        `link: ${js(sub.link)}`,
        `dots: "🌕"`,
        `icon: ${js(conf.icon)}`,
        `themeColor: "slate-500"`,
        `recruitStart: ${js(toSiteDate(sub.recruitStart))}`,
        `recruitEnd: ${js(toSiteDate(sub.recruitEnd, sub.recruitEndTime))}`,
        `activity: ${js(activityMonths(sub))}`,
        `eligibility: [${sub.eligibility.map(e => ELIGIBILITY[e]).join(", ")}]`,
    ];
    if (sub.kind === "bootcamp") parts.push(`cost: [${sub.cost.map(c => COST[c]).join(", ")}]`);
    parts.push(`description: ${js(sub.description)}`);
    parts.push(`fields: [${sub.fields.map(f => `Field.${f}`).join(", ")}]`);
    if (sub.kind === "bootcamp" && today) parts.push(`addedAt: ${js(today)}`);
    return `    ${sub.key}: { ${parts.join(", ")} },`;
}

function buildDetailLine(sub, { today, issueNumber } = {}) {
    const who = sub.kind === "bootcamp" ? "운영 기관" : "운영진";
    const d = { ...sub.detail, sources: [sub.link], memo: `${today} ${who} 직접 등록${issueNumber ? ` (이슈 #${issueNumber})` : ""}. 검토 후 반영.` };
    return `        ${sub.key}: ${JSON.stringify(d)},`;
}

function insertBeforeClose(source, startMarker, closeLine, text) {
    const start = source.indexOf(startMarker);
    if (start < 0) throw new Error(`script.js 에서 '${startMarker}' 를 찾지 못했습니다.`);
    const close = source.indexOf(`\n${closeLine}\n`, start);
    if (close < 0) throw new Error(`script.js 에서 '${startMarker}' 의 끝을 찾지 못했습니다.`);
    let before = source.slice(0, close).replace(/\s+$/, "");
    if (!/[,{\[]$/.test(before)) before += ",";
    return before + "\n" + text + source.slice(close);
}

// 이미 쓰는 키인지 (script.js 소스에서 그 객체 안만 봄)
function keyTaken(source, kind, key) {
    const conf = getKind(kind);
    const a = source.indexOf(`const ${conf.object} = {`);
    if (a < 0) return false;
    const b = source.indexOf("\n};\n", a);
    return new RegExp(`\\n\\s+${key}:\\s`).test(source.slice(a, b));
}

/** script.js 소스에 등록 요청을 넣은 새 소스를 돌려줍니다. */
function applyToScript(source, sub, { today, issueNumber } = {}) {
    const conf = getKind(sub.kind);
    if (keyTaken(source, sub.kind, sub.key)) throw new SubmissionError("slug", `영문 이름 '${sub.slug}' 는 이미 쓰고 있어요.`);
    let out = insertBeforeClose(source, `const ${conf.object} = {`, "};", buildItemLine(sub, today));
    if (conf.details) {
        const detailsStart = out.indexOf("const ItemDetails = {");
        const marker = out.indexOf(`    ${conf.details}: {`, detailsStart);
        if (detailsStart < 0 || marker < 0) throw new Error(`script.js 에서 ItemDetails.${conf.details} 를 찾지 못했습니다.`);
        out = out.slice(0, marker) + insertBeforeClose(out.slice(marker), `    ${conf.details}: {`, "    },", buildDetailLine(sub, { today, issueNumber }));
    }
    return out;
}

// 정리된 등록 요청 → 폼 값 모양 (이슈에 저장했다가 Actions 에서 다시 검사)
function toFormShape(sub) {
    const d = sub.detail || {};
    const base = {
        kind: sub.kind, slug: sub.slug, name: sub.name, link: sub.link, description: sub.description,
        recruitStart: sub.recruitStart, recruitEnd: sub.recruitEnd, recruitEndTime: sub.recruitEndTime,
        activityStart: sub.activityStart, activityEnd: sub.activityEnd,
        eligibility: sub.eligibility, fields: sub.fields,
    };
    if (sub.kind === "bootcamp") Object.assign(base, {
        cost: sub.cost, organizer: d.organizer || "", eligibilityText: d.eligibility || "", location: d.location || "",
        curriculum: d.curriculum || "", costText: d.cost || "", howToApply: d.howToApply || "", selection: d.selection || "",
        schedule: d.schedule || [], benefits: d.benefits || [], images: d.images || [],
    });
    return base;
}

const MARK_START = "<!-- teca-listing:v1:";
const MARK_END = ":teca-listing -->";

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

function summaryText(sub) {
    const conf = getKind(sub.kind);
    const d = sub.detail || {};
    const lines = [
        `${conf.nameLabel}: ${sub.name}`,
        `영문 이름(키): ${sub.slug} (${sub.key})`,
        `공식 페이지: ${sub.link}`,
        d.organizer ? `운영 기관: ${d.organizer}` : "",
        `모집: ${sub.recruitStart} ~ ${sub.recruitEnd}${sub.recruitEndTime ? " " + sub.recruitEndTime : ""}`,
        `활동: ${sub.activityStart} ~ ${sub.activityEnd}`,
        `대상: ${sub.eligibility.join(", ")} / 분야: ${sub.fields.map(f => FIELDS[f]).join(", ")}`,
        sub.kind === "bootcamp" ? `비용: ${sub.cost.join(", ")}${d.cost ? ` (${d.cost})` : ""}` : "",
        `한 줄 소개: ${sub.description}`,
        d.curriculum ? `교육 내용: ${d.curriculum}` : "",
        d.schedule ? `일정: ${d.schedule.map(x => `${x.label} ${x.date}`).join(" / ")}` : "",
        d.benefits ? `혜택: ${d.benefits.join(" / ")}` : "",
    ].filter(Boolean);
    const text = lines.join("\n");
    const longest = Math.max(2, ...(text.match(/`+/g) || []).map(x => x.length));
    const fence = "`".repeat(longest + 1);
    return `${fence}text\n${text}\n${fence}`;
}

function issueTitle(sub) {
    return `${getKind(sub.kind).titlePrefix}${sub.name}`;
}

function issueBody(sub) {
    const conf = getKind(sub.kind);
    return [
        `${conf.noun} 쪽에서 TECA 등록 폼(${conf.submitPath})으로 보낸 정보예요. 자동으로 PR이 만들어지고, 검토 후 머지하면 목록에 올라가요.`,
        "",
        summaryText(sub),
        "",
        "공식 페이지와 내용이 맞는지 확인한 뒤 머지해 주세요.",
        "",
        encodeForIssue(sub),
    ].join("\n");
}

// 이슈 제목으로 종류 찾기 (없으면 null)
function kindFromTitle(title) {
    const t = String(title || "");
    return Object.keys(KINDS).find(k => t.startsWith(KINDS[k].titlePrefix)) || null;
}

module.exports = {
    KINDS, SubmissionError, normalizeSubmission, applyToScript, buildItemLine, buildDetailLine, keyTaken,
    encodeForIssue, decodeFromIssue, toFormShape, issueTitle, issueBody, summaryText, kindFromTitle,
    cleanEmail: hack.cleanEmail, encryptContact: hack.encryptContact, decryptContact: hack.decryptContact,
    OPTIONS: { ELIGIBILITY, COST, FIELDS },
};
