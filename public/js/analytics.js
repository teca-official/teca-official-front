// 방문 통계: 운영자 테스트 모드, GA 이벤트 보내기, 사람 확인

/* /Users/iseungjun/Desktop/teca-official/script.js */

// 운영자 테스트 모드: 비밀 주소(?teca_test=k7q2)를 한 번 열면 이 브라우저의 방문을
// GA 내부 트래픽(traffic_type=internal)으로 표시해 데이터 필터로 제외합니다. ?teca_test=off 로 해제.
const TECA_TEST_KEY = 'teca_internal_traffic';
const TECA_TEST_TOKEN = 'k7q2';
const isTecaInternal = (function () {
    try {
        const v = new URLSearchParams(window.location.search).get('teca_test');
        if (v === TECA_TEST_TOKEN) localStorage.setItem(TECA_TEST_KEY, '1');
        if (v === 'off') localStorage.removeItem(TECA_TEST_KEY);
        return localStorage.getItem(TECA_TEST_KEY) === '1';
    } catch (e) {
        return false;
    }
})();

if (isTecaInternal) {
    // Firebase Analytics가 불러오기 전에 dataLayer에 넣어 두면 자동 이벤트(session_start 등)까지 모두 적용됩니다.
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('set', { traffic_type: 'internal' });
    if (typeof window.clarity === 'function') window.clarity('set', 'teca_internal', 'true');
    document.addEventListener('DOMContentLoaded', () => {
        const badge = document.createElement('div');
        badge.textContent = '테스트 모드 · 통계 제외 중';
        badge.setAttribute('aria-hidden', 'true');
        badge.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:9999;padding:4px 10px;border-radius:9999px;background:rgba(15,23,42,.8);color:#fff;font-size:11px;pointer-events:none;';
        document.body.appendChild(badge);
    });
}

// Firebase Analytics helper
function trackEvent(name, params) {
    if (isTecaInternal) params = { ...params, traffic_type: 'internal' };
    if (typeof window._firebaseLogEvent === 'function') {
        window._firebaseLogEvent(name, params);
    }
}

// 사람 확인(visit-check.js): 실제 입력이 있었던 방문만 GA 이벤트 human_confirmed 로 표시합니다.
if (document.head) {
    const visitCheck = document.createElement('script');
    visitCheck.src = '/visit-check.js';
    document.head.appendChild(visitCheck);
}
