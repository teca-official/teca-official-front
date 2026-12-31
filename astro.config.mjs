import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";

// 날짜와 접수 상태를 한국 시간으로 계산합니다 (Vercel 과 GitHub Actions 는 UTC 로 돌아갑니다)
process.env.TZ = "Asia/Seoul";

// npm run dev 를 켜 둔 채 script.js 의 데이터를 고치면 바로 반영
const watchData = {
    name: "teca-watch-data",
    hooks: {
        "astro:config:setup": ({ addWatchFile }) => addWatchFile(fileURLToPath(new URL("./script.js", import.meta.url))),
    },
};

export default defineConfig({
    site: "https://teca-official.co.kr",
    // /hackathon → dist/hackathon.html. 주소에서 .html 과 끝 슬래시를 떼는 건 vercel.json 이 합니다.
    build: { format: "file" },
    trailingSlash: "ignore",
    compressHTML: false,
    integrations: [watchData],
});
