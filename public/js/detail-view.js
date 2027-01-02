// 상세 패널: 내용 그리기와 열고 닫기

// 상태·D-day 글자색. 마감 임박 강조는 페이지 테마색 (해커톤 주황, 부트캠프 녹색, 동아리 파랑)
function getItemStatusClass(page, info) {
    if (page === 'hackathon') return getDdayClass(info);
    if (page === 'club') {
        if (info.status === 'open' && info.days !== null && info.days <= 7) return 'text-blue-700 dark:text-blue-400';
        if (info.status === 'tbd') return 'text-slate-500 dark:text-slate-400';
        return getDdayClass(info);
    }
    return getBootcampDdayClass(info);
}

const DETAIL_STATUS_TEXT = {
    hackathon: { open: '접수 중', upcoming: '접수 예정', closed: '접수 마감', tbd: '일정 미정' },
    bootcamp: { open: '모집 중', upcoming: '모집 예정', closed: '모집 마감', tbd: '일정 미정' },
    club: { open: '모집 중', upcoming: '모집 예정', closed: '모집 마감', tbd: '일정 미정' },
};

// 먹거리 칸: 후기 평가가 충분하면 "식사 좋음 · 후기 22", 적으면 나온 것과 후기 수, 후기가 없으면 주최 안내
function getFoodRowHtml(food) {
    if (!food) return '';
    const note = t => `<span class="text-slate-500 dark:text-slate-400">${t}</span>`;
    const graded = [['식사', food.meal], ['간식', food.snack]].filter(([, x]) => x.grade)
        .map(([label, x]) => `<p><span class="font-semibold">${label} ${x.grade}</span> ${note(`· 후기 <span class="tabular-nums">${x.count}</span>`)}</p>`).join('');
    if (graded) return graded;
    if (food.reviews.length && food.years.length) return `<p>${escapeHtml(food.years[0].food)} ${note(`· 후기 <span class="tabular-nums">${food.reviews.length}</span>`)}</p>`;
    return food.official ? `<p>${escapeHtml(food.official)} ${note('(주최 안내)')}</p>` : '';
}

// 지난 대회 먹거리: 연도별로 나온 것과 최근 후기 링크 (회차마다 하나씩)
const FOOD_MAX_LINKS = 5;
function getFoodHistoryHtml(food) {
    if (!food || !food.reviews.length || !food.years.length) return '';
    const latest = food.reviews.filter((r, i, all) => all.findIndex(x => x.edition === r.edition) === i);
    const links = latest.slice(0, FOOD_MAX_LINKS)
        .map(r => `<a href="${escapeAttr(r.url)}" target="_blank" rel="noopener nofollow" class="underline underline-offset-2 hover:text-slate-900 dark:hover:text-white">${escapeHtml(r.edition)}</a>`).join(' · ');
    return `
        <section class="mt-6">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-1">지난 대회 먹거리</h3>
            <dl class="text-sm divide-y divide-slate-100 dark:divide-border-dark">${food.years.map(y => `
                <div class="flex gap-3 py-2"><dt class="shrink-0 w-10 tabular-nums text-slate-500 dark:text-slate-400">${escapeHtml(y.year)}</dt><dd class="min-w-0 text-slate-700 dark:text-slate-200">${escapeHtml(y.food)}</dd></div>`).join('')}
            </dl>
            ${food.tip ? `<p class="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">${escapeHtml(food.tip)}</p>` : ''}
            <p class="mt-1 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">${food.reviews.length > FOOD_MAX_LINKS ? '최근 참가자 후기' : '참가자 후기'}: ${links}</p>
            <p class="mt-1 text-xs leading-relaxed text-slate-400 dark:text-slate-500">${escapeHtml(food.past)} 후기를 모은 내용이라 다음 대회에서는 달라질 수 있어요.</p>
        </section>`;
}

// 패널 안쪽 HTML. now 가 없으면(빌드할 때) 날짜에 따라 바뀌는 D-day·상태는 빼고 그립니다.
function renderItemDetailInner(page, key, now = null) {
    const conf = DETAIL_PAGES[page];
    const club = getDetailSource(page)[key];
    if (!club) return { body: '', footer: '' };
    const info = now ? getItemStatusInfo(page, club, now) : null;
    const statusText = info ? DETAIL_STATUS_TEXT[page][info.status] : '';
    const dday = info && info.label !== statusText && info.status !== 'tbd' && info.status !== 'closed' ? info.label : '';
    const statusClass = info ? getItemStatusClass(page, info) : '';

    const row = (label, value) => value ? `
        <div class="grid grid-cols-[88px_1fr] gap-3 py-3 border-b border-slate-100 dark:border-border-dark">
            <dt class="text-[13px] text-slate-500 dark:text-slate-400">${label}</dt>
            <dd class="text-sm text-slate-900 dark:text-slate-100 min-w-0">${value}</dd>
        </div>` : '';

    const eligibility = (club.eligibility || []).map(e => getEligibilityBadge(e)).filter(Boolean).join('');
    const months = (club.activity || []).filter(m => /^\d+월$/.test(m));
    const activity = months.length ? (months.length === 1 ? months[0] : `${months[0]} ~ ${months[months.length - 1]}`) : '';
    const themes = (club.themes || []).length ? `<div class="flex flex-wrap gap-1">${getThemeTags(club)}</div>` : '';
    const fields = (club.fields || []).length ? `<div class="flex flex-wrap gap-1">${getFieldTags(club)}</div>` : '';

    const food = page === 'hackathon' ? getHackathonFood(key) : null;
    let rows = row(page === 'hackathon' ? '접수 기간' : '모집 기간', escapeHtml(getRecruitPeriodText(club)));
    if (page === 'hackathon') {
        rows += row('진행 방식', club.mode ? escapeHtml(club.mode) : '');
        const prizeBadges = (club.prize || []).map(p => getPrizeBadge(p)).join('');
        rows += row('상금·혜택', (club.prizeAmount || prizeBadges) ? `${club.prizeAmount ? `<span class="font-semibold tabular-nums">${escapeHtml(club.prizeAmount)}</span>` : ''}<div class="flex flex-wrap gap-1 ${club.prizeAmount ? 'mt-1' : ''}">${prizeBadges}</div>` : '');
        rows += row('먹거리', getFoodRowHtml(food));
        rows += row('대회 기간', activity);
    } else if (page === 'club') {
        rows += row('활동 기간', activity);
        rows += row('진행 방식', club.mode ? escapeHtml(club.mode) : '');
    } else {
        const bi = getBootcampRecord(key);
        rows += row('비용', (bi.costText || (club.cost || []).length) ? `${bi.costText ? `<span class="font-semibold">${escapeHtml(bi.costText)}</span>` : ''}<div class="flex flex-wrap gap-1 ${bi.costText ? 'mt-1' : ''}">${(club.cost || []).map(c => getCostBadge(c)).join('')}</div>` : '');
        rows += row('교육 기간', getBootcampEduPeriodText(club, now || new Date(0)) || activity);
        rows += row('교육 시간', bi.hours ? escapeHtml(bi.hours) : '');
        rows += row('진행 방식', getBootcampModeText(club) ? escapeHtml(getBootcampModeText(club)) : '');
        rows += row('혜택', (bi.tags || []).length ? `<div class="flex flex-wrap gap-1">${getBootcampTagsHtml(club)}</div>` : '');
    }
    rows += row('대상', eligibility ? `<div class="flex flex-wrap gap-1">${eligibility}</div>` : '');
    rows += row('분야', themes || fields);
    if (themes) rows += row('기술', fields);
    const det = getItemDetailRecord(page, key);
    const text = v => v ? escapeHtml(v) : '';
    rows += row('주최', text(det.organizer));
    rows += row('자격', text(det.eligibility));
    rows += row('팀 구성', text(det.team));
    rows += row('장소', text(det.location));
    rows += row(page === 'hackathon' ? '접수 방법' : '지원 방법', text(det.howToApply));
    rows += row('선발 절차', text(det.selection));
    rows += row('비용', page === 'bootcamp' && det.cost ? text(det.cost) : '');

    const block = (title, inner) => inner ? `
        <section class="mt-6">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-2">${title}</h3>
            ${inner}
        </section>` : '';
    let extraHtml = '';
    extraHtml += block(page === 'hackathon' ? '대회 주제' : '교육 내용', text(page === 'hackathon' ? (det.theme || det.curriculum) : (det.curriculum || det.theme)) ? `<p class="text-sm leading-relaxed text-slate-700 dark:text-slate-200">${text(page === 'hackathon' ? (det.theme || det.curriculum) : (det.curriculum || det.theme))}</p>` : '');
    extraHtml += block('일정', (det.schedule || []).length ? `<ol class="relative border-l border-slate-200 dark:border-border-dark ml-1">${det.schedule.map(x => `
                <li class="pl-4 pb-3 last:pb-0 relative"><span class="absolute -left-[4.5px] top-1.5 w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600"></span><p class="text-sm text-slate-900 dark:text-slate-100">${text(x.label)}</p><p class="text-[13px] tabular-nums text-slate-500 dark:text-slate-400">${text(x.date)}</p></li>`).join('')}
            </ol>` : '');
    const prizeRows = (det.prizes || []).map(x => `<tr class="border-b border-slate-100 dark:border-border-dark last:border-0"><td class="py-2 pr-3 text-slate-700 dark:text-slate-200">${text(x.rank)}</td><td class="py-2 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">${text(x.amount)}</td></tr>`).join('');
    extraHtml += block('시상', (prizeRows || det.prizeNote) ? `${prizeRows ? `<table class="w-full text-sm">${prizeRows}</table>` : ''}${det.prizeNote ? `<p class="${prizeRows ? 'mt-2 ' : ''}text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">${text(det.prizeNote)}</p>` : ''}` : '');
    extraHtml += block('혜택', (det.benefits || []).length ? `<ul class="space-y-1 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">${det.benefits.map(b => `<li>${text(b)}</li>`).join('')}</ul>` : '');
    extraHtml += getFoodHistoryHtml(food);
    const sourcesHtml = (det.sources || []).filter(u => /^https?:\/\//.test(u)).length ? `
            <p class="mt-6 text-xs leading-relaxed text-slate-400 dark:text-slate-500">확인한 공식 페이지: ${det.sources.filter(u => /^https?:\/\//.test(u)).map((u, i) => `<a href="${escapeAttr(u)}" target="_blank" rel="noopener nofollow" class="underline underline-offset-2 hover:text-slate-700 dark:hover:text-slate-300">${i + 1}</a>`).join(' · ')}</p>` : '';

    // 마감일 캘린더에 추가 (마감일이 날짜로 있고 아직 마감 전인 항목)
    const hasEndDate = !!parseDate(club.recruitEnd || '');
    const calOpt = 'flex items-center justify-between gap-3 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800';
    const calOptions = [
        { id: 'google', label: '구글 캘린더', href: getGoogleCalendarUrl(page, key), note: '' },
        { id: 'apple', label: '애플 캘린더 (iCal)', href: getItemIcsPath(page, key), note: '파일', download: true },
        { id: 'outlook_web', label: 'Outlook.com', href: getOutlookWebCalendarUrl(page, key), note: '' },
        { id: 'outlook_app', label: 'Outlook 앱', href: getItemIcsPath(page, key), note: '파일', download: true },
    ];
    const calendarHtml = hasEndDate && (!info || info.status !== 'closed') ? `
        <details class="relative mt-5" data-calendar-menu>
            <summary class="list-none [&::-webkit-details-marker]:hidden cursor-pointer select-none flex items-center justify-center gap-1.5 w-full py-2.5 rounded border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">calendar_add_on</span>
                마감일 캘린더에 추가
            </summary>
            <div class="absolute left-0 right-0 mt-1 z-20 rounded border border-slate-200 dark:border-border-dark bg-white dark:bg-card-dark shadow-lg divide-y divide-slate-100 dark:divide-border-dark overflow-hidden">
                ${calOptions.map(o => `<a href="${escapeAttr(o.href)}" ${o.download ? `download="${getItemSlug(key)}.ics"` : 'target="_blank" rel="noopener nofollow"'} data-calendar-add="${o.id}" class="${calOpt}"><span>${o.label}</span>${o.note ? `<span class="text-xs text-slate-400 dark:text-slate-500">${o.note}</span>` : ''}</a>`).join('')}
                <p class="px-3 py-2 text-xs text-slate-400 dark:text-slate-500">'파일'은 일정 파일을 받아요. 아이폰 사파리에서는 바로 추가 창이 열려요.</p>
            </div>
        </details>` : '';

    const images = getItemImages(club);
    const imagesHtml = images.length ? `
        <section class="mt-6">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-2">공식 이미지</h3>
            <div class="space-y-2">${images.map((src, i) => `<img ${getOfficialImageAttrs(src, { withSize: true })} alt="${escapeAttr(club.name)} 공식 이미지${images.length > 1 ? ` ${i + 1}` : ''}" class="w-full h-auto rounded border border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-slate-900">`).join('')}</div>
        </section>` : '';

    let winnersHtml = '';
    if (page === 'hackathon') {
        const winners = getPastWinnersByName(club.name);
        if (winners.length) {
            winnersHtml = `
        <section class="mt-6" data-past-winners="${escapeAttr(club.name)}">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-1">지난 수상작 <span class="tabular-nums">${winners.length}</span></h3>
            <ul class="text-[13px]">${winners.map(item => `
                <li><a href="${escapeAttr(item.url)}" target="_blank" rel="noopener nofollow" class="group/pw flex items-start gap-1.5 py-1" data-past-winner="${escapeAttr(item.type)}">
                    <span class="shrink-0 min-w-10 whitespace-nowrap tabular-nums text-slate-400 dark:text-slate-500">${escapeHtml(item.edition)}</span>
                    <span class="shrink-0 px-1.5 rounded text-[11px] leading-5 font-medium ${PAST_WINNER_TYPE_CLASS[item.type] || PAST_WINNER_TYPE_CLASS[PastWinnerType.BLOG]}">${escapeHtml(item.type)}</span>
                    <span class="min-w-0 text-slate-700 dark:text-slate-300 group-hover/pw:underline underline-offset-4">${escapeHtml(item.title)}</span>
                </a></li>`).join('')}
            </ul>
        </section>`;
        }
    }

    let clubLinksHtml = '';
    if (page === 'club') {
        const { channels, reviews } = getClubLinks(key);
        if (channels.length) {
            clubLinksHtml += `
        <section class="mt-6">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-2">공식 채널</h3>
            <div class="flex flex-wrap gap-1.5">${channels.map(c => `<a href="${escapeAttr(c.url)}" target="_blank" rel="noopener" data-club-channel="${escapeAttr(c.type)}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-border-dark text-[13px] text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">${escapeHtml(c.type)}<span class="material-symbols-outlined text-[14px]" aria-hidden="true">open_in_new</span></a>`).join('')}</div>
        </section>`;
        }
        if (reviews.length) {
            clubLinksHtml += `
        <section class="mt-6">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-1">참가자 후기 <span class="tabular-nums">${reviews.length}</span></h3>
            <ul class="text-[13px] divide-y divide-slate-100 dark:divide-border-dark">${reviews.map(r => `
                <li><a href="${escapeAttr(r.url)}" target="_blank" rel="nofollow noopener" data-club-review="${escapeAttr(r.site)}" class="group/rv block py-2">
                    <span class="block text-slate-800 dark:text-slate-100 group-hover/rv:text-blue-600 dark:group-hover/rv:text-blue-400 group-hover/rv:underline underline-offset-4">${escapeHtml(r.title)}</span>
                    <span class="block mt-0.5 text-xs text-slate-400 dark:text-slate-500"><span class="tabular-nums">${escapeHtml(String(r.date).replace(/-/g, '.'))}</span> · ${escapeHtml(r.author)} · ${escapeHtml(r.site)}</span>
                </a></li>`).join('')}
            </ul>
            <p class="mt-1 text-xs text-slate-400 dark:text-slate-500">참가자가 직접 쓴 글이에요. 최신순으로 보여 드려요.</p>
        </section>`;
        }
    }

    let relatedHtml = '';
    if (now) {
        const related = getRelatedItems(page, key, now);
        if (related.length) {
            relatedHtml = `
        <section class="mt-6">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-1">비슷한 ${conf.unit}</h3>
            <ul class="text-sm divide-y divide-slate-100 dark:divide-border-dark">${related.map(x => `
                <li><a ${getItemLinkAttrs(x.club)} data-detail-source="related" class="flex gap-3 justify-between py-2 hover:underline underline-offset-4"><span class="min-w-0">${escapeHtml(x.club.name)}</span><span class="shrink-0 tabular-nums font-semibold ${getItemStatusClass(page, x.info)}">${x.info.label}</span></a></li>`).join('')}
            </ul>
        </section>`;
        }
    }

    // 더 둘러보기: 이 항목의 목록·모집 달 모아보기와 다른 분야 목록 (검색엔진이 목록 페이지를 찾아가도록 글자 링크로)
    const browseMonth = parseDate(club.recruitEnd || '') || parseDate(club.recruitStart || '');
    const browseLinks = [
        { href: getItemListPath(page), text: conf.listAnchor },
        browseMonth ? { href: `/monthly/${page}-${String(browseMonth.getMonth() + 1).padStart(2, '0')}`, text: `${Math.max(browseMonth.getFullYear(), new Date().getFullYear())}년 ${browseMonth.getMonth() + 1}월 ${page === 'hackathon' ? '해커톤·대회' : page === 'bootcamp' ? '부트캠프' : 'IT 동아리'} 모아보기` } : null,
        ...Object.keys(DETAIL_PAGES).filter(p => p !== page).map(p => ({ href: getItemListPath(p), text: p === 'hackathon' ? '해커톤·대회 일정' : p === 'bootcamp' ? '부트캠프 추천·비교' : 'IT 연합동아리' })),
    ].filter(Boolean);
    const browseHtml = `
        <nav class="mt-6" aria-label="더 둘러보기">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-1">더 둘러보기</h3>
            <ul class="text-sm divide-y divide-slate-100 dark:divide-border-dark">${browseLinks.map(l => `
                <li><a href="${l.href}" class="flex justify-between gap-3 py-2 hover:underline underline-offset-4"><span>${l.text}</span><span class="material-symbols-outlined text-[18px] text-slate-400" aria-hidden="true">chevron_right</span></a></li>`).join('')}
            </ul>
        </nav>`;

    const statusLine = info ? `<p class="flex items-center gap-2 text-[13px] font-semibold ${statusClass}"><span>${statusText}</span>${dday ? `<span class="tabular-nums">${dday}</span>` : ''}</p>` : '';

    const body = `
        <div class="px-5 sm:px-6 py-5">
            <div id="item-panel-status" class="min-h-[20px]">${statusLine}</div>
            <h1 id="item-panel-title" class="mt-1 text-xl font-bold leading-snug text-slate-900 dark:text-slate-100">${escapeHtml(club.name)}</h1>
            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">${escapeHtml(club.description || '')}</p>
            <dl class="mt-4 border-t border-slate-200 dark:border-border-dark">${rows}</dl>
            ${calendarHtml}
            ${extraHtml}
            ${imagesHtml}
            ${winnersHtml}${clubLinksHtml}
            ${relatedHtml}
            ${browseHtml}
            ${sourcesHtml}
            <p class="${sourcesHtml ? 'mt-1' : 'mt-6'} text-xs leading-relaxed text-slate-400 dark:text-slate-500">일정과 조건은 바뀔 수 있어요. 지원 전에 공식 홈페이지 공지를 꼭 확인하세요.</p>
        </div>`;

    const footer = club.link ? `
        <a href="${escapeAttr(club.link)}" target="_blank" rel="noopener" data-detail-official class="flex items-center justify-center gap-1.5 w-full py-3 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[15px] font-semibold hover:bg-slate-700 dark:hover:bg-slate-200 transition-colors">
            홈페이지로 가기
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">open_in_new</span>
        </a>` : '';

    return { body, footer };
}

// 패널 틀. open 이면 열린 상태로 그립니다(상세 페이지를 미리 만들 때).
function renderItemPanelShell(page, inner = { body: '', footer: '' }, open = false) {
    const conf = DETAIL_PAGES[page];
    return `
<div id="item-overlay" class="fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}"></div>
<aside id="item-panel" role="dialog" aria-modal="true" aria-labelledby="item-panel-title" data-page="${page}" class="fixed top-0 right-0 h-full w-full sm:w-[480px] flex flex-col bg-white dark:bg-card-dark border-l border-slate-200 dark:border-border-dark z-50 transition-transform duration-300 ease-out ${open ? 'translate-x-0' : 'translate-x-full'}">
    <div class="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-6 h-14 border-b border-slate-200 dark:border-border-dark">
        <a href="${getItemListPath(page)}" id="item-panel-back" class="text-[13px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">${conf.listAnchor}</a>
        <button type="button" id="item-panel-close" aria-label="닫기" class="p-1.5 -mr-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
            <span class="material-symbols-outlined text-slate-500" aria-hidden="true">close</span>
        </button>
    </div>
    <div id="item-panel-body" class="flex-1 overflow-y-auto overscroll-contain">${inner.body}</div>
    <div id="item-panel-footer" class="shrink-0 px-5 sm:px-6 py-3 border-t border-slate-200 dark:border-border-dark ${inner.footer ? '' : 'hidden'}">${inner.footer}</div>
</aside>`;
}

function setupItemDetailPanel(page) {
    const conf = DETAIL_PAGES[page];
    if (!document.getElementById('item-panel')) {
        document.body.insertAdjacentHTML('beforeend', renderItemPanelShell(page));
    }
    const panel = document.getElementById('item-panel');
    const overlay = document.getElementById('item-overlay');
    const body = document.getElementById('item-panel-body');
    const footer = document.getElementById('item-panel-footer');
    const listPreset = getListPreset(page);
    const listTitle = (listPreset && listPreset.listTitle) || conf.listTitle;
    let currentKey = null;
    let pushedFromList = false; // 목록에서 열어 history 를 한 칸 쌓았는지
    let lastFocus = null;

    // 미리보기(샌드박스) 등에서 주소 바꾸기가 막혀도 패널은 열리도록
    const setUrl = (method, state, url) => {
        try { history[method](state, '', url); } catch (e) { /* 주소만 못 바꿈 */ }
    };

    const lockScroll = () => {
        if (document.body.dataset.itemPanelLock) return;
        const scrollY = window.scrollY;
        document.body.dataset.itemPanelLock = String(scrollY);
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
    };
    const unlockScroll = () => {
        if (document.body.dataset.itemPanelLock === undefined) return;
        const scrollY = parseInt(document.body.dataset.itemPanelLock || '0', 10);
        delete document.body.dataset.itemPanelLock;
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        window.scrollTo(0, scrollY);
    };

    function show(key, source) {
        const club = getDetailSource(page)[key];
        if (!club) return false;
        const inner = renderItemDetailInner(page, key, new Date());
        body.innerHTML = inner.body;
        watchOfficialImages(body);
        footer.innerHTML = inner.footer;
        footer.classList.toggle('hidden', !inner.footer);
        body.scrollTop = 0;
        if (!currentKey) lastFocus = document.activeElement;
        currentKey = key;
        panel.classList.remove('translate-x-full');
        panel.classList.add('translate-x-0');
        overlay.classList.remove('opacity-0', 'pointer-events-none');
        overlay.classList.add('opacity-100');
        lockScroll();
        document.title = getItemPageTitle(page, club);
        const closeBtn = document.getElementById('item-panel-close');
        if (closeBtn) closeBtn.focus({ preventScroll: true });
        trackEvent('detail_open', { club_name: club.name, item_key: key, from_area: source, page: getPageName() });
        return true;
    }

    function hide() {
        if (!currentKey) return;
        currentKey = null;
        panel.classList.remove('translate-x-0');
        panel.classList.add('translate-x-full');
        overlay.classList.remove('opacity-100');
        overlay.classList.add('opacity-0', 'pointer-events-none');
        unlockScroll();
        document.dispatchEvent(new Event('teca:panel-closed')); // 가려져 있던 배너의 노출을 이제 셉니다 (sidebar.js)
        document.title = listTitle;
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
    }

    function open(key, source) {
        const path = getItemPath(page, key);
        if (currentKey) {
            // 패널 안에서 다른 항목으로: 기록을 늘리지 않고 주소만 바꿈
            setUrl('replaceState', { tecaDetail: key }, path);
        } else {
            setUrl('pushState', { tecaDetail: key }, path);
            pushedFromList = true;
        }
        show(key, source);
    }

    function close() {
        if (!currentKey) return;
        if (pushedFromList && history.state && history.state.tecaDetail) {
            pushedFromList = false;
            history.back(); // popstate 에서 닫힘
            return;
        }
        pushedFromList = false;
        setUrl('replaceState', null, (listPreset && listPreset.listPath) || getItemListPath(page));
        hide();
    }

    // 목록·사이드바·비슷한 항목 링크 가로채기 (새 탭·가운데 클릭은 그대로 상세 페이지로)
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[data-item-key]');
        if (!link || link.dataset.itemPage !== page) return;
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        let source = link.dataset.detailSource;
        if (!source) {
            if (link.closest('#club-list')) source = 'table';
            else if (link.closest('#club-list-mobile')) source = 'card';
            else if (link.closest('[data-item-grid]')) source = 'grid';
            else if (link.closest(`#${page}-sidebar`)) source = 'sidebar';
            else source = 'link';
        }
        open(link.dataset.itemKey, source);
    });

    overlay.addEventListener('click', close);
    panel.addEventListener('click', (e) => {
        if (e.target.closest('#item-panel-close')) { e.preventDefault(); close(); return; }
        if (e.target.closest('#item-panel-back') && e.button === 0 && !e.metaKey && !e.ctrlKey) { e.preventDefault(); close(); return; }
        const official = e.target.closest('a[data-detail-official]');
        if (official && currentKey) {
            const club = getDetailSource(page)[currentKey];
            trackEvent('link_click', { club_name: club.name, link_url: official.href, section: 'detail_panel', item_key: currentKey, page: getPageName() });
        }
        const cal = e.target.closest('a[data-calendar-add]');
        if (cal) {
            const menu = cal.closest('details[data-calendar-menu]');
            if (menu) setTimeout(() => { menu.open = false; }, 0);
        }
        if (cal && currentKey) {
            trackEvent('calendar_add', { club_name: getDetailSource(page)[currentKey].name, item_key: currentKey, calendar: cal.dataset.calendarAdd, page: getPageName() });
        }
        const clubChannel = e.target.closest('a[data-club-channel]');
        if (clubChannel && currentKey) {
            trackEvent('club_channel_click', { club_name: getDetailSource(page)[currentKey].name, item_key: currentKey, channel: clubChannel.dataset.clubChannel, link_url: clubChannel.href, page: getPageName() });
        }
        const clubReview = e.target.closest('a[data-club-review]');
        if (clubReview && currentKey) {
            trackEvent('club_review_click', { club_name: getDetailSource(page)[currentKey].name, item_key: currentKey, site: clubReview.dataset.clubReview, link_url: clubReview.href, page: getPageName() });
        }
        const winner = e.target.closest('a[data-past-winner]');
        if (winner && currentKey) {
            trackEvent('past_winner_click', { club_name: getDetailSource(page)[currentKey].name, link_type: winner.dataset.pastWinner, link_url: winner.href, view: 'panel', page: getPageName() });
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && currentKey) close();
    });

    // 뒤로·앞으로 가기
    window.addEventListener('popstate', () => {
        const key = getKeyFromLocation();
        if (key) {
            if (key !== currentKey) show(key, 'history');
        } else {
            pushedFromList = false;
            hide();
        }
    });

    function getKeyFromLocation() {
        const m = location.pathname.replace(/\/+$/, '').match(new RegExp(`^${conf.base}/([a-z0-9-]+)$`));
        return m ? findItemKeyBySlug(page, m[1]) : null;
    }

    // 상세 주소로 바로 들어온 경우: 목록 위에 패널을 열어 둠
    const initial = (window.__TECA_DETAIL__ && window.__TECA_DETAIL__.page === page && window.__TECA_DETAIL__.key) || getKeyFromLocation();
    if (initial && getDetailSource(page)[initial]) {
        setUrl('replaceState', { tecaDetail: initial, direct: true }, getItemPath(page, initial));
        show(initial, 'direct');
    } else if (panel.classList.contains('translate-x-0')) {
        hide();
    }
}
