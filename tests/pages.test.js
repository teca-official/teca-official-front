// 배포할 페이지(dist)가 검색과 통계에 필요한 것을 갖췄는지 검사합니다. 먼저 npm run build 가 필요합니다 (npm test 는 같이 실행).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ROOT, SITE, DATA_FILE, LOGIC_FILES, loadSite } = require("../scripts/lib/site.js");

const DIST = path.join(ROOT, "dist");
const site = loadSite(["getDetailSource", "getItemPath", "getOpenItems"]);
const read = (file) => fs.readFileSync(path.join(DIST, file), "utf8");
const filesIn = (dir) => fs.readdirSync(path.join(DIST, dir), { recursive: true }).map((f) => path.join(dir, f));
const PAGES = filesIn(".").filter((f) => f.endsWith(".html"));
const ITEM_DIRS = ["hackathon", "bootcamp", "club"];
// 목록·상세·월별 페이지에만 광고 코드를 둡니다
const hasAds = (file) => !/^(partnership|recommend)|submit\.html$/.test(file);
const pick = (html, re) => (re.exec(html) || [])[1];
const canonicalOf = (html) => pick(html, /<link rel="canonical" href="([^"]*)"/);
const { redirects, cleanUrls } = JSON.parse(fs.readFileSync(path.join(ROOT, "vercel.json"), "utf8"));

// 주소를 열면 나오는 파일 (vercel.json 의 cleanUrls: /hackathon → hackathon.html)
function fileFor(pathname) {
    assert.ok(cleanUrls);
    if (pathname === "/") return "index.html";
    const file = pathname.slice(1);
    return path.extname(file) ? file : `${file}.html`;
}
const opens = (pathname) => fs.existsSync(path.join(DIST, fileFor(pathname)));

test("페이지마다 제목, 설명, 광고, Clarity 가 있다", () => {
    for (const file of PAGES) {
        const html = read(file);
        assert.ok(pick(html, /<title>([^<]+)<\/title>/), `${file}: title`);
        if (canonicalOf(html)) assert.ok(pick(html, /<meta name="description" content="([^"]+)"/), `${file}: description`);
        assert.equal(html.includes("ca-pub-4418325964986302"), hasAds(file), `${file}: AdSense`);
        assert.ok(html.includes("xf80ewqiem"), `${file}: Clarity`);
        assert.equal(html.match(/<body[ >]/g).length, 1, `${file}: body`);
        assert.doesNotMatch(html, /\[object Object\]|>undefined</, file);
    }
});

// 페이지의 내부 방문 표시 코드를 그대로 실행해, GA 보다 먼저 dataLayer 에 들어가는 값을 봅니다
function runInternalMark(html, url, saved = {}) {
    const code = pick(html.slice(0, html.indexOf("</head>")), /<script>\s*(\(function \(\) \{\s*var KEY = 'teca_internal_traffic';[\s\S]*?)<\/script>/);
    assert.ok(code, "내부 방문 표시 코드가 <head> 에 없음");
    const store = { ...saved };
    const window = {};
    vm.runInNewContext(code, {
        window, URLSearchParams, location: new URL(url), document: { addEventListener: () => {} },
        localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
    });
    const marked = JSON.stringify([...(window.dataLayer || [])].map((args) => [...args])) === '[["set",{"traffic_type":"internal"}]]';
    assert.equal(marked, window.isTecaInternal);
    return { internal: marked, store };
}

test("GA 가 있는 페이지는 모두 첫 이벤트 전에 내부 방문을 표시한다", () => {
    const withGa = PAGES.filter((f) => read(f).includes("getAnalytics("));
    for (const dir of ["monthly", "hackathon", "bootcamp", "club"]) assert.ok(withGa.some((f) => f.startsWith(dir)), dir);
    for (const file of withGa) {
        const html = read(file);
        assert.ok(runInternalMark(html, "https://teca-official-front-git-x.vercel.app/").internal, file);
        assert.ok(html.indexOf("'teca_internal_traffic'") < html.indexOf("getAnalytics("), file);
    }
});

test("테스트 모드와 미리보기 방문만 내부로 표시하고, 진짜 방문은 그대로 센다", () => {
    const html = read("monthly/hackathon-10.html");
    const KEY = "teca_internal_traffic";
    const at = (url, saved) => runInternalMark(html, url, saved);
    assert.equal(at("https://teca-official.co.kr/monthly/hackathon-10").internal, false);
    assert.equal(at("https://teca--official-co-kr.translate.goog/monthly/hackathon-10").internal, false);
    assert.equal(at("https://teca-official.co.kr/?teca_test=wrong").internal, false);
    assert.deepEqual(at("https://teca-official.co.kr/?teca_test=k7q2"), { internal: true, store: { [KEY]: "1" } });
    assert.equal(at("https://teca-official.co.kr/hackathon", { [KEY]: "1" }).internal, true);
    assert.deepEqual(at("https://teca-official.co.kr/?teca_test=off", { [KEY]: "1" }), { internal: false, store: {} });
    for (const url of ["https://teca-official-front.vercel.app/", "http://localhost:4321/", "https://notteca-official.co.kr/"]) assert.equal(at(url).internal, true, url);
});

test("메뉴의 모집 중 수는 자바스크립트 없이도 들어 있다", () => {
    // 브라우저에서 끼워 넣으면 페이지를 옮길 때마다 메뉴가 밀립니다
    for (const page of ["hackathon", "bootcamp", "club"]) {
        const count = site.getOpenItems(page).length;
        for (const file of PAGES.filter((f) => read(f).includes('aria-label="카테고리"'))) {
            const shown = pick(read(file), new RegExp(`data-open-badge="${page}"[\\s\\S]*?data-open-count[^>]*>(\\d+)<`));
            assert.equal(shown, String(count), `${file}: ${page}`);
        }
    }
});

test("메뉴의 모집 중 수는 목록 위의 수와 같다", () => {
    for (const [page, re] of [["hackathon", /접수 중 (\d+)/], ["bootcamp", /모집 중 (\d+)/]]) {
        const html = read(`${page}.html`);
        const summary = pick(html, new RegExp(`id="${page}-summary"[^>]*>([\\s\\S]*?)</p>`));
        assert.equal(pick(summary, re), String(site.getOpenItems(page).length), page);
    }
});

test("데이터와 화면 코드를 빠짐없이 순서대로 불러온다", () => {
    assert.deepEqual(fs.readdirSync(path.join(ROOT, "public/js")).map((f) => `public/js/${f}`).sort(), [...LOGIC_FILES].sort());
    const order = [DATA_FILE, ...LOGIC_FILES].map((f) => `/${f.replace(/^public\//, "")}`);
    for (const file of PAGES) {
        const scripts = [...read(file).matchAll(/<script src="(\/(?:js\/)?[a-z-]+\.js)"><\/script>/g)].map((m) => m[1]);
        if (scripts.includes("/script.js")) assert.deepEqual(scripts, order, file);
        for (const src of scripts) assert.ok(opens(src), `${file}: ${src}`);
    }
});

test("canonical 주소를 열면 그 파일이 나온다", () => {
    for (const file of PAGES) {
        const canonical = canonicalOf(read(file));
        if (canonical) assert.equal(fileFor(new URL(canonical).pathname), file);
    }
});

test("사이트 안 링크와 파일 주소가 모두 열린다", () => {
    for (const file of PAGES) {
        const html = read(file).replace(/<script[\s\S]*?<\/script>/g, "");
        for (const [, href] of html.matchAll(/\s(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
            assert.ok(opens(decodeURI(href.split(/[?#]/)[0])), `${file}: ${href}`);
        }
        assert.doesNotMatch(html, /\s(?:href|src)="(?!https?:|\/|#|mailto:|data:|javascript:)[^"]+"/, `${file}: 상대 주소`);
    }
    for (const { source, destination } of redirects) {
        const names = (/\(([^)]*)\)/.exec(source) || ["", ""])[1].split("|");
        for (const name of names) assert.ok(opens(destination.replace("$1", name)), `${source} → ${destination}`);
    }
});

test("JSON-LD 는 모두 읽을 수 있다", () => {
    for (const file of PAGES) {
        for (const [, json] of read(file).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => JSON.parse(json), file);
    }
});

test("항목마다 상세 페이지가 있고 사이트맵과 목록에 들어 있다", () => {
    const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
    assert.equal(new Set(locs).size, locs.length, "사이트맵에 겹치는 주소가 있습니다");
    for (const page of ITEM_DIRS) {
        const list = read(page === "club" ? "index.html" : `${page}.html`);
        for (const key of Object.keys(site.getDetailSource(page))) {
            const pathname = site.getItemPath(page, key);
            assert.ok(locs.includes(SITE + pathname), pathname);
            assert.equal(canonicalOf(read(fileFor(pathname))), SITE + pathname);
            assert.ok(list.includes(`href="${pathname}"`), `목록에 ${pathname} 가 없습니다`);
        }
    }
    for (const loc of locs) assert.ok(opens(new URL(loc).pathname), loc);
});

test("데이터 글자가 상세 페이지에 그대로 나온다", () => {
    // 상금의 $1,000 같은 글자가 빌드에서 바뀌지 않는지
    for (const page of ITEM_DIRS) {
        for (const [key, item] of Object.entries(site.getDetailSource(page))) {
            if (/\$\d/.test(item.prizeAmount || "")) assert.ok(read(fileFor(site.getItemPath(page, key))).includes(item.prizeAmount), `${key}: ${item.prizeAmount}`);
        }
    }
});

test("행사 구조화 데이터의 접수 상태와 참가비가 데이터와 맞는다", () => {
    // 마감 시각이 없으면 한국 시간으로 그날 끝까지
    const closesAt = (v) => Date.parse(v.includes("T") ? v : `${v}T23:59:59+09:00`);
    const opensAt = (v) => Date.parse(v.includes("T") ? v : `${v}T00:00:00+09:00`);
    const now = Date.now();
    let checked = 0;
    for (const file of PAGES.filter((f) => /^(hackathon|bootcamp)\//.test(f))) {
        const json = pick(read(file), /<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
        const event = json && (JSON.parse(json)["@graph"] || []).find((x) => /Event$/.test(x["@type"]));
        if (!event) continue;
        // 구글의 행사 필수 항목: 이름, 시작일, 실제 장소와 주소
        assert.ok(event.name && event.startDate, `${file}: startDate`);
        assert.equal(event.location?.["@type"], "Place", `${file}: location`);
        assert.ok(event.location.name && event.location.address.streetAddress, `${file}: address`);
        assert.doesNotMatch(event.location.name, /온라인|추후|미정/, `${file}: location`);
        if (event.organizer) assert.ok(event.organizer.name, `${file}: organizer`);
        const offer = event.offers;
        if (!offer) continue;
        checked++;
        const closed = Boolean(offer.validThrough) && closesAt(offer.validThrough) < now;
        const upcoming = !closed && Boolean(offer.validFrom) && opensAt(offer.validFrom) > now;
        const expected = closed ? "https://schema.org/SoldOut" : upcoming ? undefined : "https://schema.org/InStock";
        assert.equal(offer.availability, expected, `${file}: availability`);
        assert.equal(offer.price === undefined, offer.priceCurrency === undefined, `${file}: priceCurrency`);
        if (offer.price !== undefined) assert.ok(Number.isFinite(offer.price) && offer.price >= 0, `${file}: price`);
    }
    assert.ok(checked > 0);
});

test("월별 해커톤 페이지의 위쪽 목록에는 그 연도의 대회만 있고, 작년 대회는 올해 대회가 없는 달에만 있다", () => {
    for (let m = 1; m <= 12; m++) {
        const file = `monthly/hackathon-${String(m).padStart(2, "0")}.html`;
        const html = read(file);
        const year = pick(html, /<h1[^>]*>(\d{4})년 /);
        assert.match(pick(html, /<title>([^<]+)</), new RegExp(`^${year}년 ${m}월 `), file);
        const section = (id) => pick(html, new RegExp(`<section[^>]*aria-labelledby="${id}"[^>]*>([\\s\\S]*?)</section>`)) || "";
        for (const [, end] of section("recruit").matchAll(/data-end="(\d{4})-[^"]*"/g)) assert.ok(end >= year, `${file}: ${end}`);
        if (section("recruit") || section("second")) assert.equal(section("past"), "", `${file}: 작년 대회`);
    }
});

test("월별 페이지의 제목과 다른 달로 가는 링크에는 연도가 있다", () => {
    for (const file of PAGES.filter((f) => /^monthly/.test(f))) {
        const html = read(file);
        assert.match(pick(html, /<title>([^<]+)</), /^\d{4}년 /, file);
        assert.match(pick(html, /<h1[^>]*>([^<]+)</), /^\d{4}년 /, file);
        for (const [, text] of html.matchAll(/<a href="\/monthly\/[^"]*"[^>]*>(?:<span>)?([^<]+)</g)) {
            // 달 버튼("10월")은 앞에 연도가 한 번 나옵니다
            if (!/^\d+월$/.test(text)) assert.match(text, /\d{4}년 /, `${file}: ${text}`);
        }
        if (file !== "monthly.html") assert.match(html, /<nav aria-label="\d{4}년 [^"]*월별 모아보기"[^>]*><span[^>]*>\d{4}년<\/span>/, file);
    }
});

// 한 줄을 넘는 제목은 구글이 자르고 뒤에 사이트 이름을 붙입니다 (getSearchTitleWidth)
test("상세 페이지 제목은 구글 검색 결과 한 줄에 들어가고 h1 은 항목 이름 하나다", () => {
    const { getSearchTitleWidth, DETAIL_TITLE_MAX_PX } = loadSite(["getSearchTitleWidth", "DETAIL_TITLE_MAX_PX"]);
    for (const file of PAGES.filter((f) => /^(hackathon|bootcamp|club)\//.test(f))) {
        const html = read(file);
        if (!html.includes('id="item-panel-title"')) continue;
        const title = pick(html, /<title>([^<]+)</).replace(/&#39;/g, "'").replace(/&amp;/g, "&");
        // 이름만으로 한 줄을 넘는 항목은 이름과 연도만 남습니다
        if (title.includes(" · ")) assert.ok(getSearchTitleWidth(title) <= DETAIL_TITLE_MAX_PX, `${file}: ${title}`);
        assert.equal(html.match(/<h1[ >]/g).length, 1, `${file}: h1`);
    }
});
