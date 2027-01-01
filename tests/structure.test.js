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
    const direct = /(?<![.\w'"/`])(Hackathon|Bootcamp|Club|ItemDetails|BootcampInfo|HackathonPastWinners|HackathonPosters|HackathonFood|ClubLinks|SidebarBanners)\b(?=\s*[\[.),;?:])/;
    for (const file of LOGIC_FILES.filter((f) => f !== "public/js/store.js")) {
        withoutComments(read(file)).split("\n").forEach((line, i) => assert.doesNotMatch(line, direct, `${file}:${i + 1}`));
    }
});

test("날짜와 필터 계산은 화면을 읽지 않는다", () => {
    for (const file of ["store", "filters", "format"].map((name) => `public/js/${name}.js`)) assert.doesNotMatch(withoutComments(read(file)), /\b(document|window|localStorage)\b/, file);
});
