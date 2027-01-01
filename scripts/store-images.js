/**
 * 상세 페이지와 배너에 링크로 걸린 공식 이미지의 사본을 만들어 public/item-images/ 에 넣고, 목록(public/js/stored-images.js)을 고칩니다.
 *   node scripts/store-images.js
 * 사본이 없는 주소만 받고, 데이터에서 빠진 주소의 사본은 지웁니다. 받지 못한 이미지는 건너뜁니다(사이트는 공식 링크만 씁니다).
 * 파일 이름은 내용으로 만들어서, 사본이 바뀌면 이름도 바뀝니다 (브라우저에 오래 저장해도 옛 사진이 남지 않음).
 * main 의 데이터가 바뀌면 .github/workflows/store-images.yml 이 실행합니다.
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { ROOT, loadSite } = require("./lib/site.js");

const IMAGE_DIR = path.join(ROOT, "public", "item-images");
const LIST_FILE = path.join(ROOT, "public", "js", "stored-images.js");
const MAX_WIDTH = 960; // 상세 패널(최대 480px)의 두 배
const MAX_HEIGHT = 6000; // 세로로 긴 안내 이미지
const MAX_BYTES = 30 * 1024 * 1024;
const TIMEOUT_MS = 60 * 1000; // 아주 큰 공식 이미지는 40초쯤 걸리기도 함
const PARALLEL = 6;

/** 상세 페이지와 배너에 나오는 공식 이미지 주소 (겹치는 것은 한 번만) */
function listOfficialImages() {
    const site = loadSite(["DETAIL_PAGES", "getDetailSource", "getItemImages", "getPinnedBanners"]);
    const urls = Object.keys(site.DETAIL_PAGES).flatMap((page) => [
        ...Object.values(site.getDetailSource(page)).flatMap((item) => site.getItemImages(item)),
        ...site.getPinnedBanners(page).map((banner) => banner.image),
    ]);
    return [...new Set(urls)].filter((url) => /^https:\/\//.test(url || "")).sort();
}

/** 이미지 파일 → 비율은 그대로 두고 줄인 webp { name, width, height, data } */
async function makeCopy(buffer) {
    const sharp = require("sharp");
    const { data, info } = await sharp(buffer)
        .rotate()
        .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 78 })
        .toBuffer({ resolveWithObject: true });
    const name = `${crypto.createHash("sha256").update(data).digest("hex").slice(0, 12)}.webp`;
    return { name, width: info.width, height: info.height, data };
}

async function download(url) {
    const res = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "User-Agent": "Mozilla/5.0 (compatible; TECA image copy; +https://teca-official.co.kr)", Accept: "image/*" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (Number(res.headers.get("content-length")) > MAX_BYTES) throw new Error("파일이 너무 큼");
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length > MAX_BYTES) throw new Error("파일이 너무 큼");
    return buffer;
}

function renderList(images) {
    const lines = Object.keys(images).sort().map((url) => `    ${JSON.stringify(url)}: ${JSON.stringify(images[url]).replace(/,/g, ", ")},\n`);
    return `// 자동으로 만드는 파일이라 직접 고치지 않습니다 (scripts/store-images.js)\n// 공식 이미지 주소 → public/item-images/ 의 사본 [파일, 가로, 세로]\nconst StoredImages = {\n${lines.join("")}};\n`;
}

async function main() {
    const urls = listOfficialImages();
    if (urls.length === 0) throw new Error("데이터에서 공식 이미지를 하나도 찾지 못했습니다.");
    const { StoredImages } = loadSite(["StoredImages"]);
    const images = Object.fromEntries(urls.filter((url) => StoredImages[url]).map((url) => [url, StoredImages[url]]));
    fs.mkdirSync(IMAGE_DIR, { recursive: true });

    const queue = urls.filter((url) => !images[url]);
    const failed = [];
    let added = 0;
    await Promise.all(Array.from({ length: PARALLEL }, async () => {
        for (let url = queue.shift(); url; url = queue.shift()) {
            try {
                const copy = await makeCopy(await download(url));
                fs.writeFileSync(path.join(IMAGE_DIR, copy.name), copy.data);
                images[url] = [copy.name, copy.width, copy.height];
                added++;
            } catch (e) {
                failed.push(`${url} (${(e.cause && e.cause.code) || e.message})`);
            }
        }
    }));

    const used = new Set(Object.values(images).map(([name]) => name));
    const files = fs.readdirSync(IMAGE_DIR);
    files.filter((name) => !used.has(name)).forEach((name) => fs.unlinkSync(path.join(IMAGE_DIR, name)));
    fs.writeFileSync(LIST_FILE, renderList(images));

    const bytes = [...used].reduce((sum, name) => sum + fs.statSync(path.join(IMAGE_DIR, name)).size, 0);
    console.log(`공식 이미지 ${urls.length}장 중 사본 ${Object.keys(images).length}장 (새로 ${added}장), 모두 ${(bytes / 1024 / 1024).toFixed(1)}MB`);
    if (failed.length) console.log(`받지 못한 이미지 ${failed.length}장:\n- ${failed.join("\n- ")}`);
}

module.exports = { IMAGE_DIR, listOfficialImages, makeCopy, renderList };

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });
