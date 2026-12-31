/**
 * 해커톤·대회 주최 측 등록 요청 받기 (Vercel 함수, POST /api/hackathon-submissions)
 * 폼 값을 검사한 뒤 teca-official-front 저장소에 "[대회 등록 요청]" 이슈를 만듭니다.
 * 이슈가 생기면 GitHub Actions(.github/workflows/hackathon-submission.yml)가 script.js 를 고친 PR 을 엽니다.
 * 머지는 사람이 검토 후에만 합니다.
 *
 * 환경 변수 (Vercel 프로젝트 설정):
 *   GITHUB_SUBMIT_TOKEN   이 저장소 Issues 읽기·쓰기만 있는 fine-grained 토큰 (필수)
 *   GITHUB_REPO           기본값 teca-official/teca-official-front
 *   TURNSTILE_SECRET_KEY  Cloudflare Turnstile 비밀 키 (있으면 사람 확인을 검사)
 *   SUBMISSION_EMAIL_KEY  연락 이메일 암호화 키 (GitHub Actions 비밀값과 같은 값). 없으면 이메일을 저장하지 않음
 */

const sub = require("../scripts/lib/hackathon-submission.js");

const REPO = process.env.GITHUB_REPO || "teca-official/teca-official-front";
const MAX_BODY = 40 * 1024;
// 이 라벨이 붙은 이슈만 Actions 가 PR 로 만듭니다 (.github/workflows/hackathon-submission.yml)
const SUBMISSION_LABEL = "대회 등록 폼";
const MIN_FILL_MS = 8000; // 너무 빨리 낸 제출은 자동 입력으로 봄
const RATE = { windowMs: 10 * 60 * 1000, max: 3 };
const ALLOWED_ORIGINS = ["https://teca-official.co.kr", "https://www.teca-official.co.kr", "https://page.teca-official.co.kr"];
const hits = new Map(); // 함수 인스턴스가 살아 있는 동안만 쓰는 간단한 IP 제한

function send(res, status, data) {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(data));
}

function clientIp(req) {
    const xf = String(req.headers["x-forwarded-for"] || "");
    return xf.split(",")[0].trim() || (req.socket && req.socket.remoteAddress) || "unknown";
}

function rateLimited(ip, now = Date.now()) {
    const list = (hits.get(ip) || []).filter(t => now - t < RATE.windowMs);
    list.push(now);
    hits.set(ip, list);
    if (hits.size > 5000) hits.clear();
    return list.length > RATE.max;
}

function originAllowed(req) {
    const origin = req.headers.origin;
    if (!origin) return true; // 일부 브라우저는 같은 출처 요청에 Origin 을 안 붙임
    if (ALLOWED_ORIGINS.includes(origin)) return true;
    // Vercel 미리보기·배포 주소 (teca-official-front-*.vercel.app)
    return /^https:\/\/teca-official-front[a-z0-9-]*\.vercel\.app$/.test(origin);
}

async function readJson(req) {
    if (req.body && typeof req.body === "object") return req.body;
    let raw = typeof req.body === "string" ? req.body : "";
    if (!raw) {
        for await (const chunk of req) {
            raw += chunk;
            if (raw.length > MAX_BODY) throw Object.assign(new Error("too large"), { status: 413 });
        }
    }
    if (raw.length > MAX_BODY) throw Object.assign(new Error("too large"), { status: 413 });
    return JSON.parse(raw || "{}");
}

async function verifyTurnstile(token, ip) {
    const secret = process.env.TURNSTILE_SECRET_KEY;
    if (!secret) return true;
    if (!token) return false;
    const body = new URLSearchParams({ secret, response: String(token), remoteip: ip });
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const data = await r.json().catch(() => ({}));
    return !!data.success;
}

async function gh(path, init = {}) {
    const r = await fetch(`https://api.github.com${path}`, {
        ...init,
        headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${process.env.GITHUB_SUBMIT_TOKEN}`,
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "teca-hackathon-submissions",
            ...(init.body ? { "Content-Type": "application/json" } : {}),
        },
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(`GitHub ${r.status}`), { status: r.status, data });
    return data;
}

// 이미 있는 페이지 주소인지 (main 의 script.js 를 읽어 확인)
async function slugTaken(key) {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/main/script.js`, { headers: { "User-Agent": "teca-hackathon-submissions" } });
    if (!r.ok) return false; // 못 읽으면 Actions 단계에서 다시 검사
    const text = await r.text();
    const a = text.indexOf("const Hackathon = {");
    const b = text.indexOf("\n};\n", a);
    return new RegExp(`\\n\\s+${key}:\\s`).test(text.slice(a, b));
}

// 예상 못 한 오류도 폼이 읽을 수 있는 JSON 으로 돌려줌 (Vercel 로그에는 남김)
module.exports = async function handlerSafe(req, res) {
    try {
        return await handler(req, res);
    } catch (e) {
        console.error("hackathon submission failed", e && e.stack || e);
        if (!res.headersSent) return send(res, 500, { ok: false, message: "등록 요청을 처리하다 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요. (서버 오류)" });
    }
};

async function handler(req, res) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return send(res, 405, { ok: false, message: "POST 로 보내 주세요." });
    }
    if (!originAllowed(req)) {
        const origin = String(req.headers.origin || "").slice(0, 200);
        console.warn("hackathon submission rejected origin", origin);
        return send(res, 403, { ok: false, message: `TECA 사이트에서만 보낼 수 있어요. (보낸 곳: ${origin || "알 수 없음"})` });
    }
    if (!process.env.GITHUB_SUBMIT_TOKEN) return send(res, 503, { ok: false, message: "지금은 등록을 받을 수 없어요. 잠시 뒤 다시 시도해 주세요." });

    const ip = clientIp(req);
    if (rateLimited(ip)) return send(res, 429, { ok: false, message: "잠시 뒤 다시 보내 주세요." });

    let input;
    try { input = await readJson(req); } catch (e) {
        return send(res, e.status || 400, { ok: false, message: "제출 내용을 읽지 못했어요." });
    }

    // 사람에게는 안 보이는 칸이 채워졌거나 너무 빨리 냈으면 조용히 거절
    if (input.website || !(Number(input.elapsedMs) >= MIN_FILL_MS)) {
        return send(res, 400, { ok: false, message: "제출을 처리하지 못했어요. 페이지를 새로 고친 뒤 다시 시도해 주세요." });
    }
    if (input.agree !== true) return send(res, 400, { ok: false, field: "agree", message: "공개 검토 안내에 동의해 주세요." });

    try {
        if (!(await verifyTurnstile(input.turnstileToken, ip))) {
            return send(res, 400, { ok: false, field: "turnstile", message: "사람 확인을 다시 해 주세요." });
        }
    } catch {
        return send(res, 502, { ok: false, message: "사람 확인을 하지 못했어요. 다시 시도해 주세요." });
    }

    let submission, contactEmail;
    try {
        submission = sub.normalizeSubmission(input);
        contactEmail = sub.cleanEmail(input.contactEmail);
        if (await slugTaken(submission.key)) throw new sub.SubmissionError("slug", `페이지 주소 '${submission.slug}' 는 이미 쓰고 있어요. 다른 주소를 적어 주세요.`);
    } catch (e) {
        if (e instanceof sub.SubmissionError) return send(res, 400, { ok: false, field: e.field, message: e.message });
        throw e;
    }

    try {
        // 연락 이메일은 암호화한 값만 (이슈는 공개). 키가 없으면 남기지 않음
        const contact = contactEmail ? sub.encryptContact(contactEmail, process.env.SUBMISSION_EMAIL_KEY) : "";
        if (contactEmail && !contact) console.warn("SUBMISSION_EMAIL_KEY missing; contact email not stored");
        const issue = await gh(`/repos/${REPO}/issues`, {
            method: "POST",
            body: JSON.stringify({ title: sub.issueTitle(submission), body: sub.issueBody(submission) + (contact ? "\n" + contact : ""), labels: [SUBMISSION_LABEL] }),
        });
        if (!(issue.labels || []).some(l => l && l.name === SUBMISSION_LABEL)) console.warn("submission label missing; run the Actions workflow by hand", issue.number);
        return send(res, 201, { ok: true, number: issue.number, url: issue.html_url, slug: submission.slug });
    } catch (e) {
        console.error("issue create failed", e.status, e.data && e.data.message);
        return send(res, 502, { ok: false, message: "등록 요청을 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." });
    }
}

module.exports._test = { rateLimited, originAllowed, hits };
