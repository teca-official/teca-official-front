/**
 * 목록 페이지(index.html, hackathon.html, bootcamp.html, hackathon-ai*.html, bootcamp-*.html)에서 js/page.js 가 채우는 자리.
 * build-list-html.js 가 같은 자리를 HTML 에 미리 채우고,
 * build-detail-pages.js 는 비우고, build-topic-pages.js 는 지금 채워진 내용을 그대로 옮깁니다.
 */

// id → 채우기 전 내용
const EMPTY = {
    "club-list": "",
    "hackathon-summary": "접수 일정을 불러오는 중",
    "hackathon-this-week": "",
    "hackathon-top-prize": "",
    "bootcamp-summary": "모집 일정을 불러오는 중",
};
const SLOT_IDS = Object.keys(EMPTY);

// <태그 ... id="..."> 와 </태그> 사이. 이 자리들 안에는 같은 태그가 또 들어가지 않습니다.
function findSlot(html, id) {
    const open = new RegExp(`<([a-z]+)\\b[^>]*\\bid="${id}"[^>]*>`).exec(html);
    if (!open) return null;
    const start = open.index + open[0].length;
    const end = html.indexOf(`</${open[1]}>`, start);
    if (end < 0) throw new Error(`#${id} 의 닫는 태그를 찾지 못했습니다.`);
    return { start, end };
}

function setSlot(html, id, content) {
    const slot = findSlot(html, id);
    if (!slot) throw new Error(`#${id} 자리를 찾지 못했습니다.`);
    return html.slice(0, slot.start) + content + html.slice(slot.end);
}

function clearListSlots(html) {
    return SLOT_IDS.reduce((out, id) => (findSlot(out, id) ? setSlot(out, id, EMPTY[id]) : out), html);
}

// source 에 채워진 내용을 html 로 옮김. source 가 없으면 비워 둠
function copyListSlots(html, source) {
    let out = clearListSlots(html);
    if (!source) return out;
    for (const id of SLOT_IDS) {
        const from = findSlot(source, id);
        if (from && findSlot(out, id)) out = setSlot(out, id, source.slice(from.start, from.end));
    }
    return out;
}

module.exports = { SLOT_IDS, findSlot, setSlot, clearListSlots, copyListSlots };
