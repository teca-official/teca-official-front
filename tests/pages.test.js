// 저장소에 들어 있는 HTML 이 검색과 통계에 필요한 것을 갖췄는지 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { ROOT, SITE, DATA_FILE, LOGIC_FILES, loadSite } = require("../scripts/lib/site.js");

const site = loadSite(["getDetailSource", "getItemPath"]);
const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const htmlIn = (dir) => fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(".html")).map((f) => path.join(dir, f));
const ITEM_DIRS = ["hackathon", "bootcamp", "club"];
const PAGES = [".", ...ITEM_DIRS, "monthly"].flatMap(htmlIn);
// 목록·상세·월별 페이지에만 광고 코드를 둡니다
const hasAds = (file) => !/^(submit|partnership|recommend|tournament)/.test(file);
const pick = (html, re) => (re.exec(html) || [])[1];
const canonicalOf = (html) => pick(html, /<link rel="canonical" href="([^"]*)"/);

// vercel.json 의 routes 대로 주소가 가리키는 파일
const routes = JSON.parse(read("vercel.json")).routes.map(({ src, dest }) => ({ re: new RegExp(`^${src}$`), dest }));
function fileFor(pathname) {
    if (pathname === "/") return "index.html";
    const route = routes.find(({ re }) => re.test(pathname));
    return pathname.replace(route.re, route.dest).slice(1);
}

test("페이지마다 제목, 설명, 광고, Clarity 가 있다", () => {
    for (const file of PAGES) {
        const html = read(file);
        assert.ok(pick(html, /<title>([^<]+)<\/title>/), `${file}: title`);
        if (canonicalOf(html)) assert.ok(pick(html, /<meta name="description" content="([^"]+)"/), `${file}: description`);
        assert.equal(html.includes("ca-pub-4418325964986302"), hasAds(file), `${file}: AdSense`);
        assert.ok(html.includes("xf80ewqiem"), `${file}: Clarity`);
    }
});

test("데이터와 화면 코드를 빠짐없이 순서대로 불러온다", () => {
    assert.deepEqual(fs.readdirSync(path.join(ROOT, "js")).map((f) => `js/${f}`).sort(), [...LOGIC_FILES].sort());
    for (const file of PAGES) {
        const scripts = [...read(file).matchAll(/<script src="\/?((?:js\/)?[a-z-]+\.js)"><\/script>/g)].map((m) => m[1]);
        if (scripts.includes(DATA_FILE)) assert.deepEqual(scripts, [DATA_FILE, ...LOGIC_FILES], file);
    }
});

test("canonical 주소를 열면 그 파일이 나온다", () => {
    for (const file of PAGES) {
        const canonical = canonicalOf(read(file));
        if (canonical) assert.equal(fileFor(new URL(canonical).pathname), file);
    }
});

test("JSON-LD 는 모두 읽을 수 있다", () => {
    for (const file of PAGES) {
        for (const [, json] of read(file).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => JSON.parse(json), file);
    }
});

test("항목마다 상세 페이지가 있고 사이트맵에 들어 있다", () => {
    const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    assert.equal(new Set(locs).size, locs.length, "사이트맵에 겹치는 주소가 있습니다");
    for (const page of ITEM_DIRS) {
        for (const key of Object.keys(site.getDetailSource(page))) {
            const url = SITE + site.getItemPath(page, key);
            assert.ok(locs.includes(url), url);
            assert.equal(canonicalOf(read(fileFor(new URL(url).pathname))), url);
        }
    }
    for (const loc of locs) assert.ok(fs.existsSync(path.join(ROOT, fileFor(new URL(loc).pathname))), loc);
});
