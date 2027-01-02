#!/usr/bin/env node
/**
 * script.js에서 링크가 인스타그램인 항목의 최근 게시물을 Instagram Graph API(Business Discovery)로 읽어
 * 모집 공고로 보이는 게시물을 마크다운 리포트로 출력하는 스크립트
 *
 * 환경 변수:
 *   IG_ACCESS_TOKEN  페이지 액세스 토큰 (scripts/setup-ig-token.sh 로 발급)
 *   IG_USER_ID       조회에 사용하는 내 Instagram 프로페셔널 계정 ID
 *
 * 사용법:
 *   node scripts/check-instagram-posts.js [--days 8] [--out report.md] [--debug]
 *   --debug: 계정별 최근 게시물 날짜와 캡션 앞부분을 stderr로 출력 (키워드 점검용)
 *
 * 모든 계정을 읽지 못하면(토큰 만료 등) '감지 0건'과 구분되게 이유를 로그에 남기고 broken=true 를 내보냅니다.
 * 워크플로(instagram-watch.yml)가 이슈를 열고 실패로 끝냅니다.
 *
 * 프로페셔널(비즈니스/크리에이터) 계정만 조회할 수 있습니다. 개인 계정은 리포트 하단에 '조회 불가'로 표시됩니다.
 */

const fs = require("fs");
const { readDataSource } = require("./lib/site.js");

const API = "https://graph.facebook.com/v27.0";
const KEYWORDS = /모집|리크루팅|지원\s*(기간|하기|서|자격|마감)|서류\s*(접수|마감)|접수|신규\s*회원|\d+\s*기\b|recruit|apply/i;

function parseArgs(argv) {
    const args = { days: 8 };
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === "--days") args.days = Number(argv[++i]);
        else if (argv[i] === "--out") args.out = argv[++i];
        else if (argv[i] === "--debug") args.debug = true;
    }
    return args;
}

// 인스타그램 링크를 가진 항목을 계정별로 묶기
function extractInstagramAccounts(source) {
    const accounts = new Map();
    for (const line of source.split("\n")) {
        const m = line.match(/^\s+([A-Z0-9_]+): \{.*?name: "([^"]*)".*?link: "https:\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9._]+)\/?".*?recruitStart: "([^"]*)".*?recruitEnd: "([^"]*)"/);
        if (!m) continue;
        const [, key, name, username, recruitStart, recruitEnd] = m;
        if (!accounts.has(username)) accounts.set(username, []);
        accounts.get(username).push({ key, name, recruitStart, recruitEnd });
    }
    return accounts;
}

async function fetchRecentMedia(username, token, igUserId) {
    const fields = `business_discovery.username(${username}){username,media.limit(25){caption,timestamp,permalink}}`;
    const url = `${API}/${igUserId}?fields=${encodeURIComponent(fields)}&access_token=${encodeURIComponent(token)}`;
    const res = await fetch(url);
    const json = await res.json();
    if (json.error) throw new Error(`${json.error.code}: ${json.error.message}`);
    return json.business_discovery.media?.data || [];
}

// 하나도 읽지 못했으면 계정 문제가 아니라 감지 자체가 멈춘 것으로 봅니다
function isBroken(accountCount, failureCount) {
    return accountCount === 0 || failureCount === accountCount;
}

function excerpt(caption) {
    const oneLine = (caption || "").replace(/\s+/g, " ").trim();
    return oneLine.length > 140 ? oneLine.slice(0, 140) + "…" : oneLine;
}

async function main() {
    const args = parseArgs(process.argv.slice(2));
    const token = process.env.IG_ACCESS_TOKEN;
    const igUserId = process.env.IG_USER_ID;
    if (!token || !igUserId) {
        console.error("IG_ACCESS_TOKEN, IG_USER_ID 환경 변수가 필요합니다.");
        process.exit(1);
    }

    const accounts = extractInstagramAccounts(readDataSource());
    const since = Date.now() - args.days * 24 * 60 * 60 * 1000;
    const hits = [];
    const failures = [];

    for (const [username, entries] of accounts) {
        try {
            const media = await fetchRecentMedia(username, token, igUserId);
            for (const post of media) {
                if (args.debug) console.error(`[@${username}] ${post.timestamp.slice(0, 10)} ${KEYWORDS.test(post.caption || "") ? "✔" : "·"} ${excerpt(post.caption).slice(0, 70)}`);
                if (new Date(post.timestamp).getTime() < since) continue;
                if (!KEYWORDS.test(post.caption || "")) continue;
                hits.push({ username, entries, post });
            }
        } catch (e) {
            failures.push({ username, entries, reason: e.message.startsWith("110:") ? "개인 계정이거나 사용자명이 바뀜" : e.message });
        }
    }

    const broken = isBroken(accounts.size, failures.length);
    const names = (entries) => entries.map((e) => `${e.name} (\`${e.key}\`: ${e.recruitStart} ~ ${e.recruitEnd})`).join("<br>");
    const lines = [
        `> 자동 생성 리포트 · 최근 ${args.days}일 · 인스타그램 계정 ${accounts.size}개 검사`,
        "",
    ];
    if (broken) {
        lines.push("## 🔴 감지가 멈췄습니다", "", "모든 계정을 읽지 못했습니다. 토큰이 만료됐을 수 있습니다. 아래 이유를 확인하고 `bash scripts/setup-ig-token.sh`로 토큰을 다시 저장해 주세요.", "");
    } else if (hits.length) {
        lines.push(
            `## 📸 모집 공고로 보이는 게시물 (${hits.length})`,
            "",
            "게시물을 확인하고 실제 모집 공고라면 `script.js`의 `recruitStart` / `recruitEnd`를 갱신해 주세요.",
            "",
            "| 계정 | 현재 등록된 항목 | 게시일 | 내용 |",
            "|---|---|---|---|",
            ...hits.map(({ username, entries, post }) => `| [@${username}](${post.permalink}) | ${names(entries)} | ${post.timestamp.slice(0, 10)} | ${excerpt(post.caption).replace(/\|/g, "\\|")} |`),
            ""
        );
    } else {
        lines.push("✅ 최근 모집 공고로 보이는 게시물이 없습니다.", "");
    }
    if (failures.length) {
        lines.push(
            `## ⚪ 조회 불가 (${failures.length})`,
            "",
            "Business Discovery는 프로페셔널(비즈니스/크리에이터) 계정만 조회할 수 있습니다.",
            "",
            ...failures.map(({ username, entries, reason }) => `- @${username} — ${entries.map((e) => e.name).join(", ")} · ${reason}`),
            ""
        );
    }

    const markdown = lines.join("\n");
    if (args.out) fs.writeFileSync(args.out, markdown + "\n");
    else console.log(markdown);

    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `hits=${hits.length}\nbroken=${broken}\n`);
    failures.forEach(({ username, reason }) => console.error(`[@${username}] 조회 불가: ${reason}`));
    console.error(`계정 ${accounts.size}개 / 감지 ${hits.length}건 / 조회 불가 ${failures.length}개`);
}

main().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
