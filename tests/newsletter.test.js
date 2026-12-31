// 새 대회 주간 메일: 인증번호, 신청 API, 메일 내용을 검사합니다. 실제 메일은 보내지 않습니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("vm");
const fs = require("fs");
const path = require("path");
const news = require("../scripts/lib/newsletter.js");
const { render } = require("../scripts/send-weekly-newsletter.js");
const handler = require("../api/newsletter.js");
const { ROOT } = require("../scripts/lib/site.js");

const EMAIL = "a@example.com";

// 환경 변수와 fetch 를 바꿔 넣고 함수를 한 번 부름
async function call({ method = "POST", body, env = {}, onFetch }) {
    const keys = ["NEWSLETTER_ENABLED", "RESEND_API_KEY", "SUBMISSION_EMAIL_KEY", "NEWSLETTER_SECRET"];
    const before = keys.map((k) => process.env[k]);
    const realFetch = global.fetch;
    keys.forEach((k) => { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; });
    global.fetch = onFetch || (() => { throw new Error("메일 서버를 부르면 안 됩니다."); });
    const res = { statusCode: 0, setHeader() {}, end(text) { this.data = JSON.parse(text); } };
    try {
        await handler({ method, headers: {}, body }, res);
    } finally {
        global.fetch = realFetch;
        keys.forEach((k, i) => { if (before[i] === undefined) delete process.env[k]; else process.env[k] = before[i]; });
    }
    return res;
}
const READY = { NEWSLETTER_ENABLED: "true", RESEND_API_KEY: "test", SUBMISSION_EMAIL_KEY: "secret" };

test("인증번호는 같은 이메일로 10분 안에 넣어야 맞다", () => {
    const { code, token } = news.createCode("secret", EMAIL, 0);
    assert.equal(news.checkCode("secret", EMAIL, code, token, 1000), "ok");
    assert.equal(news.checkCode("secret", "b@example.com", code, token, 1000), "wrong");
    assert.equal(news.checkCode("secret", EMAIL, code, token, news.CODE_TTL_MS + 1), "expired");
});

test("설정 전에는 신청 칸도 신청도 닫혀 있다", async () => {
    assert.deepEqual((await call({ method: "GET" })).data, { ready: false });
    assert.equal((await call({ body: { action: "request", email: EMAIL, agree: true, elapsedMs: 5000 } })).statusCode, 503);
});

test("동의하고 받은 번호를 넣으면 구독자로 추가된다", async () => {
    const calls = [];
    const onFetch = async (url, opts) => {
        const body = opts.body ? JSON.parse(opts.body) : null;
        calls.push({ to: `${opts.method} ${new URL(url).pathname}`, body });
        return { ok: true, status: 200, json: async () => (opts.method === "GET" ? { data: [] } : { id: "seg" }) };
    };
    const noAgree = await call({ env: READY, body: { action: "request", email: EMAIL, elapsedMs: 5000 } });
    assert.equal(noAgree.statusCode, 400);

    const asked = await call({ env: READY, onFetch, body: { action: "request", email: EMAIL, agree: true, elapsedMs: 5000 } });
    assert.equal(asked.statusCode, 200);
    const code = calls[0].body.text.match(/\d{6}/)[0];
    const wrong = await call({ env: READY, body: { action: "verify", email: EMAIL, code: code === "000000" ? "000001" : "000000", token: asked.data.token } });
    assert.equal(wrong.statusCode, 400);

    const done = await call({ env: READY, onFetch, body: { action: "verify", email: EMAIL, code, token: asked.data.token } });
    assert.deepEqual(done.data, { ok: true });
    assert.ok(calls.some((c) => c.to === "POST /contacts" && c.body.email === EMAIL));
});

test("메일에는 5개만 싣고 수신 거부 링크를 넣는다", () => {
    const items = Array.from({ length: 7 }, (_, i) => ({ name: `대회 ${i} <b>`, desc: "설명", when: "1월 9일 (토) 마감", prize: "$10,000", mode: "온라인", path: `/hackathon/x-${i}` }));
    const mail = render(items, "2027-01-03");
    assert.match(mail.subject, /7개/);
    assert.equal(mail.html.match(/\/hackathon\/x-\d/g).length, 5);
    assert.match(mail.html, /대회 0 &lt;b&gt;/);
    for (const part of [mail.html, mail.text]) assert.ok(part.includes("{{{RESEND_UNSUBSCRIBE_URL}}}") && part.includes("$10,000"));
});

test("신청 칸은 서버가 준비됐을 때만 해커톤 사이드바에 생긴다", async () => {
    const source = fs.readFileSync(path.join(ROOT, "public/js/newsletter.js"), "utf8");
    const show = async (ready) => {
        const added = [];
        const el = () => ({ addEventListener() {}, elements: {}, querySelector: el, querySelectorAll: () => [el(), el()] });
        const sidebar = { querySelector: () => null, insertBefore: (node) => added.push(node) };
        const context = vm.createContext({
            document: { getElementById: (id) => (id === "hackathon-sidebar" ? sidebar : null), createElement: el },
            fetch: async () => ({ ok: true, json: async () => ({ ready }) }),
        });
        vm.runInContext(source, context);
        await context.setupNewsletterForm();
        return added.map((node) => node.id);
    };
    assert.deepEqual(await show(false), []);
    assert.deepEqual(await show(true), ["newsletter"]);
});
