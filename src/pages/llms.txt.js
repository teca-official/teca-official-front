import { renderLlmsTxt } from "../lib/llms-txt.js";

export const GET = () => new Response(renderLlmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
