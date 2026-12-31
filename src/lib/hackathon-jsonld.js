// 해커톤·대회 목록 페이지(/hackathon)의 구조화 데이터(JSON-LD: CollectionPage + ItemList)
import { SITE, loadSite, todayKST, parseDay as parseDate, formatDay as fmt } from "./site.js";

// 상세 페이지 주소(/hackathon/키)를 쓰기 위해 키를 같이 넘김
function loadHackathons() {
    const { getDetailSource, getItemPath } = loadSite(["getDetailSource", "getItemPath"]);
    return Object.entries(getDetailSource("hackathon")).map(([key, item]) => ({ ...item, url: SITE + getItemPath("hackathon", key) }));
}

function splitByDeadline(items, today) {
    const withDates = items.map((item) => ({ ...item, start: parseDate(item.recruitStart), end: parseDate(item.recruitEnd) }));
    const valid = withDates.filter((item) => item.start !== null && item.end !== null);
    const open = valid.filter((item) => item.end >= today).sort((a, b) => a.end - b.end);
    const past = valid.filter((item) => item.end < today).sort((a, b) => b.end - a.end);
    return { open, past };
}

export function getHackathonListJsonLd({ title, description }) {
    const today = todayKST();
    const { open, past } = splitByDeadline(loadHackathons(), today);
    const ordered = [...open, ...past];
    return {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        description,
        url: `${SITE}/hackathon`,
        inLanguage: "ko-KR",
        dateModified: fmt(today),
        isPartOf: { "@type": "WebSite", name: "TECA", url: `${SITE}/` },
        mainEntity: {
            "@type": "ItemList",
            name: "해커톤·대회 접수 일정",
            itemListOrder: "https://schema.org/ItemListOrderAscending",
            numberOfItems: ordered.length,
            itemListElement: ordered.map((item, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: item.name,
                url: item.url,
                description: `접수 ${fmt(item.start)} ~ ${fmt(item.end)}. ${item.description}`,
            })),
        },
    };
}
