// ── 새 대회 주간 메일 신청 (해커톤 페이지) ──
// 이메일 → 메일로 받은 인증번호 6자리 순서로 신청합니다. 서버: api/newsletter.js, 발송: scripts/send-weekly-newsletter.js
// 서버가 신청을 받을 준비가 됐을 때만(ready) 신청 칸을 보여 줍니다. 이메일은 통계에 보내지 않습니다.
// 통계: 인증번호를 받으면 newsletter_request, 신청이 끝나면 newsletter_subscribe
async function setupNewsletterForm() {
    const sidebar = document.getElementById('hackathon-sidebar');
    if (!sidebar || document.getElementById('newsletter')) return;
    try {
        const r = await fetch('/api/newsletter');
        if (!r.ok || !(await r.json()).ready) return;
    } catch (e) {
        return;
    }

    const input = 'w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-base px-3 py-2.5 focus:border-slate-900 focus:ring-slate-900 dark:focus:border-slate-300 dark:focus:ring-slate-300';
    const button = 'w-full rounded bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold px-4 py-3 disabled:opacity-50';
    const section = document.createElement('section');
    section.id = 'newsletter';
    section.innerHTML = `
        <h2 class="font-bold pb-2 mb-3 border-b border-slate-900 dark:border-slate-300">새 대회 주간 메일</h2>
        <form data-step="email" class="space-y-3" novalidate>
            <p class="text-slate-600 dark:text-slate-400">새로 올라온 해커톤·대회만 모아 일요일 저녁에 보내 드려요. 로그인은 필요 없어요.</p>
            <label for="newsletter-email" class="sr-only">이메일 주소</label>
            <input id="newsletter-email" name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="이메일 주소" class="${input}">
            <input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="absolute -left-[9999px] w-px h-px opacity-0">
            <label class="flex items-start gap-2 cursor-pointer"><input id="newsletter-agree" name="agree" type="checkbox" class="mt-0.5 rounded-sm border-slate-400 text-slate-900 focus:ring-slate-900"><span>이메일을 모으고 쓰는 것에 동의해요 (필수)</span></label>
            <details class="text-[13px] text-slate-500 dark:text-slate-400"><summary class="cursor-pointer">동의 내용 보기</summary>
                <ul class="mt-2 space-y-1">
                    <li>모으는 것: 이메일 주소</li>
                    <li>쓰는 곳: 인증번호와 새 대회 주간 메일 발송</li>
                    <li>보관: 수신을 거부할 때까지. 거부하면 바로 발송이 멈추고, 다음 발송 때 주소를 지워요.</li>
                    <li>맡기는 곳: 메일 발송 서비스 Resend (미국)</li>
                    <li>동의하지 않아도 사이트는 그대로 쓸 수 있고, 주간 메일만 받을 수 없어요.</li>
                </ul>
            </details>
            <button type="submit" class="${button}">인증번호 받기</button>
        </form>
        <form data-step="code" class="space-y-3" novalidate hidden>
            <p class="text-slate-600 dark:text-slate-400"><b data-email class="text-slate-900 dark:text-slate-100 break-all"></b> 주소로 인증번호를 보냈어요. 10분 안에 넣어 주세요.</p>
            <label for="newsletter-code" class="sr-only">인증번호 6자리</label>
            <input id="newsletter-code" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="인증번호 6자리" class="${input} tabular-nums">
            <button type="submit" class="${button}">신청 끝내기</button>
            <button type="button" data-back class="text-[13px] text-slate-600 dark:text-slate-400 underline underline-offset-4">이메일을 고치거나 번호 다시 받기</button>
        </form>
        <p data-done tabindex="-1" class="text-slate-600 dark:text-slate-400" hidden>신청이 끝났어요. 새 대회가 올라온 주의 일요일 저녁에 메일을 보내 드릴게요.</p>
        <p data-error role="alert" class="mt-3 font-medium text-red-700 dark:text-red-400" hidden></p>`;
    sidebar.insertBefore(section, sidebar.querySelector(':scope > p'));

    const [emailForm, codeForm] = section.querySelectorAll('form');
    const error = section.querySelector('[data-error]');
    const startedAt = Date.now();
    let email = '';
    let token = '';

    const showError = (message) => {
        error.textContent = message;
        error.hidden = !message;
    };

    async function post(form, body) {
        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        showError('');
        try {
            const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            const data = await r.json();
            if (r.ok && data.ok) return data;
            showError(data.message || '잠시 뒤 다시 시도해 주세요.');
        } catch (e) {
            showError('연결이 안 됐어요. 잠시 뒤 다시 시도해 주세요.');
        } finally {
            submit.disabled = false;
        }
        return null;
    }

    emailForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const f = emailForm.elements;
        email = f.email.value.trim();
        if (!email || !f.email.checkValidity()) return showError('이메일 주소를 다시 확인해 주세요.');
        if (!f.agree.checked) return showError('이메일을 모으고 쓰는 것에 동의해 주세요.');
        const data = await post(emailForm, { action: 'request', email, agree: true, website: f.website.value, elapsedMs: Date.now() - startedAt });
        if (!data) return;
        token = data.token;
        section.querySelector('[data-email]').textContent = email;
        emailForm.hidden = true;
        codeForm.hidden = false;
        codeForm.elements.code.value = '';
        codeForm.elements.code.focus();
        trackEvent('newsletter_request', { page: getPageName() });
    });

    codeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const code = codeForm.elements.code.value.replace(/\s/g, '');
        if (!/^\d{6}$/.test(code)) return showError('인증번호 6자리를 넣어 주세요.');
        const data = await post(codeForm, { action: 'verify', email, code, token });
        if (!data) return;
        codeForm.hidden = true;
        const done = section.querySelector('[data-done]');
        done.hidden = false;
        done.focus();
        trackEvent('newsletter_subscribe', { page: getPageName() });
    });

    section.querySelector('[data-back]').addEventListener('click', () => {
        showError('');
        codeForm.hidden = true;
        emailForm.hidden = false;
        emailForm.elements.email.focus();
    });
}
