/**
 * Astro 페이지와 스크립트, 테스트가 같이 쓰는 모듈: 데이터(script.js)와 화면 코드(public/js/)를 브라우저 없이 실행해 데이터와 화면 함수를 가져오고, 날짜·HTML 글자 처리를 돕습니다.
 *   const { loadSite } = require("./lib/site.js");
 *   const site = loadSite(["Hackathon", "getItemPath"]);   // site.Hackathon, site.getItemPath(...)
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..", "..");
const SITE = "https://teca-official.co.kr";
// 페이지가 불러오는 순서. 데이터(script.js)가 먼저이고, 파일을 더하면 src/components/SiteScripts.astro 도 이 순서를 따릅니다
const DATA_FILE = "script.js";
const LOGIC_FILES = ["store", "analytics", "format", "items", "filters", "item-pages", "list-view", "sidebar", "detail-view", "newsletter", "page"].map((name) => `public/js/${name}.js`);

const readSource = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const readDataSource = () => readSource(DATA_FILE);

function fakeDocument(overrides = {}) {
    const noop = () => {};
    return {
        addEventListener: noop,
        querySelector: () => null,
        querySelectorAll: () => [],
        getElementById: () => null,
        createElement: () => ({ style: {}, classList: { add: noop, remove: noop }, appendChild: noop }),
        body: { appendChild: noop },
        ...overrides,
    };
}

/**
 * script.js 와 public/js/ 를 실행한 환경을 만듭니다. 돌려받은 run("코드") 로 그 안의 값을 읽습니다.
 * @param {object} [opts]
 * @param {string} [opts.dataSource] script.js 대신 실행할 소스 (저장하기 전에 확인할 때)
 * @param {string[]} [opts.logicFiles] 같이 실행할 화면 코드. 데이터만 읽을 때는 빈 배열
 * @param {object} [opts.window] 페이지가 넣어 두는 값 (isHackathonPage, tecaListPreset 등)
 * @param {object} [opts.document] fakeDocument 에서 바꿀 함수
 * @param {number} [opts.nowMs] 이 시각을 '지금'으로 고정
 */
function createSiteContext({ dataSource = readDataSource(), logicFiles = LOGIC_FILES, window = {}, document = {}, nowMs } = {}) {
    const FixedDate = class extends Date {
        constructor(...args) { if (args.length) super(...args); else super(nowMs); }
        static now() { return nowMs; }
    };
    const context = vm.createContext({
        window, document: fakeDocument(document), console, Intl, URLSearchParams,
        Date: nowMs === undefined ? Date : FixedDate,
    });
    vm.runInContext(dataSource, context, { filename: DATA_FILE });
    for (const file of logicFiles) vm.runInContext(readSource(file), context, { filename: file });
    return { run: (code) => vm.runInContext(code, context) };
}

/** 이름으로 고른 데이터·함수를 돌려줍니다. */
function loadSite(names, opts) {
    return createSiteContext(opts).run(`({ ${names.join(", ")} })`);
}

// ── 날짜: UTC 자정으로 표현한 '날' ──

// 한국 시간 기준 오늘
function todayKST() {
    const now = new Date(Date.now() + 9 * 60 * 60 * 1000);
    return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

// js/format.js 의 parseDate() 와 같은 형식: "3월 13일 2026" 또는 "3월 13일 2026 18:00"
function parseDay(str) {
    const m = (str || "").match(/^(\d+)월 (\d+)일 (\d{4})/);
    if (!m) return null;
    return Date.UTC(Number(m[3]), Number(m[1]) - 1, Number(m[2]));
}

// "2027-01-10" → 날 (명령줄의 --today)
function parseIsoDay(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || "");
    return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

// 날 → "2027-01-10"
const formatDay = (utc) => new Date(utc).toISOString().slice(0, 10);

const escapeHtml = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

module.exports = { ROOT, SITE, DATA_FILE, LOGIC_FILES, readDataSource, createSiteContext, loadSite, todayKST, parseDay, parseIsoDay, formatDay, escapeHtml };
