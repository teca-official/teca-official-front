// 사람 확인: 진짜 입력(마우스 움직임·클릭·휠·터치·키보드)이 있었던 방문에만
// GA 이벤트 human_confirmed 를 세션마다 한 번 보냅니다. 표시만 하고, 어떤 방문도 막거나 빼지 않습니다.
// GA 의 "트래픽 획득" 보고서에서 이 이벤트 수를 채널별로 보면 Direct 중 사람으로 확인된 세션 수가 됩니다.
// 좌표·기기 정보·입력한 내용은 읽어서 보내거나 저장하지 않습니다.
(function () {
    if (window.__tecaVisitCheck) return;
    window.__tecaVisitCheck = true;

    // 자동화 도구라고 스스로 밝히는 브라우저는 입력이 있어도 사람으로 표시하지 않습니다.
    if (navigator.webdriver) return;

    const EVENT_NAME = 'human_confirmed';
    const STORE_KEY = 'teca_human_confirmed_at'; // 이미 확인된 세션의 마지막 활동 시각
    const SESSION_GAP = 30 * 60 * 1000; // GA 세션 기본값: 30분 동안 활동이 없으면 새 세션
    const SAVE_EVERY = 60 * 1000;
    // scroll 은 코드나 브라우저가 화면을 옮겨도 생기므로 쓰지 않고, 스크롤을 일으키는 입력을 봅니다.
    const INPUTS = ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'click'];

    let lastActive = 0; // 0 이면 이 세션은 아직 확인 전
    let lastSaved = 0;
    let pending = false; // 입력은 있었지만 Firebase 를 기다리는 중

    function readStore() {
        try { return Number(localStorage.getItem(STORE_KEY)) || 0; } catch (e) { return 0; }
    }

    function touch(now) {
        lastActive = now;
        if (now - lastSaved < SAVE_EVERY) return;
        lastSaved = now;
        try { localStorage.setItem(STORE_KEY, String(now)); } catch (e) { /* 저장이 막힌 브라우저는 페이지 안에서만 기억 */ }
    }

    // 다른 탭이나 앞 페이지에서 확인된 세션이 이어지고 있는지
    function isConfirmed(now) {
        if (lastActive && now - lastActive < SESSION_GAP) return true;
        const saved = readStore();
        return saved > 0 && now - saved < SESSION_GAP;
    }

    function keepAlive() {
        const now = Date.now();
        if (isConfirmed(now)) touch(now);
    }

    function send() {
        const params = {};
        // 운영자 테스트 모드(?teca_test)는 이 이벤트도 내부 트래픽으로 남깁니다.
        try {
            if (localStorage.getItem('teca_internal_traffic') === '1') params.traffic_type = 'internal';
        } catch (e) { /* 저장이 막힌 브라우저는 테스트 모드가 아님 */ }
        window._firebaseLogEvent(EVENT_NAME, params);
        lastSaved = 0;
        touch(Date.now());
    }

    function confirmVisit() {
        if (typeof window._firebaseLogEvent === 'function') return send();
        // Firebase 가 아직 준비되지 않았으면 기억해 두었다가 준비되는 대로 한 번만 보냅니다.
        pending = true;
    }

    function flushPending() {
        if (!pending || typeof window._firebaseLogEvent !== 'function') return;
        pending = false;
        if (!isConfirmed(Date.now())) send();
    }

    function onInput(e) {
        if (!e.isTrusted) return;
        // 화면이 바뀌면서 브라우저가 만들어 내는, 실제로 움직이지 않은 마우스 이벤트는 건너뜁니다.
        if (e.type === 'pointermove' && !e.movementX && !e.movementY) return;
        const now = Date.now();
        if (isConfirmed(now)) touch(now);
        else confirmVisit();
    }

    keepAlive();
    INPUTS.forEach((type) => window.addEventListener(type, onInput, { capture: true, passive: true }));
    // 페이지를 떠날 때 GA 도 활동(user_engagement)을 기록하므로 같이 이어 줍니다.
    document.addEventListener('visibilitychange', () => { if (document.hidden) keepAlive(); });
    document.addEventListener('DOMContentLoaded', flushPending);
    window.addEventListener('load', flushPending);
})();
