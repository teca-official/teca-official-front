// 그리드 보기: 사진과 이름으로 훑어보는 목록. 해커톤은 세로 포스터, 부트캠프와 IT 동아리는 가로 로고입니다.
// 휴대폰은 그리드, PC 는 창 크기와 상관없이 글 목록이 기본이고 버튼으로 바꿉니다.
// 지금 보기 방식은 목록 화면의 data-list-view 에, 목록 종류는 data-list-kind('hackathon' | 'bootcamp' | 'club')에 있고, 직접 고르면 이 브라우저(localStorage)에 기억해 세 목록 모두 마지막에 고른 보기로 엽니다.
// 통계: GA 이벤트 이름만으로 그리드와 목록을 비교할 수 있게 나눠 보냅니다 (맞춤 측정기준 등록이 필요 없음). <종류>는 data-list-kind
//   <종류>_grid_seen   / <종류>_list_seen    그 보기를 본 방문 (실제 입력이 있었던 페이지에서만 한 번씩, human_confirmed 와 같은 기준)
//   <종류>_grid_open   / <종류>_list_open    그 보기에서 항목을 누름
//   <종류>_grid_select / <종류>_list_select  버튼으로 그 보기로 바꿈

function getListRoot() {
    return document.querySelector('[data-list-view]');
}

function getListView() {
    const root = getListRoot();
    return root ? root.dataset.listView : 'list';
}

// 그리드에 쓸 사진. ready: 칸 비율에 맞춰 둔 파일 (public/posters/, public/logos/), 아니면 비율이 제각각인 공식 이미지 주소
function getGridImage(kind, club) {
    const ref = getItemRef(club);
    if (kind === 'hackathon') {
        if (ref && getPosterKeys().includes(ref.key)) return { src: `/posters/${getItemSlug(ref.key)}.webp`, ready: true };
    } else {
        const logo = ref && Object.entries(getLogoMap(kind)).find(([, keys]) => keys.includes(ref.key));
        if (logo) return { src: `/logos/${logo[0]}.webp`, ready: true };
    }
    const src = getItemImages(club)[0];
    return src ? { src, ready: false } : null;
}

// 공식 주소의 이미지는 파일이 커서 늦게 뜰 수 있어, 다 뜰 때까지 이름 칸을 보여 줍니다
function showPosterImage(img) {
    img.classList.remove('opacity-0');
    img.closest('[data-poster]').querySelector('[data-poster-name]').classList.add('hidden');
}

// 이미지를 못 불러오면 사진을 빼고 이름 칸을 보여 줍니다
function showPosterFallback(img) {
    const frame = img.closest('[data-poster]');
    frame.querySelectorAll('img').forEach(el => el.remove());
    frame.querySelector('[data-poster-name]').classList.remove('hidden');
}

// 칸 비율. 포스터는 세로 3:4, 로고는 가로 3:2
const GRID_FRAMES = {
    poster: { aspect: 'aspect-[3/4]', size: 'width="480" height="640"', nameLines: 'line-clamp-6' },
    logo: { aspect: 'aspect-[3/2]', size: 'width="480" height="320"', nameLines: 'line-clamp-3' },
};

// badge: { label, tone }. 모집 상태는 포스터 제목을 가리지 않게 왼쪽 아래에 둡니다
function getGridImageHtml(kind, club, badge, eager) {
    const image = getGridImage(kind, club);
    const ready = !!image && image.ready;
    const frame = GRID_FRAMES[kind === 'hackathon' ? 'poster' : 'logo'];
    const attrs = `${eager && ready ? '' : 'loading="lazy" '}decoding="async" referrerpolicy="no-referrer" onerror="showPosterFallback(this)"`;
    let images = '';
    if (ready) images = `<img src="${escapeAttr(image.src)}" alt="" ${frame.size} ${attrs} class="absolute inset-0 w-full h-full object-cover">`;
    else if (image) images = `<img src="${escapeAttr(image.src)}" alt="" ${attrs} onload="showPosterImage(this)" class="opacity-0 absolute inset-0 w-full h-full object-cover scale-125 blur-xl"><img src="${escapeAttr(image.src)}" alt="" ${attrs} onload="showPosterImage(this)" class="opacity-0 absolute inset-0 w-full h-full object-contain">`;
    return `
            <span class="relative block ${frame.aspect} overflow-hidden rounded bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-800" data-poster>
                <span class="${ready ? 'hidden ' : ''}absolute inset-0 flex items-center p-4 bg-slate-900 text-white text-lg font-bold leading-snug break-keep" data-poster-name aria-hidden="true"><span class="${frame.nameLines}">${club.name}</span></span>
                ${images}
                ${badge ? `<span class="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-white dark:bg-slate-900 shadow-sm text-[13px] font-bold tabular-nums ${badge.tone}">${badge.label}</span>` : ''}
            </span>`;
}

// 종류마다 카드에 적는 내용. closed: 흐리게 보일지, lines: 이름 아래 글
const GRID_CARDS = {
    hackathon(club, now) {
        const info = getDdayInfo(club, now);
        const end = info.status === 'upcoming' ? '' : formatShortDate(club.recruitEnd, now);
        return {
            closed: info.status === 'closed',
            badge: { label: info.label, tone: getDdayClass(info) },
            nameExtra: getNewBadgeHtml(club, now),
            lines: `${end ? `<span class="block tabular-nums">마감 ${end}</span>` : ''}
                    <span class="flex flex-wrap gap-x-1.5">${club.prizeAmount ? `<span class="font-semibold tabular-nums">${club.prizeAmount}</span>` : ''}${club.mode ? `<span>${club.mode}</span>` : ''}</span>`,
            aside: getSaveButtonHtml(club, '-mt-1 -mr-1.5'),
        };
    },
    bootcamp(club, now) {
        const info = getBootcampDdayInfo(club, now);
        const end = info.status !== 'upcoming' && parseDate(club.recruitEnd || '') ? formatShortDate(club.recruitEnd, now) : '';
        const cost = (club.cost || []).join('·');
        const mode = getBootcampInfo(club).mode;
        return {
            closed: info.status === 'closed',
            badge: { label: info.label, tone: getBootcampDdayClass(info) },
            lines: `${end ? `<span class="block tabular-nums">마감 ${end}</span>` : ''}
                    <span class="flex flex-wrap gap-x-1.5">${cost ? `<span class="font-semibold">${cost}</span>` : ''}${mode ? `<span>${escapeHtml(mode)}</span>` : ''}</span>`,
        };
    },
    // 동아리는 다음 모집 전까지 지난 모집 기간을 그대로 보여 주므로, 목록처럼 흐리게 하지 않고 모집 중이거나 곧 시작하는 곳에만 상태를 붙입니다
    club(club, now) {
        const info = getDdayInfo(club, now);
        const short = str => {
            const d = parseDate(str || '');
            return d ? `${String(d.getFullYear()).slice(2)}.${d.getMonth() + 1}.${d.getDate()}` : escapeHtml(str || '');
        };
        return {
            closed: false,
            badge: info.status === 'closed' ? null : { label: info.label, tone: getDdayClass(info) },
            lines: `<span class="block tabular-nums">모집 ${short(club.recruitStart)} ~ ${short(club.recruitEnd)}</span>
                    <span class="flex gap-1.5"><span class="shrink-0" role="img" aria-label="티어">${club.dots}</span><span class="min-w-0 truncate">${club.fields.map(f => f.name).join('·')}</span></span>`,
        };
    },
};

function getGridCardHtml(kind, club, now, eager) {
    const card = GRID_CARDS[kind](club, now);
    return `
        <div class="relative flex flex-col min-w-0 ${card.closed ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            ${getGridImageHtml(kind, club, card.badge, eager)}
            <a ${getItemLinkAttrs(club)} class="mt-2 font-semibold text-[15px] leading-snug line-clamp-2 break-keep hover:underline underline-offset-4 after:absolute after:inset-0">${club.name}${card.nameExtra || ''}</a>
            <div class="mt-1 flex items-start gap-1 text-[13px] text-slate-600 dark:text-slate-300">
                <div class="min-w-0 flex-1">
                    ${card.lines}
                </div>
                ${card.aside || ''}
            </div>
        </div>`;
}

const GRID_EMPTY_TEXT = { hackathon: '조건에 맞는 대회가 없습니다.', bootcamp: '조건에 맞는 부트캠프가 없습니다.', club: '조건에 맞는 동아리가 없습니다.' };
let gridClubs = []; // 마지막으로 거른 목록. 그리드를 보고 있지 않으면 담아만 두고, 바꿀 때 그립니다

function renderItemGrid(clubs) {
    const grid = document.querySelector('[data-item-grid]');
    if (!grid) return;
    gridClubs = clubs;
    if (getListView() !== 'grid') return;
    restoreMobileSlots(); // 그리드를 새로 그릴 때 옮겨 둔 칸이 지워지지 않게 먼저 뺍니다
    const now = new Date();
    const kind = getListRoot().dataset.listKind;
    grid.innerHTML = clubs.length
        ? clubs.map((club, i) => getGridCardHtml(kind, club, now, i < 4)).join('')
        : `<div class="col-span-full text-center py-12 text-slate-500">${GRID_EMPTY_TEXT[kind]}</div>`;
    // 필터를 바꿔 다시 그릴 때, 이미 받아 둔 사진은 이름 칸을 거치지 않고 바로 보여 줍니다
    grid.querySelectorAll('img.opacity-0').forEach(img => { if (img.complete && img.naturalWidth) showPosterImage(img); });
    placeMobileSlots();
}

function setupListView() {
    const root = getListRoot();
    const button = document.getElementById('list-view-button');
    if (!root || !button) return;
    const kind = root.dataset.listKind;

    const seen = new Set();
    let human = false;
    // 상세 패널이 목록을 덮고 있는 동안은 목록을 본 것으로 세지 않습니다
    const logSeen = () => {
        const view = getListView();
        if (!human || seen.has(view) || document.body.dataset.itemPanelLock !== undefined) return;
        seen.add(view);
        trackEvent(`${kind}_${view}_seen`, { page: getPageName() });
    };
    const setView = (view) => {
        if (view === getListView()) return;
        root.dataset.listView = view;
        renderItemGrid(gridClubs);
        placeMobileSlots();
    };

    button.addEventListener('click', () => {
        const view = getListView() === 'grid' ? 'list' : 'grid';
        setView(view);
        try { localStorage.setItem('teca:list-view', view); } catch (e) { /* 저장이 막힌 브라우저는 이 페이지에서만 */ } // ItemGrid.astro 의 getTecaListView 와 같은 이름
        trackEvent(`${kind}_${view}_select`, { page: getPageName() });
        logSeen();
    });
    // 휴대폰을 돌리면 직접 고르지 않은 경우에만 기본값을 다시 따릅니다
    window.tecaPhoneMedia.addEventListener('change', () => setView(window.getTecaListView()));
    // 뒤로 가기로 예전 화면이 그대로 되살아났을 때도 마지막에 고른 보기로 맞춥니다
    window.addEventListener('pageshow', (e) => { if (e.persisted) setView(window.getTecaListView()); });

    // 사람 확인은 visit-check.js 와 같은 기준: 자동화 브라우저가 아니고 실제 입력이 있었던 때
    ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(type => window.addEventListener(type, (e) => {
        if (navigator.webdriver || !e.isTrusted || (type === 'pointermove' && !e.movementX && !e.movementY)) return;
        human = true;
        logSeen();
    }, { capture: true, passive: true }));

    root.addEventListener('click', (e) => {
        if (!human || !e.isTrusted || e.target.closest('[data-mobile-slot]')) return; // 목록 사이로 옮긴 배너·일정은 세지 않습니다
        const link = e.target.closest('[data-item-grid] a[data-item-key], #club-list a[data-item-key], #club-list-mobile a[data-item-key]');
        if (link) trackEvent(`${kind}_${getListView()}_open`, { item_key: link.dataset.itemKey, page: getPageName() });
    });
}
