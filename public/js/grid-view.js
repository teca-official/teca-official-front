// 해커톤 그리드 보기: 포스터와 이름으로 훑어보는 목록. 휴대폰은 그리드, PC 는 글 목록이 기본이고 버튼으로 바꿉니다.
// 지금 보기 방식은 목록 화면(#hackathon-main)의 data-list-view 에 있고, 직접 고르면 이 브라우저(localStorage)에 기억합니다.
// 통계: GA 이벤트 이름만으로 그리드와 목록을 비교할 수 있게 나눠 보냅니다 (맞춤 측정기준 등록이 필요 없음)
//   hackathon_grid_seen   / hackathon_list_seen    그 보기를 본 방문 (실제 입력이 있었던 페이지에서만 한 번씩, human_confirmed 와 같은 기준)
//   hackathon_grid_open   / hackathon_list_open    그 보기에서 대회를 누름
//   hackathon_grid_select / hackathon_list_select  버튼으로 그 보기로 바꿈

const LIST_VIEW_STORAGE_KEY = 'teca:hackathon-view'; // src/components/HackathonList.astro 의 getTecaListView 와 같은 이름

function getListView() {
    const main = document.getElementById('hackathon-main');
    return main ? main.dataset.listView : 'list';
}

// 그리드에 쓸 사진. ready: 3:4 로 맞춰 둔 파일 (public/posters/), 아니면 비율이 제각각인 공식 이미지 주소
function getHackathonPoster(club) {
    const key = getHackathonKey(club);
    if (getPosterKeys().includes(key)) return { src: `/posters/${getItemSlug(key)}.webp`, ready: true };
    const src = getItemImages(club)[0];
    return src ? { src, ready: false } : null;
}

// 공식 주소의 이미지는 파일이 커서 늦게 뜰 수 있어, 다 뜰 때까지 대회 이름 칸을 보여 줍니다
function showPosterImage(img) {
    img.classList.remove('opacity-0');
    img.closest('[data-poster]').querySelector('[data-poster-name]').classList.add('hidden');
}

// 이미지를 못 불러오면 사진을 빼고 대회 이름 칸을 보여 줍니다
function showPosterFallback(img) {
    const frame = img.closest('[data-poster]');
    frame.querySelectorAll('img').forEach(el => el.remove());
    frame.querySelector('[data-poster-name]').classList.remove('hidden');
}

// 접수 상태는 포스터 제목을 가리지 않게 왼쪽 아래에 둡니다
function getPosterHtml(club, info, eager) {
    const poster = getHackathonPoster(club);
    const attrs = `${eager && poster && poster.ready ? '' : 'loading="lazy" '}decoding="async" referrerpolicy="no-referrer" onerror="showPosterFallback(this)"`;
    let images = '';
    if (poster && poster.ready) images = `<img src="${escapeAttr(poster.src)}" alt="" width="480" height="640" ${attrs} class="absolute inset-0 w-full h-full object-cover">`;
    else if (poster) images = `<img src="${escapeAttr(poster.src)}" alt="" ${attrs} onload="showPosterImage(this)" class="opacity-0 absolute inset-0 w-full h-full object-cover scale-125 blur-xl"><img src="${escapeAttr(poster.src)}" alt="" ${attrs} onload="showPosterImage(this)" class="opacity-0 absolute inset-0 w-full h-full object-contain">`;
    return `
            <span class="relative block aspect-[3/4] overflow-hidden rounded bg-slate-100 dark:bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-800" data-poster>
                <span class="${poster && poster.ready ? 'hidden ' : ''}absolute inset-0 flex items-center p-4 bg-slate-900 text-white text-lg font-bold leading-snug break-keep" data-poster-name aria-hidden="true"><span class="line-clamp-6">${club.name}</span></span>
                ${images}
                <span class="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-white dark:bg-slate-900 shadow-sm text-[13px] font-bold tabular-nums ${getDdayClass(info)}">${info.label}</span>
            </span>`;
}

function getGridCardHtml(club, now, eager) {
    const info = getDdayInfo(club, now);
    const end = info.status === 'upcoming' ? '' : formatShortDate(club.recruitEnd, now);
    return `
        <div class="relative flex flex-col min-w-0 ${info.status === 'closed' ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            ${getPosterHtml(club, info, eager)}
            <a ${getItemLinkAttrs(club)} class="mt-2 font-semibold text-[15px] leading-snug line-clamp-2 break-keep hover:underline underline-offset-4 after:absolute after:inset-0">${club.name}${getNewBadgeHtml(club, now)}</a>
            <div class="mt-1 flex items-start gap-1 text-[13px] text-slate-600 dark:text-slate-300">
                <div class="min-w-0 flex-1">
                    ${end ? `<span class="block tabular-nums">마감 ${end}</span>` : ''}
                    <span class="flex flex-wrap gap-x-1.5">${club.prizeAmount ? `<span class="font-semibold tabular-nums">${club.prizeAmount}</span>` : ''}${club.mode ? `<span>${club.mode}</span>` : ''}</span>
                </div>
                ${getSaveButtonHtml(club, '-mt-1 -mr-1.5')}
            </div>
        </div>`;
}

let gridClubs = []; // 마지막으로 거른 목록. 그리드를 보고 있지 않으면 담아만 두고, 바꿀 때 그립니다

function renderHackathonGrid(clubs) {
    const grid = document.getElementById('hackathon-grid');
    if (!grid) return;
    gridClubs = clubs;
    if (getListView() !== 'grid') return;
    const now = new Date();
    grid.innerHTML = clubs.length
        ? clubs.map((club, i) => getGridCardHtml(club, now, i < 4)).join('')
        : `<div class="col-span-full text-center py-12 text-slate-500">조건에 맞는 대회가 없습니다.</div>`;
    // 필터를 바꿔 다시 그릴 때, 이미 받아 둔 사진은 이름 칸을 거치지 않고 바로 보여 줍니다
    grid.querySelectorAll('img.opacity-0').forEach(img => { if (img.complete && img.naturalWidth) showPosterImage(img); });
}

function setupHackathonListView() {
    const main = document.getElementById('hackathon-main');
    const button = document.getElementById('list-view-button');
    if (!main || !button) return;

    const seen = new Set();
    let human = false;
    // 상세 패널이 목록을 덮고 있는 동안은 목록을 본 것으로 세지 않습니다
    const logSeen = () => {
        const view = getListView();
        if (!human || seen.has(view) || document.body.dataset.itemPanelLock !== undefined) return;
        seen.add(view);
        trackEvent(`hackathon_${view}_seen`, { page: getPageName() });
    };
    const setView = (view) => {
        if (view === getListView()) return;
        main.dataset.listView = view;
        renderHackathonGrid(gridClubs);
    };

    button.addEventListener('click', () => {
        const view = getListView() === 'grid' ? 'list' : 'grid';
        setView(view);
        try { localStorage.setItem(LIST_VIEW_STORAGE_KEY, view); } catch (e) { /* 저장이 막힌 브라우저는 이 페이지에서만 */ }
        trackEvent(`hackathon_${view}_select`, { page: getPageName() });
        logSeen();
    });
    // 창 크기가 바뀌면 직접 고르지 않은 경우에만 기본값을 다시 따릅니다
    window.matchMedia('(max-width: 767px)').addEventListener('change', () => setView(window.getTecaListView()));

    // 사람 확인은 visit-check.js 와 같은 기준: 자동화 브라우저가 아니고 실제 입력이 있었던 때
    ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(type => window.addEventListener(type, (e) => {
        if (navigator.webdriver || !e.isTrusted || (type === 'pointermove' && !e.movementX && !e.movementY)) return;
        human = true;
        logSeen();
    }, { capture: true, passive: true }));

    main.addEventListener('click', (e) => {
        const link = human && e.isTrusted && e.target.closest('#hackathon-grid a[data-item-key], #club-list a[data-item-key], #club-list-mobile a[data-item-key]');
        if (link) trackEvent(`hackathon_${getListView()}_open`, { item_key: link.dataset.itemKey, page: getPageName() });
    });
}
