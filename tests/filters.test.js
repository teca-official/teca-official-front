const test = require("node:test");
const assert = require("node:assert/strict");
const { loadSite } = require("../scripts/lib/site.js");

const { filterItems, sortItems, Field, Eligibility } = loadSite(["filterItems", "sortItems", "Field", "Eligibility"]);
const now = new Date(2027, 0, 10);
const names = (items) => [...items].map((item) => item.name).join(" ");
const set = (...values) => new Set(values);

const HACKS = [
    { name: "가", description: "AI 대회", fields: [Field.AI], prize: ["상금"], prizeAmount: "500만원", mode: "온라인", recruitStart: "1월 5일 2027", recruitEnd: "2월 3일 2027", dots: "🌕" },
    { name: "나", description: "웹 대회", fields: [Field.WEB], prize: ["채용"], prizeAmount: "2,000만원", mode: "온·오프라인", recruitStart: "3월 1일 2027", recruitEnd: "3월 9일 2027", dots: "🌕🌗" },
    { name: "다", description: "지난 대회", fields: [Field.WEB, Field.AI], prize: ["상금", "채용"], mode: "오프라인", recruitStart: "1월 1일 2026", recruitEnd: "1월 9일 2026", dots: "🌗" },
];
const hack = (query) => names(filterItems(HACKS, { page: "hackathon", now, ...query }));

test("대회: 상태, 검색, 관심 저장", () => {
    assert.equal(hack({}), "가 나 다");
    assert.equal(hack({ status: "open" }), "가");
    assert.equal(hack({ status: "upcoming" }), "나");
    assert.equal(hack({ status: "closed" }), "다");
    assert.equal(hack({ status: "saved", isSaved: (item) => item.name === "다" }), "다");
    assert.equal(hack({ search: "WEB" }), "나 다");
});

test("대회: 고른 값끼리는 하나라도, 필터끼리는 모두 맞아야 한다", () => {
    assert.equal(hack({ filters: { eligibility: set("상금") } }), "가 다");
    assert.equal(hack({ filters: { eligibility: set("상금"), mode: set("오프라인") } }), "다");
    assert.equal(hack({ filters: { mode: set("온라인") } }), "가 나"); // 온·오프라인은 둘 다에 포함
    assert.equal(hack({ filters: { prizeSize: set("1,000만원 이상") } }), "나");
    assert.equal(hack({ filters: { eligibility: set(), mode: set() } }), "가 나 다");
});

test("대회: 분야로 거르고 검색하며, 분야가 없는 대회는 빠진다", () => {
    const items = [{ ...HACKS[0], themes: ["게임", "창업"] }, { ...HACKS[1], themes: ["금융"] }, HACKS[2]];
    const themed = (query) => names(filterItems(items, { page: "hackathon", now, ...query }));
    assert.equal(themed({ filters: { themes: set("게임") } }), "가");
    assert.equal(themed({ filters: { themes: set("게임", "금융") } }), "가 나");
    assert.equal(themed({ filters: { themes: set("게임", "금융"), fields: set("AI") } }), "가");
    assert.equal(themed({ search: "금융" }), "나");
});

test("대회: 기간 페이지는 접수가 걸치거나 그 기간에 열리는 대회만 모은다", () => {
    const season = { from: "2027-01-01", to: "2027-02-28" };
    const at = (recruitStart, recruitEnd, activity) => filterItems([{ ...HACKS[0], recruitStart, recruitEnd, activity }], { page: "hackathon", now, season }).length;
    assert.equal(at("12월 1일 2026", "1월 1일 2027", []), 1); // 접수 마감이 방학 첫날
    assert.equal(at("2월 28일 2027", "3월 9일 2027", ["4월"]), 1); // 접수 시작이 방학 마지막 날
    assert.equal(at("5월 1일 2026", "11월 1일 2026", ["1월"]), 1); // 접수는 끝났지만 2027년 1월에 열림
    assert.equal(at("1월 7일 2026", "1월 23일 2026", ["1월"]), 0); // 2026년 1월에 열린 대회
    assert.equal(at("11월 1일 2026", "11월 9일 2026", ["12월"]), 0);
    assert.equal(at("3월 1일 2027", "3월 9일 2027", ["3월"]), 0);
});

test("대회: 모집 시기는 접수 기간이 걸친 달이고 마감한 대회는 뺀다", () => {
    assert.equal(hack({ filters: { months: set("1월") } }), "가");
    assert.equal(hack({ filters: { months: set("2월", "3월") } }), "가 나");
});

test("동아리: 신청 자격과 분기", () => {
    const clubs = [
        { name: "가", description: "", fields: [Field.IOS], eligibility: [Eligibility.SINCHON], recruitStart: "2월 1일 2026", recruitEnd: "2월 9일 2026", dots: "🌕" },
        { name: "나", description: "", fields: [Field.IOS], eligibility: [Eligibility.WORKER], recruitStart: "8월 1일 2026", recruitEnd: "8월 9일 2026", dots: "🌕🌕" },
    ];
    const club = (filters) => names(filterItems(clubs, { page: "club", filters, now }));
    assert.equal(club({ eligibility: set("대학생") }), "가");
    assert.equal(club({ eligibility: set("대학생", "현직자") }), "가 나");
    assert.equal(club({ months: set("7~9월") }), "나");
    assert.equal(club({ tiers: set("🌕") }), "가");
});

test("정렬: 받은 배열은 그대로 두고 같은 값은 받은 순서를 지킨다", () => {
    assert.equal(names(sortItems(HACKS, "default")), "가 나 다");
    assert.equal(names(sortItems(HACKS, "prize")), "나 가 다");
    assert.equal(names(sortItems(HACKS, "desc")), "나 가 다");
    assert.equal(names(sortItems(HACKS, "asc")), "다 가 나");
    assert.equal(names(HACKS), "가 나 다");
});

test("부트캠프: 교육 시작 빠른 순은 한국 시간의 오늘 이후가 앞이고, 오전 9시 전에도 같다", () => {
    const { sortItems: sort, getItems, getBootcampInfo } = loadSite(["sortItems", "getItems", "getBootcampInfo"]);
    const starts = (now) => sort(getItems("bootcamp"), "eduStart", now).map((item) => getBootcampInfo(item).eduStart);
    // 데이터에 있는 시작일 하루를 골라, 그 다음 날 아침 8시와 낮 12시를 비교합니다
    const day = starts(new Date(0)).find(Boolean);
    const next = new Date(Date.parse(`${day}T08:00:00+09:00`) + 86400000);
    assert.ok(starts(new Date(`${day}T08:00:00+09:00`))[0] === day);
    assert.notEqual(starts(next)[0], day);
    assert.deepEqual([...starts(next)], [...starts(new Date(+next + 4 * 3600000))]);
});
