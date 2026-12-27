#!/usr/bin/env node
/**
 * "[부트캠프 등록 요청]"·"[동아리 등록 요청]" 이슈의 내용을 script.js 데이터에 넣는 스크립트 (GitHub Actions 에서 실행)
 *
 * 사용법:
 *   node scripts/apply-listing-submission.js <이슈 이벤트 JSON 경로>
 * 성공하면 script.js 를 고치고, 결과(종류·키·이름·영문 이름)를 표준 출력에 JSON 으로 씁니다.
 * 내용을 다시 검사하므로 이슈 본문을 손으로 고쳐도 허용된 값만 들어갑니다.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const sub = require("./lib/listing-submission.js");

const ROOT = path.join(__dirname, "..");
const SCRIPT = path.join(ROOT, "script.js");

function kstToday() {
    return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function main() {
    const eventPath = process.argv[2];
    if (!eventPath) throw new Error("이벤트 JSON 경로를 넘겨 주세요.");
    const event = JSON.parse(fs.readFileSync(eventPath, "utf8"));
    const issue = event.issue;
    if (!issue) throw new Error("이슈 이벤트가 아닙니다.");
    const kind = sub.kindFromTitle(issue.title);
    if (!kind) throw new Error("부트캠프·동아리 등록 요청 이슈가 아닙니다.");

    const raw = sub.decodeFromIssue(issue.body);
    if (!raw) throw new Error("이슈 본문에서 등록 내용을 찾지 못했습니다.");
    if (raw.kind && raw.kind !== kind) throw new Error("이슈 제목과 본문의 등록 종류가 다릅니다.");

    const today = kstToday();
    const submission = sub.normalizeSubmission(kind, raw, { today });
    const before = fs.readFileSync(SCRIPT, "utf8");
    const after = sub.applyToScript(before, submission, { today, issueNumber: issue.number });

    // 고친 script.js 가 실행되고 새 항목이 들어갔는지 확인
    const conf = sub.KINDS[kind];
    const ctx = vm.createContext({ window: {}, document: { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {} }), body: { appendChild() {} } }, console, Date, Intl, URLSearchParams });
    vm.runInContext(after, ctx, { filename: "script.js" });
    const k = JSON.stringify(submission.key);
    const ok = vm.runInContext(`!!(${conf.object}[${k}]${conf.details ? ` && ItemDetails.${conf.details}[${k}]` : ""})`, ctx);
    if (!ok) throw new Error("script.js 에 항목이 들어가지 않았습니다.");

    fs.writeFileSync(SCRIPT, after);
    process.stdout.write(JSON.stringify({ kind, key: submission.key, slug: submission.slug, name: submission.name, link: submission.link }) + "\n");
}

try {
    main();
} catch (e) {
    const msg = e instanceof sub.SubmissionError ? e.message : `처리 중 오류: ${e.message}`;
    process.stderr.write(msg + "\n");
    process.exit(1);
}
