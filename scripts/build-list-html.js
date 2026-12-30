#!/usr/bin/env node
/**
 * 해커톤·대회, 부트캠프, IT 동아리 목록을 HTML 에 미리 넣는 스크립트 (자바스크립트를 실행하지 않는 검색 로봇도 읽도록)
 *   hackathon.html, bootcamp.html, index.html(IT 동아리), 고정 주소 페이지(hackathon-ai.html, hackathon-ai-contest.html, bootcamp-government-funded.html, bootcamp-ai.html, bootcamp-free.html)
 *
 * 화면을 그리는 script.js 의 함수를 그대로 실행해 나온 HTML 을 같은 자리(표, 요약 문구, 사이드바)에 넣습니다.
 * 그래서 사람이 보는 목록과 내용·순서가 같고, 브라우저에서는 script.js 가 같은 자리를 다시 그려 최신 상태로 바꿉니다.
 * 눌러도 동작하지 않는 관심 저장 버튼만 뺍니다. 모바일 카드 목록은 표와 내용이 같아서 넣지 않습니다.
 *
 * D-day 와 접수 상태는 날마다 바뀌므로 .github/workflows/llms-txt.yml 이 매일, 그리고 main 의 데이터가 바뀔 때 실행해서 커밋합니다.
 * PR 마다 갱신하면 매일 도는 자동 커밋과 충돌하므로 데이터 수정 PR 에는 이 목록 변경을 넣지 않습니다.
 *
 * 사용법:
 *   node scripts/build-list-html.js             # 갱신
 *   node scripts/build-list-html.js --dry-run   # 파일은 두고 잘 만들어지는지만 확인
 *   node scripts/build-list-html.js --date 2027-01-05   # 다른 날짜 기준 (테스트용)
 */

process.env.TZ = "Asia/Seoul"; // script.js 는 실행 환경의 현지 시각으로 날짜를 계산함

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { SLOT_IDS, findSlot, setSlot } = require("./lib/list-slots.js");

const ROOT = path.join(__dirname, "..");
const PAGES = [
    { file: "hackathon.html", page: "hackathon" },
    { file: "hackathon-ai.html", page: "hackathon" },
    { file: "hackathon-ai-contest.html", page: "hackathon" },
    { file: "bootcamp.html", page: "bootcamp" },
    { file: "bootcamp-government-funded.html", page: "bootcamp" },
    { file: "bootcamp-ai.html", page: "bootcamp" },
    { file: "bootcamp-free.html", page: "bootcamp" },
    { file: "index.html", page: "club" },
];

function referenceTime() {
    const i = process.argv.indexOf("--date");
    if (i < 0) return Date.now();
    const value = process.argv[i + 1] || "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("--date 는 YYYY-MM-DD 로 적어 주세요.");
    return new Date(`${value}T00:10:00+09:00`).getTime();
}

// 브라우저 없이 script.js 를 실행하고, 목록 함수가 채운 내용을 id 별로 돌려줌
function renderLists(source, html, page, nowMs) {
    const elements = {};
    for (const id of SLOT_IDS) {
        const el = { innerHTML: "", querySelectorAll: () => [] };
        Object.defineProperty(el, "textContent", { set(v) { el.innerHTML = String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); } });
        elements[id] = el;
    }
    const noop = () => {};
    const document = {
        addEventListener: noop,
        querySelector: () => null,
        querySelectorAll: () => [],
        getElementById: (id) => elements[id] || null,
    };
    // 기준 시각을 고정한 Date
    const FixedDate = class extends Date {
        constructor(...args) { if (args.length) super(...args); else super(nowMs); }
        static now() { return nowMs; }
    };
    // 고정 주소 페이지(/hackathon/ai, /bootcamp/ai 등)는 페이지에 적힌 조건을 건 목록
    const preset = /window\.tecaListPreset = (\{.*?\});<\/script>/.exec(html);
    const window = { isHackathonPage: page === "hackathon", isBootcampPage: page === "bootcamp" };
    if (preset) window.tecaListPreset = JSON.parse(preset[1]);

    const context = vm.createContext({ window, document, console, Date: FixedDate, Intl, URLSearchParams });
    vm.runInContext(source, context, { filename: "script.js" });
    const keys = vm.runInContext(`(() => {
        const clubs = getAllClubs().filter(matchesListPreset);
        renderTable(clubs);
        ${{ hackathon: "renderHackathonSidebar();", bootcamp: "renderBootcampSidebar();" }[page] || ""}
        return clubs.map(club => getItemRef(club).key);
    })()`, context);
    return { elements, keys };
}

// 관심 저장 버튼을 빼고 들여쓰기를 줄임
function tidy(html) {
    return html.replace(/<button\b[^>]*\bdata-save-key=[\s\S]*?<\/button>/g, "").replace(/\s*\n\s*/g, "\n").trim();
}

function buildPage(source, html, conf, nowMs) {
    const { elements, keys } = renderLists(source, html, conf.page, nowMs);
    let next = html;
    for (const id of SLOT_IDS) {
        if (!findSlot(html, id)) continue;
        const content = tidy(elements[id].innerHTML);
        if (!content) throw new Error(`${conf.file} 의 #${id} 내용이 비었습니다.`);
        next = setSlot(next, id, content);
    }
    // 목록의 상세 링크가 실제 페이지로 이어지는지 확인
    const table = findSlot(next, "club-list");
    const links = [...next.slice(table.start, table.end).matchAll(/href="(\/(?:hackathon|bootcamp|club)\/[a-z0-9-]+)"/g)].map((m) => m[1]);
    if (!keys.length || links.length !== keys.length) throw new Error(`${conf.file}: 항목 ${keys.length}개인데 상세 링크가 ${links.length}개입니다.`);
    const missing = links.filter((href) => !fs.existsSync(path.join(ROOT, `${href}.html`)));
    return { next, count: keys.length, missing };
}

function main() {
    const nowMs = referenceTime();
    const dryRun = process.argv.includes("--dry-run");
    const source = fs.readFileSync(path.join(ROOT, "script.js"), "utf8");
    for (const conf of PAGES) {
        const file = path.join(ROOT, conf.file);
        const html = fs.readFileSync(file, "utf8");
        const { next, count, missing } = buildPage(source, html, conf, nowMs);
        // 데이터가 막 바뀐 직후에는 상세 페이지가 뒤따라 만들어질 수 있어 알리기만 함
        if (missing.length) console.error(`${conf.file}: 아직 없는 상세 페이지 ${missing.join(", ")}`);
        if (!dryRun && next !== html) fs.writeFileSync(file, next);
        console.log(`${conf.file} 목록 ${count}개 · ${next === html ? "그대로" : dryRun ? "바뀔 내용 있음" : "갱신"}`);
    }
}

main();
