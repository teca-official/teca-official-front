#!/usr/bin/env node
/**
 * 등록 PR 이 머지되면 등록한 쪽 연락 이메일로 "등록이 완료됐어요" 안내를 보냅니다 (GitHub Actions 에서 실행).
 * 대회(/hackathon/submit), 부트캠프(/bootcamp/submit), 동아리(/club/submit) 등록 폼 이슈를 모두 처리합니다.
 *
 * 사용법: node scripts/send-submission-mail.js <pull_request 이벤트 JSON 경로>
 *
 * 환경 변수
 *   GH_TOKEN               이슈 읽기·댓글용 (Actions 의 github.token)
 *   GITHUB_REPOSITORY      owner/repo
 *   RESEND_API_KEY         Resend API 키 (없으면 건너뜀)
 *   SUBMISSION_EMAIL_KEY   연락 이메일 암호화 키 (Vercel 의 같은 이름 값과 같아야 함, 없으면 건너뜀)
 *   MAIL_FROM              보내는 주소 (기본값 "teca <noreply@teca-official.co.kr>", Resend 에서 인증한 도메인이어야 함)
 *   MAIL_REPLY_TO          답장 받을 주소 (선택)
 *   SITE_URL               기본값 https://teca-official.co.kr
 *
 * 메일 주소는 로그나 댓글에 남기지 않습니다. 한 번 보낸 이슈에는 다시 보내지 않습니다.
 */

const fs = require("fs");
const sub = require("./lib/hackathon-submission.js");
const listing = require("./lib/listing-submission.js");

// 이슈 제목 앞머리 → 종류. 라벨은 등록 폼(Vercel 함수)이 붙인 것이어야 합니다.
const KINDS = {
    hackathon: { label: "대회 등록 폼", titlePrefix: sub.ISSUE_TITLE_PREFIX, decode: sub.decodeFromIssue, fallbackName: "대회" },
    bootcamp: { ...listing.KINDS.bootcamp, decode: listing.decodeFromIssue, fallbackName: "부트캠프" },
    club: { ...listing.KINDS.club, decode: listing.decodeFromIssue, fallbackName: "동아리" },
};

function kindOf(issue) {
    const t = String(issue.title || "");
    const kind = Object.keys(KINDS).find(k => t.startsWith(KINDS[k].titlePrefix));
    if (!kind || !(issue.labels || []).some(l => l.name === KINDS[kind].label)) return null;
    return kind;
}
const SENT_MARK = "<!-- teca-mail-sent -->";

async function gh(path, init = {}) {
    const r = await fetch(`https://api.github.com${path}`, {
        ...init,
        headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${process.env.GH_TOKEN}`,
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "teca-hackathon-submissions",
            ...(init.body ? { "Content-Type": "application/json" } : {}),
        },
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`GitHub ${r.status} ${data.message || ""}`);
    return data;
}

function mailText({ kind, name, slug, site }) {
    const lines = ["안녕하세요, teca입니다.", ""];
    if (kind === "hackathon") {
        lines.push(`보내 주신 '${name}' 대회 정보를 확인하고 teca 해커톤·대회 목록에 올렸어요.`, "", `상세 페이지: ${site}/hackathon/${slug}`);
    } else if (kind === "bootcamp") {
        lines.push(`보내 주신 '${name}' 과정 정보를 확인하고 teca 부트캠프 목록에 올렸어요.`, "", `상세 페이지: ${site}/bootcamp/${slug}`);
    } else {
        lines.push(`보내 주신 '${name}' 모집 정보를 확인하고 teca IT 동아리 목록에 올렸어요.`, "", `IT 동아리 목록: ${site}/`);
    }
    lines.push("", "고칠 내용이 생기면 등록 폼으로 다시 보내 주세요.", "", "teca 드림");
    return { subject: `[teca] ${name} 등록이 완료됐어요`, text: lines.join("\n") };
}

async function main() {
    const event = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
    const pr = event.pull_request;
    if (!pr || !pr.merged) return console.log("머지된 PR 이 아니라 건너뜁니다.");
    const m = /^feat\/#(\d+)-script$/.exec(pr.head && pr.head.ref || "");
    if (!m) return console.log("등록 PR 브랜치가 아니라 건너뜁니다.");
    const num = m[1];

    if (!process.env.RESEND_API_KEY || !process.env.SUBMISSION_EMAIL_KEY) {
        return console.log("RESEND_API_KEY 또는 SUBMISSION_EMAIL_KEY 가 없어 메일을 보내지 않습니다.");
    }
    const repo = process.env.GITHUB_REPOSITORY;
    const issue = await gh(`/repos/${repo}/issues/${num}`);
    const kind = kindOf(issue);
    if (!kind) return console.log(`#${num} 은 등록 폼 이슈가 아니라 건너뜁니다.`);
    const comments = await gh(`/repos/${repo}/issues/${num}/comments?per_page=100`);
    if (comments.some(c => String(c.body || "").includes(SENT_MARK))) return console.log("이미 안내 메일을 보냈습니다.");

    const email = sub.decryptContact(issue.body, process.env.SUBMISSION_EMAIL_KEY);
    if (!email) return console.log("연락 이메일이 없어 건너뜁니다.");
    const raw = KINDS[kind].decode(issue.body) || {};
    const name = String(raw.name || KINDS[kind].fallbackName).slice(0, 80);
    const slug = /^[a-z0-9-]{1,40}$/.test(raw.slug || "") ? raw.slug : "";
    const site = (process.env.SITE_URL || "https://teca-official.co.kr").replace(/\/+$/, "");
    const { subject, text } = mailText({ kind, name, slug, site });

    const payload = { from: process.env.MAIL_FROM || "teca <noreply@teca-official.co.kr>", to: [email], subject, text };
    if (process.env.MAIL_REPLY_TO) payload.reply_to = process.env.MAIL_REPLY_TO;
    const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Resend ${r.status} ${data.message || data.name || ""}`);

    await gh(`/repos/${repo}/issues/${num}/comments`, { method: "POST", body: JSON.stringify({ body: `등록 완료 안내 메일을 보냈어요. ${SENT_MARK}` }) });
    console.log(`#${num} 안내 메일을 보냈습니다.`);
}

main().catch(e => { console.error(e.message); process.exit(1); });
