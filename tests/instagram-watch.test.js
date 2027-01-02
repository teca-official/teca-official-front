// 인스타그램 감지가 멈춘 것을 '감지 0건'과 구분하는지 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { ROOT } = require("../scripts/lib/site.js");

// 인스타그램 대신 answer(부른 순서) 가 돌려준 값을 주고 스크립트를 실행합니다
function runWatch(answer) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "teca-ig-"));
    const fake = path.join(dir, "fake.js"), output = path.join(dir, "output"), report = path.join(dir, "report.md");
    fs.writeFileSync(fake, `let n = 0; globalThis.fetch = async () => ({ json: async () => (${answer})(n++) });`);
    const run = spawnSync(process.execPath, ["--require", fake, "scripts/check-instagram-posts.js", "--out", report], { cwd: ROOT, encoding: "utf8", env: { ...process.env, IG_ACCESS_TOKEN: "t", IG_USER_ID: "1", GITHUB_OUTPUT: output } });
    return { status: run.status, log: run.stderr, output: fs.readFileSync(output, "utf8"), report: fs.readFileSync(report, "utf8") };
}
const expired = `{ error: { code: 190, message: "Session has expired" } }`;
const empty = `{ business_discovery: { media: { data: [] } } }`;

test("모든 계정을 못 읽으면 멈춤으로 알리고 이유를 남긴다", () => {
    const { status, log, output, report } = runWatch(`() => (${expired})`);
    assert.equal(status, 0); // 실패 처리는 이슈를 연 뒤 워크플로가 함
    assert.match(output, /^broken=true$/m);
    assert.match(log, /조회 불가: 190: Session has expired/);
    assert.match(report, /감지가 멈췄습니다/);
    assert.doesNotMatch(report, /공고로 보이는 게시물이 없습니다/);
});

test("일부만 못 읽거나 새 게시물이 없는 것은 멈춤이 아니다", () => {
    assert.match(runWatch(`() => (${empty})`).output, /^hits=0\nbroken=false$/m);
    assert.match(runWatch(`(n) => n ? (${expired}) : (${empty})`).output, /^broken=false$/m);
});
