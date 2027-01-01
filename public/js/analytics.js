// 방문 통계: GA 이벤트 보내기, 사람 확인

/* /Users/iseungjun/Desktop/teca-official/script.js */

// 통계에서 뺄 방문인지는 <head> 의 InternalTraffic.astro 가 먼저 정해 둡니다 (운영자 테스트 모드, 미리보기 주소).
// 거기서 자동 이벤트까지 표시하고, 여기서는 직접 보내는 이벤트에 붙입니다

// GA 이벤트 보내기. source·medium·campaign 처럼 GA 가 유입 경로로 읽는 이름은 값 이름으로 쓰지 않습니다
// (그 방문의 유입 경로가 바뀝니다). 어디서 눌렀는지는 from_area 에 적습니다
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
