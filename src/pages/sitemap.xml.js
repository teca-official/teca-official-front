import { renderSitemap } from "../lib/sitemap.js";

export const GET = () => new Response(renderSitemap(), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
