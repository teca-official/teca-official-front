// script.js 데이터가 페이지 주소와 화면이 기대하는 모양인지 검사합니다. 실행: node --test tests/*.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadSite } = require("../scripts/lib/site.js");

const site = loadSite(["Hackathon", "Bootcamp", "Club", "BootcampInfo", "ItemDetails", "HackathonPastWinners", "HackathonFood", "FoodGrade", "getFoodGrade", "getHackathonFood", "renderItemDetailInner", "getItemSlug", "getRecruitStatus", "sortHackathonsByStatus", "prizeToManwon"]);
const SOURCES = { hackathon: site.Hackathon, bootcamp: site.Bootcamp, club: site.Club };
// 고정 주소 페이지·등록 폼이 쓰는 주소라 항목 키로 쓰면 안 되는 말
const RESERVED = { hackathon: ["ai", "ai-contest", "game", "robot", "winter", "submit"], bootcamp: ["ai", "free", "government-funded", "submit"], club: ["submit"] };

for (const [page, source] of Object.entries(SOURCES)) {
    test(`${page}: 항목마다 화면에 필요한 값이 있다`, () => {
        for (const [key, item] of Object.entries(source)) {
            assert.match(key, /^[A-Z][A-Z0-9_]*$/, key);
            for (const field of ["name", "description", "recruitStart", "recruitEnd"]) assert.equal(typeof item[field], "string", `${key}.${field}`);
            for (const field of ["activity", "fields"]) assert.ok(Array.isArray(item[field]), `${key}.${field}`);
            assert.ok(item.fields.every((f) => f && f.name && f.class), `${key}: Field 에 없는 분야가 있습니다`);
            if (item.link) assert.match(item.link, /^https?:\/\//, `${key}.link`);
        }
    });

    test(`${page}: 주소가 겹치지 않고 예약된 주소를 쓰지 않는다`, () => {
        const slugs = Object.keys(source).map((key) => site.getItemSlug(key));
        assert.equal(new Set(slugs).size, slugs.length);
        for (const slug of RESERVED[page]) assert.ok(!slugs.includes(slug), slug);
    });
}

test("대회 분야는 Theme 에 있는 것만 2개까지 쓴다", () => {
    const { Theme } = loadSite(["Theme"]);
    const all = Object.values(Theme);
    for (const [key, { themes = [] }] of Object.entries(site.Hackathon)) {
        assert.ok(themes.every((t) => all.includes(t)) && themes.length <= 2 && new Set(themes).size === themes.length, `${key}.themes`);
    }
    for (const t of all) assert.ok(Object.values(site.Hackathon).some((item) => (item.themes || []).includes(t)), `쓰지 않는 분야: ${t}`);
});

test("추가 정보의 키는 모두 실제 항목을 가리킨다", () => {
    for (const [page, details] of Object.entries(site.ItemDetails)) for (const key of Object.keys(details)) assert.ok(SOURCES[page][key], `ItemDetails.${page}.${key}`);
    for (const key of Object.keys(site.BootcampInfo)) assert.ok(site.Bootcamp[key], `BootcampInfo.${key}`);
    for (const key of Object.keys(site.HackathonPastWinners)) assert.ok(site.Hackathon[key], `HackathonPastWinners.${key}`);
});

test("먹거리 정보는 실제 대회를 가리키고 정해진 평가만 쓴다", () => {
    const grades = Object.values(site.FoodGrade);
    const used = new Set();
    for (const [name, food] of Object.entries(site.HackathonFood)) {
        assert.ok(food.official || (food.past && food.years.length && food.reviews.length), `${name}: 주최 안내나 후기가 있어야 합니다`);
        for (const key of food.hackathons) {
            assert.ok(site.Hackathon[key], `HackathonFood.${name}: ${key}`);
            assert.ok(!used.has(key), `${key} 가 두 번 들어 있습니다`);
            used.add(key);
        }
        const urls = (food.reviews || []).map((r) => r.url);
        assert.equal(new Set(urls).size, urls.length, `${name}: 같은 후기가 두 번 들어 있습니다`);
        for (const r of food.reviews || []) {
            assert.match(r.url, /^https:\/\//, name);
            assert.ok(r.edition && (r.meal || r.snack), `${name}: ${r.url}`);
            for (const g of [r.meal, r.snack].filter(Boolean)) assert.ok(grades.includes(g), `${name}: ${g}`);
        }
    }
});

test("먹거리 평가는 후기가 3편 이상일 때만 나온다", () => {
    const { GOOD, OK, BAD } = site.FoodGrade;
    const grade = (...list) => site.getFoodGrade(list).grade;
    assert.equal(grade(GOOD, GOOD), "");
    assert.equal(grade(GOOD, undefined, GOOD), ""); // 평가가 없는 후기는 세지 않음
    assert.equal(grade(GOOD, GOOD, GOOD), GOOD);
    assert.equal(grade(GOOD, OK, OK), OK);
    assert.equal(grade(GOOD, BAD, BAD), BAD);
});

test("상세 화면에 먹거리가 나오고, 정보가 없는 대회에는 나오지 않는다", () => {
    for (const key of Object.keys(site.Hackathon)) {
        const { body } = site.renderItemDetailInner("hackathon", key, null);
        const food = site.getHackathonFood(key);
        assert.equal(body.includes(">먹거리</dt>"), Boolean(food), key);
        assert.equal(body.includes("지난 대회 먹거리"), Boolean(food && food.reviews.length), key);
    }
});

test("접수 상태는 시작·마감 시각을 기준으로 나뉜다", () => {
    const item = { recruitStart: "1월 7일 2027", recruitEnd: "1월 20일 2027 18:00" };
    const at = (...args) => site.getRecruitStatus(item, new Date(...args));
    assert.equal(at(2027, 0, 6, 23, 59), "upcoming");
    assert.equal(at(2027, 0, 7, 0, 0), "open");
    assert.equal(at(2027, 0, 20, 17, 59), "open");
    assert.equal(at(2027, 0, 20, 18, 1), "closed");
    assert.equal(site.getRecruitStatus({ ...item, recruitEnd: "1월 20일 2027" }, new Date(2027, 0, 20, 23, 0)), "open"); // 시각이 없으면 그날 끝까지
});

test("주최 기관은 실제 항목을 한 번씩만 가리키고 공식 홈페이지 주소를 쓴다", () => {
    const { EventHosts } = loadSite(["EventHosts"]);
    const { isAggregator } = require("../scripts/lib/hackathon-submission.js");
    const keys = EventHosts.flatMap((host) => host.items);
    assert.equal(new Set(keys).size, keys.length);
    for (const key of keys) assert.ok(site.Hackathon[key] || site.Bootcamp[key], `EventHosts: ${key}`);
    for (const { name, url } of EventHosts) {
        assert.ok(name, url);
        assert.match(url, /^https:\/\//, name);
        assert.ok(!isAggregator(url), `${name}: 모음 사이트`);
    }
});

test("행사 장소는 실제 항목을 가리키고 온라인·미정 문구가 없다", () => {
    const { EventPlaces } = loadSite(["EventPlaces"]);
    for (const [key, place] of Object.entries(EventPlaces)) {
        assert.ok(site.Hackathon[key] || site.Bootcamp[key], `EventPlaces: ${key}`);
        assert.doesNotMatch(place, /온라인|미정|추후|별도/, key);
    }
});

test("대회 목록은 접수 중, 접수 예정, 마감 순서다", () => {
    const now = new Date(2027, 0, 5);
    const order = { open: 0, upcoming: 1, closed: 2 };
    const ranks = site.sortHackathonsByStatus(Object.values(site.Hackathon), now).map((item) => order[site.getRecruitStatus(item, now)]);
    assert.deepEqual(ranks, [...ranks].sort());
});

test("상금 글자를 만원 단위로 바꾼다", () => {
    assert.equal(site.prizeToManwon("4,000만원"), 4000);
    assert.equal(site.prizeToManwon("약 1억원"), 10000);
    assert.equal(site.prizeToManwon("$30,000"), 4200);
    assert.equal(site.prizeToManwon(""), 0);
});

test("대회와 부트캠프에는 추가한 날이 있고 최근 7일만 새 항목으로 센다", () => {
    for (const page of ["hackathon", "bootcamp"]) {
        for (const [key, item] of Object.entries(SOURCES[page])) assert.match(item.addedAt || "", /^\d{4}-\d{2}-\d{2}$/, `${key}.addedAt`);
    }
    const { isNewItem } = loadSite(["isNewItem"]);
    const isNew = (day) => isNewItem({ addedAt: day }, new Date("2027-01-08T00:30:00+09:00"));
    assert.deepEqual(["2027-01-01", "2027-01-02", "2027-01-08", "2027-01-09"].map(isNew), [false, true, true, false]);
});

test("모집 중 수는 시작하거나 마감한 때에 맞춰 바뀐다", () => {
    const { getOpenItems } = loadSite(["getOpenItems"]);
    for (const page of ["hackathon", "bootcamp"]) {
        const dated = Object.entries(SOURCES[page]).find(([, item]) => /^\d+월 \d+일 \d{4}$/.test(item.recruitStart) && /^\d+월 \d+일 \d{4}$/.test(item.recruitEnd));
        const [key, item] = dated;
        const day = (str, plus, ...time) => { const [m, d, y] = str.match(/\d+/g).map(Number); return new Date(y, m - 1, d + plus, ...time); };
        const isOpen = (now) => getOpenItems(page, now).some((x) => x.name === item.name);
        assert.deepEqual([day(item.recruitStart, -1, 23, 59), day(item.recruitStart, 0, 0, 0), day(item.recruitEnd, 0, 23, 59), day(item.recruitEnd, 1, 0, 0)].map(isOpen), [false, true, true, false], key);
    }
});

test("동아리 모집 중 수는 같은 동아리를 한 번만, 지난 일정은 빼고 센다", () => {
    const { getOpenItems } = loadSite(["getOpenItems"]);
    for (let day = 0; day < 365; day += 5) {
        const now = new Date(2026, 1, 1 + day, 12);
        const open = getOpenItems("club", now);
        const names = open.map((club) => club.name.replace(/\s*\([^)]*\)\s*$/, ""));
        assert.equal(new Set(names).size, names.length, names.join());
        for (const club of open) assert.equal(site.getRecruitStatus(club, now), "open", club.name);
    }
});
