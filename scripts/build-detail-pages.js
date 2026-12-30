#!/usr/bin/env node
/**
 * script.js의 Hackathon·Bootcamp·Club 데이터로 항목마다 상세 페이지를 만드는 스크립트
 *   hackathon/<키>.html → https://teca-official.co.kr/hackathon/<키>
 *   bootcamp/<키>.html  → https://teca-official.co.kr/bootcamp/<키>
 *   club/<키>.html      → https://teca-official.co.kr/club/<키>  (개발 직군이 있는 IT 동아리만)
 * 각 페이지는 목록 페이지(hackathon.html, bootcamp.html, index.html)를 그대로 쓰고,
 *   제목·설명·canonical·구조화 데이터(JSON-LD)를 그 항목 것으로 바꾸고,
 *   상세 패널을 열린 상태로 미리 그려 넣습니다 (검색엔진이 내용을 바로 읽도록).
 * sitemap.xml 의 DETAIL_PAGES 마커 사이도 같이 갱신합니다.
 * 데이터에서 빠진 항목의 페이지는 지웁니다.
 *
 * 사용법:
 *   node scripts/build-detail-pages.js          # 생성·갱신
 *   node scripts/build-detail-pages.js --check  # 갱신이 필요하면 exit 1 (파일은 바꾸지 않음)
 *
 * 대회·부트캠프·동아리 데이터를 바꾼 뒤 실행해 주세요. main 에 올라가면 GitHub Actions 가 자동으로도 실행합니다.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { clearListSlots } = require("./lib/list-slots.js");

const ROOT = path.join(__dirname, "..");
const SITE = "https://teca-official.co.kr";
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const PAGES = {
    hackathon: { template: "hackathon.html", dir: "hackathon", label: "해커톤·대회", jsonldMarker: "HACKATHON_JSONLD", listSlots: true, listOnlyMarkers: ["LIST_INTRO"] },
    bootcamp: { template: "bootcamp.html", dir: "bootcamp", label: "부트캠프", listSlots: true, listOnlyMarkers: ["LIST_INTRO"] },
    club: { template: "index.html", dir: "club", label: "IT 동아리", listSlots: true, listUrl: `${SITE}/` },
};
const GENERATED_MARK = "<!-- 자동 생성 파일: scripts/build-detail-pages.js 가 만듭니다. 직접 고치지 말고 script.js 데이터를 고친 뒤 다시 실행하세요. -->";

// 브라우저 없이 script.js 를 실행해 데이터와 패널 그리는 함수를 가져온다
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
    return vm.runInContext(
        "({ Hackathon, Bootcamp, Club, getDetailSource, ItemDetails, getItemSlug, getItemPath, getItemCalendarTitle, getItemCalendarDetails, getItemDeadlineRange, getOutlookWebCalendarUrl, renderItemDetailInner, renderItemPanelShell, getItemPageTitle, getItemPageDescription, getItemImages, getRecruitPeriodText, parseDate, getClubLinks })",
        context
    );
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function setMeta(html, re, value, label) {
    if (!re.test(html)) throw new Error(`템플릿에서 ${label} 를 찾지 못했습니다.`);
    return html.replace(re, (m, a, b) => `${a}${value}${b}`);
}

function toIsoDate(site, str) {
    const d = site.parseDate(str || "");
    if (!d) return null;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// 대회·교육이 시작하는 달: activity 의 첫 달을 모집 시작(없으면 마감) 연도 기준으로 연-월로 ("2027-02")
// 정확한 날짜가 데이터에 없어서 연-월까지만 씁니다.
function getActivityStartMonth(site, club) {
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
    "온라인": "https://schema.org/OnlineEventAttendanceMode",
    "오프라인": "https://schema.org/OfflineEventAttendanceMode",
    "온·오프라인": "https://schema.org/MixedEventAttendanceMode",
};
function isFree(page, club, det) {
    if (page === "bootcamp") return (club.cost || []).length === 1 && club.cost[0] === "무료";
    return /^참가비\s*무료$|^무료$/.test((det.cost || "").trim());
}
function renderEvent(site, page, club, url, description, key) {
    // 공식 페이지에서 확인한 정확한 대회·교육 날짜(ItemDetails)가 있으면 그걸, 없으면 연-월
    const det = (site.ItemDetails[page] || {})[key] || {};
    const isoDay = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : null);
    const startDate = isoDay(det.eventStart) || getActivityStartMonth(site, club);
    const endDate = isoDay(det.eventStart) ? isoDay(det.eventEnd) : null;
    const validFrom = toIsoDate(site, club.recruitStart);
    const validThrough = toIsoDate(site, club.recruitEnd);
    if (!startDate && !validFrom && !validThrough) return null; // 날짜가 하나도 없으면 행사 정보는 넣지 않음
    const event = {
        "@type": page === "hackathon" ? "Event" : "EducationEvent",
        "@id": `${url}#event`,
        name: club.name,
        description: club.description || description,
        url,
        eventStatus: "https://schema.org/EventScheduled",
    };
    if (startDate) event.startDate = startDate;
    if (endDate) event.endDate = endDate;
    if (det.organizer) event.organizer = { "@type": "Organization", name: det.organizer };
    // 구글은 Place 에 address 를 꼭 요구합니다. 데이터의 장소 문구를 그대로 주소로 씁니다.
    const place = det.location && club.mode !== "온라인" && !/미기재|미정|추후/.test(det.location)
        ? { "@type": "Place", name: det.location, address: { "@type": "PostalAddress", streetAddress: det.location } }
        : null;
    const virtual = (club.mode === "온라인" || club.mode === "온·오프라인") && club.link ? { "@type": "VirtualLocation", url: club.link } : null;
    const locations = [place, virtual].filter(Boolean);
    if (locations.length) event.location = locations.length === 1 ? locations[0] : locations;
    if (club.mode && ATTENDANCE_MODE[club.mode]) event.eventAttendanceMode = ATTENDANCE_MODE[club.mode];
    const images = site.getItemImages(club);
    if (images.length) event.image = images;
    if (club.link && (validFrom || validThrough)) {
        event.offers = { "@type": "Offer", url: club.link };
        // 무료라고 적힌 것만 0원으로 (국비지원·유료 금액은 데이터에 정확한 값이 없어 넣지 않음)
        if (isFree(page, club, det)) Object.assign(event.offers, { price: 0, priceCurrency: "KRW" });
        if (validFrom) event.offers.validFrom = validFrom;
        if (validThrough) event.offers.validThrough = validThrough;
    }
    return event;
}

// 동아리는 행사가 아니라 단체(Organization)로. 이름의 "(1학기)" 같은 기수 표시는 빼고, 공식 링크만 넣습니다.
function renderOrganization(site, key, club, url, description) {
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

function renderJsonLd(site, page, key, club, url, title, description) {
    const conf = PAGES[page];
    const event = page === "club" ? renderOrganization(site, key, club, url, description) : renderEvent(site, page, club, url, description, key);
    const data = {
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
    const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
    return `<script type="application/ld+json">\n${json}\n</script>`;
}

function buildPage(site, template, page, key) {
    const conf = PAGES[page];
    const club = site.getDetailSource(page)[key];
    const url = `${SITE}${site.getItemPath(page, key)}`;
    const title = site.getItemPageTitle(page, club);
    const description = site.getItemPageDescription(page, club);
    const image = site.getItemImages(club)[0];

    // 목록 페이지에 미리 넣어 둔 목록(build-list-html.js)은 상세 페이지마다 겹치지 않게 비움
    let html = conf.listSlots ? clearListSlots(template) : template;
    // 사이트 이름(WebSite) JSON-LD 는 홈 페이지에만 둠
    html = html.replace(/<!-- SITE_JSONLD:START -->[\s\S]*?<!-- SITE_JSONLD:END -->\n?/, "");
    html = setMeta(html, /(<title>)[^<]*(<\/title>)/, esc(title), "title");
    html = setMeta(html, /(<meta name="description" content=")[^"]*("\/>)/, esc(description), "description");
    html = setMeta(html, /(<link rel="canonical" href=")[^"]*("\/>)/, url, "canonical");
    html = setMeta(html, /(<meta property="og:title" content=")[^"]*("\/>)/, esc(title), "og:title");
    html = setMeta(html, /(<meta property="og:description" content=")[^"]*("\/>)/, esc(description), "og:description");
    html = setMeta(html, /(<meta property="og:type" content=")[^"]*("\/>)/, "article", "og:type");
    html = setMeta(html, /(<meta property="og:url" content=")[^"]*("\/>)/, url, "og:url");
    html = setMeta(html, /(<meta name="twitter:title" content=")[^"]*("\/>)/, esc(title), "twitter:title");
    html = setMeta(html, /(<meta name="twitter:description" content=")[^"]*("\/>)/, esc(description), "twitter:description");
    // 항목 사진이 없으면 템플릿의 기본 공유 이미지(og-image.png)를 그대로 씀
    if (image) html = setMeta(html, /(<meta property="og:image" content=")[^"]*("\/>)/, esc(image), "og:image");

    // 목록용 JSON-LD 는 빼고 이 항목 것으로
    if (conf.jsonldMarker) {
        const start = html.indexOf(`<!-- ${conf.jsonldMarker}:START -->`);
        const endMarker = `<!-- ${conf.jsonldMarker}:END -->`;
        const end = html.indexOf(endMarker);
        if (start < 0 || end < 0) throw new Error(`${conf.template} 에서 ${conf.jsonldMarker} 마커를 찾지 못했습니다.`);
        html = html.slice(0, start) + html.slice(end + endMarker.length);
    }
    // 목록 페이지에만 두는 소개(LIST_INTRO 마커)는 상세 페이지에서 뺌 (같은 글이 페이지마다 겹치지 않게)
    for (const marker of conf.listOnlyMarkers || []) {
        const start = html.indexOf(`<!-- ${marker}:START -->`);
        const endMarker = `<!-- ${marker}:END -->`;
        const end = html.indexOf(endMarker);
        if (start < 0 || end < 0) throw new Error(`${conf.template} 에서 ${marker} 마커를 찾지 못했습니다.`);
        html = html.slice(0, start) + html.slice(end + endMarker.length);
    }
    html = html.replace("</head>", `${renderJsonLd(site, page, key, club, url, title, description)}\n</head>`);

    // 하위 폴더에서도 열리도록 상대 주소를 루트 기준으로
    html = html.replace(/(\s(?:src|href)=")(?!https?:|\/|#|mailto:|data:|javascript:)([^"]+)"/g, '$1/$2"');

    // 패널을 열린 상태로 미리 그려 넣기 (날짜에 따라 바뀌는 D-day 는 화면에서 다시 그림)
    const panel = site.renderItemPanelShell(page, site.renderItemDetailInner(page, key, null), true);
    html = html.replace(/(<body[^>]*>)/, `$1\n${GENERATED_MARK}\n${panel}\n`);

    // 어떤 항목 페이지인지 script.js 에 알려 주기
    const flag = `<script>window.__TECA_DETAIL__ = ${JSON.stringify({ page, key })};</script>\n`;
    if (!html.includes('<script src="/script.js"></script>')) throw new Error(`${conf.template} 에서 script.js 태그를 찾지 못했습니다.`);
    html = html.replace('<script src="/script.js"></script>', `${flag}<script src="/script.js"></script>`);
    return html;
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
function buildIcs(site, page, key) {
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

function renderSitemapEntries(site, refs) {
    return refs
        .map(({ page, key }) => `  <url>\n    <loc>${SITE}${site.getItemPath(page, key)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`)
        .join("\n");
}

function main() {
    const check = process.argv.includes("--check");
    const site = loadSite();
    const outputs = new Map(); // 절대 경로 → 내용
    const refs = [];

    for (const page of Object.keys(PAGES)) {
        const conf = PAGES[page];
        const template = fs.readFileSync(path.join(ROOT, conf.template), "utf8");
        const source = site.getDetailSource(page);
        const slugs = new Set();
        for (const key of Object.keys(source)) {
            const slug = site.getItemSlug(key);
            if (slugs.has(slug)) throw new Error(`${page} 키 ${key} 의 주소(${slug})가 겹칩니다.`);
            slugs.add(slug);
            outputs.set(path.join(ROOT, conf.dir, `${slug}.html`), buildPage(site, template, page, key));
            const ics = buildIcs(site, page, key);
            if (ics) outputs.set(path.join(ROOT, conf.dir, `${slug}.ics`), ics);
            refs.push({ page, key });
        }
    }

    // sitemap
    const sitemap = fs.readFileSync(SITEMAP_PATH, "utf8");
    const sm = /(<!-- DETAIL_PAGES:START -->\n)[\s\S]*?(\n?  <!-- DETAIL_PAGES:END -->)/;
    if (!sm.test(sitemap)) throw new Error("sitemap.xml 에서 DETAIL_PAGES 마커를 찾지 못했습니다.");
    outputs.set(SITEMAP_PATH, sitemap.replace(sm, (m, a, b) => `${a}${renderSitemapEntries(site, refs)}\n  <!-- DETAIL_PAGES:END -->`));

    // 데이터에서 빠진 항목 페이지
    const stale = [];
    for (const conf of Object.values(PAGES)) {
        const dir = path.join(ROOT, conf.dir);
        if (!fs.existsSync(dir)) continue;
        for (const f of fs.readdirSync(dir)) {
            const p = path.join(dir, f);
            if ((f.endsWith(".html") || f.endsWith(".ics")) && !outputs.has(p)) stale.push(p);
        }
    }

    const changed = [...outputs].filter(([p, c]) => !fs.existsSync(p) || fs.readFileSync(p, "utf8") !== c).map(([p]) => p);
    if (check) {
        if (changed.length || stale.length) {
            console.error(`상세 페이지가 script.js 와 다릅니다 (바뀜 ${changed.length}, 지울 것 ${stale.length}). node scripts/build-detail-pages.js 를 실행해 주세요.`);
            [...changed, ...stale].slice(0, 20).forEach((p) => console.error(`  ${path.relative(ROOT, p)}`));
            process.exit(1);
        }
        console.log(`상세 페이지가 최신입니다 (${refs.length}개).`);
        return;
    }
    for (const conf of Object.values(PAGES)) fs.mkdirSync(path.join(ROOT, conf.dir), { recursive: true });
    for (const p of changed) fs.writeFileSync(p, outputs.get(p));
    for (const p of stale) fs.unlinkSync(p);
    const count = (page) => refs.filter((r) => r.page === page).length;
    console.log(`상세 페이지 ${refs.length}개 (해커톤·대회 ${count("hackathon")}, 부트캠프 ${count("bootcamp")}, IT 동아리 ${count("club")}) · 바뀜 ${changed.length} · 지움 ${stale.length}`);
}

main();
