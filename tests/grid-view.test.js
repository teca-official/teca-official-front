// 그리드 보기: 포스터·로고 파일과 데이터가 맞는지, 사진이 없을 때도 이름이 나오는지 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { ROOT, loadSite } = require("../scripts/lib/site.js");

const site = loadSite(["getItemMap", "getPosterKeys", "getLogoMap", "getItemSlug", "getItemRef", "getGridImage", "getGridCardHtml"]);
const hackathons = site.getItemMap("hackathon");
const now = new Date(2027, 0, 2);

const KINDS = ["hackathon", "bootcamp", "club"];
// 그 목록에 나오는 항목 (마케팅 동아리처럼 상세 페이지가 없는 곳은 목록에 없음)
const listed = (kind) => Object.entries(site.getItemMap(kind)).filter(([, item]) => site.getItemRef(item));
const assertLight = (file) => {
    const { size } = fs.statSync(path.join(ROOT, "public", file));
    assert.ok(size <= 100 * 1024, `${file}: ${size}`);
};

test("포스터 목록과 public/posters 의 파일이 같다", () => {
    const files = fs.readdirSync(path.join(ROOT, "public/posters")).sort();
    const keys = [...site.getPosterKeys()];
    for (const key of keys) assert.ok(hackathons[key], `${key}: 없는 대회`);
    assert.deepEqual(keys.map((key) => `${site.getItemSlug(key)}.webp`).sort(), files);
});

test("로고 목록과 public/logos 의 파일이 같고, 항목마다 로고가 하나다", () => {
    const files = fs.readdirSync(path.join(ROOT, "public/logos")).sort();
    const names = [];
    for (const kind of ["bootcamp", "club"]) {
        const seen = new Set();
        for (const [name, keys] of Object.entries(site.getLogoMap(kind))) {
            names.push(`${name}.webp`);
            for (const key of keys) {
                assert.ok(site.getItemMap(kind)[key], `${key}: 없는 항목`);
                assert.ok(!seen.has(key), `${key}: 로고가 둘`);
                seen.add(key);
            }
        }
    }
    assert.deepEqual(names.sort(), files);
});

test("사진 파일은 휴대폰에서 가볍다 (100KB 이하)", () => {
    for (const dir of ["posters", "logos"]) fs.readdirSync(path.join(ROOT, "public", dir)).forEach((file) => assertLight(`${dir}/${file}`));
});

test("항목마다 카드에 상세 링크와 사진 또는 이름 칸이 있다", () => {
    for (const kind of KINDS) {
        assert.ok(listed(kind).length > 40, kind);
        for (const [key, item] of listed(kind)) {
            const html = site.getGridCardHtml(kind, item, now, false);
            assert.ok(html.includes(`href="/${kind}/${site.getItemSlug(key)}"`), key);
            assert.doesNotMatch(html, /undefined|null|NaN|\[object Object\]/, key);
            // 맞춰 둔 파일이 있으면 바로 사진, 공식 주소의 사진은 뜰 때까지 이름 칸, 사진이 없으면 이름 칸만
            const image = site.getGridImage(kind, item);
            const nameHidden = /class="hidden [^"]*" data-poster-name/.test(html);
            assert.equal(nameHidden, !!(image && image.ready), key);
            assert.equal((html.match(/<img /g) || []).length, !image ? 0 : image.ready ? 1 : 2, key);
            assert.equal((html.match(/onload="showPosterImage\(this\)" class="opacity-0 /g) || []).length, image && !image.ready ? 2 : 0, key);
        }
    }
});

test("해커톤은 세로 칸, 부트캠프와 동아리는 가로 칸이다", () => {
    const first = (kind) => site.getGridCardHtml(kind, listed(kind)[0][1], now, false);
    assert.match(first("hackathon"), /aspect-\[3\/4\]/);
    for (const kind of ["bootcamp", "club"]) assert.match(first(kind), /aspect-\[3\/2\]/);
});

test("모집이 끝난 부트캠프는 흐리게, 동아리는 모집 중·예정일 때만 상태를 붙인다", () => {
    const card = (kind, key, at) => site.getGridCardHtml(kind, site.getItemMap(kind)[key], at, false);
    const later = new Date(2035, 0, 1);
    const [key] = listed("bootcamp").find(([, item]) => /\d{4}/.test(item.recruitEnd || ""));
    assert.match(card("bootcamp", key, later), /opacity-60/);
    assert.match(card("club", "DDD_1", later), /모집 /);
    assert.doesNotMatch(card("club", "DDD_1", later), /opacity-60|마감</);
});

// ItemGrid.astro 의 인라인 스크립트를 그대로 실행해, 처음 열었을 때의 보기를 확인합니다
function openListPage({ kind = "club", width, touch, saved = {} }) {
    const source = fs.readFileSync(path.join(ROOT, "src/components/ItemGrid.astro"), "utf8").match(/<script is:inline>([\s\S]*?)<\/script>/)[1];
    const root = { dataset: { listKind: kind, listView: "list" } };
    const window = { matchMedia: (query) => ({ matches: width <= Number(query.match(/max-width: (\d+)px/)[1]) && (!query.includes("pointer: coarse") || touch) }) };
    const document = { querySelector: (selector) => (selector === "[data-list-view]" ? root : {}) };
    const localStorage = { getItem: (key) => (key in saved ? saved[key] : null) };
    vm.runInNewContext(source, { window, document, localStorage });
    return root.dataset.listView;
}

test("처음에는 PC 는 창 크기와 상관없이 목록, 휴대폰은 그리드다", () => {
    for (const kind of KINDS) {
        for (const width of [1800, 900, 756, 500]) assert.equal(openListPage({ kind, width, touch: false }), "list", `${kind} ${width}`);
        assert.equal(openListPage({ kind, width: 390, touch: true }), "grid", kind);
    }
});

test("직접 고른 보기가 있으면 세 목록 모두 그 보기로 연다", () => {
    for (const kind of KINDS) {
        assert.equal(openListPage({ kind, width: 1800, touch: false, saved: { "teca:list-view": "grid" } }), "grid", kind);
        assert.equal(openListPage({ kind, width: 390, touch: true, saved: { "teca:list-view": "list" } }), "list", kind);
    }
    // 저장하는 쪽(grid-view.js)도 같은 이름을 쓴다
    assert.match(fs.readFileSync(path.join(ROOT, "public/js/grid-view.js"), "utf8"), /setItem\('teca:list-view', view\)/);
});
