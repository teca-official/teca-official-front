// 등록 폼으로 들어온 값이 이슈를 거쳐 script.js 데이터로 들어가는지 검사합니다.
const test = require("node:test");
const assert = require("node:assert/strict");
const hackathon = require("../scripts/lib/hackathon-submission.js");
const listing = require("../scripts/lib/listing-submission.js");
const { readDataSource, createSiteContext } = require("../scripts/lib/site.js");

const today = "2027-01-01";
const common = { link: "https://example.com/apply", description: "테스트로 넣어 보는 소개 글이에요.", recruitStart: "2027-02-01", recruitEnd: "2027-03-01", recruitEndTime: "18:00", eligibility: ["대학생"], fields: ["WEB", "AI"] };
const load = (source, code) => createSiteContext({ dataSource: source }).run(code);

test("대회 등록", () => {
    const sub = hackathon.normalizeSubmission({ ...common, slug: "zz-test-hack", name: "테스트 해커톤", organizer: "테스트 주최", eventStart: "2027-03-10" }, { today });
    const again = hackathon.normalizeSubmission(hackathon.decodeFromIssue(hackathon.issueBody(sub)), { today });
    const source = hackathon.applyToScript(readDataSource(), again, { today, issueNumber: 1 });
    const item = load(source, "Hackathon.ZZ_TEST_HACK");
    assert.equal(item.name, "테스트 해커톤");
    assert.equal(item.recruitEnd, "3월 1일 2027 18:00");
    assert.equal(load(source, "ItemDetails.hackathon.ZZ_TEST_HACK").organizer, "테스트 주최");
});

for (const [kind, object, extra] of [["bootcamp", "Bootcamp", { cost: ["무료"], organizer: "테스트 기관" }], ["club", "Club", {}]]) {
    test(`${listing.KINDS[kind].noun} 등록`, () => {
        const input = { ...common, ...extra, slug: "zz-test-item", name: "테스트 항목", activityStart: "2027-03-10", activityEnd: "2027-06-30" };
        const sub = listing.normalizeSubmission(kind, input, { today });
        const again = listing.normalizeSubmission(kind, listing.decodeFromIssue(listing.issueBody(sub)), { today });
        const item = load(listing.applyToScript(readDataSource(), again, { today, issueNumber: 1 }), `${object}.ZZ_TEST_ITEM`);
        assert.equal(item.name, "테스트 항목");
        assert.deepEqual([...item.activity], ["3월", "4월", "5월", "6월"]);
        assert.equal(item.addedAt, kind === "bootcamp" ? today : undefined);
    });
}

test("이미 있는 주소와 모음 사이트 링크는 받지 않는다", () => {
    const input = { ...common, slug: "umc-1", name: "테스트 동아리", activityStart: "2027-03-10", activityEnd: "2027-06-30" };
    assert.throws(() => listing.applyToScript(readDataSource(), listing.normalizeSubmission("club", input, { today }), {}), listing.SubmissionError);
    assert.throws(() => listing.normalizeSubmission("club", { ...input, link: "https://linkareer.com/activity/1" }, { today }), listing.SubmissionError);
});

test("오늘은 한국 시간 기준이다 (오전 9시 전에도 어제가 아님)", () => {
    assert.equal(hackathon.todayInKorea(Date.parse("2027-01-05T00:10:00+09:00")), "2027-01-05");
    assert.equal(hackathon.todayInKorea(Date.parse("2027-01-05T23:50:00+09:00")), "2027-01-05");
});
