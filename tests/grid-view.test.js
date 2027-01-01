// 해커톤 그리드 보기: 포스터 파일과 데이터가 맞는지, 사진이 없을 때도 이름이 나오는지 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { ROOT, loadSite } = require("../scripts/lib/site.js");

const site = loadSite(["getItemMap", "getPosterKeys", "getItemSlug", "getHackathonPoster", "getGridCardHtml"], { window: { isHackathonPage: true } });
const hackathons = site.getItemMap("hackathon");
const now = new Date(2027, 0, 2);

test("포스터 목록과 public/posters 의 파일이 같다", () => {
    const files = fs.readdirSync(path.join(ROOT, "public/posters")).sort();
    const keys = [...site.getPosterKeys()];
    for (const key of keys) assert.ok(hackathons[key], `${key}: 없는 대회`);
    assert.deepEqual(keys.map((key) => `${site.getItemSlug(key)}.webp`).sort(), files);
});

test("포스터 파일은 휴대폰에서 가볍다 (100KB 이하)", () => {
    for (const key of site.getPosterKeys()) {
        const { size } = fs.statSync(path.join(ROOT, "public/posters", `${site.getItemSlug(key)}.webp`));
        assert.ok(size <= 100 * 1024, `${key}: ${size}`);
    }
});

test("대회마다 카드에 상세 링크와 사진 또는 이름 칸이 있다", () => {
    for (const [key, club] of Object.entries(hackathons)) {
        const html = site.getGridCardHtml(club, now, false);
        assert.ok(html.includes(`href="/hackathon/${site.getItemSlug(key)}"`), key);
        assert.doesNotMatch(html, /undefined|\[object Object\]/, key);
        // 줄여 둔 포스터가 있으면 바로 사진, 공식 주소의 사진은 뜰 때까지 이름 칸, 사진이 없으면 이름 칸만
        const poster = site.getHackathonPoster(club);
        const nameHidden = /class="hidden [^"]*" data-poster-name/.test(html);
        assert.equal(nameHidden, !!(poster && poster.ready), key);
        assert.equal((html.match(/<img /g) || []).length, !poster ? 0 : poster.ready ? 1 : 2, key);
        assert.equal((html.match(/onload="showPosterImage\(this\)" class="opacity-0 /g) || []).length, poster && !poster.ready ? 2 : 0, key);
    }
});
