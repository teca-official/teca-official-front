// 방문 통계: GA 이벤트 보내기, 사람 확인

/* /Users/iseungjun/Desktop/teca-official/script.js */

// 통계에서 뺄 방문인지는 <head> 의 InternalTraffic.astro 가 먼저 정해 둡니다 (운영자 테스트 모드, 미리보기 주소).
// 거기서 자동 이벤트까지 표시하고, 여기서는 직접 보내는 이벤트에 붙입니다

// Firebase Analytics helper
function trackEvent(name, params) {
    if (window.isTecaInternal) params = { ...params, traffic_type: 'internal' };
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
