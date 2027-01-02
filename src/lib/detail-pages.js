/**
 * 항목별 상세 페이지(/hackathon/<키>, /bootcamp/<키>, /club/<키>)의 내용과 마감일 캘린더 파일(.ics)
 * 화면은 목록과 같은 컴포넌트(src/components/*List.astro)를 쓰고, 여기서 만든 제목·설명·구조화 데이터(JSON-LD)와
 * 열린 상태의 상세 패널을 넣습니다 (검색엔진이 내용을 바로 읽도록).
 */
import { SITE, loadSite } from "./site.js";

const PAGES = {
    hackathon: { dir: "hackathon", label: "해커톤·대회" },
    bootcamp: { dir: "bootcamp", label: "부트캠프" },
    club: { dir: "club", label: "IT 동아리", listUrl: `${SITE}/` },
};

const site = loadSite(["getDetailSource", "ItemDetails", "EventHosts", "EventPlaces", "getBootcampRecord", "getRecruitStatus", "getItemSlug", "getItemPath", "getItemCalendarTitle", "getItemCalendarDetails", "getItemDeadlineRange", "renderItemDetailInner", "renderItemPanelShell", "getItemPageTitle", "getItemPageDescription", "getItemImages", "parseDate", "getClubLinks"]);

/** 상세 페이지를 만들 항목 [{ page, key, slug, path }]. 동아리는 개발 직군이 있는 IT 동아리만 */
export function getDetailRefs(page) {
    const refs = Object.keys(site.getDetailSource(page)).map((key) => ({ page, key, slug: site.getItemSlug(key), path: site.getItemPath(page, key) }));
    const slugs = new Set();
    for (const { key, slug } of refs) {
        if (slugs.has(slug)) throw new Error(`${page} 키 ${key} 의 주소(${slug})가 겹칩니다.`);
        slugs.add(slug);
    }
    return refs;
}

export function getDetailPage(page, key) {
    const club = site.getDetailSource(page)[key];
    const path = site.getItemPath(page, key);
    const title = site.getItemPageTitle(page, club);
    const description = site.getItemPageDescription(page, club);
    return {
        title, description, path,
        image: site.getItemImages(club)[0], // 없으면 기본 공유 이미지
        jsonLd: renderJsonLd(page, key, club, SITE + path, title, description),
        // 패널을 열린 상태로 미리 그림 (날짜에 따라 바뀌는 D-day 는 화면에서 다시 그림)
        panel: site.renderItemPanelShell(page, site.renderItemDetailInner(page, key, null), true),
    };
}

function toIsoDate(str) {
    const d = site.parseDate(str || "");
    if (!d) return null;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// 접수 시작·마감. 시각이 적혀 있으면 한국 시간으로 같이 ("2027-01-10T18:00:00+09:00")
function toIsoDateTime(str) {
    const day = toIsoDate(str);
    const time = day && /(\d{1,2}):(\d{2})\s*$/.exec(str);
    return time ? `${day}T${time[1].padStart(2, "0")}:${time[2]}:00+09:00` : day;
}

// 대회·교육이 시작하는 달: activity 의 첫 달을 모집 시작(없으면 마감) 연도 기준으로 연-월로 ("2027-02")
// 정확한 날짜가 데이터에 없어서 연-월까지만 씁니다.
function getActivityStartMonth(club) {
    const first = (club.activity || []).find((m) => /^\d+월$/.test(m));
    const base = site.parseDate(club.recruitStart || "") || site.parseDate(club.recruitEnd || "");
    if (!first || !base) return null;
    const m = parseInt(first, 10);
    const year = m >= base.getMonth() + 1 ? base.getFullYear() : base.getFullYear() + 1;
    return `${year}-${String(m).padStart(2, "0")}`;
}

// 구글 행사(Event) 구조화 데이터. 데이터에 있는 값만 넣고, 없는 값은 비워 둡니다.
// 접수(모집) 기간은 offers 의 validFrom ~ validThrough, 진행 방식은 eventAttendanceMode.
const ATTENDANCE_MODE = {
    "오프라인": "https://schema.org/OfflineEventAttendanceMode",
    "온·오프라인": "https://schema.org/MixedEventAttendanceMode",
};
// 접수 상태 → 구글이 받는 값. 접수가 끝나면 더는 신청할 수 없으므로 SoldOut,
// 접수 전에는 맞는 값이 없어(PreOrder 는 미리 살 수 있다는 뜻) 넣지 않고 validFrom 으로만 알립니다.
const AVAILABILITY = { open: "https://schema.org/InStock", closed: "https://schema.org/SoldOut" };
const HOST_BY_KEY = new Map(site.EventHosts.flatMap((host) => host.items.map((key) => [key, host])));

/** 참가자가 내는 돈(원). "무료", "참가비 2만원", "자부담 60만원"처럼 금액이 하나로 적힌 것만 읽고, 범위·최대·보증금처럼 정할 수 없으면 null */
export function parsePrice(text) {
    const t = (text || "").replace(/\s*\([^)]*\)\s*$/, "").trim(); // 끝의 괄호 설명은 빼고
    if (/^(참가비\s*)?(무료|없음)$/.test(t)) return 0;
    const m = /^(?:참가비|자부담)\s*([\d,]+)(만)?\s*원$/.exec(t);
    return m ? Number(m[1].replace(/,/g, "")) * (m[2] ? 10000 : 1) : null;
}
function getPrice(page, club, det, key) {
    if (page === "bootcamp") {
        if ((club.cost || []).length === 1 && club.cost[0] === "무료") return 0;
        const price = parsePrice(site.getBootcampRecord(key).costText);
        if (price !== null) return price;
    }
    return parsePrice(det.cost);
}
/**
 * 행사가 실제로 열리는 장소. 온라인으로만 하거나 장소를 모르면 null
 * 장소 문구에 온라인 안내나 "추후 공지"가 섞인 곳은 EventPlaces 에 적은 장소를, 부트캠프는 목록의 지역(BootcampInfo.location)을 씁니다.
 */
function getEventPlace(page, club, det, key) {
    const info = page === "bootcamp" ? site.getBootcampRecord(key) : {};
    if ((club.mode || info.mode) === "온라인") return null;
    const usable = (text) => (text && !/온라인|미기재|미정|추후|별도/.test(text) ? text : null);
    return site.EventPlaces[key] || usable(det.location) || usable(info.location);
}
function renderEvent(page, club, url, description, key) {
    // 공식 페이지에서 확인한 정확한 대회·교육 날짜(ItemDetails)가 있으면 그걸, 없으면 연-월
    const det = (site.ItemDetails[page] || {})[key] || {};
    const isoDay = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : null);
    const startDate = isoDay(det.eventStart) || getActivityStartMonth(club);
    const endDate = isoDay(det.eventStart) ? isoDay(det.eventEnd) : null;
    const validFrom = toIsoDateTime(club.recruitStart);
    const validThrough = toIsoDateTime(club.recruitEnd);
    // 구글은 시작일과 실제 장소를 꼭 요구하고, 온라인으로만 하는 행사는 받지 않습니다. 둘 중 하나라도 없으면 행사 정보를 넣지 않음
    const place = getEventPlace(page, club, det, key);
    if (!startDate || !place) return null;
    const event = {
        "@type": page === "hackathon" ? "Event" : "EducationEvent",
        "@id": `${url}#event`,
        name: club.name,
        description: club.description || description,
        url,
        eventStatus: "https://schema.org/EventScheduled",
        startDate,
        location: { "@type": "Place", name: place, address: { "@type": "PostalAddress", streetAddress: place } },
    };
    if (endDate) event.endDate = endDate;
    // 주최 기관의 공식 홈페이지를 아는 곳은 그 이름과 주소로, 모르는 곳은 적힌 이름만
    const host = HOST_BY_KEY.get(key);
    if (host) event.organizer = { "@type": "Organization", name: host.name, url: host.url };
    else if (det.organizer) event.organizer = { "@type": "Organization", name: det.organizer };
    // performer(출연자)는 공연하는 사람을 뜻해 해커톤·교육에는 해당하는 사람이 없으므로 넣지 않습니다.
    const mode = club.mode || (page === "bootcamp" ? site.getBootcampRecord(key).mode : "");
    if (ATTENDANCE_MODE[mode]) event.eventAttendanceMode = ATTENDANCE_MODE[mode];
    const images = site.getItemImages(club);
    if (images.length) event.image = images;
    if (club.link && (validFrom || validThrough)) {
        event.offers = { "@type": "Offer", url: club.link };
        const availability = AVAILABILITY[site.getRecruitStatus(club)];
        if (availability) event.offers.availability = availability;
        const price = getPrice(page, club, det, key);
        if (price !== null) Object.assign(event.offers, { price, priceCurrency: "KRW" });
        if (validFrom) event.offers.validFrom = validFrom;
        if (validThrough) event.offers.validThrough = validThrough;
    }
    return event;
}

// 동아리는 행사가 아니라 단체(Organization)로. 이름의 "(1학기)" 같은 기수 표시는 빼고, 공식 링크만 넣습니다.
function renderOrganization(key, club, url, description) {
    const org = {
        "@type": "Organization",
        "@id": `${url}#organization`,
        name: club.name.replace(/\s*\([^)]*\)\s*$/, ""),
        description: club.description || description,
    };
    const sameAs = [];
    if (club.link) {
        if (/instagram\.com\//.test(club.link)) sameAs.push(club.link);
        else org.url = club.link;
    }
    // 공식 홈페이지에 걸린 SNS 채널 (ClubLinks)
    site.getClubLinks(key).channels.forEach((c) => { if (!sameAs.includes(c.url)) sameAs.push(c.url); });
    if (sameAs.length) org.sameAs = sameAs;
    return org;
}

function renderJsonLd(page, key, club, url, title, description) {
    const conf = PAGES[page];
    const event = page === "club" ? renderOrganization(key, club, url, description) : renderEvent(page, club, url, description, key);
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": url,
                url,
                name: title,
                description,
                inLanguage: "ko-KR",
                isPartOf: { "@type": "WebSite", name: "TECA", url: `${SITE}/` },
                breadcrumb: { "@id": `${url}#breadcrumb` },
                ...(event ? { mainEntity: { "@id": event["@id"] } } : {}),
                ...(site.getItemImages(club)[0] ? { primaryImageOfPage: site.getItemImages(club)[0] } : {}),
            },
            {
                "@type": "BreadcrumbList",
                "@id": `${url}#breadcrumb`,
                // 목록이 첫 화면(/)인 동아리는 TECA → 동아리 두 단계
                itemListElement: (conf.listUrl === `${SITE}/`
                    ? [{ name: "TECA IT 동아리", item: `${SITE}/` }, { name: club.name, item: url }]
                    : [{ name: "TECA", item: `${SITE}/` }, { name: conf.label, item: `${SITE}/${conf.dir}` }, { name: club.name, item: url }]
                ).map((x, i) => ({ "@type": "ListItem", position: i + 1, ...x })),
            },
            ...(event ? [event] : []),
        ],
    };
}

// 마감일 캘린더 파일 (.ics). 마감일 하루 종일 일정(전날 오전 9시 알림) 또는 마감 시각이 있으면 그 시각 일정(하루 전 알림)
function icsEscape(str) {
    return String(str).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}
function icsFold(line) {
    // 한 줄은 75바이트 이하로 (이어지는 줄은 공백 하나로 시작)
    const out = [];
    let cur = "", bytes = 0;
    for (const ch of line) {
        const b = Buffer.byteLength(ch);
        if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ""; bytes = 0; }
        cur += ch; bytes += b;
    }
    out.push(cur);
    return out.join("\r\n ");
}
/** 마감일이 없는 항목은 null */
export function buildIcs(page, key) {
    const club = site.getDetailSource(page)[key];
    const range = site.getItemDeadlineRange(club);
    if (!range) return null;
    const url = `${SITE}${site.getItemPath(page, key)}`;
    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//TECA//teca-official.co.kr//KO",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        `UID:${page}-${site.getItemSlug(key)}-deadline@teca-official.co.kr`,
        `DTSTAMP:${range.allDay ? `${range.start}T000000Z` : range.end}`,
        range.allDay ? `DTSTART;VALUE=DATE:${range.start}` : `DTSTART:${range.start}`,
        range.allDay ? `DTEND;VALUE=DATE:${range.end}` : `DTEND:${range.end}`,
        `SUMMARY:${icsEscape(site.getItemCalendarTitle(page, club))}`,
        `DESCRIPTION:${icsEscape(site.getItemCalendarDetails(page, key))}`,
        `URL:${url}`,
        "TRANSP:TRANSPARENT",
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${icsEscape(`내일 마감: ${club.name}`)}`,
        range.allDay ? "TRIGGER:-PT15H" : "TRIGGER:-P1D",
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR",
    ];
    return lines.map(icsFold).join("\r\n") + "\r\n";
}
