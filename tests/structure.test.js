// 코드가 역할대로 나뉘어 있는지 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { ROOT, DATA_FILE, LOGIC_FILES } = require("../scripts/lib/site.js");

const read = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const withoutComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");

test("script.js 에는 데이터만 있다", () => {
    assert.doesNotMatch(withoutComments(read(DATA_FILE)), /^(async )?function |=>|\bdocument\.|\bwindow\./m);
});

test("데이터 객체는 public/js/store.js 만 직접 읽는다", () => {
    const direct = /(?<![.\w'"/`])(Hackathon|Bootcamp|Club|ItemDetails|BootcampInfo|HackathonPastWinners|HackathonPosters|LogoImages|HackathonFood|ClubLinks|SidebarBanners)\b(?=\s*[\[.),;?:])/;
    for (const file of LOGIC_FILES.filter((f) => f !== "public/js/store.js")) {
        withoutComments(read(file)).split("\n").forEach((line, i) => assert.doesNotMatch(line, direct, `${file}:${i + 1}`));
    }
});

test("날짜와 필터 계산은 화면을 읽지 않는다", () => {
    for (const file of ["store", "filters", "format"].map((name) => `public/js/${name}.js`)) assert.doesNotMatch(withoutComments(read(file)), /\b(document|window|localStorage)\b/, file);
});

test("GA 이벤트 값에 유입 경로로 읽히는 이름을 쓰지 않는다", () => {
    const filesIn = (dir) => fs.readdirSync(path.join(ROOT, dir), { recursive: true }).map((f) => path.join(dir, f)).filter((f) => /\.(js|astro)$/.test(f));
    const reserved = /(^|[{,]\s*)(source|medium|campaign|term|content|campaign_\w+|source_platform|creative_format|marketing_tactic|gclid|dclid|srsltid)\s*(?=[:,}]|$)/;
    let events = 0;
    for (const file of [...filesIn("public"), ...filesIn("src")]) {
        const source = withoutComments(read(file));
        for (const call of source.matchAll(/(?:trackEvent|_firebaseLogEvent|setDefaultEventParameters)\(/g)) {
            // 괄호가 닫히는 곳까지가 이벤트 하나
            let end = call.index + call[0].length;
            for (let depth = 1; depth && end < source.length; end++) depth += { "(": 1, ")": -1 }[source[end]] || 0;
            const args = source.slice(call.index, end);
            if (args.includes("{")) events++;
            assert.doesNotMatch(args.slice(args.indexOf("{")), reserved, `${file}: ${args}`);
        }
    }
    assert.ok(events > 20, `이벤트를 ${events}개만 찾음`);
});
