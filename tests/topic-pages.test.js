// 조건별 페이지(/hackathon/game 등)에 그 조건의 대회만 들어 있는지 검사합니다. 먼저 npm run build 가 필요합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { ROOT, loadSite } = require("../scripts/lib/site.js");

const { Hackathon, Theme, getItemPath } = loadSite(["Hackathon", "Theme", "getItemPath"]);
const read = (file) => fs.readFileSync(path.join(ROOT, "dist", file), "utf8");

for (const [slug, theme] of [["game", Theme.GAME], ["robot", Theme.ROBOT]]) {
    test(`/hackathon/${slug}: ${theme} 대회만 있고 분야 버튼이 눌려 있다`, () => {
        const html = read(`hackathon/${slug}.html`);
        const list = /id="club-list"[^>]*>([\s\S]*?)<\/tbody>/.exec(html)[1];
        const shown = [...list.matchAll(/href="(\/hackathon\/[a-z0-9-]+)"/g)].map((m) => m[1]).sort();
        const expected = Object.entries(Hackathon).filter(([, item]) => (item.themes || []).includes(theme)).map(([key]) => getItemPath("hackathon", key)).sort();
        assert.deepEqual(shown, expected);
        const pressed = [...html.matchAll(/data-theme-chip="([^"]+)" aria-pressed="true"/g)].map((m) => m[1]);
        assert.deepEqual(pressed, [theme]);
        assert.ok(read("hackathon.html").includes(`href="/hackathon/${slug}"`));
    });
}

test("/hackathon/winter: 접수 중인 대회가 마감한 대회보다 먼저 나오고 1월·2월 모아보기로 이어진다", () => {
    const html = read("hackathon/winter.html");
    const list = /id="club-list"[^>]*>([\s\S]*?)<\/tbody>/.exec(html)[1];
    const closed = [...list.matchAll(/<tr class="([^"]*)"/g)].map((m) => m[1].includes("opacity-60"));
    assert.ok(closed.length > 0);
    assert.deepEqual(closed, [...closed].sort((a, b) => a - b));
    for (const month of ["01", "02"]) {
        assert.ok(html.includes(`href="/monthly/hackathon-${month}"`), month);
        assert.ok(read(`monthly/hackathon-${month}.html`).includes('href="/hackathon/winter"'), month);
    }
    assert.ok(read("hackathon.html").includes('href="/hackathon/winter"'));
});
