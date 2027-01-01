// 목록 옆과 위의 칸 그리기: 다가오는 일정, 사이드바, 사진 배너

function renderDeadlines() {
    const container = document.getElementById('upcoming-deadlines');
    if (!container) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // 다음 달 (12월이면 다음 해 1월)
    const nextMonth = (currentMonth + 1) % 12;
    const nextMonthYear = currentMonth === 11 ? currentYear + 1 : currentYear;

    const isThisOrNextMonth = (date, yearOffset = 0) =>
        (date.getFullYear() === currentYear + yearOffset && date.getMonth() === currentMonth) ||
        (date.getFullYear() === nextMonthYear + yearOffset && date.getMonth() === nextMonth);

    const allClubs = getAllClubs();

    // 지금 모집 중이거나, 이번 달·다음 달(연도 넘김 포함)에 마감되는 항목
    const currentYearItems = allClubs.filter(club => {
        const recruitEnd = parseDate(club.recruitEnd);
        if (!recruitEnd) return false;
        if (recruitEnd < today) return false;
        const recruitStart = parseDate(club.recruitStart);
        const recruitingNow = recruitStart && recruitStart <= today;
        return recruitingNow || isThisOrNextMonth(recruitEnd);
    }).map(club => ({ ...club, endDate: parseDate(club.recruitEnd) }))
        .sort((a, b) => a.endDate - b.endDate);

    // 작년 같은 시기 항목 (아직 올해 일정으로 업데이트 안 된 곳)
    const currentNames = new Set(currentYearItems.map(c => c.name));
    const lastYearItems = allClubs.filter(club => {
        if (currentNames.has(club.name)) return false;
        const recruitEnd = parseDate(club.recruitEnd);
        if (!recruitEnd) return false;
        return isThisOrNextMonth(recruitEnd, -1);
    }).map(club => ({ ...club, endDate: parseDate(club.recruitEnd) }))
        .sort((a, b) => a.endDate - b.endDate);

    const upcoming = [...currentYearItems, ...lastYearItems];

    if (upcoming.length === 0) {
        const label = window.isHackathonPage ? 'IT 대회' : '동아리';
        container.innerHTML = `<div class="text-slate-500 text-sm p-4">지금 모집 중이거나 이번 달·다음 달에 마감되는 ${label}가 없습니다.</div>`;
        return;
    }

    container.innerHTML = upcoming.map(club => {

        const Tag = club.link ? 'a' : 'div';
        const hrefAttr = club.link ? `href="${club.link}" target="_blank"` : '';

        return `
        <${Tag} ${hrefAttr} class="block flex-shrink-0 w-72 p-5 rounded-2xl border border-slate-200 dark:border-border-dark bg-white hover:bg-slate-50 dark:bg-card-dark dark:hover:bg-slate-800/60 transition-all cursor-pointer no-underline hover:no-underline">
            <h4 class="text-lg font-bold mb-1 text-slate-900 dark:text-slate-100">${(window.isBootcampPage || window.isHackathonPage) ? club.name : club.name.replace(/\s*\([^)]*\)\s*$/, '')}</h4>
            <p class="text-sm font-bold text-slate-500">${club.recruitStart} ~ ${club.recruitEnd}</p>
            ${window.isHackathonPage ? '' : `<div class="flex flex-wrap gap-1.5 mt-3">${club.fields.map(f => `<span class="px-2 py-0.5 rounded ${f.class} text-xs font-medium">${f.name}</span>`).join('')}</div>`}
        </${Tag}>`;
    }).join('');
}

// 요약 줄 끝에 붙는 문구: 목록이 계속 늘고 있다는 것과 이번 주(최근 7일)에 추가된 수. 버튼 없이 색 글자로만 (휴대폰에서는 다음 줄)
function getNewItemsNote(clubs, now, { label, unit, colorClass }) {
    const count = clubs.filter(club => isNewItem(club, now)).length;
    return `<span class="hidden sm:inline"> · </span><span class="block sm:inline whitespace-nowrap font-semibold ${colorClass}">새 ${label} 계속 추가 중${count > 0 ? ` · 이번 주 ${count}${unit}` : ''}</span>`;
}

function renderHackathonSidebar() {
    const now = new Date();
    const all = getItems('hackathon').filter(matchesListPreset);
    const withInfo = all.map(club => ({ club, info: getDdayInfo(club, now) }));
    const open = withInfo.filter(x => x.info.status === 'open');
    const upcoming = withInfo.filter(x => x.info.status === 'upcoming');

    const summary = document.getElementById('hackathon-summary');
    if (summary) {
        const note = getNewItemsNote(all, now, { label: '해커톤·대회', unit: '개', colorClass: 'text-primary dark:text-orange-400' });
        summary.innerHTML = `접수 중 ${open.length} · 접수 예정 ${upcoming.length} · ${now.getMonth() + 1}월 ${now.getDate()}일 기준${note}`;
    }

    const linkItem = (club, right, rightClass) => {
        const name = `<a ${getItemLinkAttrs(club)} class="hover:underline underline-offset-4" data-club-name="${escapeAttr(club.name)}">${club.name}</a>`;
        return `<li class="flex gap-3 justify-between"><span class="min-w-0">${name}</span><span class="shrink-0 tabular-nums font-semibold ${rightClass}">${right}</span></li>`;
    };

    const week = document.getElementById('hackathon-this-week');
    if (week) {
        let soon = open.filter(x => x.info.days !== null && x.info.days <= 7).sort((a, b) => a.info.days - b.info.days);
        let note = '';
        if (soon.length === 0) {
            note = `<li class="text-slate-500 dark:text-slate-400">이번 주에 마감되는 대회가 없어요. 가장 가까운 마감은 아래와 같아요.</li>`;
            soon = open.filter(x => x.info.days !== null).sort((a, b) => a.info.days - b.info.days).slice(0, 3);
        }
        week.innerHTML = note + soon.slice(0, 6).map(x => linkItem(x.club, x.info.label, getDdayClass(x.info))).join('');
    }

    const top = document.getElementById('hackathon-top-prize');
    if (top) {
        const ranked = [...open, ...upcoming]
            .map(x => ({ ...x, v: prizeToManwon(x.club.prizeAmount) }))
            .filter(x => x.v > 0)
            .sort((a, b) => b.v - a.v)
            .slice(0, 5);
        top.innerHTML = ranked.length
            ? ranked.map(x => linkItem(x.club, x.club.prizeAmount, 'text-slate-900 dark:text-slate-100')).join('')
            : `<li class="text-slate-500 dark:text-slate-400">상금이 공개된 접수 중 대회가 없어요.</li>`;
    }
}

function renderBootcampSidebar() {
    const now = new Date();
    const withInfo = getItems('bootcamp').filter(matchesListPreset).map(club => ({ club, info: getBootcampDdayInfo(club, now) }));
    const open = withInfo.filter(x => x.info.status === 'open');
    const upcoming = withInfo.filter(x => x.info.status === 'upcoming');

    const summary = document.getElementById('bootcamp-summary');
    if (summary) {
        const note = getNewItemsNote(withInfo.map(x => x.club), now, { label: '부트캠프', unit: '곳', colorClass: 'text-emerald-700 dark:text-emerald-400' });
        summary.innerHTML = `전체 ${withInfo.length}곳 · 모집 중 ${open.length} · 모집 예정 ${upcoming.length} · ${now.getMonth() + 1}월 ${now.getDate()}일 기준${note}`;
    }

    const linkItem = (club, right, rightClass) => {
        const name = `<a ${getItemLinkAttrs(club)} class="hover:underline underline-offset-4" data-club-name="${escapeAttr(club.name)}">${club.name}</a>`;
        return `<li class="flex gap-3 justify-between"><span class="min-w-0">${name}</span><span class="shrink-0 tabular-nums font-semibold ${rightClass}">${right}</span></li>`;
    };

    const week = document.getElementById('bootcamp-this-week');
    if (week) {
        const dated = open.filter(x => x.info.days !== null).sort((a, b) => a.info.days - b.info.days);
        let soon = dated.filter(x => x.info.days <= 7);
        let note = '';
        if (dated.length === 0) {
            note = `<li class="text-slate-500 dark:text-slate-400">마감일이 나온 모집 중 부트캠프가 없어요.</li>`;
        } else if (soon.length === 0) {
            note = `<li class="text-slate-500 dark:text-slate-400">이번 주에 마감되는 부트캠프가 없어요. 가장 가까운 마감은 아래와 같아요.</li>`;
            soon = dated.slice(0, 3);
        }
        week.innerHTML = note + soon.slice(0, 6).map(x => linkItem(x.club, x.info.label, getBootcampDdayClass(x.info))).join('');
    }

    const next = document.getElementById('bootcamp-upcoming');
    if (next) {
        const list = upcoming
            .map(x => ({ ...x, start: parseRecruitDateTime(x.club.recruitStart, false) }))
            .sort((a, b) => a.start - b.start)
            .slice(0, 5);
        next.innerHTML = list.length
            ? list.map(x => linkItem(x.club, x.info.label, 'text-blue-700 dark:text-blue-400')).join('')
            : `<li class="text-slate-500 dark:text-slate-400">모집 시작일이 나온 부트캠프가 없어요.</li>`;
    }
}

function getSidebarBanners(page, now = new Date()) {
    const source = getItemMap(page);
    const ddayOf = page === 'hackathon' ? getDdayInfo : getBootcampDdayInfo;
    const toBanner = (key, extra = {}) => {
        const club = source[key];
        if (!club || !club.link) return null;
        const b = { ...(club.banner || {}), ...extra, key, club, info: ddayOf(club, now) };
        if (!b.image || b.info.status === 'closed' || b.info.status === 'tbd') return null;
        return b;
    };

    const pinned = getPinnedBanners(page)
        .filter(p => {
            const start = p.start ? parseRecruitDateTime(p.start, false) : null;
            const end = p.end ? parseRecruitDateTime(p.end, true) : null;
            return (!start || now >= start) && (!end || now <= end);
        })
        .map(p => toBanner(p.key, Object.fromEntries(Object.entries(p).filter(([k, v]) => k !== 'key' && v !== undefined))))
        .filter(Boolean);

    const used = new Set(pinned.map(b => b.key));
    const rank = b => {
        if (b.info.status === 'open') return b.info.days !== null ? [0, b.info.days] : [1, 0];
        const start = parseRecruitDateTime(b.club.recruitStart, false);
        return [2, start ? start.getTime() : Infinity];
    };
    const auto = Object.keys(source)
        .filter(key => !used.has(key))
        // 조건을 건 부트캠프 페이지(/bootcamp/free 등)에서는 그 조건에 맞는 과정만
        .filter(key => page !== 'bootcamp' || matchesListPreset(source[key]))
        .map(key => toBanner(key))
        .filter(Boolean)
        .sort((a, b) => {
            const ra = rank(a), rb = rank(b);
            return (ra[0] - rb[0]) || (ra[1] - rb[1]);
        });

    return [...pinned, ...auto].slice(0, SIDEBAR_BANNER_MAX);
}

function renderSidebarBanners(page) {
    const container = document.getElementById(`${page}-banners`);
    if (!container) return;
    const banners = getSidebarBanners(page);
    if (banners.length === 0) {
        container.hidden = true;
        container.innerHTML = '';
        return;
    }
    const top = page === 'bootcamp'; // 부트캠프는 목록 맨 위 가로 광고, 해커톤은 사이드바
    container.innerHTML = `${top ? '<p class="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">추천 부트캠프</p>' : ''}<div class="grid grid-cols-2 ${top ? 'md:grid-cols-4' : 'sm:grid-cols-4 lg:grid-cols-2'} gap-2">${banners.map((b, i) => {
        const id = `${page}:${b.key}`;
        const ad = b.sponsored ? `<span class="absolute top-1.5 left-1.5 px-1 py-px rounded-sm bg-white/90 text-[10px] font-bold text-slate-700 tracking-wide">AD</span>` : '';
        return `
        <a href="${b.club.link}" target="_blank" rel="noopener${b.sponsored ? ' sponsored' : ''}" class="group relative block ${top ? 'aspect-[16/9]' : 'aspect-square'} overflow-hidden rounded bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-800" data-banner-id="${escapeAttr(id)}" data-banner-name="${escapeAttr(b.club.name)}" data-banner-slot="${i + 1}">
            ${b.fit === 'contain' ? `<img src="${escapeAttr(b.image)}" alt="" aria-hidden="true" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()" class="absolute inset-0 w-full h-full object-cover scale-125 blur-md opacity-70">` : ''}
            <img src="${escapeAttr(b.image)}" alt="${escapeAttr(b.club.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()" class="absolute inset-0 w-full h-full ${b.fit === 'contain' ? 'object-contain' : 'object-cover'} transition-transform duration-300 group-hover:scale-105" style="object-position:${escapeAttr(b.position || 'center')}">
            ${ad}
            <span class="absolute inset-x-0 bottom-0 px-2 pb-2 pt-8 bg-gradient-to-t from-black/85 via-black/50 to-transparent text-white">
                <span class="block text-[11px] font-bold tabular-nums">${b.info.label}</span>
                <span class="block mt-0.5 text-[12px] font-semibold leading-snug line-clamp-2">${b.club.name}</span>
            </span>
        </a>`;
    }).join('')}</div>`;
    container.hidden = false;

    // 노출: 배너가 화면에 절반 이상 보이면 페이지를 열 때마다 1번 기록
    const tiles = container.querySelectorAll('a[data-banner-id]');
    const logImpression = (el) => {
        if (el.dataset.seen) return;
        el.dataset.seen = '1';
        trackEvent('banner_impression', { banner_id: el.dataset.bannerId, club_name: el.dataset.bannerName, slot: Number(el.dataset.bannerSlot), page: getPageName() });
    };
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    logImpression(entry.target);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        tiles.forEach(el => io.observe(el));
    } else {
        tiles.forEach(logImpression);
    }

    // 클릭
    container.addEventListener('click', (e) => {
        const el = e.target.closest('a[data-banner-id]');
        if (!el) return;
        trackEvent('banner_click', { banner_id: el.dataset.bannerId, club_name: el.dataset.bannerName, slot: Number(el.dataset.bannerSlot), link_url: el.href, page: getPageName() });
    });
}
