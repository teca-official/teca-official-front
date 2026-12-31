// scripts/lib/site.js 를 Astro 페이지에서 쓰기 위한 다리. 데이터(script.js)와 화면 함수(public/js)를 실행해 가져옵니다.
import { createRequire } from "node:module";
import path from "node:path";

// 빌드하면 이 파일의 위치가 바뀌므로 저장소 루트를 기준으로 읽습니다.
const require = createRequire(path.join(process.cwd(), "package.json"));

export const { ROOT, SITE, DATA_FILE, LOGIC_FILES, readDataSource, createSiteContext, loadSite, todayKST, parseDay, formatDay, escapeHtml } = require("./scripts/lib/site.js");
export const { isAggregator } = require("./scripts/lib/hackathon-submission.js");
