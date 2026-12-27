#!/usr/bin/env node
/**
 * 등록 PR 이 머지되면 주최 측 연락 이메일로 "등록이 완료됐어요" 안내를 보냅니다 (GitHub Actions 에서 실행).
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

const LABEL = "대회 등록 폼";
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

function mailText({ name, slug, site }) {
    const url = `${site}/hackathon/${slug}`;
    return {
        subject: `[teca] ${name} 등록이 완료됐어요`,
        text: [
            "안녕하세요, teca입니다.",
            "",
            `보내 주신 '${name}' 대회 정보를 확인하고 teca 해커톤·대회 목록에 올렸어요.`,
            "",
            `상세 페이지: ${url}`,
            "",
            "고칠 내용이 생기면 등록 폼으로 다시 보내 주세요.",
            "",
            "teca 드림",
        ].join("\n"),
    };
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
    if (!String(issue.title || "").startsWith(sub.ISSUE_TITLE_PREFIX) || !(issue.labels || []).some(l => l.name === LABEL)) {
        return console.log(`#${num} 은 등록 폼 이슈가 아니라 건너뜁니다.`);
    }
    const comments = await gh(`/repos/${repo}/issues/${num}/comments?per_page=100`);
    if (comments.some(c => String(c.body || "").includes(SENT_MARK))) return console.log("이미 안내 메일을 보냈습니다.");

    const email = sub.decryptContact(issue.body, process.env.SUBMISSION_EMAIL_KEY);
    if (!email) return console.log("연락 이메일이 없어 건너뜁니다.");
    const raw = sub.decodeFromIssue(issue.body) || {};
    const name = String(raw.name || "대회").slice(0, 80);
    const slug = /^[a-z0-9-]{1,40}$/.test(raw.slug || "") ? raw.slug : "";
    const site = (process.env.SITE_URL || "https://teca-official.co.kr").replace(/\/+$/, "");
    const { subject, text } = mailText({ name, slug, site });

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
