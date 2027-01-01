// 공식 이미지가 안 뜰 때 쓰는 사본(public/item-images/)과 바꿔 보여 주는 코드를 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { createSiteContext, loadSite } = require("../scripts/lib/site.js");
const { IMAGE_DIR, listOfficialImages, makeCopy, renderList } = require("../scripts/store-images.js");

const { StoredImages } = loadSite(["StoredImages"]);

test("사본 목록과 파일이 맞는다", () => {
    const names = Object.values(StoredImages).map(([name]) => name);
    for (const [url, [name, width, height]] of Object.entries(StoredImages)) {
        assert.match(url, /^https:\/\//);
        assert.match(name, /^[0-9a-f]{12}\.webp$/, url);
        assert.ok(width > 0 && height > 0, url);
    }
    assert.deepEqual([...new Set(names)].sort(), fs.readdirSync(IMAGE_DIR).sort());
});

test("상세 페이지와 배너의 공식 이미지를 모두 찾는다", () => {
    const urls = listOfficialImages();
    const site = loadSite(["getSidebarBanners", "getDetailSource", "getItemImages"]);
    const shown = ["hackathon", "bootcamp"].flatMap((page) => site.getSidebarBanners(page).map((b) => b.image));
    shown.push(...Object.values(site.getDetailSource("hackathon")).flatMap((item) => site.getItemImages(item)));
    for (const url of shown) assert.ok(urls.includes(url), url);
    assert.equal(new Set(urls).size, urls.length);
});

test("사본이 있으면 공식 링크를 먼저 쓰고 사본 주소를 같이 적는다", () => {
    const [url, [name, width, height]] = Object.entries(StoredImages)[0];
    const { getOfficialImageAttrs } = loadSite(["getOfficialImageAttrs"]);
    const attrs = getOfficialImageAttrs(url, { withSize: true });
    assert.ok(attrs.includes(`src="${url.replace(/&/g, "&amp;")}"`), attrs);
    assert.ok(attrs.includes(`data-stored-src="/item-images/${name}"`), attrs);
    assert.ok(attrs.includes(`width="${width}" height="${height}"`), attrs);
});

test("사본이 없으면 공식 링크만 쓰고, 못 불러오면 뺀다", () => {
    const { getOfficialImageAttrs } = loadSite(["getOfficialImageAttrs"]);
    const attrs = getOfficialImageAttrs("https://example.com/new.png", { withSize: true });
    assert.ok(attrs.includes('src="https://example.com/new.png"') && attrs.includes('onerror="this.remove()"'), attrs);
    assert.doesNotMatch(attrs, /data-stored-src|width=/);
});

test("얼마 전에 안 뜬 공식 이미지는 기다리지 않고 사본을 바로 쓴다", () => {
    const [url, [name]] = Object.entries(StoredImages)[0];
    const attrsAfter = (days) => {
        const site = createSiteContext();
        site.run(`globalThis.localStorage = { getItem: () => JSON.stringify({ ${JSON.stringify(url)}: Date.now() - ${days} * 86400000 }) }`);
        return site.run(`getOfficialImageAttrs(${JSON.stringify(url)})`);
    };
    assert.ok(attrsAfter(1).startsWith(`src="/item-images/${name}"`));
    assert.ok(attrsAfter(8).includes("data-stored-src"));
});

// 브라우저 없이 <img>·Image·타이머를 흉내 내, 공식 이미지가 언제 사본으로 바뀌는지 봅니다
function createImageScene({ copyLoads = true } = {}) {
    const site = createSiteContext();
    const timers = [];
    const copies = [];
    const store = {};
    const img = {
        attrs: { src: "https://official/a.png" }, dataset: { storedSrc: "/item-images/a.webp" }, style: {},
        complete: false, naturalWidth: 0, isConnected: true, removed: false,
        getAttribute(name) { return this.attrs[name]; },
        set src(value) { this.attrs.src = value; this.complete = true; this.naturalWidth = 960; },
        remove() { this.removed = true; this.isConnected = false; },
    };
    let enterScreen;
    site.run("(fakes) => Object.assign(globalThis, fakes)")({
        setTimeout: (fn, ms) => timers.push({ fn, ms }),
        localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } },
        Image: class { set src(value) { copies.push(this); this.url = value; } },
        IntersectionObserver: class { constructor(fn) { enterScreen = () => fn([{ isIntersecting: true, target: img }]); } observe() {} unobserve() {} },
    });
    site.run("window.IntersectionObserver = IntersectionObserver");
    site.run("watchOfficialImages")({ querySelectorAll: () => [img] });
    return {
        img, timers, copies, store,
        enterScreen: () => enterScreen(),
        officialLoads: () => { img.complete = true; img.naturalWidth = 1200; },
        officialFails: () => { img.complete = true; img.naturalWidth = 0; if (img.onerror) img.onerror(); else site.run("showStoredImage")(img); },
        finishCopy: () => copies.forEach((c) => (copyLoads ? c.onload() : c.onerror())),
    };
}

test("화면에 들어온 뒤 3초 안에 안 뜨면 사본으로 바꾸고 기억한다", () => {
    const scene = createImageScene();
    assert.equal(scene.timers.length, 0, "화면에 들어오기 전에는 시간을 재지 않는다");
    scene.enterScreen();
    assert.deepEqual(scene.timers.map((t) => t.ms), [3000]);
    scene.timers[0].fn();
    assert.equal(scene.img.attrs.src, "https://official/a.png", "사본을 다 받기 전에는 바꾸지 않는다");
    scene.finishCopy();
    assert.equal(scene.img.attrs.src, "/item-images/a.webp");
    assert.ok(JSON.parse(scene.store["teca:image-fallback"])["https://official/a.png"]);
});

test("3초 안에 뜨면 사본을 받지 않는다", () => {
    const scene = createImageScene();
    scene.enterScreen();
    scene.officialLoads();
    scene.timers[0].fn();
    assert.equal(scene.copies.length, 0);
    assert.equal(scene.img.attrs.src, "https://official/a.png");
});

test("사본을 받는 사이에 공식 이미지가 뜨면 그대로 둔다", () => {
    const scene = createImageScene();
    scene.enterScreen();
    scene.timers[0].fn();
    scene.officialLoads();
    scene.finishCopy();
    assert.equal(scene.img.attrs.src, "https://official/a.png");
    assert.deepEqual(scene.store, {});
});

test("오류가 나면 3초를 기다리지 않고 한 번만 바꾼다", () => {
    const scene = createImageScene();
    scene.enterScreen();
    scene.officialFails();
    assert.equal(scene.img.style.visibility, "hidden");
    scene.timers[0].fn();
    assert.equal(scene.copies.length, 1);
    scene.finishCopy();
    assert.equal(scene.img.attrs.src, "/item-images/a.webp");
    assert.equal(scene.img.style.visibility, "");
});

test("사본도 못 받으면 오류 난 사진은 빼고, 아직 받는 중인 공식 이미지는 기다린다", () => {
    const broken = createImageScene({ copyLoads: false });
    broken.officialFails();
    broken.finishCopy();
    assert.ok(broken.img.removed);

    const slow = createImageScene({ copyLoads: false });
    slow.enterScreen();
    slow.timers[0].fn();
    slow.finishCopy();
    assert.ok(!slow.img.removed);
    slow.officialFails();
    assert.ok(slow.img.removed);
});

test("사본은 비율을 지키며 줄인다", async () => {
    const sharp = require("sharp"); // Astro 가 같이 설치합니다
    const original = await sharp({ create: { width: 2400, height: 1200, channels: 3, background: "#123456" } }).png().toBuffer();
    const copy = await makeCopy(original);
    assert.deepEqual([copy.width, copy.height], [960, 480]);
    assert.match(copy.name, /^[0-9a-f]{12}\.webp$/);
    const small = await sharp({ create: { width: 300, height: 200, channels: 3, background: "#123456" } }).png().toBuffer();
    assert.equal((await makeCopy(small)).width, 300);
});

test("목록 파일은 지금 형식 그대로 다시 만들어진다", () => {
    assert.equal(renderList(StoredImages), fs.readFileSync(path.join(__dirname, "..", "public", "js", "stored-images.js"), "utf8"));
});
