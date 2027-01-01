// 페이지 시작: 필터·검색·탭을 연결하고 첫 화면을 그립니다.

document.addEventListener('DOMContentLoaded', () => {
    // 추천 페이지·대회 등록 폼(미리보기에 함수만 씀)에서는 목록 초기화를 하지 않음
    if (window.isRecommendPage || window.isSubmitPage) return;
    // --- Filter Logic ---
    const activeFilters = {
        eligibility: new Set(),
        fields: new Set(),
        themes: new Set(),
        tiers: new Set(),
        months: new Set(),
        mode: new Set(),
        prizeSize: new Set(),
        bcMode: new Set(),
        bcTags: new Set(),
        bcRegion: new Set()
    };
    // 목록에 담는 항목의 종류 (IT 동아리와 마케팅·경영 페이지는 둘 다 동아리)
    const listKind = window.isHackathonPage ? 'hackathon' : window.isBootcampPage ? 'bootcamp' : 'club';
    let currentSortOrder = 'default';
    let hackathonStatus = 'all';

    // 부트캠프 필터: 칩(눌러서 켜고 끄는 버튼) 모양
    function bootcampChips(key, items) {
        return items.map(([value, label, count]) => `
            <label class="cursor-pointer">
                <input type="checkbox" value="${escapeAttr(value)}" data-filter-key="${key}" class="peer sr-only">
                <span class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border text-[13px] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-500 peer-checked:bg-slate-900 peer-checked:border-slate-900 peer-checked:text-white dark:peer-checked:bg-slate-100 dark:peer-checked:text-slate-900 peer-focus-visible:ring-2 peer-focus-visible:ring-primary transition-colors">${label}${count !== undefined ? `<span class="tabular-nums text-[11px] opacity-60">${count}</span>` : ''}</span>
            </label>`).join('');
    }

    function populateBootcampFilters() {
        const preset = getListPreset('bootcamp');
        const all = getItems('bootcamp').filter(club => !(preset && preset.freeOnly) || isFreeBootcamp(club));
        const countBy = fn => v => all.filter(c => fn(c, v)).length;
        const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
        const withCount = (values, fn) => values.map(v => [v, v, countBy(fn)(v)]).filter(x => x[2] > 0);
        set('filter-bc-mode', bootcampChips('bcMode', withCount(Object.values(BootcampMode), (c, v) => getBootcampInfo(c).mode === v)));
        set('filter-bc-tags', bootcampChips('bcTags', withCount(Object.values(BootcampTag), (c, v) => (getBootcampInfo(c).tags || []).includes(v))));
        set('filter-eligibility', bootcampChips('eligibility', withCount(Object.values(BootcampCost), (c, v) => (c.cost || []).includes(v))));
        set('filter-bc-region', bootcampChips('bcRegion', withCount(BOOTCAMP_REGIONS.map(r => r[0]), (c, v) => getBootcampRegions(c).includes(v))));
        const cats = Object.keys(FilterCategory).filter(c => PAGE_CATEGORIES.bootcamp.includes(c));
        set('filter-fields', bootcampChips('fields', cats.map(c => [c, c])));
        set('filter-months', bootcampChips('months', Array.from({ length: 12 }, (_, i) => [`${i + 1}월`, `${i + 1}월`])));
    }

    // 해커톤·대회: 칩 필터 (대회 분야·상금/혜택·진행 방식·총상금 규모·기술·모집 시기)
    function populateHackathonFilters() {
        const preset = getListPreset('hackathon');
        const all = getAllClubs().filter(club => !(preset && preset.season) || matchesSeason(club, preset.season));
        const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
        const count = fn => all.filter(fn).length;
        set('filter-themes', bootcampChips('themes', Object.values(Theme).map(t => [t, t, count(c => (c.themes || []).includes(t))]).filter(x => x[2] > 0)));
        set('filter-eligibility', bootcampChips('eligibility', Object.values(HackathonPrize).map(p => [p, p, count(c => (c.prize || []).includes(p))]).filter(x => x[2] > 0)));
        const modeOf = c => !c.mode ? [] : c.mode === HackathonMode.HYBRID ? [HackathonMode.ONLINE, HackathonMode.OFFLINE] : [c.mode];
        set('filter-mode', bootcampChips('mode', [HackathonMode.ONLINE, HackathonMode.OFFLINE].map(m => [m, m, count(c => modeOf(c).includes(m))])));
        set('filter-prize-size', bootcampChips('prizeSize', Object.keys(PRIZE_SIZE_FILTERS).map(l => [l, l, count(c => prizeToManwon(c.prizeAmount) >= PRIZE_SIZE_FILTERS[l])])));
        const cats = Object.keys(FilterCategory).filter(c => (PAGE_CATEGORIES.hackathon || []).includes(c));
        set('filter-fields', bootcampChips('fields', cats.map(c => [c, c])));
        set('filter-months', bootcampChips('months', Array.from({ length: 12 }, (_, i) => [`${i + 1}월`, `${i + 1}월`])));
    }

    // IT 동아리·마케팅 동아리: 칩 필터 (신청 자격·모집 분야·티어·모집 시기)
    function populateClubFilters() {
        const all = getAllClubs();
        const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
        set('filter-eligibility', bootcampChips('eligibility', [['대학생', '대학생'], ['현직자', '현직자']]));
        const pageCategories = PAGE_CATEGORIES[getPageName()];
        const cats = pageCategories ? Object.keys(FilterCategory).filter(c => pageCategories.includes(c)) : Object.keys(FilterCategory);
        set('filter-fields', bootcampChips('fields', cats.map(c => [c, c])));
        const tiers = [...new Set(all.map(c => c.dots))].sort((a, b) => calculateScore(b) - calculateScore(a));
        set('filter-tiers', bootcampChips('tiers', tiers.map(t => [t, t, all.filter(c => c.dots === t).length])));
        set('filter-months', bootcampChips('months', ['1~3월', '4~6월', '7~9월', '10~12월'].map(q => [q, q])));
    }

    function populateFilters() {
        if (window.isBootcampPage) return populateBootcampFilters();
        if (window.isHackathonPage) return populateHackathonFilters();
        if (document.getElementById('filter-result-count')) return populateClubFilters();
        // 비용 필터 (부트캠프 전용) / 상금 필터 (해커톤 전용) / 신청 자격 필터 (동아리)
        const eligibilityContainer = document.getElementById('filter-eligibility');
        if (window.isHackathonPage && eligibilityContainer) {
            eligibilityContainer.innerHTML = Object.values(HackathonPrize).map(prize => `
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" value="${prize}" data-filter-key="eligibility" class="form-checkbox rounded text-primary focus:ring-primary/50">
                    <span>${prize}</span>
                </label>
            `).join('');
        } else if (window.isBootcampPage && eligibilityContainer) {
            eligibilityContainer.innerHTML = Object.values(BootcampCost).map(cost => `
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" value="${cost}" data-filter-key="eligibility" class="form-checkbox rounded text-primary focus:ring-primary/50">
                    <span>${cost}</span>
                </label>
            `).join('');
        }

        const fieldsContainer = document.getElementById('filter-fields');
        const pageName = getPageName();
        const pageCategories = PAGE_CATEGORIES[pageName];
        const categories = pageCategories
            ? Object.keys(FilterCategory).filter(c => pageCategories.includes(c))
            : Object.keys(FilterCategory);
        fieldsContainer.innerHTML = categories.map(category => `
            <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" value="${category}" data-filter-key="fields" class="form-checkbox rounded text-primary focus:ring-primary/50">
                <span>${category}</span>
            </label>
        `).join('');

        const tiersContainer = document.getElementById('filter-tiers');
        if (tiersContainer) {
            const uniqueTiers = [...new Set(getItems(listKind).map(c => c.dots))].sort((a, b) => calculateScore(b) - calculateScore(a));
            tiersContainer.innerHTML = uniqueTiers.map(tier => `
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" value="${tier}" data-filter-key="tiers" class="form-checkbox rounded text-primary focus:ring-primary/50">
                    <span>${tier}</span>
                </label>
            `).join('');
        }

        // 진행 방식 / 총상금 규모 (해커톤 전용)
        const modeContainer = document.getElementById('filter-mode');
        if (modeContainer) {
            modeContainer.innerHTML = [HackathonMode.ONLINE, HackathonMode.OFFLINE].map(mode => `
                <label class="flex items-center gap-2 cursor-pointer whitespace-nowrap">
                    <input type="checkbox" value="${mode}" data-filter-key="mode" class="form-checkbox rounded text-primary focus:ring-primary/50">
                    <span>${mode}</span>
                </label>
            `).join('');
        }
        const prizeSizeContainer = document.getElementById('filter-prize-size');
        if (prizeSizeContainer) {
            prizeSizeContainer.innerHTML = Object.keys(PRIZE_SIZE_FILTERS).map(label => `
                <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" value="${label}" data-filter-key="prizeSize" class="form-checkbox rounded text-primary focus:ring-primary/50">
                    <span>${label}</span>
                </label>
            `).join('');
        }

        const monthsContainer = document.getElementById('filter-months');
        // 해커톤·부트캠프는 1월~12월 하나씩, 동아리는 분기별
        const quarters = (window.isHackathonPage || window.isBootcampPage)
            ? Array.from({ length: 12 }, (_, i) => `${i + 1}월`)
            : ['1~3월', '4~6월', '7~9월', '10~12월'];
        monthsContainer.innerHTML = quarters.map(quarter => `
            <label class="flex items-center gap-2 cursor-pointer whitespace-nowrap">
                <input type="checkbox" value="${quarter}" data-filter-key="months" class="form-checkbox rounded text-primary focus:ring-primary/50">
                <span>${quarter}</span>
            </label>
        `).join('');
    }

    function applyFilters() {
        const searchInput = document.querySelector('input');
        const matched = filterItems(getAllClubs(), {
            page: listKind,
            search: searchInput ? searchInput.value : '',
            status: hackathonStatus,
            filters: activeFilters,
            freeOnly: !!(listPreset && listPreset.freeOnly),
            season: listPreset && listPreset.season,
            isSaved: isSavedHackathon
        });
        const filteredClubs = sortItems(matched, currentSortOrder);

        renderTable(filteredClubs);
        renderMobileCards(filteredClubs);
        renderHackathonGrid(filteredClubs);

        // 필터 창 아래에 결과 수
        const result = document.getElementById('filter-result-count');
        if (result) result.textContent = `${filteredClubs.length}${window.isBootcampPage ? '곳' : '개'} 보기`;
        updateActiveFilterUI();
    }

    // 해커톤: 켜 둔 필터가 보이게 (필터 버튼에 색과 개수, 목록 위에 눌러서 푸는 칩)
    // 해커톤·부트캠프: 켜 둔 필터가 보이게 (부트캠프는 필터 이름만 다름)
    const ACTIVE_FILTER_LABELS = window.isBootcampPage
        ? { bcMode: '방식', bcTags: '혜택', eligibility: '비용', bcRegion: '지역', fields: '분야', months: '모집 시기' }
        : window.isHackathonPage
            ? { themes: '분야', eligibility: '상금/혜택', mode: '진행 방식', prizeSize: '총상금', fields: '기술', months: '모집 시기', tiers: '등급' }
            : { eligibility: '신청 자격', fields: '분야', tiers: '티어', months: '모집 시기' };
    // 글자는 진하게 두고, 주황은 개수 배지에만 씁니다 (읽기 쉽게)
    const FILTER_BUTTON_IDLE = ['border-slate-300', 'dark:border-slate-700'];
    const FILTER_BUTTON_ACTIVE = ['border-slate-900', 'dark:border-slate-100', 'font-semibold', 'text-slate-900', 'dark:text-white'];

    function updateActiveFilterUI() {
        const active = Object.keys(ACTIVE_FILTER_LABELS).flatMap(key => [...(activeFilters[key] || [])].map(value => ({ key, value })));
        const button = document.getElementById('filter-button');
        if (button) {
            const on = active.length > 0;
            FILTER_BUTTON_IDLE.forEach(c => button.classList.toggle(c, !on));
            FILTER_BUTTON_ACTIVE.forEach(c => button.classList.toggle(c, on));
            button.innerHTML = on
                ? `필터<span class="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-white text-[11px] font-bold leading-none tabular-nums align-[1px]">${active.length}</span>`
                : '필터';
            button.setAttribute('aria-label', on ? `필터 ${active.length}개 적용됨` : '필터');
        }
        // 목록 위 분야 버튼(PC)에 눌린 상태 표시
        document.querySelectorAll('[data-theme-chip]').forEach(chip => {
            chip.setAttribute('aria-pressed', activeFilters.themes.has(chip.dataset.themeChip) ? 'true' : 'false');
        });
        let row = document.getElementById('active-filter-chips');
        if (!row) {
            // 칩 줄은 검색·필터 줄 바로 아래 (동아리 페이지는 상태 탭이 없어 필터 버튼이 있는 줄 기준)
            const tabRow = document.querySelector('[data-status-tab]')?.closest('.mb-3');
            const controls = tabRow || document.getElementById('filter-button')?.closest('.md\\:flex-row');
            if (!controls) return;
            // 해커톤·부트캠프는 검색 줄에 아래 여백(mb-3)이 있고, 동아리는 없어서 칩 줄 위에 간격을 줍니다
            controls.insertAdjacentHTML('afterend', `<div id="active-filter-chips" class="flex flex-wrap items-center gap-1.5 mb-3${tabRow ? '' : ' mt-3'}" aria-label="적용된 필터"></div>`);
            row = document.getElementById('active-filter-chips');
            row.addEventListener('click', (e) => {
                const chip = e.target.closest('[data-remove-filter]');
                if (!chip) return;
                const key = chip.dataset.filterKey;
                const value = chip.dataset.removeFilter;
                if (!activeFilters[key]) return;
                activeFilters[key].delete(value);
                document.querySelectorAll(`#filter-dropdown input[data-filter-key="${key}"]`).forEach(cb => {
                    if (cb.value === value) cb.checked = false;
                });
                applyFilters();
                trackEvent('filter_apply', { filter_type: key, filter_value: value, action: 'remove', from_area: 'chip', page: getPageName() });
            });
        }
        row.classList.toggle('hidden', active.length === 0);
        // 분야는 PC에서 목록 위 버튼으로 보이므로 여기서는 모바일에만 (누를 때 버튼 줄이 밀리지 않게)
        row.classList.toggle('md:hidden', active.every(({ key }) => key === 'themes'));
        row.innerHTML = active.map(({ key, value }) => `
            <button type="button" data-filter-key="${escapeAttr(key)}" data-remove-filter="${escapeAttr(value)}" aria-label="${escapeAttr(value)} 필터 해제" class="inline-flex ${key === 'themes' ? 'md:hidden ' : ''}items-center gap-1 pl-3 pr-2 py-1.5 rounded-full border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-[13px] text-slate-900 dark:text-slate-100 hover:border-slate-900 dark:hover:border-slate-100">
                <span><span class="text-slate-500 dark:text-slate-400">${ACTIVE_FILTER_LABELS[key]}</span> <span class="font-semibold">${escapeAttr(value)}</span></span>
                <span class="material-symbols-outlined text-[16px] leading-none text-slate-500 dark:text-slate-400" aria-hidden="true">close</span>
            </button>`).join('');
    }

    const filterButton = document.getElementById('filter-button');
    const filterDropdown = document.getElementById('filter-dropdown');
    const resetFiltersButton = document.getElementById('reset-filters');
    const sortButton = document.getElementById('sort-button');
    const sortDropdown = document.getElementById('sort-dropdown');

    // 필터 창의 "N곳 보기" 버튼은 창을 닫기만 합니다 (필터는 누를 때마다 바로 적용)
    filterDropdown.addEventListener('click', (e) => {
        if (e.target.closest('[data-close-filter]')) filterDropdown.classList.add('hidden');
    });

    filterButton.addEventListener('click', (e) => {
        e.stopPropagation();
        filterDropdown.classList.toggle('hidden');
        if (sortDropdown) sortDropdown.classList.add('hidden');
    });

    document.addEventListener('click', (e) => {
        if (!filterButton.contains(e.target) && !filterDropdown.contains(e.target)) {
            filterDropdown.classList.add('hidden');
        }
    });

    filterDropdown.addEventListener('change', (e) => {
        if (e.target.type === 'checkbox') {
            const key = e.target.dataset.filterKey;
            const value = e.target.value;
            if (e.target.checked) {
                activeFilters[key].add(value);
            } else {
                activeFilters[key].delete(value);
            }
            applyFilters();
            trackEvent('filter_apply', {
                filter_type: key,
                filter_value: value,
                action: e.target.checked ? 'add' : 'remove',
                page: getPageName()
            });
        }
    });

    // 목록 위 분야 버튼(PC): 필터 창의 같은 칸을 대신 눌러 줍니다
    document.querySelectorAll('[data-theme-chip]').forEach(chip => {
        chip.addEventListener('click', () => {
            [...document.querySelectorAll('#filter-themes input')].find(cb => cb.value === chip.dataset.themeChip)?.click();
        });
    });

    // Sort UI Logic
    if (sortButton && sortDropdown) {
        sortButton.addEventListener('click', (e) => {
            e.stopPropagation();
            sortDropdown.classList.toggle('hidden');
            filterDropdown.classList.add('hidden');
        });

        document.addEventListener('click', (e) => {
            if (!sortButton.contains(e.target) && !sortDropdown.contains(e.target)) {
                sortDropdown.classList.add('hidden');
            }
        });

        sortDropdown.addEventListener('change', (e) => {
            if (e.target.name === 'sort') {
                currentSortOrder = e.target.value;
                applyFilters();
                sortDropdown.classList.add('hidden');
                trackEvent('sort_change', {
                    sort_order: e.target.value,
                    page: getPageName()
                });
            }
        });
    }

    resetFiltersButton.addEventListener('click', () => {
        document.querySelectorAll('#filter-dropdown input[type="checkbox"]').forEach(cb => cb.checked = false);
        Object.values(activeFilters).forEach(set => set.clear());
        applyFilters();
    });

    populateFilters();

    // 고정 주소 페이지(/hackathon/ai, /bootcamp/ai 등): 분야·비용 필터를 켠 채로 시작
    const listPreset = getListPreset(getPageName());
    if (listPreset) {
        (listPreset.themes || []).forEach(theme => {
            activeFilters.themes.add(theme);
            document.querySelectorAll('#filter-themes input').forEach(cb => {
                if (cb.value === theme) cb.checked = true;
            });
        });
        (listPreset.fields || []).forEach(category => {
            if (!FilterCategory[category]) return;
            activeFilters.fields.add(category);
            document.querySelectorAll('#filter-fields input[data-filter-key="fields"]').forEach(cb => {
                if (cb.value === category) cb.checked = true;
            });
        });
        (listPreset.cost || []).forEach(cost => {
            activeFilters.eligibility.add(cost);
            document.querySelectorAll('#filter-eligibility input[data-filter-key="eligibility"]').forEach(cb => {
                if (cb.value === cost) cb.checked = true;
            });
        });
    }

    // 해커톤: 관심 탭 (접수 상태 탭 옆에 붙임)
    if (window.isHackathonPage) setupHackathonExtraTabs();

    function setupHackathonExtraTabs() {
        const group = document.querySelector('[data-status-tab]')?.parentElement;
        if (!group) return;
        const tabClass = 'shrink-0 px-3.5 py-2 rounded border text-sm font-semibold border-slate-300 dark:border-slate-700';
        group.insertAdjacentHTML('beforeend', `<button type="button" data-status-tab="saved" aria-pressed="false" class="${tabClass}"><span class="material-symbols-outlined align-[-3px] mr-0.5 text-[16px] leading-none text-primary" style="font-variation-settings: 'FILL' 1">bookmark</span>관심 <span class="tabular-nums" id="saved-tab-count"></span></button>`);
        updateSavedTab();
    }

    function updateSavedTab() {
        const tab = document.querySelector('[data-status-tab="saved"]');
        if (!tab) return;
        const count = getSavedHackathonKeys().length;
        const countEl = document.getElementById('saved-tab-count');
        if (countEl) countEl.textContent = count;
        tab.classList.toggle('hidden', count === 0 && hackathonStatus !== 'saved');
    }

    // 메뉴의 "모집 중 N": 배포할 때 Header.astro 가 미리 그려 둡니다. 여기서는 지금 기준 숫자로만 바꿉니다.
    // (여기서 새로 끼워 넣으면 페이지를 옮길 때마다 사라졌다 나타나면서 옆 메뉴가 밀립니다)
    document.querySelectorAll('[data-open-badge]').forEach(badge => {
        const page = badge.dataset.openBadge;
        const count = getOpenItems(page).length;
        const link = badge.closest('a');
        badge.querySelector('[data-open-count]').textContent = count;
        badge.classList.toggle('invisible', count === 0);
        link.setAttribute('aria-label', link.getAttribute('aria-label').replace(/\d+/, count));
        link.addEventListener('click', () => trackEvent(`${page}_open_badge_click`, { open_count: count, page: getPageName() }));
    });

    // 관심 저장 별 버튼 (목록 표·모바일 카드)
    if (window.isHackathonPage) {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-save-key]');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            const key = btn.dataset.saveKey;
            if (!Object.prototype.hasOwnProperty.call(getItemMap('hackathon'), key)) return;
            const keys = getSavedHackathonKeys();
            const saved = !keys.includes(key);
            const next = saved ? [...keys, key] : keys.filter(k => k !== key);
            if (!setSavedHackathonKeys(next)) return;
            updateSaveButtons(key, saved);
            updateSavedTab();
            if (hackathonStatus === 'saved') applyFilters();
            trackEvent('hackathon_save', { item_key: key, club_name: getItemMap('hackathon')[key].name, action: saved ? 'add' : 'remove', saved_count: next.length, list_view: getListView(), page: getPageName() });
        }, true);
    }

    // 해커톤 접수 상태 탭
    document.querySelectorAll('[data-status-tab]').forEach(tab => {
        tab.addEventListener('click', () => {
            hackathonStatus = tab.dataset.statusTab;
            document.querySelectorAll('[data-status-tab]').forEach(t => {
                const active = t === tab;
                t.setAttribute('aria-pressed', active ? 'true' : 'false');
                t.classList.toggle('bg-slate-900', active);
                t.classList.toggle('text-white', active);
                t.classList.toggle('border-slate-900', active);
                t.classList.toggle('dark:bg-slate-100', active);
                t.classList.toggle('dark:text-slate-900', active);
                t.classList.toggle('border-slate-300', !active);
                t.classList.toggle('dark:border-slate-700', !active);
            });
            if (window.isHackathonPage) updateSavedTab();
            applyFilters();
            trackEvent('filter_apply', { filter_type: 'status', filter_value: hackathonStatus, action: 'add', page: getPageName() });
        });
    });

    // 해커톤: 그리드·목록 바꾸기와 통계 (public/js/grid-view.js)
    if (window.isHackathonPage) setupHackathonListView();

    // Initial render
    if (listPreset) {
        applyFilters();
    } else {
        renderTable();
        renderMobileCards();
        renderHackathonGrid(getAllClubs());
        const result = document.getElementById('filter-result-count');
        if (result) result.textContent = `${getAllClubs().length}${window.isBootcampPage ? '곳' : '개'} 보기`;
    }
    window.matchMedia('(max-width: 767px)').addEventListener('change', placeMobileSlots);
    renderDeadlines();
    if (window.isHackathonPage || window.isBootcampPage) {
        if (window.isHackathonPage) renderHackathonSidebar();
        else renderBootcampSidebar();
        renderSidebarBanners(window.isHackathonPage ? 'hackathon' : 'bootcamp');
        setupItemDetailPanel(window.isHackathonPage ? 'hackathon' : 'bootcamp');
        const sidebar = document.getElementById(window.isHackathonPage ? 'hackathon-sidebar' : 'bootcamp-sidebar');
        if (sidebar) {
            sidebar.addEventListener('click', (e) => {
                const link = e.target.closest('a[data-club-name]');
                if (link && !link.dataset.itemKey) {
                    trackEvent('link_click', { club_name: link.dataset.clubName, link_url: link.href, section: 'sidebar', page: getPageName() });
                }
            });
        }
    } else if (getPageName() === 'it' && document.getElementById('club-list')) {
        // IT 동아리 목록: 동아리를 누르면 상세 패널 (주소 /club/키)
        setupItemDetailPanel('club');
    }

    // Analytics: page_view
    const pageName = getPageName();
    const pageLabels = { it: 'IT 동아리', marketing: '마케팅/경영', bootcamp: '부트캠프', hackathon: '해커톤/대회' };
    trackEvent('page_view', {
        page: pageName,
        page_title: pageLabels[pageName] || pageName,
        ...(listPreset ? { list_preset: listPreset.id } : {})
    });

    // Analytics: link_click (desktop table)
    const clubList = document.getElementById('club-list');
    if (clubList) {
        clubList.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (link && !link.dataset.itemKey) {
                const row = link.closest('tr');
                const clubName = row ? (row.dataset.clubName || row.querySelector('.font-bold')?.textContent) : link.textContent;
                trackEvent('link_click', {
                    club_name: (clubName || '').trim(),
                    link_url: link.href,
                    section: 'table',
                    view: 'desktop',
                    page: getPageName()
                });
            }
        });
    }

    // Analytics: link_click (mobile cards)
    const clubListMobile = document.getElementById('club-list-mobile');
    if (clubListMobile) {
        clubListMobile.addEventListener('click', (e) => {
            if (e.target.closest('[data-mobile-slot]')) return; // 목록 사이로 옮긴 배너·일정은 따로 기록합니다
            const card = e.target.closest('a');
            if (card && !card.dataset.itemKey) {
                const clubName = card.dataset.clubName || card.querySelector('.font-bold')?.textContent || '';
                trackEvent('link_click', {
                    club_name: clubName.trim(),
                    link_url: card.href,
                    section: 'card',
                    view: 'mobile',
                    page: getPageName()
                });
            }
        });
    }

    // Analytics: link_click (deadline cards)
    const deadlineContainer = document.getElementById('upcoming-deadlines');
    if (deadlineContainer) {
        deadlineContainer.addEventListener('click', (e) => {
            const card = e.target.closest('a');
            if (card) {
                const clubName = card.querySelector('h4')?.textContent || '';
                trackEvent('link_click', {
                    club_name: clubName.trim(),
                    link_url: card.href,
                    section: 'deadline',
                    page: getPageName()
                });
            }
        });
    }

    // Search logic
    const searchInput = document.querySelector('input');
    let searchDebounceTimer;
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            applyFilters();
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => {
                const term = searchInput.value.trim();
                if (term) {
                    trackEvent('search', {
                        search_term: term,
                        page: getPageName()
                    });
                }
            }, 1000);
        });
    }

    // ── 상세 패널 ──
    const overlay = document.createElement('div');
    overlay.id = 'detail-overlay';
    overlay.className = 'fixed inset-0 bg-black/40 z-40 opacity-0 pointer-events-none transition-opacity duration-300';
    document.body.appendChild(overlay);

    const panel = document.createElement('div');
    panel.id = 'detail-panel';
    panel.className = 'fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white dark:bg-slate-900 shadow-2xl z-50 translate-x-full transition-transform duration-300 ease-out overflow-y-auto';
    panel.innerHTML = `
        <div class="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between z-10">
            <h2 id="panel-title" class="text-lg font-bold text-slate-900 dark:text-slate-100 truncate"></h2>
            <button id="panel-close" class="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <span class="material-symbols-outlined text-slate-500">close</span>
            </button>
        </div>
        <div id="panel-body" class="px-6 py-5"></div>
    `;
    document.body.appendChild(panel);

    function findClubByName(name) {
        for (const page of ['club', 'bootcamp', 'hackathon']) {
            const found = getItems(page).find(c => c.name === name);
            if (found) return found;
        }
        return null;
    }

    function openPanel(club) {
        if (!club) return;
        const reviews = getReviews(club.name);
        document.getElementById('panel-title').textContent = club.name;
        document.getElementById('panel-body').innerHTML = `
            <div class="flex items-center gap-3 mb-6">
                <span class="text-4xl">${club.icon}</span>
                <div>
                    <p class="text-xl font-bold text-slate-900 dark:text-slate-100">${club.name}</p>
                    ${club.dots ? `<span class="flex gap-0.5 text-sm">${club.dots}</span>` : ''}
                </div>
            </div>
            <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">${club.description}</p>
            <div class="space-y-4 text-sm">
                <div class="flex items-center gap-3">
                    <span class="material-symbols-outlined text-base text-slate-400">calendar_today</span>
                    <div>
                        <span class="text-slate-500 dark:text-slate-400">모집 기간</span>
                        <p class="font-medium text-slate-900 dark:text-slate-100">${club.recruitStart} → ${club.recruitEnd}</p>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <span class="material-symbols-outlined text-base text-slate-400">event</span>
                    <div>
                        <span class="text-slate-500 dark:text-slate-400">활동 기간</span>
                        <div class="flex gap-1.5 flex-wrap mt-1">${club.activity.map(m => `<span class="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-xs font-medium">${m}</span>`).join('')}</div>
                    </div>
                </div>
                <div class="flex items-center gap-3">
                    <span class="material-symbols-outlined text-base text-slate-400">person</span>
                    <div>
                        <span class="text-slate-500 dark:text-slate-400">${window.isHackathonPage ? '상금/혜택' : window.isBootcampPage ? '비용' : '신청 자격'}</span>
                        <div class="flex gap-1.5 flex-wrap mt-1">${window.isHackathonPage ? (club.prize || []).map(p => getPrizeBadge(p)).join('') : window.isBootcampPage ? (club.cost || []).map(c => getCostBadge(c)).join('') : (club.eligibility || []).map(e => getEligibilityBadge(e)).join('')}</div>
                    </div>
                </div>
                <div class="flex items-start gap-3">
                    <span class="material-symbols-outlined text-base text-slate-400 mt-0.5">code</span>
                    <div>
                        <span class="text-slate-500 dark:text-slate-400">모집 분야</span>
                        <div class="flex flex-wrap gap-1.5 mt-1">${club.fields.map(f => `<span class="px-2 py-0.5 rounded ${f.class} text-xs font-medium">${f.name}</span>`).join('')}</div>
                    </div>
                </div>
            </div>
            ${club.link ? `<a href="${club.link}" target="_blank" rel="noopener" class="mt-8 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors">
                지원하러 가기
                <span class="material-symbols-outlined text-base">open_in_new</span>
            </a>` : ''}
            <div class="mt-8 border-t border-slate-200 dark:border-slate-700 pt-6">
                <div class="flex items-center justify-between mb-4">
                    <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-base text-amber-500">rate_review</span>
                        후기 <span class="text-amber-500">${reviews.length}</span>
                    </h3>
                </div>
                ${reviews.length > 0 ? `
                    <div class="space-y-3 mb-4">
                        ${reviews.map(r => `
                            <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50">
                                <div class="flex items-center gap-2 mb-2">
                                    <span class="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-xs font-medium">${r.cohort}</span>
                                    <span class="text-xs text-slate-400">${r.anonymous ? '익명' : r.author}</span>
                                    <span class="text-xs text-slate-300 dark:text-slate-600">&middot;</span>
                                    <span class="text-xs text-slate-400">${r.date.slice(0, 7).replace('-', '.')}</span>
                                </div>
                                <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">${r.content}</p>
                            </div>
                        `).join('')}
                    </div>
                ` : `
                    <p class="text-sm text-slate-400 mb-4">아직 등록된 후기가 없습니다.</p>
                `}
                <a href="${REVIEW_FORM_URL}" target="_blank" rel="noopener" class="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 text-sm font-medium hover:border-primary hover:text-primary dark:hover:border-primary dark:hover:text-primary transition-colors">
                    <span class="material-symbols-outlined text-base">edit_note</span>
                    구글폼으로 후기 제출
                </a>
            </div>
        `;

        panel.classList.remove('translate-x-full');
        panel.classList.add('translate-x-0');
        overlay.classList.remove('opacity-0', 'pointer-events-none');
        overlay.classList.add('opacity-100');

        // iOS Safari scroll chaining 방지
        const scrollY = window.scrollY;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.dataset.scrollY = scrollY;
    }

    function closePanel() {
        panel.classList.remove('translate-x-0');
        panel.classList.add('translate-x-full');
        overlay.classList.remove('opacity-100');
        overlay.classList.add('opacity-0', 'pointer-events-none');

        // 스크롤 위치 복원
        const scrollY = parseInt(document.body.dataset.scrollY || '0', 10);
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        window.scrollTo(0, scrollY);
    }

    document.getElementById('panel-close').addEventListener('click', closePanel);
    overlay.addEventListener('click', closePanel);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closePanel();
    });

    // 데스크톱 테이블 행 클릭 (동아리/마케팅 페이지만) - 임시 비활성화
    // if (!window.isHackathonPage && !window.isBootcampPage) {
    //     document.getElementById('club-list')?.addEventListener('click', (e) => {
    //         if (e.target.closest('a')) return;
    //         const row = e.target.closest('tr[data-club-name]');
    //         if (!row) return;
    //         const club = findClubByName(row.dataset.clubName);
    //         if (club) openPanel(club);
    //     });

    //     // 모바일 카드 클릭
    //     document.getElementById('club-list-mobile')?.addEventListener('click', (e) => {
    //         const card = e.target.closest('[data-club-name]');
    //         if (!card) return;
    //         e.preventDefault();
    //         const club = findClubByName(card.dataset.clubName);
    //         if (club) openPanel(club);
    //     });
    // }
});

// 🦕 Easter Egg (IT 연합동아리 메인 페이지에서만 동작, 추천 페이지 제외)
(function () {
    if (getPageName() !== 'it') return;
    if (window.isRecommendPage || window.isSubmitPage) return;

    const logo = document.querySelector('#site-logo');
    if (!logo) return;

    // 로고는 홈 링크라서, 이미 홈에 있을 때만 이스터에그를 띄움
    if (!['/', '/index.html'].includes(window.location.pathname)) return;

    logo.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();

        if (document.getElementById('easter-egg-modal')) return;

        trackEvent('favicon_easter_egg_click', { page: getPageName() });

        const overlay = document.createElement('div');
        overlay.id = 'easter-egg-modal';
        overlay.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm';

        overlay.innerHTML = `
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-2xl text-center max-w-sm mx-4 transform animate-bounce-in">
                <div class="text-5xl mb-4">🎉</div>
                <p class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">쿠폰을 발견했어요!</p>
                <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">인프런 쿠폰번호</p>
                <div class="bg-slate-100 dark:bg-slate-700 rounded-xl px-6 py-3 mb-4 select-all">
                    <span class="text-xl font-bold text-primary tracking-wider">인프런짱짱</span>
                </div>
                <p class="text-xs text-slate-400 dark:text-slate-500 mb-4">쿠폰번호를 복사해서 인프런에서 사용하세요!</p>
                <button id="easter-egg-close" class="px-6 py-2 bg-primary text-white rounded-full text-sm font-medium hover:bg-blue-600 transition-colors mb-3">닫기</button>
                <p class="text-[10px] text-slate-400 dark:text-slate-500">본 쿠폰은 이미 공개된 코드이며, 인프런과는 무관합니다.</p>
            </div>
        `;

        document.body.appendChild(overlay);

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay || e.target.id === 'easter-egg-close') {
                overlay.remove();
            }
        });
    });
})();
