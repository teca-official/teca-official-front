/**
 * 새 대회 주간 메일 신청 (Vercel 함수, /api/newsletter)
 *   GET                                      → { ready } 신청 칸을 보여도 되는지
 *   POST { action: "request", email, agree } → 인증번호 메일을 보내고 { token } 을 돌려줌
 *   POST { action: "verify", email, code, token } → 번호가 맞으면 Resend 구독자로 추가
 * 이메일은 로그에 남기지 않습니다. 주간 발송은 scripts/send-weekly-newsletter.js 가 합니다.
 *
 * 환경 변수 (Vercel 프로젝트 설정):
 *   NEWSLETTER_ENABLED    "true" 일 때만 신청을 받음 (아니면 화면에 신청 칸도 안 보임)
 *   RESEND_API_KEY        Resend API 키. 구독자를 추가해야 해서 Full access 권한이 필요
 *   SUBMISSION_EMAIL_KEY  인증번호 서명에도 씀 (등록 폼과 같은 값). NEWSLETTER_SECRET 을 따로 두면 그 값을 먼저 씀
 *   NEWSLETTER_FROM       보내는 주소 (기본값 "TECA <noreply@teca-official.co.kr>")
 */

const news = require("../scripts/lib/newsletter.js");

const MAX_BODY = 4 * 1024;
const MIN_FILL_MS = 2000;
const WINDOW_MS = 10 * 60 * 1000;
const ALLOWED_ORIGINS = ["https://teca-official.co.kr", "https://www.teca-official.co.kr", "https://page.teca-official.co.kr"];
// 함수 인스턴스가 살아 있는 동안만 쓰는 간단한 횟수 제한.
// 인증번호 메일이 Resend 무료 한도(하루 100통)를 다 쓰지 않게 전체 횟수도 막음
const LIMITS = { requestIp: 5, requestEmail: 3, requestAll: 30, verifyIp: 20, verifyToken: 5 };
const hits = new Map();

function limited(kind, key, now = Date.now()) {
    if (hits.size > 5000) hits.clear();
    const id = `${kind}:${key}`;
    const list = (hits.get(id) || []).filter(t => now - t < WINDOW_MS);
    list.push(now);
    hits.set(id, list);
    return list.length > LIMITS[kind];
}

function send(res, status, data, cache = "no-store") {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", cache);
    res.end(JSON.stringify(data));
}

function clientIp(req) {
    return String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || (req.socket && req.socket.remoteAddress) || "unknown";
}

function originAllowed(req) {
    const origin = req.headers.origin;
    return !origin || ALLOWED_ORIGINS.includes(origin) || /^https:\/\/teca-official-front[a-z0-9-]*\.vercel\.app$/.test(origin);
}

async function readJson(req) {
    if (req.body && typeof req.body === "object") return req.body;
    let raw = typeof req.body === "string" ? req.body : "";
    if (!raw) for await (const chunk of req) {
        raw += chunk;
        if (raw.length > MAX_BODY) break;
    }
    if (raw.length > MAX_BODY) throw new Error("too large");
    const data = JSON.parse(raw || "{}");
    if (!data || typeof data !== "object") throw new Error("not an object");
    return data;
}

function config() {
    const apiKey = process.env.RESEND_API_KEY;
    const secret = process.env.NEWSLETTER_SECRET || process.env.SUBMISSION_EMAIL_KEY;
    return { apiKey, secret, ready: process.env.NEWSLETTER_ENABLED === "true" && !!apiKey && !!secret };
}

module.exports = async function handler(req, res) {
    const { apiKey, secret, ready } = config();
    if (req.method === "GET") return send(res, 200, { ready }, "public, max-age=60, s-maxage=300");
    if (req.method !== "POST") {
        res.setHeader("Allow", "GET, POST");
        return send(res, 405, { ok: false, message: "POST 로 보내 주세요." });
    }
    if (!originAllowed(req)) return send(res, 403, { ok: false, message: "TECA 사이트에서만 신청할 수 있어요." });
    if (!ready) return send(res, 503, { ok: false, message: "지금은 신청을 받을 수 없어요. 잠시 뒤 다시 시도해 주세요." });

    let input;
    try { input = await readJson(req); } catch { return send(res, 400, { ok: false, message: "보낸 내용을 읽지 못했어요." }); }
    const ip = clientIp(req);
    const email = news.cleanEmail(input.email);
    if (!email) return send(res, 400, { ok: false, message: "이메일 주소를 다시 확인해 주세요." });

    if (input.action === "request") {
        if (input.website || !(Number(input.elapsedMs) >= MIN_FILL_MS)) return send(res, 400, { ok: false, message: "페이지를 새로 고친 뒤 다시 시도해 주세요." });
        if (input.agree !== true) return send(res, 400, { ok: false, message: "이메일 사용에 동의해 주세요." });
        if (limited("requestIp", ip) || limited("requestEmail", email) || limited("requestAll", "all")) return send(res, 429, { ok: false, message: "요청이 많아요. 10분 뒤 다시 시도해 주세요." });
        const { code, token } = news.createCode(secret, email);
        try {
            await news.resend(apiKey, "POST", "/emails", { from: process.env.NEWSLETTER_FROM || news.DEFAULT_FROM, to: [email], ...news.codeMail(code) });
        } catch (e) {
            console.error("newsletter code mail failed", e.message);
            return send(res, 502, { ok: false, message: "인증번호 메일을 보내지 못했어요. 잠시 뒤 다시 시도해 주세요." });
        }
        return send(res, 200, { ok: true, token });
    }

    if (input.action === "verify") {
        const code = String(input.code || "").replace(/\s/g, "");
        const token = String(input.token || "").slice(0, 200);
        if (!/^\d{6}$/.test(code)) return send(res, 400, { ok: false, message: "인증번호 6자리를 넣어 주세요." });
        if (limited("verifyIp", ip) || limited("verifyToken", token)) return send(res, 429, { ok: false, message: "여러 번 틀렸어요. 인증번호를 다시 받아 주세요." });
        const result = news.checkCode(secret, email, code, token);
        if (result === "expired") return send(res, 400, { ok: false, message: "인증번호가 만료됐어요. 다시 받아 주세요." });
        if (result !== "ok") return send(res, 400, { ok: false, message: "인증번호가 맞지 않아요." });
        try {
            await news.subscribe(apiKey, email);
        } catch (e) {
            console.error("newsletter subscribe failed", e.message);
            return send(res, 502, { ok: false, message: "신청을 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." });
        }
        return send(res, 200, { ok: true });
    }
    return send(res, 400, { ok: false, message: "알 수 없는 요청이에요." });
};

module.exports._test = { hits };
