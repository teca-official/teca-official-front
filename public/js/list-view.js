// 목록 그리기: 배지, PC 표, 모바일 카드, 지난 수상작

function getEligibilityBadge(type) {
    if (type === Eligibility.UNIVERSITY) return `<span class="px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 text-xs w-fit">대학생</span>`;
    if (type === Eligibility.WORKER) return `<span class="px-2 py-0.5 rounded bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 text-xs w-fit">현직자</span>`;
    if (type === Eligibility.SINCHON) return `<span class="px-2 py-0.5 rounded bg-pink-100 dark:bg-pink-900/40 text-pink-800 dark:text-pink-300 text-xs w-fit">신촌지역대학생</span>`;
    return "";
}

function getCostBadge(cost) {
    if (cost === BootcampCost.FREE) return `<span class="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 text-xs w-fit">무료</span>`;
    if (cost === BootcampCost.GOV_FUNDED) return `<span class="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 text-xs w-fit">국비지원</span>`;
    if (cost === BootcampCost.PAID) return `<span class="px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300 text-xs w-fit">유료</span>`;
    return "";
}

function getPrizeBadge(prize) {
    if (prize === HackathonPrize.PRIZE) return `<span class="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/40 text-violet-800 dark:text-violet-300 text-xs w-fit">상금</span>`;
    if (prize === HackathonPrize.RECRUITMENT) return `<span class="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 text-xs w-fit">채용우대</span>`;
    if (prize === HackathonPrize.RESEARCH) return `<span class="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-xs w-fit">연구지원</span>`;
    if (prize === HackathonPrize.CERTIFICATE) return `<span class="px-2 py-0.5 rounded bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 text-xs w-fit">수료증</span>`;
    return "";
}

function getPrizeAmountHtml(club, size = 'base') {
    if (!club.prizeAmount) return '';
    const text = size === 'lg' ? 'text-base' : 'text-sm';
    return `<span class="${text} font-extrabold text-violet-700 dark:text-violet-300 whitespace-nowrap">💰 ${club.prizeAmount}</span>`;
}

function getRecruitStatusBadge(club) {
    const status = getRecruitStatus(club);
    if (status === 'open') return `<span class="shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">접수중</span>`;
    if (status === 'upcoming') return `<span class="shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-xs font-semibold">접수예정</span>`;
    return `<span class="shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs font-semibold">마감</span>`;
}

function getYearBadge(dateStr) {
    const match = dateStr.match(/(\d{4})$/);
    if (!match) return '';
    const year = match[1];
    const colorClass = year === '2026' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400';
    return `<span class="text-xs px-1.5 py-0.5 rounded font-semibold ${colorClass}">${year}</span>`;
}

function getDdayClass(info) {
    if (info.status === 'upcoming') return 'text-blue-700 dark:text-blue-400';
    if (info.status === 'closed') return 'text-slate-400 dark:text-slate-500';
    if (info.days !== null && info.days <= 7) return 'text-orange-700 dark:text-orange-400';
    return 'text-slate-900 dark:text-slate-100';
}

function getFieldTags(club) {
    return club.fields.map(f => `<span class="px-1.5 py-0.5 rounded ${f.class} text-xs font-medium whitespace-nowrap">${f.name}</span>`).join('');
}

// 대회 분야 태그(회색). 딱 맞는 분야가 없는 대회는 기술 태그로 대신합니다
function getThemeTags(club) {
    if (!(club.themes || []).length) return getFieldTags(club);
    return club.themes.map(t => `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium whitespace-nowrap">${t}</span>`).join('');
}

function getModeTag(club) {
    return club.mode ? `<span class="font-medium text-slate-700 dark:text-slate-300">${club.mode}</span> · ` : '';
}

// 총상금: "3,200만원 + $1,000"처럼 더한 금액은 "+" 앞에서 줄을 바꿔 칸이 넓어지지 않게 합니다
function getPrizeAmountLinesHtml(prizeAmount) {
    return prizeAmount.split(/\s*\+\s*/).map((part, i) => `<span class="block">${i ? '+ ' : ''}${part}</span>`).join('');
}

function getHackathonPrizeHtml(club) {
    const amount = club.prizeAmount ? `<span class="font-semibold tabular-nums break-keep">${getPrizeAmountLinesHtml(club.prizeAmount)}</span>` : '';
    const badges = club.prize.map(p => getPrizeBadge(p)).join('');
    return `${amount}<div class="flex flex-wrap justify-end gap-1 ${amount ? 'mt-1' : ''}">${badges}</div>`;
}

function getNewBadgeHtml(club, now) {
    return isNewItem(club, now) ? `<span class="ml-1.5 align-middle text-[11px] font-bold tracking-wide text-primary">NEW</span>` : '';
}

function getSaveButtonHtml(club, extraClass = '-m-1') {
    const key = getHackathonKey(club);
    if (!key) return '';
    const saved = isSavedHackathon(club);
    return `<button type="button" data-save-key="${escapeAttr(key)}" aria-pressed="${saved ? 'true' : 'false'}" aria-label="${saved ? '관심 대회에서 빼기' : '관심 대회로 저장'}" title="${saved ? '관심 대회에서 빼기' : '관심 대회로 저장'}" class="relative z-10 shrink-0 inline-flex items-center justify-center w-8 h-8 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${saved ? 'text-primary' : 'text-slate-300 dark:text-slate-600 hover:text-slate-500'} ${extraClass}"><span class="material-symbols-outlined text-[20px] leading-none" style="font-variation-settings: 'FILL' ${saved ? 1 : 0}">bookmark</span></button>`;
}

function updateSaveButtons(key, saved) {
    document.querySelectorAll(`[data-save-key="${key}"]`).forEach(btn => {
        btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
        const label = saved ? '관심 대회에서 빼기' : '관심 대회로 저장';
        btn.setAttribute('aria-label', label);
        btn.title = label;
        btn.classList.toggle('text-primary', saved);
        btn.classList.toggle('text-slate-300', !saved);
        btn.classList.toggle('dark:text-slate-600', !saved);
        btn.classList.toggle('hover:text-slate-500', !saved);
        const icon = btn.querySelector('.material-symbols-outlined');
        if (icon) icon.style.fontVariationSettings = `'FILL' ${saved ? 1 : 0}`;
    });
}

// 마감일 칸: 날짜 아래에 시간을 둡니다
function getHackathonEndHtml(club, now) {
    const { date, time } = getShortDateParts(club.recruitEnd, now);
    return `${date}${time ? `<span class="block text-[13px] text-slate-500 dark:text-slate-400">${time}</span>` : ''}`;
}

function renderHackathonTable(clubs) {
    const tbody = document.getElementById('club-list');
    if (!tbody) return;
    if (clubs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-12 text-slate-500">조건에 맞는 대회가 없습니다.</td></tr>`;
        return;
    }
    const now = new Date();
    tbody.innerHTML = clubs.map(club => {
        const info = getDdayInfo(club, now);
        const closed = info.status === 'closed';
        const name = `<a ${getItemLinkAttrs(club)} class="font-semibold text-[15px] leading-snug hover:underline underline-offset-4 after:absolute after:inset-0">${club.name}</a>`;
        return `
        <tr class="relative group hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors ${closed ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            <td class="px-3 py-3.5 align-top"><span class="font-semibold tabular-nums whitespace-nowrap ${getDdayClass(info)}">${info.label}</span></td>
            <td class="px-3 py-3.5 align-top"><div>${name}${getNewBadgeHtml(club, now)}</div><p class="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400 line-clamp-1">${getModeTag(club)}${club.description}</p>${getPastWinnersHtml(club.name, 'mt-1.5')}</td>
            <td class="px-3 py-3.5 align-top text-sm tabular-nums whitespace-nowrap">${getHackathonEndHtml(club, now)}</td>
            <td class="px-3 py-3.5 align-top text-sm text-right"><div class="flex flex-col items-end">${getHackathonPrizeHtml(club)}</div></td>
            <td class="px-3 py-3.5 align-top"><div class="flex flex-wrap gap-1">${getThemeTags(club)}</div></td>
            <td class="pl-1 pr-3 py-2.5 align-top text-right">${getSaveButtonHtml(club)}</td>
        </tr>`;
    }).join('');
    bindPastWinnerClicks(tbody, 'desktop');
}

function renderHackathonMobile(clubs) {
    const container = document.getElementById('club-list-mobile');
    if (!container) return;
    if (clubs.length === 0) {
        container.innerHTML = `<div class="text-center py-12 text-slate-500">조건에 맞는 대회가 없습니다.</div>`;
        return;
    }
    const now = new Date();
    container.innerHTML = clubs.map(club => {
        const info = getDdayInfo(club, now);
        const hrefAttr = getItemLinkAttrs(club);
        const prize = club.prizeAmount ? `<span class="font-semibold tabular-nums">${club.prizeAmount}</span>` : '';
        return `
        <div class="relative flex gap-3 py-4 border-b border-slate-200 dark:border-slate-800 ${info.status === 'closed' ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            <span class="w-14 shrink-0 font-semibold tabular-nums text-sm pt-0.5 ${getDdayClass(info)}">${info.label}</span>
            <span class="min-w-0 flex-1">
                <a ${hrefAttr} class="block font-semibold leading-snug after:absolute after:inset-0">${club.name}${getNewBadgeHtml(club, now)}</a>
                <span class="block mt-0.5 text-[13px] text-slate-500 dark:text-slate-400 line-clamp-1">${club.description}</span>
                <span class="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[13px]">
                    <span class="tabular-nums text-slate-600 dark:text-slate-300">마감 ${formatShortDate(club.recruitEnd, now)}</span>
                    ${club.mode ? `<span class="text-slate-600 dark:text-slate-300">${club.mode}</span>` : ''}
                    ${prize}
                    ${club.prize.map(p => getPrizeBadge(p)).join('')}
                    ${getThemeTags(club)}
                </span>
            </span>
            ${getSaveButtonHtml(club, '-mt-1 -mr-1.5')}
        </div>`;
    }).join('');
    decoratePastWinnerCards(container);
}

function getBootcampDdayClass(info) {
    if (info.status === 'tbd') return 'text-slate-500 dark:text-slate-400';
    // 부트캠프는 테마 녹색으로 마감 임박을 강조 (해커톤은 주황)
    if (info.status === 'open' && info.days !== null && info.days <= 7) return 'text-emerald-700 dark:text-emerald-400';
    return getDdayClass(info);
}

// 마감일 칸: 날짜가 있으면 "1.03 (일)", 없으면 원문("공고 확인", "추후 공지" 등)
function getBootcampEndText(club, now = new Date()) {
    return parseDate(club.recruitEnd || '') ? formatShortDate(club.recruitEnd, now) : (club.recruitEnd || '');
}

// 교육 기간: ["12월", ..., "7월"] → "12월~7월 교육"
function getBootcampActivityTag(club) {
    const months = (club.activity || []).filter(m => /^\d+월$/.test(m));
    if (months.length === 0) return '';
    const text = months.length === 1 ? months[0] : `${months[0]}~${months[months.length - 1]}`;
    return `<span class="font-medium text-slate-700 dark:text-slate-300">${text} 교육</span> · `;
}

// 상태 칸: "모집 중" + D-day / "모집 예정" + 시작일 / "마감" / "공고 확인"
function getBootcampStatusHtml(info) {
    const label = { open: '모집 중', upcoming: '모집 예정', closed: '마감', tbd: '공고 확인' }[info.status];
    const tone = info.status === 'open'
        ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-400/30'
        : info.status === 'upcoming'
            ? 'bg-slate-50 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-500/30'
            : 'bg-white text-slate-500 ring-slate-300 dark:bg-transparent dark:text-slate-400 dark:ring-slate-700';
    const sub = info.status === 'open' && info.label !== '모집 중' ? info.label : info.status === 'upcoming' ? info.label : '';
    return `<span class="inline-flex px-2 py-0.5 rounded text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${tone}">${label}</span>${sub ? `<span class="block mt-1 text-xs font-semibold tabular-nums whitespace-nowrap ${getBootcampDdayClass(info)}">${sub}</span>` : ''}`;
}

// 혜택 태그: 채용 연계는 녹색으로 강조
function getBootcampTagsHtml(club) {
    const tags = getBootcampInfo(club).tags || [];
    return tags.map(t => t === BootcampTag.HIRING
        ? `<span class="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[11px] font-semibold whitespace-nowrap">${t}</span>`
        : `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] whitespace-nowrap">${t}</span>`).join('');
}

// 교육 기간: "26.12.29 ~ 27.5.18" (지난 기수면 표시), 날짜가 없으면 총 기간
function getBootcampEduPeriodText(club, now = new Date()) {
    const info = getBootcampInfo(club);
    const short = d => { const [y, m, dd] = d.split('-'); return `${y.slice(2)}.${Number(m)}.${Number(dd)}`; };
    if (info.eduStart || info.eduEnd) {
        const text = `${info.eduStart ? short(info.eduStart) : ''} ~ ${info.eduEnd ? short(info.eduEnd) : ''}`.trim();
        const past = info.eduEnd && new Date(`${info.eduEnd}T23:59:59+09:00`) < now;
        return past ? `${text} (지난 기수)` : text;
    }
    return info.duration || '';
}

function getBootcampModeText(club) {
    const info = getBootcampInfo(club);
    return [info.mode, info.location].filter(Boolean).join(' · ');
}

// 비용: 실제 부담 금액이 있으면 그 금액, 없으면 무료/국비지원/유료 배지
function getBootcampCostHtml(club) {
    const info = getBootcampInfo(club);
    const badges = (club.cost || []).map(c => getCostBadge(c)).join('');
    if (info.costText) return `<span class="block text-sm font-semibold text-slate-900 dark:text-slate-100">${escapeHtml(info.costText)}</span><div class="flex flex-wrap gap-1 mt-1">${badges}</div>`;
    return `<div class="flex flex-wrap gap-1">${badges}</div>`;
}

function renderBootcampTable(clubs) {
    const tbody = document.getElementById('club-list');
    if (!tbody) return;
    if (clubs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center py-12 text-slate-500">조건에 맞는 부트캠프가 없습니다.</td></tr>`;
        return;
    }
    const now = new Date();
    const muted = 'text-[13px] text-slate-500 dark:text-slate-400';
    tbody.innerHTML = clubs.map(club => {
        const info = getBootcampDdayInfo(club, now);
        const closed = info.status === 'closed';
        const bi = getBootcampInfo(club);
        const tags = getBootcampTagsHtml(club);
        const name = `<a ${getItemLinkAttrs(club)} class="font-semibold text-[15px] leading-snug hover:underline underline-offset-4 after:absolute after:inset-0">${club.name}</a>`;
        const period = getBootcampEduPeriodText(club, now);
        const mode = getBootcampModeText(club);
        return `
        <tr class="relative group hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors ${closed ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            <td class="px-3 py-3.5 align-top">${getBootcampStatusHtml(info)}</td>
            <td class="px-3 py-3.5 align-top"><div>${name}</div>${tags ? `<div class="flex flex-wrap gap-1 mt-1.5">${tags}</div>` : ''}</td>
            <td class="px-3 py-3.5 align-top text-sm tabular-nums whitespace-nowrap">${getBootcampEndText(club, now)}</td>
            <td class="px-3 py-3.5 align-top text-sm"><span class="block tabular-nums">${period || '<span class="text-slate-400">-</span>'}</span>${bi.hours ? `<span class="block mt-0.5 ${muted}">${escapeHtml(bi.hours)}</span>` : ''}</td>
            <td class="px-3 py-3.5 align-top text-sm">${mode ? escapeHtml(mode) : '<span class="text-slate-400">-</span>'}</td>
            <td class="px-3 py-3.5 align-top">${getBootcampCostHtml(club)}</td>
        </tr>`;
    }).join('');
}

function renderBootcampMobile(clubs) {
    const container = document.getElementById('club-list-mobile');
    if (!container) return;
    if (clubs.length === 0) {
        container.innerHTML = `<div class="text-center py-12 text-slate-500">조건에 맞는 부트캠프가 없습니다.</div>`;
        return;
    }
    const now = new Date();
    container.innerHTML = clubs.map(club => {
        const info = getBootcampDdayInfo(club, now);
        const bi = getBootcampInfo(club);
        const endText = getBootcampEndText(club, now);
        const hasEndDate = !!parseDate(club.recruitEnd || '');
        const period = getBootcampEduPeriodText(club, now);
        const mode = getBootcampModeText(club);
        const tags = getBootcampTagsHtml(club);
        const line = (label, value) => value ? `<span class="flex gap-2"><span class="w-12 shrink-0 text-slate-500 dark:text-slate-400">${label}</span><span class="min-w-0">${value}</span></span>` : '';
        return `
        <a ${getItemLinkAttrs(club)} class="block py-4 border-b border-slate-200 dark:border-slate-800 ${info.status === 'closed' ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            <span class="flex items-start justify-between gap-3">
                <span class="font-semibold leading-snug">${club.name}</span>
                <span class="shrink-0 text-right">${getBootcampStatusHtml(info)}</span>
            </span>
            ${tags ? `<span class="flex flex-wrap gap-1 mt-1.5">${tags}</span>` : ''}
            <span class="grid gap-1 mt-2 text-[13px]">
                ${line('마감', hasEndDate ? `<span class="tabular-nums">${endText}</span>` : escapeHtml(endText))}
                ${line('교육', period ? `<span class="tabular-nums">${escapeHtml(period)}</span>${bi.hours ? ` · ${escapeHtml(bi.hours)}` : ''}` : (bi.hours ? escapeHtml(bi.hours) : ''))}
                ${line('방식', mode ? escapeHtml(mode) : '')}
                ${line('비용', bi.costText ? escapeHtml(bi.costText) : (club.cost || []).join('·'))}
            </span>
        </a>`;
    }).join('');
}
const PAST_WINNER_TYPE_CLASS = {
    [PastWinnerType.OFFICIAL]: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    [PastWinnerType.INTERVIEW]: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    [PastWinnerType.BLOG]: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

function getPastWinnersHtml(name, extraClass = '') {
    const items = getPastWinnersByName(name);
    if (!items.length) return '';
    const list = items.map(item => `
        <li><a href="${escapeAttr(item.url)}" target="_blank" rel="noopener nofollow" class="group/pw flex items-start gap-1.5 py-0.5" data-past-winner="${escapeAttr(item.type)}">
            <span class="shrink-0 min-w-10 whitespace-nowrap tabular-nums text-slate-400 dark:text-slate-500">${escapeHtml(item.edition)}</span>
            <span class="shrink-0 px-1.5 rounded text-[11px] leading-5 font-medium ${PAST_WINNER_TYPE_CLASS[item.type] || PAST_WINNER_TYPE_CLASS[PastWinnerType.BLOG]}">${escapeHtml(item.type)}</span>
            <span class="min-w-0 text-slate-700 dark:text-slate-300 group-hover/pw:underline underline-offset-4">${escapeHtml(item.title)}</span>
        </a></li>`).join('');
    return `
    <details class="relative z-10 text-[13px] ${extraClass}" data-past-winners="${escapeAttr(name)}">
        <summary class="inline-flex items-center gap-1 cursor-pointer select-none font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 [&::-webkit-details-marker]:hidden list-none">🏆 지난 수상작 <span class="tabular-nums">${items.length}</span><span class="text-[10px] text-slate-400">▾</span></summary>
        <ul class="mt-1.5 mb-1 pl-3 border-l-2 border-slate-200 dark:border-slate-700">${list}</ul>
    </details>`;
}

function bindPastWinnerClicks(root, view) {
    root.querySelectorAll('details[data-past-winners]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.stopPropagation();
            const link = e.target.closest('a[data-past-winner]');
            if (link) trackEvent('past_winner_click', { club_name: el.dataset.pastWinners, link_type: link.dataset.pastWinner, link_url: link.href, view, page: getPageName() });
        });
        el.addEventListener('toggle', () => {
            if (el.open) trackEvent('past_winner_open', { club_name: el.dataset.pastWinners, view, page: getPageName() });
        });
    });
}

// 모바일 카드가 그려진 뒤 "지난 수상작" 목록을 카드 아래에 붙입니다. (표에는 renderHackathonTable 이 바로 넣습니다)
function decoratePastWinnerCards(container) {
    container.querySelectorAll('[data-club-name]').forEach(card => {
        const html = getPastWinnersHtml(card.dataset.clubName, 'pl-[68px] pb-3 border-b border-slate-200 dark:border-slate-800');
        if (!html) return;
        card.classList.remove('border-b', 'py-4');
        card.classList.add('pt-4', 'pb-2');
        card.insertAdjacentHTML('afterend', html);
    });
    bindPastWinnerClicks(container, 'mobile');
}

function renderTable(clubs = getAllClubs()) {
    if (window.isHackathonPage) return renderHackathonTable(clubs);
    if (window.isBootcampPage) return renderBootcampTable(clubs);
    const tbody = document.getElementById('club-list');
    if (!tbody) return;

    if (clubs.length === 0) {
        const cols = window.isHackathonPage ? 6 : window.isBootcampPage ? 7 : 8;
        const emptyLabel = window.isHackathonPage ? 'IT 대회' : '동아리';
        tbody.innerHTML = `<tr><td colspan="${cols}" class="text-center py-12 text-slate-500">조건에 맞는 ${emptyLabel}가 없습니다.</td></tr>`;
        return;
    }

    const hasPanel = !window.isHackathonPage && !window.isBootcampPage;
    tbody.innerHTML = clubs.map((club, index) => {
        // 상세 페이지가 있는 동아리는 상세(/club/키)로, 없으면 공식 홈페이지로
        const detail = getItemRef(club);
        const nameContent = detail
            ? `<a ${getItemLinkAttrs(club)} class="hover:underline decoration-2 underline-offset-4 after:absolute after:inset-0">${club.name}</a>`
            : club.link ? `<a href="${club.link}" target="_blank" class="hover:underline decoration-2 underline-offset-4">${club.name}</a>` : club.name;
        const row = `
        <tr class="${detail ? 'relative ' : ''}hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors group ${hasPanel ? 'cursor-pointer' : ''}" data-club-name="${club.name.replace(/"/g, '&quot;')}">
            <td class="px-4 py-4"><span class="font-bold">${nameContent}</span></td>
            <td class="px-4 py-5 text-sm font-bold"><div class="flex items-center gap-1.5 mb-0.5">${window.isHackathonPage ? getRecruitStatusBadge(club) : ''}<span class="whitespace-nowrap">${club.recruitStart}</span></div><span class="text-slate-400">→ ${club.recruitEnd}</span></td>
            <td class="px-4 py-5"><div class="flex gap-1 flex-wrap">${club.activity.map(m => `<span class="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-xs">${m}</span>`).join('')}</div></td>
            <td class="px-4 py-5"><div class="flex flex-col gap-1">${window.isHackathonPage ? getPrizeAmountHtml(club, 'lg') + club.prize.map(p => getPrizeBadge(p)).join('') : window.isBootcampPage ? club.cost.map(c => getCostBadge(c)).join('') : club.eligibility.map(e => getEligibilityBadge(e)).join('')}</div></td>
            <td class="px-4 py-5"><div class="flex flex-wrap gap-1.5">${club.fields.map(f => `<span class="px-2 py-0.5 rounded ${f.class} text-xs font-medium">${f.name}</span>`).join('')}</div></td>
            ${window.isHackathonPage ? '' : `<td class="px-4 py-5 text-center"><span class="flex justify-center gap-0.5">${club.dots}</span></td>`}
            <td class="px-4 py-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed min-w-[300px]">${club.description}</td>
        </tr>`;
        return row;
    }).join('');
}

// 모바일(768px 미만)은 목록이 첫 화면부터 보이도록, PC에서 목록 위에 있는 칸(data-mobile-slot:
// 부트캠프 추천 배너, 다가오는 동아리 일정)을 목록 세 번째 항목 아래(그리드는 두 줄 아래)로 옮깁니다. PC에서는 원래 자리로 돌아갑니다.
const MOBILE_SLOT_AFTER = { list: 3, grid: 4 };
const MOBILE_SLOT_GRID_CLASS = ['col-span-full', 'min-w-0', '!order-none'];
const mobileSlotAnchors = new Map(); // 칸 → 원래 자리 표시

function restoreMobileSlots() {
    mobileSlotAnchors.forEach((anchor, slot) => {
        anchor.after(slot);
        slot.classList.remove(...MOBILE_SLOT_GRID_CLASS);
    });
}

function placeMobileSlots() {
    const view = getListView();
    const target = view === 'grid' ? document.querySelector('[data-item-grid]') : document.getElementById('club-list-mobile');
    const slots = [...document.querySelectorAll('[data-mobile-slot]')];
    if (!target || slots.length === 0) return;
    slots.forEach(slot => {
        if (mobileSlotAnchors.has(slot)) return;
        const anchor = document.createComment('mobile-slot');
        slot.before(anchor);
        mobileSlotAnchors.set(slot, anchor);
    });
    restoreMobileSlots();
    if (!window.matchMedia('(max-width: 767px)').matches || !target.children.length) return;
    if (view === 'grid') slots.forEach(slot => slot.classList.add(...MOBILE_SLOT_GRID_CLASS));
    target.children[Math.min(MOBILE_SLOT_AFTER[view], target.children.length) - 1].after(...slots);
}

function renderMobileCards(clubs = getAllClubs()) {
    restoreMobileSlots(); // 목록을 새로 그릴 때 옮겨 둔 칸이 지워지지 않게 먼저 뺍니다
    drawMobileCards(clubs);
    placeMobileSlots();
}

function drawMobileCards(clubs) {
    if (window.isHackathonPage) return renderHackathonMobile(clubs);
    if (window.isBootcampPage) return renderBootcampMobile(clubs);
    const container = document.getElementById('club-list-mobile');
    if (!container) return;

    if (clubs.length === 0) {
        const emptyLabel2 = window.isHackathonPage ? 'IT 대회' : '동아리';
        container.innerHTML = `<div class="text-center py-12 text-slate-500">조건에 맞는 ${emptyLabel2}가 없습니다.</div>`;
        return;
    }

    const hasPanel = !window.isHackathonPage && !window.isBootcampPage;
    container.innerHTML = clubs.map(club => {
        const detail = getItemRef(club);
        const Tag = detail || club.link ? 'a' : 'div';
        const hrefAttr = detail ? getItemLinkAttrs(club) : club.link ? `href="${club.link}" target="_blank"` : '';
        return `
        <${Tag} ${hrefAttr} class="block py-4 border-b border-slate-200 dark:border-slate-800" data-club-name="${club.name.replace(/"/g, '&quot;')}">
            <div class="flex items-start justify-between mb-3">
                <div class="min-w-0">
                    <span class="font-bold text-lg">${club.name}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    ${window.isHackathonPage ? getPrizeAmountHtml(club, 'lg') : `<span class="flex gap-0.5 text-sm">${club.dots}</span>`}
                </div>
            </div>
            <p class="text-sm text-slate-600 dark:text-slate-400 mb-3 line-clamp-2">${club.description}</p>
            <div class="space-y-2 text-sm">
                <div class="flex items-center gap-2">
                    <span class="text-slate-500 dark:text-slate-400 w-16 shrink-0">모집 기간</span>
                    <span class="font-medium inline-flex items-center gap-1.5 flex-wrap">${window.isHackathonPage ? getRecruitStatusBadge(club) : ''}${club.recruitStart} → ${club.recruitEnd}</span>
                </div>
                <div class="flex items-center gap-2">
                    <span class="text-slate-500 dark:text-slate-400 w-16 shrink-0">활동 기간</span>
                    <div class="flex gap-1 flex-wrap">${club.activity.map(m => `<span class="shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-xs">${m}</span>`).join('')}</div>
                </div>
                <div class="flex items-center gap-2">
                    <span class="text-slate-500 dark:text-slate-400 w-16 shrink-0">${window.isHackathonPage ? '상금/혜택' : window.isBootcampPage ? '비용' : '신청 자격'}</span>
                    <div class="flex gap-1 flex-wrap">${window.isHackathonPage ? club.prize.map(p => getPrizeBadge(p)).join('') : window.isBootcampPage ? club.cost.map(c => getCostBadge(c)).join('') : club.eligibility.map(e => getEligibilityBadge(e)).join('')}</div>
                </div>
                <div class="flex items-start gap-2">
                    <span class="text-slate-500 dark:text-slate-400 w-16 shrink-0 pt-0.5">모집 분야</span>
                    <div class="flex flex-wrap gap-1">${club.fields.map(f => `<span class="px-1.5 py-0.5 rounded ${f.class} text-xs font-medium">${f.name}</span>`).join('')}</div>
                </div>
            </div>
        </${Tag}>
    `}).join('');
}
