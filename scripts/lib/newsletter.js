/**
 * 새 대회 주간 메일 공용 함수 (api/newsletter.js 와 scripts/send-weekly-newsletter.js 가 같이 씁니다)
 * - 인증번호: 서버에 저장하지 않고, 비밀 키로 서명한 표(token)를 화면에 돌려줬다가 번호와 함께 다시 받아 확인합니다.
 * - 구독자: 저장소나 우리 서버에 두지 않고 Resend 의 "TECA 주간 메일" 세그먼트에만 둡니다.
 */

const crypto = require("crypto");

const API = "https://api.resend.com";
const SEGMENT_NAME = "TECA 주간 메일";
const DEFAULT_FROM = "TECA <noreply@teca-official.co.kr>";
const CODE_TTL_MS = 10 * 60 * 1000;
const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

function cleanEmail(v) {
    const s = String(v == null ? "" : v).trim().toLowerCase();
    if (s.length > 120 || !EMAIL_RE.test(s) || s.includes("..")) return "";
    return s;
}

// 등록 폼과 같은 비밀값을 써도 용도가 섞이지 않게 앞머리를 붙여 새 키를 만듦
function signingKey(secret) {
    return crypto.createHmac("sha256", String(secret)).update("teca-newsletter-v1").digest();
}

function sign(secret, email, code, exp, nonce) {
    return crypto.createHmac("sha256", signingKey(secret)).update([email, code, exp, nonce].join("|")).digest("base64url");
}

function createCode(secret, email, now = Date.now()) {
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    const exp = now + CODE_TTL_MS;
    const nonce = crypto.randomBytes(12).toString("base64url");
    return { code, token: [exp, nonce, sign(secret, email, code, exp, nonce)].join(".") };
}

// 결과: "ok" | "expired" | "wrong"
function checkCode(secret, email, code, token, now = Date.now()) {
    const [exp, nonce, mac, extra] = String(token || "").split(".");
    if (!exp || !nonce || !mac || extra !== undefined || !/^\d+$/.test(exp)) return "wrong";
    if (now > Number(exp)) return "expired";
    const a = Buffer.from(mac);
    const b = Buffer.from(sign(secret, email, String(code), exp, nonce));
    return a.length === b.length && crypto.timingSafeEqual(a, b) ? "ok" : "wrong";
}

async function resend(apiKey, method, path, body) {
    const r = await fetch(API + path, {
        method,
        headers: { Authorization: `Bearer ${apiKey}`, ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    // 오류 글에 이메일이 섞일 수 있어 상태와 종류만 남김
    if (!r.ok) throw Object.assign(new Error(`Resend ${r.status} ${data.name || ""} (${method} ${path.split("/")[1]})`), { status: r.status });
    return data;
}

async function listAll(apiKey, path) {
    const out = [];
    let after = "";
    for (let page = 0; page < 200; page++) {
        const d = await resend(apiKey, "GET", `${path}?limit=100${after ? `&after=${encodeURIComponent(after)}` : ""}`);
        const rows = d.data || [];
        out.push(...rows);
        if (!d.has_more || rows.length === 0) return out;
        after = rows[rows.length - 1].id;
    }
    throw new Error("Resend 목록이 너무 깁니다.");
}

// 세그먼트를 이름으로 찾고, create 면 없을 때 만듦
async function findSegment(apiKey, { create = false } = {}) {
    if (process.env.RESEND_SEGMENT_ID) return process.env.RESEND_SEGMENT_ID;
    const found = (await listAll(apiKey, "/segments")).find(s => s.name === SEGMENT_NAME);
    if (found) return found.id;
    return create ? (await resend(apiKey, "POST", "/segments", { name: SEGMENT_NAME })).id : "";
}

// 인증을 마친 이메일을 구독자로. 전에 수신 거부했던 주소도 다시 신청하면 받게 됨
async function subscribe(apiKey, email) {
    const segment = await findSegment(apiKey, { create: true });
    const id = encodeURIComponent(email);
    let created = true;
    try {
        await resend(apiKey, "POST", "/contacts", { email, unsubscribed: false, segments: [{ id: segment }] });
    } catch (e) {
        if (e.status >= 500 || e.status === 401 || e.status === 403 || e.status === 429) throw e;
        created = false; // 이미 있는 주소
    }
    await resend(apiKey, "PATCH", `/contacts/${id}`, { unsubscribed: false });
    try {
        await resend(apiKey, "POST", `/contacts/${id}/segments/${segment}`);
    } catch (e) {
        if (!created && e.status !== 409) throw e;
    }
}

function codeMail(code) {
    return {
        subject: `TECA 인증번호 ${code}`,
        text: [`인증번호는 ${code} 이에요.`, "", "TECA 해커톤·대회 페이지에 10분 안에 넣으면 새 대회 주간 메일 신청이 끝나요.", "신청하지 않으셨다면 이 메일은 지우셔도 돼요. 번호를 넣지 않으면 아무 메일도 가지 않아요.", "", "TECA"].join("\n"),
    };
}

module.exports = { SEGMENT_NAME, DEFAULT_FROM, CODE_TTL_MS, cleanEmail, createCode, checkCode, resend, listAll, findSegment, subscribe, codeMail };
