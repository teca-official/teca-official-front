// 방문 통계가 빠지거나 두 번 세어지지 않는지, 만들어진 페이지(dist)를 전부 검사합니다.
// GA 가 유입 경로로 읽는 이름은 structure.test.js, 테스트 모드와 미리보기 방문 표시는 pages.test.js 에서 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ROOT, createSiteContext } = require("../scripts/lib/site.js");

const DIST = path.join(ROOT, "dist");
const PAGES = fs.readdirSync(DIST, { recursive: true }).filter((f) => f.endsWith(".html"));
const read = (file) => fs.readFileSync(path.join(DIST, file), "utf8");
const count = (text, part) => text.split(part).length - 1;
const landingScript = (html) => (/<script>(window\.tecaLanding = [^<]*)<\/script>/.exec(html) || [])[1];
const gaModule = (html) => (/<script type="module" async>((?:(?!<\/script>)[\s\S])*initializeAnalytics\([\s\S]*?)<\/script>/.exec(html) || [])[1];

// 페이지에 들어간 GA 코드를 가짜 Firebase 로 실행해, 실제로 보내는 이벤트를 봅니다
function runAnalytics(html, window = {}) {
    const sent = [];
    const options = [];
    const page = Object.assign({ tecaLanding: { page_location: "https://teca-official.co.kr/처음", page_title: "처음 제목" } }, window, { location: { search: "" } });
    vm.runInNewContext(gaModule(html).replace(/^\s*import .*$/gm, ""), {
        window: page, URLSearchParams, console,
        initializeApp: () => ({}), getAnalytics: () => ({}),
        initializeAnalytics: (app, o) => options.push(o),
        logEvent: (analytics, name, params) => sent.push({ name, ...params }),
    });
    return { sent, options, log: page._firebaseLogEvent };
}

test("모든 페이지가 조회를 한 번만, 어느 페이지인지와 함께 보낸다", () => {
    for (const file of PAGES) {
        const html = read(file);
        assert.ok(gaModule(html), `${file}: GA 가 없음 (Base 의 analyticsPage 를 넣을 것)`);
        assert.equal(count(html, "initializeAnalytics("), 1, `${file}: GA 를 두 번 넣음`);
        const { sent, options } = runAnalytics(html);
        assert.equal(options[0].config.send_page_view, false, `${file}: 자동 조회가 켜져 있음`);
        assert.deepEqual(sent.map((e) => e.name), ["page_view"], file);
        assert.match(sent[0].page, /^[a-z0-9_]+$/, file);
        assert.equal(sent[0].page_location, "https://teca-official.co.kr/처음", `${file}: 처음 연 주소가 아님`);
        assert.equal(sent[0].page_title, "처음 제목", `${file}: 처음 연 제목이 아님`);
        assert.match(landingScript(html), /page_location: location\.href, page_title: document\.title/, file);
        assert.ok(html.indexOf("window.tecaLanding = ") > html.lastIndexOf("window.tecaListPreset = preset"), `${file}: 조건(tecaListPreset)보다 GA 가 먼저임`);
    }
});

test("조회와 GA 는 FirebaseAnalytics.astro 에서만 보낸다", () => {
    const files = ["public", "src"].flatMap((dir) => fs.readdirSync(path.join(ROOT, dir), { recursive: true }).map((f) => path.join(dir, f))).filter((f) => /\.(js|astro)$/.test(f));
    for (const file of files.filter((f) => !f.endsWith("FirebaseAnalytics.astro"))) {
        const code = fs.readFileSync(path.join(ROOT, file), "utf8").replace(/^\s*\/\/.*$/gm, "");
        assert.doesNotMatch(code, /['"`]page_view['"`]|firebase-analytics\.js/, file);
    }
});

test("모든 이벤트에 page 값이 붙고, 따로 준 값은 그대로 둔다", () => {
    const { sent, log } = runAnalytics(read("hackathon/ai.html"), { tecaListPreset: { id: "ai" } });
    assert.equal(sent[0].list_preset, "ai");
    log("human_confirmed", {});
    log("link_click", { page: "other" });
    assert.deepEqual(sent.slice(1), [{ name: "human_confirmed", page: "hackathon" }, { name: "link_click", page: "other" }]);
});

test("사람 확인과 Clarity 는 페이지마다 한 번이고, Clarity 는 통계에서 뺄 방문에서는 꺼진다", () => {
    for (const file of PAGES) {
        const html = read(file);
        assert.equal(count(html, 'src="/visit-check.js"'), 1, `${file}: visit-check.js`);
        assert.equal(count(html, "https://www.clarity.ms/tag/"), 1, `${file}: Clarity`);
        assert.ok(html.indexOf("window.isTecaInternal = ") < html.indexOf("if (!window.isTecaInternal) (function(c,l,a,r,i,t,y)"), `${file}: 표시보다 Clarity 가 먼저임`);
        assert.ok(html.includes("if (!window.isTecaInternal) (function(c,l,a,r,i,t,y)"), `${file}: Clarity 조건`);
    }
});

test("GA 를 받는 동안의 이벤트는 모았다가 조회 다음에 차례로 보낸다", () => {
    const window = {};
    const { run } = createSiteContext({ window });
    run(`trackEvent('detail_open', { item_key: 'A' }); trackEvent('link_click', { item_key: 'B' })`);
    const { sent } = runAnalytics(read("hackathon.html"), window);
    assert.deepEqual(sent.map((e) => [e.name, e.item_key, e.page]), [["page_view", undefined, "hackathon"], ["detail_open", "A", "hackathon"], ["link_click", "B", "hackathon"]]);
    assert.equal(window.tecaEventQueue.length, 0);
});

test("배너 노출은 상세 패널에 가려진 동안 세지 않고, 닫았을 때 보이는 배너만 한 번씩 센다", () => {
    const tiles = [1, 2, 3, 4].map((slot) => ({ dataset: { bannerId: `b${slot}`, bannerName: "배너", bannerSlot: String(slot) } }));
    const container = { querySelectorAll: (selector) => (selector.startsWith("a[") ? tiles : []), addEventListener() {} };
    const seen = [], listeners = {};
    let notify;
    const body = { dataset: { itemPanelLock: "0" }, appendChild() {} };
    const window = { isHackathonPage: true, _firebaseLogEvent: (name, params) => seen.push([name, params.slot]) };
    const document = { body, getElementById: (id) => (id === "hackathon-banners" ? container : null), addEventListener: (type, fn) => (listeners[type] = fn) };
    const { run } = createSiteContext({ window, document });
    window.IntersectionObserver = class { constructor(fn) { notify = fn; } observe() {} unobserve() {} };
    run("globalThis.IntersectionObserver = window.IntersectionObserver; renderSidebarBanners('hackathon')");

    notify(tiles.map((target) => ({ target, isIntersecting: true })));
    assert.deepEqual(seen, []); // 패널이 덮고 있음
    notify([{ target: tiles[3], isIntersecting: false }]); // 4번은 닫기 전에 화면 밖으로
    delete body.dataset.itemPanelLock;
    listeners["teca:panel-closed"]();
    assert.deepEqual(seen, [["banner_impression", 1], ["banner_impression", 2], ["banner_impression", 3]]);
    notify([{ target: tiles[3], isIntersecting: true }, { target: tiles[0], isIntersecting: true }]);
    listeners["teca:panel-closed"]();
    assert.deepEqual(seen.map(([, slot]) => slot), [1, 2, 3, 4]);
});
