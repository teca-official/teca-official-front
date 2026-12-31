// 마감일 캘린더 파일 (/club/<키>.ics)
import { getDetailRefs, buildIcs } from "../../lib/detail-pages.js";

export function getStaticPaths() {
    return getDetailRefs("club")
        .map(({ page, key, slug }) => ({ params: { slug }, props: { ics: buildIcs(page, key) } }))
        .filter(({ props }) => props.ics);
}

export const GET = ({ props }) => new Response(props.ics, { headers: { "Content-Type": "text/calendar; charset=utf-8" } });
