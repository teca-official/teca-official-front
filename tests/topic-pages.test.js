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
