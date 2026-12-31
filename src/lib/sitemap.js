// /sitemap.xml 에 넣을 주소. 상세·조건별·월별 페이지는 데이터에서 자동으로 들어갑니다.
import { SITE } from "./site.js";
import { TOPICS, getTopicPath } from "./topic-pages.js";
import { getDetailRefs } from "./detail-pages.js";
import { getMonthlyPages } from "./monthly-pages.js";

const PAGES = [
    { path: "/", changefreq: "daily", priority: "1.0" },
    { path: "/bootcamp", changefreq: "daily", priority: "0.9" },
    { path: "/hackathon", changefreq: "daily", priority: "0.9" },
    { path: "/marketing", changefreq: "daily", priority: "0.8" },
    { path: "/recommend", changefreq: "weekly", priority: "0.7" },
];

export function renderSitemap() {
    const urls = [
        ...PAGES,
        ...TOPICS.map((topic) => ({ path: getTopicPath(topic), changefreq: "daily", priority: "0.8" })),
        ...["hackathon", "bootcamp", "club"].flatMap(getDetailRefs).map(({ path }) => ({ path, changefreq: "weekly", priority: "0.7" })),
        { path: "/monthly", changefreq: "weekly", priority: "0.8" },
        ...getMonthlyPages().months.map(({ path }) => ({ path, changefreq: "weekly", priority: "0.7" })),
    ];
    const entries = urls.map((u) => `  <url>\n    <loc>${SITE}${u.path}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`);
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;
}
