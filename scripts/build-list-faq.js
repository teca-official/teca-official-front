#!/usr/bin/env node
/**
 * 해커톤·대회 목록(hackathon.html)과 부트캠프 목록(bootcamp.html)에
 *   - 제목 아래 짧은 소개 (LIST_INTRO)
 *   - 목록 아래 월별 일정 바로가기 + 자주 묻는 질문 (LIST_FAQ)
 *   - 자주 묻는 질문 구조화 데이터 (LIST_FAQ_JSONLD, FAQPage)
 * 를 script.js 데이터로 만들어 넣는 스크립트입니다.
 * 숫자(대회 수, 국비지원 곳 수 등)는 모두 script.js 데이터에서 셉니다. 데이터에 없는 사실은 쓰지 않습니다.
 *
 * 대회·부트캠프 데이터(script.js)를 수정한 뒤 실행해 주세요. main 에 올라가면 GitHub Actions 가 자동으로도 실행합니다.
 * 월별 페이지 링크는 monthly/ 폴더에 있는 페이지만 걸기 때문에 build-monthly-pages.js 다음에 실행합니다.
 *
 * 사용법:
 *   node scripts/build-list-faq.js          # hackathon.html, bootcamp.html 갱신
 *   node scripts/build-list-faq.js --check  # 갱신이 필요하면 exit 1 (파일은 수정하지 않음)
 *
 * 각 html 안의 아래 마커 사이만 교체합니다. 상세 페이지(build-detail-pages.js)에서는 이 부분을 뺍니다.
 *   <!-- LIST_FAQ_JSONLD:START --> ... <!-- LIST_FAQ_JSONLD:END -->
 *   <!-- LIST_INTRO:START --> ... <!-- LIST_INTRO:END -->
 *   <!-- LIST_FAQ:START --> ... <!-- LIST_FAQ:END -->
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const SITE = "https://teca-official.co.kr";

function loadSite() {
    const source = fs.readFileSync(path.join(ROOT, "script.js"), "utf8");
    const noop = () => {};
    const fakeDocument = {
        addEventListener: noop,
        querySelector: () => null,
        querySelectorAll: () => [],
        getElementById: () => null,
        createElement: () => ({ style: {}, classList: { add: noop, remove: noop }, appendChild: noop }),
        body: { appendChild: noop },
    };
    const context = vm.createContext({ window: {}, document: fakeDocument, console, Date, Intl, URLSearchParams });
    vm.runInContext(source, context, { filename: "script.js" });
    return vm.runInContext("({ Hackathon, Bootcamp, FilterCategory, Category, PAGE_CATEGORIES })", context);
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pad = (n) => String(n).padStart(2, "0");
const count = (list, fn) => list.filter(fn).length;
const has = (arr, v) => (arr || []).includes(v);
const LINK = "underline underline-offset-4 text-slate-900 dark:text-slate-100 hover:text-primary";
const a = (href, text) => `<a href="${href}" class="${LINK}">${text}</a>`;

// 질문 제목에 쓰는 해: 12월에는 다음 해 일정을 찾는 사람이 많아서 다음 해로 (한국 시간 기준)
function targetYear() {
    const now = new Date(Date.now() + 9 * 60 * 60 * 1000);
    return now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
}

// monthly/ 폴더에 실제로 있는 월별 페이지 번호들
function monthlyPages(cat) {
    const dir = path.join(ROOT, "monthly");
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .map((f) => f.match(new RegExp(`^${cat}-(\\d{2})\\.html$`)))
        .filter(Boolean)
        .map((m) => Number(m[1]))
        .sort((x, y) => x - y);
}

function inCategory(site, item, category) {
    const names = site.FilterCategory[category] || [];
    return (item.fields || []).some((f) => names.includes(f.name));
}

function hackathonContent(site) {
    const list = Object.values(site.Hackathon);
    const n = list.length;
    const uni = count(list, (h) => has(h.eligibility, "대학생"));
    const worker = count(list, (h) => has(h.eligibility, "현직자"));
    const ai = count(list, (h) => inCategory(site, h, site.Category.AI));
    const prize = count(list, (h) => has(h.prize, "상금"));
    const recruit = count(list, (h) => has(h.prize, "채용우대"));
    const online = count(list, (h) => h.mode === "온라인");
    const offline = count(list, (h) => h.mode === "오프라인");
    const hybrid = count(list, (h) => h.mode === "온·오프라인");
    const year = targetYear();
    const modeParts = [online && `온라인 ${online}개`, offline && `오프라인 ${offline}개`, hybrid && `온·오프라인 ${hybrid}개`].filter(Boolean).join(", ");

    return {
        file: "hackathon.html",
        intro: `대학생·개발자가 나갈 수 있는 국내외 해커톤, AI 대회, 공모전의 접수 일정을 마감 빠른 순으로 모았어요. 지난 대회까지 ${n}개가 있고, 상금·채용우대, 온라인·오프라인, 분야, 모집 시기로 골라 볼 수 있어요. 달별로 보려면 ${a("/monthly", "월별 해커톤 일정")}을 확인하세요.`,
        monthsTitle: "월별 해커톤 일정",
        monthCat: "hackathon",
        monthLabel: "해커톤",
        faqTitle: "해커톤 자주 묻는 질문",
        faq: [
            {
                q: "해커톤이 뭔가요?",
                a: "정해진 짧은 시간 동안 팀을 꾸려 아이디어를 실제로 동작하는 서비스나 시제품으로 만드는 대회예요. 짧게는 하루, 길게는 며칠 동안 이어지기도 해요. teca에는 해커톤과 함께 알고리즘·AI 경진대회, IT 공모전도 모아 두었어요.",
            },
            {
                q: `${year} 해커톤 일정은 어디서 한 번에 볼 수 있나요?`,
                a: `이 페이지 목록에서 접수 중·접수 예정·마감 탭으로 나눠 볼 수 있고, 기본은 마감 빠른 순이에요. 넓은 화면에서는 오른쪽, 휴대폰에서는 목록 아래의 '이번 주 마감'에서 곧 끝나는 대회를 바로 확인할 수 있어요. 달마다 모아 보려면 ${a("/monthly", "월별 모아보기")}를 이용하세요.`,
            },
            {
                q: "대학생이 참가할 수 있는 해커톤은 몇 개인가요?",
                a: `지금 모은 ${n}개 중 ${uni}개가 대학생 참가 대상이에요. 학년·전공·팀 구성 같은 세부 자격은 대회마다 달라서, 대회 이름을 누르면 나오는 상세 페이지에서 확인할 수 있어요.`,
            },
            {
                q: "직장인이나 현직 개발자도 나갈 수 있는 해커톤이 있나요?",
                a: `네, ${n}개 중 ${worker}개는 현직자도 참가할 수 있는 대회로 표시돼 있어요. 상세 페이지의 '대상'에서 대학생·현직자 여부를 볼 수 있어요.`,
            },
            {
                q: "AI 해커톤만 골라 볼 수 있나요?",
                a: `네, '필터'의 대회 분야에서 AI를 고르면 돼요. 머신러닝·딥러닝·LLM·데이터 분야를 포함해 AI 관련 대회가 ${ai}개 있어요. 웹·백엔드·모바일 분야도 같은 방법으로 고를 수 있어요.`,
            },
            {
                q: "상금이 있는 해커톤은 어떻게 찾나요?",
                a: `'필터'의 상금/혜택에서 상금·채용우대·연구지원·수료증을 고를 수 있고, '정렬'에서 상금 큰 순으로 바꿀 수 있어요. 지금 상금이 걸린 대회는 ${prize}개, 채용우대가 있는 대회는 ${recruit}개예요.`,
            },
            {
                q: "온라인으로 참가할 수 있는 해커톤도 있나요?",
                a: `네, '필터'의 진행 방식에서 고를 수 있어요. 지금은 ${modeParts}가 있어요. 진행 방식이 아직 확인되지 않은 대회는 이 필터에서 빠져요.`,
            },
            {
                q: "접수 마감일을 놓치지 않으려면 어떻게 하나요?",
                a: "대회 이름을 눌러 상세 페이지를 열고 '마감일 캘린더에 추가'를 누르면 구글 캘린더, 애플 캘린더, Outlook에 마감일을 넣을 수 있어요.",
            },
            {
                q: "대회를 여는 곳인데 teca에 올릴 수 있나요?",
                a: `네, ${a("/hackathon/submit", "대회 직접 등록")}으로 정보를 보내 주시면 검토한 뒤 무료로 올려 드려요.`,
            },
        ],
    };
}

function bootcampContent(site) {
    const list = Object.values(site.Bootcamp);
    const n = list.length;
    const gov = count(list, (b) => has(b.cost, "국비지원"));
    const free = count(list, (b) => has(b.cost, "무료"));
    const paid = count(list, (b) => has(b.cost, "유료"));
    const costParts = [gov && `국비지원 ${gov}곳`, free && `무료 ${free}곳`, paid && `유료 ${paid}곳`].filter(Boolean).join(", ");
    const costWords = [gov && "국비지원", free && "무료"].filter(Boolean).join("·");
    const top = list.filter((b) => b.dots === "🌕🌕🌕");
    const topFree = [...new Set(top.filter((b) => has(b.cost, "무료")).map((b) => b.name.replace(/\s*\([^)]*\)\s*$/, "")))];
    const fieldNames = (site.PAGE_CATEGORIES.bootcamp || []).join("·");

    return {
        file: "bootcamp.html",
        intro: `${costWords && !paid ? `${costWords}로 들을 수 있는 ` : ""}국내 개발자·IT 부트캠프 ${n}곳의 모집 일정을 티어와 함께 비교해 보세요. ${fieldNames} 같은 교육 분야와 비용, 모집 시기로 골라 볼 수 있어요. 달별로 보려면 ${a("/monthly", "월별 부트캠프 모집 일정")}을 확인하세요.`,
        monthsTitle: "월별 부트캠프 모집 일정",
        monthCat: "bootcamp",
        monthLabel: "부트캠프",
        faqTitle: "부트캠프 자주 묻는 질문",
        faq: [
            {
                q: "부트캠프가 뭔가요?",
                a: "짧게는 몇 주, 길게는 1년 넘게 개발·AI 같은 직무 기술을 집중해서 배우는 교육 과정이에요. 기업이 직접 운영하며 채용과 이어지는 곳도 있고, 정부 지원으로 교육비 부담 없이 듣는 국비지원 과정도 있어요.",
            },
            {
                q: "부트캠프 비용은 얼마인가요?",
                a: `teca는 비용을 국비지원·무료·유료로 나눠 보여 드려요. 지금 모은 ${n}곳은 ${costParts}이에요. 국비지원 과정은 보통 국민내일배움카드로 신청하고, 자격 조건은 과정마다 달라요. 장학금이나 교육지원금을 주는 곳도 있어서 상세 페이지에서 확인할 수 있어요.`,
            },
            {
                q: "국비지원 부트캠프만 볼 수 있나요?",
                a: "네, '필터'의 비용에서 국비지원을 고르면 국비지원 과정만 남아요. 무료 과정만 보고 싶을 때도 같은 곳에서 고르면 돼요.",
            },
            {
                q: "부트캠프 티어·순위는 어떻게 정하나요?",
                a: `teca의 티어 기준이에요. 🌕 하나는 입문자도 접근할 수 있는 국비지원 부트캠프, 🌕🌕 둘은 경쟁력 있는 무료 부트캠프로 커리큘럼이 체계적인 곳, 🌕🌕🌕 셋은 대기업이 운영하고 경쟁률과 업계 인지도가 가장 높은 곳이에요. 지금 🌕🌕🌕 티어는 ${top.length}곳이고, '정렬'에서 티어 높은순으로 볼 수 있어요.`,
            },
            ...(topFree.length ? [{
                q: "무료로 들을 수 있는 최상위 티어 부트캠프는 어디인가요?",
                a: `🌕🌕🌕 티어 중 무료인 곳은 ${topFree.map(esc).join(", ")}이에요. 모집 시기와 대상은 곳마다 달라서 목록과 상세 페이지에서 확인할 수 있어요.`,
            }] : []),
            {
                q: "부트캠프 교육 기간은 얼마나 되나요?",
                a: "과정마다 달라요. 각 부트캠프 상세 페이지의 '교육 기간'에서 교육이 이어지는 달을 볼 수 있고, 공식 페이지에서 확인한 정확한 일정이 있으면 소개에 함께 적어 두었어요.",
            },
            {
                q: "모집 기간의 '공고 확인'과 '상시'는 무슨 뜻인가요?",
                a: "'공고 확인'은 아직 다음 기수 일정이 나오지 않았거나 과정마다 일정이 달라서 날짜를 적지 않은 곳이에요. '상시'는 수시로 지원을 받는 곳이에요. 정확한 모집 일정은 각 부트캠프 공식 사이트에서 확인하세요.",
            },
            {
                q: "부트캠프를 운영하는데 teca에 올릴 수 있나요?",
                a: `네, ${a("/bootcamp/submit", "부트캠프 직접 등록")}으로 과정 정보를 보내 주시면 검토한 뒤 무료로 올려 드려요.`,
            },
        ],
    };
}

const stripTags = (html) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');

function renderIntro(c) {
    return `<p class="-mt-2 mb-5 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">${c.intro}</p>`;
}

function renderFaq(c) {
    const months = monthlyPages(c.monthCat);
    const monthsHtml = months.length ? `<section aria-labelledby="list-months-title" class="mt-10 md:mt-12">
<h2 id="list-months-title" class="font-bold pb-2 mb-3 border-b border-slate-900 dark:border-slate-300">${c.monthsTitle}</h2>
<div class="flex flex-wrap gap-2">${months.map((m) => `<a href="/monthly/${c.monthCat}-${pad(m)}" class="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 hover:border-slate-900 dark:hover:border-white">${m}월 ${c.monthLabel}</a>`).join("")}</div>
</section>
` : "";
    const items = c.faq.map((x) => `<details class="group">
<summary class="list-none [&::-webkit-details-marker]:hidden cursor-pointer select-none flex items-start justify-between gap-4 py-3.5 font-semibold text-[15px] text-slate-900 dark:text-slate-100"><h3>${esc(x.q)}</h3><span class="material-symbols-outlined shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true">expand_more</span></summary>
<p class="pb-4 -mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">${x.a}</p>
</details>`).join("\n");
    return `${monthsHtml}<section id="faq" aria-labelledby="list-faq-title" class="mt-10 md:mt-12">
<h2 id="list-faq-title" class="font-bold pb-2 border-b border-slate-900 dark:border-slate-300">${c.faqTitle}</h2>
<div class="divide-y divide-slate-200 dark:divide-slate-800 border-b border-slate-200 dark:border-slate-800">
${items}
</div>
</section>`;
}

function renderFaqJsonLd(c) {
    const data = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${SITE}/${c.file.replace(/\.html$/, "")}#faq`,
        mainEntity: c.faq.map((x) => ({
            "@type": "Question",
            name: x.q,
            acceptedAnswer: { "@type": "Answer", text: stripTags(x.a) },
        })),
    };
    const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
    return `<script type="application/ld+json">\n${json}\n</script>`;
}

function replaceBetween(html, file, name, content) {
    const startMarker = `<!-- ${name}:START -->`;
    const endMarker = `<!-- ${name}:END -->`;
    const start = html.indexOf(startMarker);
    const end = html.indexOf(endMarker);
    if (start < 0 || end < 0 || end < start) throw new Error(`${file}에서 ${name} 마커를 찾지 못했습니다.`);
    return html.slice(0, start + startMarker.length) + "\n" + content + "\n" + html.slice(end);
}

function main() {
    const check = process.argv.includes("--check");
    const site = loadSite();
    let stale = false;
    for (const c of [hackathonContent(site), bootcampContent(site)]) {
        const file = path.join(ROOT, c.file);
        const html = fs.readFileSync(file, "utf8");
        let next = replaceBetween(html, c.file, "LIST_FAQ_JSONLD", renderFaqJsonLd(c));
        next = replaceBetween(next, c.file, "LIST_INTRO", renderIntro(c));
        next = replaceBetween(next, c.file, "LIST_FAQ", renderFaq(c));
        if (next === html) continue;
        stale = true;
        if (!check) {
            fs.writeFileSync(file, next);
            console.log(`${c.file} 소개·자주 묻는 질문 갱신 (질문 ${c.faq.length}개)`);
        }
    }
    if (check) {
        if (stale) {
            console.error("목록 페이지 소개·자주 묻는 질문이 script.js 와 다릅니다. node scripts/build-list-faq.js 를 실행해 주세요.");
            process.exit(1);
        }
        console.log("목록 페이지 소개·자주 묻는 질문이 최신입니다.");
    } else if (!stale) {
        console.log("바뀐 목록 페이지 없음");
    }
}

main();
