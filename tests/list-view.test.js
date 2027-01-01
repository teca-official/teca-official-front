// 해커톤 목록 표에서 칸 폭을 지키려고 나눈 줄바꿈을 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadSite } = require("../scripts/lib/site.js");

const { formatShortDate, getHackathonEndHtml, getHackathonPrizeHtml } = loadSite(["formatShortDate", "getHackathonEndHtml", "getHackathonPrizeHtml"]);
const now = new Date(2027, 0, 1);
const lines = (html) => html.replace(/<span class="block[^>]*>/g, "\n").replace(/<[^>]+>/g, "").trim().split("\n");

test("마감일은 날짜 아래에 시간을 둔다", () => {
    const end = (recruitEnd) => lines(getHackathonEndHtml({ recruitEnd }, now));
    assert.deepEqual(end("1월 4일 2027 07:59"), ["1.04 (월)", "07:59"]);
    assert.deepEqual(end("12월 24일 2026 18:00"), ["2026.12.24 (목)", "18:00"]);
    assert.deepEqual(end("1월 4일 2027 23:59"), ["1.04 (월)"]);
    assert.deepEqual(end("추후 공지"), ["추후 공지"]);
    assert.equal(formatShortDate("1월 4일 2027 07:59", now), "1.04 (월) 07:59"); // 모바일 카드는 한 줄
});

test("더한 상금은 + 앞에서 줄을 바꾼다", () => {
    const prize = (prizeAmount) => lines(getHackathonPrizeHtml({ prizeAmount, prize: [] }));
    assert.deepEqual(prize("3,200만원 + $1,000"), ["3,200만원", "+ $1,000"]);
    assert.deepEqual(prize("1,000만원"), ["1,000만원"]);
});
