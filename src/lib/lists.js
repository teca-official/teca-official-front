/**
 * 해커톤·대회, 부트캠프, IT 동아리 목록을 HTML 에 미리 넣기 위한 모듈 (자바스크립트를 실행하지 않는 검색 로봇도 읽도록)
 *
 * 화면을 그리는 public/js 의 함수를 그대로 실행해 나온 HTML 을 같은 자리(표, 요약 문구, 사이드바)에 넣습니다.
 * 그래서 사람이 보는 목록과 내용·순서가 같고, 브라우저에서는 js/page.js 가 같은 자리를 다시 그려 최신 상태로 바꿉니다.
 * 눌러도 동작하지 않는 관심 저장 버튼만 뺍니다. 모바일 카드 목록은 표와 내용이 같아서 넣지 않습니다.
 *
 * D-day 와 접수 상태는 날마다 바뀌므로 .github/workflows/daily-build.yml 이 매일 사이트를 다시 배포합니다.
 */
import { createSiteContext } from "./site.js";

// js/page.js 가 채우는 자리(id)와 채우기 전 내용. 상세 페이지는 목록을 겹쳐 넣지 않고 이대로 둡니다.
export const EMPTY_LISTS = {
    "club-list": "",
    "hackathon-summary": "접수 일정을 불러오는 중",
    "hackathon-this-week": "",
    "hackathon-top-prize": "",
    "bootcamp-summary": "모집 일정을 불러오는 중",
};
const SLOT_IDS = Object.keys(EMPTY_LISTS);
const PAGE_SLOTS = {
    hackathon: ["club-list", "hackathon-summary", "hackathon-this-week", "hackathon-top-prize"],
    bootcamp: ["club-list", "bootcamp-summary"],
    club: ["club-list"],
};

// 브라우저 없이 script.js 를 실행하고, 목록 함수가 채운 내용을 id 별로 돌려줌
function runLists(page, preset) {
    const elements = {};
    for (const id of SLOT_IDS) {
        const el = { innerHTML: "", querySelectorAll: () => [] };
        Object.defineProperty(el, "textContent", { set(v) { el.innerHTML = String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); } });
        elements[id] = el;
    }
    const window = { isHackathonPage: page === "hackathon", isBootcampPage: page === "bootcamp" };
    if (preset) window.tecaListPreset = preset;

    const { run } = createSiteContext({ window, document: { getElementById: (id) => elements[id] || null } });
    const keys = run(`(() => {
        const clubs = getAllClubs().filter(matchesListPreset);
        renderTable(clubs);
        ${{ hackathon: "renderHackathonSidebar();", bootcamp: "renderBootcampSidebar();" }[page] || ""}
        return clubs.map(club => getItemRef(club).key);
    })()`);
    return { elements, keys };
}

// 관심 저장 버튼을 빼고 들여쓰기를 줄임
function tidy(html) {
    return html.replace(/<button\b[^>]*\bdata-save-key=[\s\S]*?<\/button>/g, "").replace(/\s*\n\s*/g, "\n").trim();
}

/**
 * 목록 페이지에 미리 넣을 내용을 id 별로 돌려줍니다.
 * @param {"hackathon"|"bootcamp"|"club"} page
 * @param {object} [preset] 조건을 건 목록 (src/lib/topic-pages.js 의 getTopicPreset)
 */
export function renderLists(page, preset) {
    const { elements, keys } = runLists(page, preset);
    const lists = Object.fromEntries(PAGE_SLOTS[page].map((id) => [id, tidy(elements[id].innerHTML)]));
    for (const [id, content] of Object.entries(lists)) if (!content) throw new Error(`${page} 목록의 #${id} 내용이 비었습니다.`);
    const links = [...lists["club-list"].matchAll(/href="\/(?:hackathon|bootcamp|club)\/[a-z0-9-]+"/g)];
    if (!keys.length || links.length !== keys.length) throw new Error(`${page}: 항목 ${keys.length}개인데 상세 링크가 ${links.length}개입니다.`);
    return lists;
}
