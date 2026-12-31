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

// Enums for better data management
const Eligibility = {
    UNIVERSITY: "대학생",
    WORKER: "현직자",
    SINCHON: "신촌지역대학생"
};

const Field = {
    PM: { name: "PM", class: "tag-pm !text-yellow-800 dark:!text-yellow-400" },
    DESIGN: { name: "Design", class: "tag-design !text-purple-800 dark:!text-purple-400" },
    IOS: { name: "iOS", class: "tag-ios !text-pink-800 dark:!text-pink-400" },
    ANDROID: { name: "Android", class: "tag-android !text-green-800 dark:!text-green-400" },
    WEB: { name: "WEB", class: "tag-frontend !text-blue-800 dark:!text-blue-400" },
    SPRING: { name: "SpringBoot", class: "tag-backend !text-red-800 dark:!text-red-400" },
    NODE: { name: "Node.js", class: "tag-backend !text-red-800 dark:!text-red-400" },
    BACKEND: { name: "Backend", class: "tag-backend !text-red-800 dark:!text-red-400" },
    REACT_NATIVE: { name: "ReactNative", class: "tag-dev !text-blue-800 dark:!text-blue-400" },
    UX: { name: "UX", class: "tag-design !text-purple-800 dark:!text-purple-400" },
    DJANGO: { name: "Django", class: "tag-backend !text-red-800 dark:!text-red-400" },
    NONE: { name: "무관", class: "tag-neutral !text-slate-700 dark:!text-slate-400" },
    MARKETING: { name: "Marketing", class: "tag-marketing !text-emerald-800 dark:!text-emerald-500" },
    DEVELOPER: { name: "Developer", class: "tag-dev !text-blue-800 dark:!text-blue-400" },
    CLOUD: { name: "클라우드", class: "tag-dev !text-blue-800 dark:!text-blue-400" },
    VENDOR_NEUTRAL: { name: "무관", class: "tag-neutral !text-slate-700 dark:!text-slate-400" },
    DATA_ANALYSIS: { name: "데이터 분석", class: "tag-ai !text-orange-800 dark:!text-orange-400" },
    DATA_VIZ: { name: "데이터 시각화", class: "tag-ai !text-orange-800 dark:!text-orange-400" },
    DATA_ENGINEERING: { name: "데이터 엔지니어링", class: "tag-ai !text-orange-800 dark:!text-orange-400" },
    ML: { name: "머신러닝", class: "tag-ai !text-orange-800 dark:!text-orange-400" },
    DL: { name: "딥러닝", class: "tag-ai !text-orange-800 dark:!text-orange-400" },
    AI: { name: "AI", class: "tag-ai !text-orange-800 dark:!text-orange-400" },
    LLM: { name: "LLM", class: "tag-ai !text-orange-800 dark:!text-orange-400" },
    APP: { name: "앱", class: "tag-dev !text-blue-800 dark:!text-blue-400" },
    FLUTTER: { name: "Flutter", class: "tag-dev !text-blue-800 dark:!text-blue-400" },
    MANAGEMENT: { name: "경영", class: "tag-management !text-pink-800 dark:!text-pink-500" }
};

// 필터 카테고리 Enum
const Category = {
    PM: "PM",
    DESIGN: "디자인",
    AI: "AI",
    WEB: "웹",
    MOBILE: "모바일",
    BACKEND: "백엔드",
    ANY: "무관",
    CLOUD: "클라우드",
    MARKETING: "마케팅"
};

// 카테고리 → 필드 매핑
const FilterCategory = {
    [Category.PM]: ["PM"],
    [Category.DESIGN]: ["Design", "UX"],
    [Category.AI]: ["AI", "머신러닝", "딥러닝", "LLM", "데이터 분석", "데이터 시각화", "데이터 엔지니어링"],
    [Category.WEB]: ["WEB", "Frontend"],
    [Category.MOBILE]: ["Android", "iOS", "ReactNative", "Flutter", "앱"],
    [Category.BACKEND]: ["Backend", "SpringBoot", "Node.js", "Django"],
    [Category.ANY]: ["무관"],
    [Category.CLOUD]: ["클라우드"],
    [Category.MARKETING]: ["Marketing"]
};

// 페이지별 표시할 카테고리
const PAGE_CATEGORIES = {
    bootcamp: [Category.WEB, Category.BACKEND, Category.MOBILE, Category.AI, Category.CLOUD, Category.DESIGN, Category.PM, Category.MARKETING],
    marketing: [Category.PM, Category.DESIGN, Category.MARKETING],
    hackathon: [Category.AI, Category.WEB, Category.BACKEND, Category.MOBILE],
};

// 인프런 파트너스 광고 데이터 (fetch-inflearn-ads.js로 자동 갱신)
const InflearnAds = [
    { title: "옵시디언 마스터 클래스(생산성을 바꾸는 기록 습관)", link: "https://inf.run/sb7Rc", categories: ["PM"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/337714/cover/01jyn838cx48pfk0hfh77c2k2q", instructor: "조영수(데이먼)", rating: 4.9, reviewCount: 99, studentCount: 588, regularPrice: 132000, payPrice: 132000, discountRate: 0, isBest: true, skillTags: ["업무 생산성", "obsidian"], hookText: "옵시디언 마스터 클래스(생산성을 바꾸는 기록 습관)", hookSub: "조영수(데이먼) · ⭐ 4.9 · 수강생 588명" },
    { title: "PM을 위한 데이터 리터러시(프로덕트 데이터 분석)", link: "https://inf.run/pvSun", categories: ["PM"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/329416/cover/32d4b07f-caf1-4ce8-83d0-e4fe8ed7eca6/329416-eng.png", instructor: "카일스쿨", rating: 4.9, reviewCount: 165, studentCount: 2756, regularPrice: 132000, payPrice: 132000, discountRate: 0, isBest: true, skillTags: ["데이터 리터러시", "metric hierarchy", "AB test"], hookText: "PM을 위한 데이터 리터러시(프로덕트 데이터 분석)", hookSub: "카일스쿨 · ⭐ 4.9 · 수강생 2,756명" },
    { title: "PM을 위한 데이터 리터러시 함께 공부하기 챌린지 - 1기 챌린지", link: "https://inf.run/13JYP", categories: ["PM"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340788/cover/ai/3/49009886-86a3-4be5-804c-697f90b0acac.png", instructor: "", rating: 0, reviewCount: 0, studentCount: 0, regularPrice: 143000, payPrice: 143000, discountRate: 0, isBest: false, skillTags: [], hookText: "PM을 위한 데이터 리터러시 함께 공부하기 챌린지 - 1기 챌린지", hookSub: " · ⭐ 0 · 수강생 0명" },
    { title: "개발자 없이 만드는 AI 웹서비스! 구글 안티그래비티(Antigravity)로 웹앱 제작·배포·수익화까지", link: "https://inf.run/9P8oE", categories: ["PM"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340837/cover/01kjf480py68b0p3thkqzgrgp2.gif", instructor: "스탠리탬", rating: 5, reviewCount: 4, studentCount: 49, regularPrice: 60500, payPrice: 42350, discountRate: 30, isBest: false, skillTags: ["Google Ads", "GitHub", "vercel", "supabase", "바이브코딩"], hookText: "개발자 없이 만드는 AI 웹서비스! 구글 안티그래비티(Antigravity)로 웹앱 제작·배포·수익화까지 - 30% 할인 중!", hookSub: "스탠리탬 · ⭐ 5 · 수강생 49명" },
    { title: "[기초스피치] 14년차 아나운서에게 배우는 말 잘하는 방법!", link: "https://inf.run/nEnxv", categories: ["PM"], thumbnailUrl: "https://cdn.inflearn.com/public/course-325171-cover/aba3e219-8982-4410-935c-b930bbe0f6fe", instructor: "흥버튼 정흥수", rating: 4.7, reviewCount: 140, studentCount: 1273, regularPrice: 99000, payPrice: 99000, discountRate: 0, isBest: true, skillTags: ["스피치", "면접", "대인관계", "프레젠테이션"], hookText: "[기초스피치] 14년차 아나운서에게 배우는 말 잘하는 방법!", hookSub: "흥버튼 정흥수 · ⭐ 4.7 · 수강생 1,273명" },
    { title: "초보자를 위한 발표 요령", link: "https://inf.run/hQQ1Z", categories: ["PM"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/332105/cover/c82a0b03-dc23-4479-a443-c4ec3b06ba70/inf-short-logo-발표요령.jpg", instructor: "드립커피+한모금더", rating: 4.8, reviewCount: 28, studentCount: 3644, regularPrice: 11000, payPrice: 11000, discountRate: 0, isBest: true, skillTags: ["프레젠테이션", "기술면접", "audience", "slideshow"], hookText: "초보자를 위한 발표 요령", hookSub: "드립커피+한모금더 · ⭐ 4.8 · 수강생 3,644명" },
    { title: "IT 회사에서 비개발자가 살아남기 위한 모든 개발 지식 A to Z", link: "https://inf.run/MPybe", categories: ["PM"], thumbnailUrl: "https://cdn.inflearn.com/public/course-325903-cover/335d6f7d-bb22-4ea8-b1dc-131d79b721cd", instructor: "그랩", rating: 4.7, reviewCount: 230, studentCount: 1910, regularPrice: 55000, payPrice: 55000, discountRate: 0, isBest: true, skillTags: ["커뮤니케이션"], hookText: "IT 회사에서 비개발자가 살아남기 위한 모든 개발 지식 A to Z", hookSub: "그랩 · ⭐ 4.7 · 수강생 1,910명" },
    { title: "CTA를 높이는 랜딩페이지 설계법", link: "https://inf.run/TF313", categories: ["PM"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340884/cover/01kh5h1cgyfrxbn3ek8q58gbss", instructor: "zenith", rating: 0, reviewCount: 0, studentCount: 18, regularPrice: 16500, payPrice: 8250, discountRate: 50, isBest: false, skillTags: ["웹 디자인", "서비스 기획", "UX 기획", "프로덕트디자인", "고객경험설계"], hookText: "CTA를 높이는 랜딩페이지 설계법 - 50% 할인 중!", hookSub: "zenith · ⭐ 0 · 수강생 18명" },
    { title: "입문자에서 실무자로: 피그마로 마스터하는 디자인 시스템 A to Z", link: "https://inf.run/9C8D3", categories: ["디자인"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/335180/cover/01kg55fmr33f3rabt2cz6sdrvy", instructor: "에릭", rating: 5, reviewCount: 7, studentCount: 35, regularPrice: 139700, payPrice: 139700, discountRate: 0, isBest: false, skillTags: ["Figma", "Figma Tokens", "디자인 시스템", "responsive-design", "UIUX"], hookText: "입문자에서 실무자로: 피그마로 마스터하는 디자인 시스템 A to Z", hookSub: "에릭 · ⭐ 5 · 수강생 35명" },
    { title: "UX/UI 시작하기 : UX 서비스 기획 (Inflearn Original)", link: "https://inf.run/vAQqk", categories: ["디자인"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/326442/cover/9d0dd9bb-676d-4955-be52-f533ba423d88", instructor: "인프런", rating: 3.9, reviewCount: 130, studentCount: 19956, regularPrice: 33000, payPrice: 33000, discountRate: 0, isBest: false, skillTags: ["서비스 기획"], hookText: "UX/UI 시작하기 : UX 서비스 기획 (Inflearn Original)", hookSub: "인프런 · ⭐ 3.9 · 수강생 19,956명" },
    { title: "기초부터 실무까지 제대로 배우는 피그마 UI 디자인 클래스", link: "https://inf.run/qAQUA", categories: ["디자인"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/333517/cover/01k3f3zjvjz4tcs9msy33h2v0v", instructor: "볼드 UX", rating: 4.8, reviewCount: 16, studentCount: 281, regularPrice: 79200, payPrice: 79200, discountRate: 0, isBest: true, skillTags: ["웹 디자인", "프로토타이핑", "Figma", "반응형 웹", "프로덕트디자인"], hookText: "기초부터 실무까지 제대로 배우는 피그마 UI 디자인 클래스", hookSub: "볼드 UX · ⭐ 4.8 · 수강생 281명" },
    { title: "RAG를 활용한 LLM Application 개발 (feat. LangChain)", link: "https://inf.run/iXpfe", categories: ["AI"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/333796/cover/97e4a8aa-06b4-4e6d-89c7-a6231062cedd/333796.png", instructor: "제이쓴", rating: 4.9, reviewCount: 483, studentCount: 3985, regularPrice: 66000, payPrice: 66000, discountRate: 0, isBest: true, skillTags: ["LLM", "RAG", "LangChain", "vector-database", "openAI API"], hookText: "RAG를 활용한 LLM Application 개발 (feat. LangChain)", hookSub: "제이쓴 · ⭐ 4.9 · 수강생 3,985명" },
    { title: "딥러닝을 위한 기초 수학", link: "https://inf.run/CpGYe", categories: ["AI"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/329918/cover/d2a81451-bad2-4066-8cca-609317774f00/329918-eng.jpg", instructor: "Masocampus", rating: 4.5, reviewCount: 6, studentCount: 74, regularPrice: 59400, payPrice: 44550, discountRate: 25, isBest: false, skillTags: ["딥러닝", "머신러닝"], hookText: "딥러닝을 위한 기초 수학 - 25% 할인 중!", hookSub: "Masocampus · ⭐ 4.5 · 수강생 74명" },
    { title: "[AICE] 파이썬으로 배우는 데이터 분석과 AI모델링", link: "https://inf.run/rStDC", categories: ["AI"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340648/cover/01kg1qqxb50yahem3fa8znqr9p", instructor: "AICE", rating: 0, reviewCount: 0, studentCount: 2, regularPrice: 294800, payPrice: 147400, discountRate: 50, isBest: false, skillTags: ["Python", "인공지능(AI)", "딥러닝", "머신러닝", "Pandas"], hookText: "[AICE] 파이썬으로 배우는 데이터 분석과 AI모델링 - 50% 할인 중!", hookSub: "AICE · ⭐ 0 · 수강생 2명" },
    { title: "처음 해보는 맞춤형 LLM 만들기 – LoRA & QLoRA 파인튜닝 입문", link: "https://inf.run/bYLFq", categories: ["AI"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/338231/cover/01k1nv9m1ebza77ydcptb9yv6f", instructor: "HappyAI", rating: 4.7, reviewCount: 38, studentCount: 321, regularPrice: 22000, payPrice: 22000, discountRate: 0, isBest: true, skillTags: ["딥러닝", "NLP", "인공지능(AI)", "LLM", "Fine-Tuning"], hookText: "처음 해보는 맞춤형 LLM 만들기 – LoRA & QLoRA 파인튜닝 입문", hookSub: "HappyAI · ⭐ 4.7 · 수강생 321명" },
    { title: "AI Agent 개발을 위한 모든 지식 [얼리버드]", link: "https://inf.run/JzTa5", categories: ["AI"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340722/cover/01kghq4vwv7qgpkyj4fzperwbm.gif", instructor: "해여", rating: 0, reviewCount: 0, studentCount: 32, regularPrice: 66000, payPrice: 66000, discountRate: 0, isBest: false, skillTags: ["프롬프트엔지니어링", "LLM", "LangChain", "RAG", "AI Agent"], hookText: "AI Agent 개발을 위한 모든 지식 [얼리버드]", hookSub: "해여 · ⭐ 0 · 수강생 32명" },
    { title: "[VLM101] 파인튜닝으로 멀티모달 챗봇 만들기 (feat.MCP / RunPod)", link: "https://inf.run/DZdzk", categories: ["AI"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/337551/cover/01jzjdkw9evbt245h3w2mdfs2r", instructor: "꿈꾸는범블비", rating: 4.6, reviewCount: 23, studentCount: 146, regularPrice: 77000, payPrice: 77000, discountRate: 0, isBest: false, skillTags: ["Vision Transformer", "transformer", "Llama", "MCP"], hookText: "[VLM101] 파인튜닝으로 멀티모달 챗봇 만들기 (feat.MCP / RunPod)", hookSub: "꿈꾸는범블비 · ⭐ 4.6 · 수강생 146명" },
    { title: "인공지능(AI) 프로젝트 제대로 배우기 Part.2 학습데이터 구축", link: "https://inf.run/cfMJF", categories: ["AI"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/338701/cover/01k3jf8jwqwvb1paa69xrfwmxy", instructor: "유용한IT학습", rating: 0, reviewCount: 0, studentCount: 13, regularPrice: 101200, payPrice: 101200, discountRate: 0, isBest: false, skillTags: ["인공지능(AI)"], hookText: "인공지능(AI) 프로젝트 제대로 배우기 Part.2 학습데이터 구축", hookSub: "유용한IT학습 · ⭐ 0 · 수강생 13명" },
    { title: "한 입 크기로 잘라 먹는 리액트(React.js) : 기초부터 실전까지", link: "https://inf.run/ZfCoZ", categories: ["웹"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/328340/cover/01jx9xv8sprqfcjdkhy723nw9y", instructor: "이정환 Winterlood", rating: 4.9, reviewCount: 1374, studentCount: 14540, regularPrice: 48400, payPrice: 48400, discountRate: 0, isBest: true, skillTags: ["JavaScript", "React", "Node.js"], hookText: "한 입 크기로 잘라 먹는 리액트(React.js) : 기초부터 실전까지", hookSub: "이정환 Winterlood · ⭐ 4.9 · 수강생 14,540명" },
    { title: "한 입 크기로 잘라먹는 타입스크립트(TypeScript)", link: "https://inf.run/YNTjk", categories: ["웹"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/330452/cover/01jx9xw8c433n8hppthehe9r1g", instructor: "이정환 Winterlood", rating: 5, reviewCount: 657, studentCount: 13943, regularPrice: 48400, payPrice: 48400, discountRate: 0, isBest: true, skillTags: ["TypeScript"], hookText: "한 입 크기로 잘라먹는 타입스크립트(TypeScript)", hookSub: "이정환 Winterlood · ⭐ 5 · 수강생 13,943명" },
    { title: "한 입 크기로 잘라먹는 Next.js", link: "https://inf.run/2Mhb9", categories: ["웹"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/333250/cover/01jx9zy2h8wyf9qbcrk2kyyt26", instructor: "이정환 Winterlood", rating: 5, reviewCount: 556, studentCount: 5368, regularPrice: 48400, payPrice: 48400, discountRate: 0, isBest: true, skillTags: ["React", "TypeScript", "Next.js"], hookText: "한 입 크기로 잘라먹는 Next.js", hookSub: "이정환 Winterlood · ⭐ 5 · 수강생 5,368명" },
    { title: "타입스크립트 입문 - 기초부터 실전까지", link: "https://inf.run/pU8ib", categories: ["웹"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/326082/cover/c6519e92-f334-46ac-8a31-6290db19b32a", instructor: "캡틴판교", rating: 5, reviewCount: 645, studentCount: 5623, regularPrice: 44000, payPrice: 44000, discountRate: 0, isBest: true, skillTags: ["TypeScript", "ES6", "JavaScript"], hookText: "타입스크립트 입문 - 기초부터 실전까지", hookSub: "캡틴판교 · ⭐ 5 · 수강생 5,623명" },
    { title: "앨런 Swift문법 마스터 스쿨 (온라인 BootCamp -  2개월과정)", link: "https://inf.run/xDG94", categories: ["iOS"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/327472/cover/e56033c6-33a2-4275-9b86-a685045146ef/327472.jpg", instructor: "앨런(Allen)", rating: 5, reviewCount: 299, studentCount: 1454, regularPrice: 1430000, payPrice: 1430000, discountRate: 0, isBest: true, skillTags: ["Swift"], hookText: "앨런 Swift문법 마스터 스쿨 (온라인 BootCamp -  2개월과정)", hookSub: "앨런(Allen) · ⭐ 5 · 수강생 1,454명" },
    { title: "앨런 Swift Concurrency for Swift 6 (Part-1)", link: "https://inf.run/L17du", categories: ["iOS"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/335069/cover/1e62d3be-b4f1-4889-9c73-d22c49136a65/335069.jpg", instructor: "앨런(Allen)", rating: 5, reviewCount: 62, studentCount: 578, regularPrice: 99000, payPrice: 99000, discountRate: 0, isBest: true, skillTags: ["iOS", "Swift", "동시성", "async-await", "concurrency"], hookText: "앨런 Swift Concurrency for Swift 6 (Part-1)", hookSub: "앨런(Allen) · ⭐ 5 · 수강생 578명" },
    { title: "앨런 Swift Concurrency for Swift 6 (Part-2)", link: "https://inf.run/hFK5d", categories: ["iOS"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/336499/cover/cf65b9cb-9827-4e85-abdb-aa92382b44f4/336499.png", instructor: "앨런(Allen)", rating: 5, reviewCount: 25, studentCount: 258, regularPrice: 242000, payPrice: 242000, discountRate: 0, isBest: true, skillTags: ["iOS", "Swift", "동시성", "async-await", "concurrency"], hookText: "앨런 Swift Concurrency for Swift 6 (Part-2)", hookSub: "앨런(Allen) · ⭐ 5 · 수강생 258명" },
    { title: "[Lv.1] iOS 17 앱 개발 기초 - SwiftUI로 시작하기", link: "https://inf.run/qkbkT", categories: ["iOS"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/329815/cover/f0cadfc4-389a-4cef-a67b-72fed66ff4c5/Basic_Cover.png", instructor: "Jacob(제이콥)", rating: 5, reviewCount: 32, studentCount: 520, regularPrice: 88000, payPrice: 66000, discountRate: 25, isBest: true, skillTags: ["iOS", "SwiftUI", "Swift"], hookText: "[Lv.1] iOS 17 앱 개발 기초 - SwiftUI로 시작하기 - 25% 할인 중!", hookSub: "Jacob(제이콥) · ⭐ 5 · 수강생 520명" },
    { title: "[Lv.3] 실전 네트워크 통신 - SwiftUI Combine, Async/Await", link: "https://inf.run/JonM7", categories: ["iOS"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/335552/cover/01kj15b6f429wcq1d8e2aa189s", instructor: "Jacob(제이콥)", rating: 5, reviewCount: 5, studentCount: 92, regularPrice: 165000, payPrice: 123750, discountRate: 25, isBest: false, skillTags: ["SwiftUI", "combine", "async-await", "iOS", "Swift"], hookText: "[Lv.3] 실전 네트워크 통신 - SwiftUI Combine, Async/Await - 25% 할인 중!", hookSub: "Jacob(제이콥) · ⭐ 5 · 수강생 92명" },
    { title: "SwiftUI + TCA: 실전 프로젝트로 완성하는 차세대 iOS 아키텍처", link: "https://inf.run/FdpRN", categories: ["iOS"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/337595/cover/01jytf26x7a1fzkhzma409c36f", instructor: "덤벨로퍼", rating: 5, reviewCount: 10, studentCount: 65, regularPrice: 69300, payPrice: 69300, discountRate: 0, isBest: false, skillTags: ["Swift", "SwiftUI", "iOS", "swift-composable-architecture"], hookText: "SwiftUI + TCA: 실전 프로젝트로 완성하는 차세대 iOS 아키텍처", hookSub: "덤벨로퍼 · ⭐ 5 · 수강생 65명" },
    { title: "[왕초보편] 앱 8개를 만들면서 배우는 안드로이드 코틀린(Android Kotlin)", link: "https://inf.run/7uspX", categories: ["Android"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/327096/cover/fa1cbc3c-c0e8-4a3d-9f2a-1150b67f6457/327096-eng.png", instructor: "개복치개발자", rating: 4.8, reviewCount: 231, studentCount: 3514, regularPrice: 24200, payPrice: 24200, discountRate: 0, isBest: true, skillTags: ["Android", "Kotlin", "Firebase"], hookText: "[왕초보편] 앱 8개를 만들면서 배우는 안드로이드 코틀린(Android Kotlin)", hookSub: "개복치개발자 · ⭐ 4.8 · 수강생 3,514명" },
    { title: "모던 안드로이드 - Jetpack Compose 입문", link: "https://inf.run/xz1Qt", categories: ["Android"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/327890/cover/767897fa-36b3-4b8a-a4aa-2355ec4b5602/327890-eng.png", instructor: "오준석", rating: 4.7, reviewCount: 24, studentCount: 394, regularPrice: 77000, payPrice: 77000, discountRate: 0, isBest: true, skillTags: ["Jetpack", "Kotlin", "Android"], hookText: "모던 안드로이드 - Jetpack Compose 입문", hookSub: "오준석 · ⭐ 4.7 · 수강생 394명" },
    { title: "모던 안드로이드 - 코틀린과 Jetpack 활용", link: "https://inf.run/AKrUS", categories: ["Android"], thumbnailUrl: "https://cdn.inflearn.com/public/course-325652-cover/ac6b554c-bd7c-4b20-94fb-6e0e82b482ee", instructor: "오준석", rating: 4, reviewCount: 43, studentCount: 436, regularPrice: 99000, payPrice: 99000, discountRate: 0, isBest: false, skillTags: ["Android", "Kotlin", "Jetpack"], hookText: "모던 안드로이드 - 코틀린과 Jetpack 활용", hookSub: "오준석 · ⭐ 4 · 수강생 436명" },
    { title: "[코드팩토리] [초급] Flutter 3.0 앱 개발 - 10개의 프로젝트로 오늘 초보 탈출!", link: "https://inf.run/LgetC", categories: ["Flutter"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/328329/cover/72f06aa7-f5f1-422b-88a7-bca65e78dffd/328329.png", instructor: "코드팩토리", rating: 4.9, reviewCount: 331, studentCount: 5430, regularPrice: 99000, payPrice: 99000, discountRate: 0, isBest: true, skillTags: ["Flutter", "클론코딩"], hookText: "[코드팩토리] [초급] Flutter 3.0 앱 개발 - 10개의 프로젝트로 오늘 초보 탈출!", hookSub: "코드팩토리 · ⭐ 4.9 · 수강생 5,430명" },
    { title: "[코드팩토리] [초급] 8시간만에 끝내는 코드팩토리의 Typescript 완전정복 풀코스", link: "https://inf.run/LWvPj", categories: ["Flutter"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/330970/cover/3c24c2b8-9dc1-44ed-af4e-2b58542a6504/330970-eng.png", instructor: "코드팩토리", rating: 5, reviewCount: 90, studentCount: 1204, regularPrice: 44000, payPrice: 44000, discountRate: 0, isBest: true, skillTags: ["TypeScript"], hookText: "[코드팩토리] [초급] 8시간만에 끝내는 코드팩토리의 Typescript 완전정복 풀코스", hookSub: "코드팩토리 · ⭐ 5 · 수강생 1,204명" },
    { title: "Flutter 앱 개발 기초", link: "https://inf.run/mhU3P", categories: ["Flutter"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/328842/cover/10e28601-a5b8-4df6-b54f-18916e8631ad/flutter 앱 개발 기초.png", instructor: "DevStory", rating: 5, reviewCount: 126, studentCount: 1439, regularPrice: 66000, payPrice: 49500, discountRate: 25, isBest: true, skillTags: ["Flutter"], hookText: "Flutter 앱 개발 기초 - 25% 할인 중!", hookSub: "DevStory · ⭐ 5 · 수강생 1,439명" },
    { title: "[코드팩토리] [중급] Flutter 진짜 실전! 상태관리, 캐시관리, Code Generation, GoRouter, 인증로직 등 중수가 되기 위한 필수 스킬들!", link: "https://inf.run/jyrKK", categories: ["Flutter"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/328615/cover/4abab928-4fd1-442b-b422-3968f9cc393e/thumbnail.png", instructor: "코드팩토리", rating: 4.9, reviewCount: 179, studentCount: 3060, regularPrice: 132000, payPrice: 132000, discountRate: 0, isBest: true, skillTags: ["Flutter", "하이브리드 앱"], hookText: "[코드팩토리] [중급] Flutter 진짜 실전! 상태관리, 캐시관리, Code Generation, GoRouter, 인증로직 등 중수가 되기 위한 필수 스킬들!", hookSub: "코드팩토리 · ⭐ 4.9 · 수강생 3,060명" },
    { title: "Flutter 앱 개발 실전", link: "https://inf.run/h6Dh2", categories: ["Flutter"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/331298/cover/27a22615-d818-4265-998e-1450f24c1559/flutter 앱 개발 실전.png", instructor: "DevStory", rating: 4.8, reviewCount: 36, studentCount: 510, regularPrice: 143000, payPrice: 107250, discountRate: 25, isBest: true, skillTags: ["Flutter"], hookText: "Flutter 앱 개발 실전 - 25% 할인 중!", hookSub: "DevStory · ⭐ 4.8 · 수강생 510명" },
    { title: "Flutter 입문 - 안드로이드, iOS 개발을 한 번에 (with Firebase)", link: "https://inf.run/pfmMm", categories: ["Flutter"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/287760/cover/442e883c-66ce-4b2f-9dd2-03c954eef60e/287760-eng.png", instructor: "오준석", rating: 4.6, reviewCount: 201, studentCount: 2455, regularPrice: 66000, payPrice: 66000, discountRate: 0, isBest: true, skillTags: ["Flutter", "iOS", "Android"], hookText: "Flutter 입문 - 안드로이드, iOS 개발을 한 번에 (with Firebase)", hookSub: "오준석 · ⭐ 4.6 · 수강생 2,455명" },
    { title: "TDD 개발 방법론을 활용한 React Native 앱 개발", link: "https://inf.run/fYy4A", categories: ["ReactNative"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/324046/course_cover/f22ad076-c7b5-4706-ae65-fa68c16f29e6/bdh_TDDreact.png", instructor: "박동호", rating: 4.2, reviewCount: 54, studentCount: 487, regularPrice: 29700, payPrice: 29700, discountRate: 0, isBest: false, skillTags: ["JavaScript", "React", "React Native", "TDD", "소프트웨어 테스트"], hookText: "TDD 개발 방법론을 활용한 React Native 앱 개발", hookSub: "박동호 · ⭐ 4.2 · 수강생 487명" },
    { title: "스프링 핵심 원리 - 기본편", link: "https://inf.run/FCqpv", categories: ["백엔드"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/325969/cover/2868c757-5886-4508-a140-7cb68a83dfd8/325969-eng.png", instructor: "김영한", rating: 5, reviewCount: 4774, studentCount: 49401, regularPrice: 88000, payPrice: 88000, discountRate: 0, isBest: true, skillTags: ["Spring", "객체지향"], hookText: "스프링 핵심 원리 - 기본편", hookSub: "김영한 · ⭐ 5 · 수강생 49,401명" },
    { title: "[설 특집] 10,000++억의 데이터를 다루는 카카오 면접관의 MySQL", link: "https://inf.run/CPvNA", categories: ["백엔드"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/339423/cover/01kefzs1hszn6c6mnpnazd49b2", instructor: "Hong", rating: 4.7, reviewCount: 17, studentCount: 393, regularPrice: 143000, payPrice: 143000, discountRate: 0, isBest: true, skillTags: ["MySQL", "DBMS/RDBMS", "데이터 엔지니어링", "backend"], hookText: "[설 특집] 10,000++억의 데이터를 다루는 카카오 면접관의 MySQL", hookSub: "Hong · ⭐ 4.7 · 수강생 393명" },
    { title: "[설 특집] 초당 500,000+건 트래픽을 처리하는 카카오 면접관의 Redis", link: "https://inf.run/A5CBW", categories: ["백엔드"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340367/cover/01kf53nnzyr8cmpynzt43755e9", instructor: "Hong", rating: 5, reviewCount: 7, studentCount: 507, regularPrice: 132000, payPrice: 39600, discountRate: 70, isBest: false, skillTags: ["JavaScript", "Docker", "Redis", "backend"], hookText: "[설 특집] 초당 500,000+건 트래픽을 처리하는 카카오 면접관의 Redis - 70% 할인 중!", hookSub: "Hong · ⭐ 5 · 수강생 507명" },
    { title: "스프링 MVC 1편 - 백엔드 웹 개발 핵심 기술", link: "https://inf.run/a9My3", categories: ["백엔드"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/326674/cover/4657d793-56a4-42f3-9d44-dc88d125a49e", instructor: "김영한", rating: 5, reviewCount: 2525, studentCount: 30373, regularPrice: 99000, payPrice: 99000, discountRate: 0, isBest: true, skillTags: ["MVC", "Spring"], hookText: "스프링 MVC 1편 - 백엔드 웹 개발 핵심 기술", hookSub: "김영한 · ⭐ 5 · 수강생 30,373명" },
    { title: "비전공자도 이해할 수 있는 Docker 입문/실전", link: "https://inf.run/LFn3p", categories: ["백엔드"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/334085/cover/01k0qnn19n56p5gtsphaqfmqz5", instructor: "JSCODE 박재성", rating: 4.9, reviewCount: 584, studentCount: 14361, regularPrice: 88000, payPrice: 88000, discountRate: 0, isBest: true, skillTags: ["Docker", "container", "docker-compose", "docker-volume", "ecr"], hookText: "비전공자도 이해할 수 있는 Docker 입문/실전", hookSub: "JSCODE 박재성 · ⭐ 4.9 · 수강생 14,361명" },
    { title: "[개정3판] Node.js 교과서 - 기본부터 프로젝트 실습까지", link: "https://inf.run/rr6bz", categories: ["백엔드"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/330181/cover/47e0125e-75ad-4946-96d3-54bbc444a188/330181-eng.jpg", instructor: "제로초(조현영)", rating: 4.7, reviewCount: 71, studentCount: 2305, regularPrice: 49500, payPrice: 49500, discountRate: 0, isBest: true, skillTags: ["Node.js", "Express", "MySQL", "MongoDB", "Socket.io"], hookText: "[개정3판] Node.js 교과서 - 기본부터 프로젝트 실습까지", hookSub: "제로초(조현영) · ⭐ 4.7 · 수강생 2,305명" },
    { title: "얄코의 가장 쉬운 Node.js", link: "https://inf.run/7z8R8", categories: ["백엔드"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/336276/cover/01jwqpa3aad1vkfz2c4cjjdzrv", instructor: "얄팍한 코딩사전", rating: 4.9, reviewCount: 54, studentCount: 607, regularPrice: 33000, payPrice: 23100, discountRate: 30, isBest: true, skillTags: ["Node.js"], hookText: "얄코의 가장 쉬운 Node.js - 30% 할인 중!", hookSub: "얄팍한 코딩사전 · ⭐ 4.9 · 수강생 607명" },
    { title: "비전공자도 이해할 수 있는 AWS 입문/실전", link: "https://inf.run/ozWML", categories: ["클라우드"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/332108/cover/01k0qng7s435e3194b2pfaf8yv", instructor: "JSCODE 박재성", rating: 4.9, reviewCount: 316, studentCount: 3014, regularPrice: 77000, payPrice: 77000, discountRate: 0, isBest: true, skillTags: ["AWS", "aws-elb", "aws-rds", "ec2", "s3"], hookText: "비전공자도 이해할 수 있는 AWS 입문/실전", hookSub: "JSCODE 박재성 · ⭐ 4.9 · 수강생 3,014명" },
    { title: "AWS로 쉽고 빠르지만 아주 견고한 서버 환경을 구축하는 방법", link: "https://inf.run/Ae8oZ", categories: ["클라우드"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/328445/cover/eb718080-e695-4e88-bb56-693d1059b7c4/328445.png", instructor: "Burger", rating: 4.8, reviewCount: 26, studentCount: 446, regularPrice: 59400, payPrice: 59400, discountRate: 0, isBest: true, skillTags: ["AWS", "Docker", "MSA", "container", "ecs"], hookText: "AWS로 쉽고 빠르지만 아주 견고한 서버 환경을 구축하는 방법", hookSub: "Burger · ⭐ 4.8 · 수강생 446명" },
    { title: "AWS SAA-C03 자격증 벼락치기 - 딱 163문제로 2주만에 합격하기", link: "https://inf.run/DA4GB", categories: ["클라우드"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340198/cover/01keb4h7ypfbt8j4tz2xzvge5b", instructor: "JSCODE 박재성", rating: 4.9, reviewCount: 65, studentCount: 437, regularPrice: 88000, payPrice: 88000, discountRate: 0, isBest: true, skillTags: ["AWS", "devops", "infrastructure", "AWS SAA", "backend"], hookText: "AWS SAA-C03 자격증 벼락치기 - 딱 163문제로 2주만에 합격하기", hookSub: "JSCODE 박재성 · ⭐ 4.9 · 수강생 437명" },
    { title: "실리콘밸리 엔지니어와 함께하는 AWS 네트워크", link: "https://inf.run/uyGTH", categories: ["클라우드"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/336400/cover/01kbzf9b4nq3r2a1j9shdhjdkf", instructor: "미쿡엔지니어", rating: 5, reviewCount: 6, studentCount: 134, regularPrice: 44000, payPrice: 44000, discountRate: 0, isBest: false, skillTags: ["AWS", "네트워크", "vpc", "security", "network-security"], hookText: "실리콘밸리 엔지니어와 함께하는 AWS 네트워크", hookSub: "미쿡엔지니어 · ⭐ 5 · 수강생 134명" },
    { title: "김영한의 실전 자바 - 기본편", link: "https://inf.run/9efRW", categories: ["Language"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/332506/cover/a2cc776f-4996-44a4-bbb3-b31df29c087c/332506.png", instructor: "김영한", rating: 5, reviewCount: 2172, studentCount: 26886, regularPrice: 44000, payPrice: 44000, discountRate: 0, isBest: true, skillTags: ["Java", "객체지향"], hookText: "김영한의 실전 자바 - 기본편", hookSub: "김영한 · ⭐ 5 · 수강생 26,886명" },
    { title: "처음하는 컴퓨터공학(CS 지식) 부트캠프 | 컴퓨터구조, 운영체제, 네트워크", link: "https://inf.run/PaMxM", categories: ["CS"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/337332/cover/01jtn2tf5nwh8s7n0c1m2s4bre", instructor: "잔재미코딩 DaveLee", rating: 5, reviewCount: 7, studentCount: 107, regularPrice: 132000, payPrice: 132000, discountRate: 0, isBest: false, skillTags: ["네트워크", "컴퓨터 구조", "운영체제"], hookText: "처음하는 컴퓨터공학(CS 지식) 부트캠프 | 컴퓨터구조, 운영체제, 네트워크", hookSub: "잔재미코딩 DaveLee · ⭐ 5 · 수강생 107명" },
    { title: "모든 개발자를 위한 HTTP 웹 기본 지식", link: "https://inf.run/BBy39", categories: ["CS"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/326277/cover/52d4f143-b470-4109-96cb-a0b146fb42ed/http.png", instructor: "김영한", rating: 5, reviewCount: 3917, studentCount: 36209, regularPrice: 44000, payPrice: 44000, discountRate: 0, isBest: true, skillTags: ["네트워크"], hookText: "모든 개발자를 위한 HTTP 웹 기본 지식", hookSub: "김영한 · ⭐ 5 · 수강생 36,209명" },
    { title: "모든 개발자의 실무를 위한 올인원 기본기 클래스", link: "https://inf.run/wid86", categories: ["CS"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/327997/cover/6d8192c6-8a28-40c3-b8df-ef5bff5cb9ac/327997-eng.png", instructor: "그랩", rating: 4.7, reviewCount: 47, studentCount: 1329, regularPrice: 165000, payPrice: 165000, discountRate: 0, isBest: true, skillTags: ["객체지향", "소프트웨어 테스트", "아키텍처", "Git", "Python"], hookText: "모든 개발자의 실무를 위한 올인원 기본기 클래스", hookSub: "그랩 · ⭐ 4.7 · 수강생 1,329명" },
    { title: "CS 지식의 정석 | 디자인패턴 네트워크 운영체제 데이터베이스 자료구조", link: "https://inf.run/DAXoZ", categories: ["CS"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/328823/cover/1081d7c2-64b4-4063-87f4-c40e11bb481f/KakaoTalk_20220517_140737840.jpg", instructor: "큰돌", rating: 4.8, reviewCount: 254, studentCount: 4033, regularPrice: 165000, payPrice: 165000, discountRate: 0, isBest: true, skillTags: ["기술면접", "면접", "운영체제"], hookText: "CS 지식의 정석 | 디자인패턴 네트워크 운영체제 데이터베이스 자료구조", hookSub: "큰돌 · ⭐ 4.8 · 수강생 4,033명" },
    { title: "얄코의 가장 쉬운 자료구조와 알고리즘", link: "https://inf.run/nJU8L", categories: ["Algorithm"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/337721/cover/01jxc8hmgmr5je2nb9p2dk837t", instructor: "얄팍한 코딩사전", rating: 4.9, reviewCount: 106, studentCount: 1200, regularPrice: 44000, payPrice: 30800, discountRate: 30, isBest: true, skillTags: ["알고리즘", "data-structure"], hookText: "얄코의 가장 쉬운 자료구조와 알고리즘 - 30% 할인 중!", hookSub: "얄팍한 코딩사전 · ⭐ 4.9 · 수강생 1,200명" },
    { title: "38군데 합격 비법, 2025 코딩테스트 필수 알고리즘", link: "https://inf.run/VgHmC", categories: ["Algorithm"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/335301/cover/01jwb6qbc5ps47da0skg233zdw.gif", instructor: "딩코딩코", rating: 5, reviewCount: 397, studentCount: 2543, regularPrice: 165000, payPrice: 165000, discountRate: 0, isBest: true, skillTags: ["Python", "코딩 테스트", "알고리즘", "data-structure"], hookText: "38군데 합격 비법, 2025 코딩테스트 필수 알고리즘", hookSub: "딩코딩코 · ⭐ 5 · 수강생 2,543명" },
    { title: "세계 대회 진출자가 알려주는 코딩테스트 A to Z (with Python)", link: "https://inf.run/6KydJ", categories: ["Algorithm"], thumbnailUrl: "https://cdn.inflearn.com/public/courses/333850/cover/6b397984-0d7a-495f-b2e2-a285c9bc96a6/333850.png", instructor: "알리 Ally", rating: 5, reviewCount: 43, studentCount: 855, regularPrice: 132000, payPrice: 132000, discountRate: 0, isBest: true, skillTags: ["알고리즘", "Python", "코딩 테스트"], hookText: "세계 대회 진출자가 알려주는 코딩테스트 A to Z (with Python)", hookSub: "알리 Ally · ⭐ 5 · 수강생 855명" },
    { title: "클로드 코드 완벽 마스터: AI 개발 워크플로우 기초부터 실전까지", link: "https://inf.run/x1D76", categories: ["AI 생산성"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/339317/cover/01kjf2hwsvm32d40d8mcnnjvf4.gif", instructor: "짐코딩", rating: 4.9, reviewCount: 285, studentCount: 3290, regularPrice: 198000, payPrice: 198000, discountRate: 0, isBest: true, skillTags: ["React", "claude", "인공지능(AI)"], hookText: "클로드 코드 완벽 마스터: AI 개발 워크플로우 기초부터 실전까지", hookSub: "짐코딩 · ⭐ 4.9 · 수강생 3,290명" },
    { title: "#1 OpenClaw: 나만의 AI 비서 만들기", link: "https://inf.run/7dXC2", categories: ["AI 생산성"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340838/cover/01khqmey6tmkxb0948zsjm3q3c", instructor: "닭강정", rating: 3.6, reviewCount: 8, studentCount: 135, regularPrice: 9900, payPrice: 9900, discountRate: 0, isBest: false, skillTags: ["LLM", "인공지능(AI)", "AI Agent", "Linux", "vmware"], hookText: "#1 OpenClaw: 나만의 AI 비서 만들기", hookSub: "닭강정 · ⭐ 3.6 · 수강생 135명" },
    { title: "개발자 없이 만드는 AI 웹서비스! 구글 안티그래비티(Antigravity)로 웹앱 제작·배포·수익화까지", link: "https://inf.run/ByKNw", categories: ["AI 생산성"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/340837/cover/01kjf480py68b0p3thkqzgrgp2.gif", instructor: "스탠리탬", rating: 5, reviewCount: 4, studentCount: 49, regularPrice: 60500, payPrice: 42350, discountRate: 30, isBest: false, skillTags: ["Google Ads", "GitHub", "vercel", "supabase", "바이브코딩"], hookText: "개발자 없이 만드는 AI 웹서비스! 구글 안티그래비티(Antigravity)로 웹앱 제작·배포·수익화까지 - 30% 할인 중!", hookSub: "스탠리탬 · ⭐ 5 · 수강생 49명" },
    { title: "The 10x AI-Native Developer: 회사에서 AI로 압도적 성과를 내는 법", link: "https://inf.run/PYJMC", categories: ["AI 생산성"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/338904/cover/01k6zg4x98wxm1jknyhv5m0yna.gif", instructor: "딩코딩코", rating: 4.9, reviewCount: 98, studentCount: 702, regularPrice: 198000, payPrice: 198000, discountRate: 0, isBest: true, skillTags: ["Spring Boot", "Next.js", "인공지능(AI)", "claude"], hookText: "The 10x AI-Native Developer: 회사에서 AI로 압도적 성과를 내는 법", hookSub: "딩코딩코 · ⭐ 4.9 · 수강생 702명" },
    { title: "AI 시대의 혁신적인 게임 개발 입문 with Unity6", link: "https://inf.run/yyDgN", categories: ["AI 생산성"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/332673/cover/01jqnqwactcqv9x4nr8xe3pba0", instructor: "UniCoti", rating: 4.9, reviewCount: 132, studentCount: 4078, regularPrice: 36300, payPrice: 36300, discountRate: 0, isBest: true, skillTags: ["Unity", "C#", "인공지능(AI)"], hookText: "AI 시대의 혁신적인 게임 개발 입문 with Unity6", hookSub: "UniCoti · ⭐ 4.9 · 수강생 4,078명" },
    { title: "바이브 코딩 With Claude Code로 웹 서비스 만들기", link: "https://inf.run/bZy68", categories: ["AI 생산성"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/339029/cover/01k5gf8594p3s7p8f1yqc1m8zm", instructor: "개발 까마귀", rating: 4.9, reviewCount: 21, studentCount: 192, regularPrice: 12100, payPrice: 12100, discountRate: 0, isBest: false, skillTags: ["HTML/CSS", "JavaScript", "Next.js", "claude"], hookText: "바이브 코딩 With Claude Code로 웹 서비스 만들기", hookSub: "개발 까마귀 · ⭐ 4.9 · 수강생 192명" },
    { title: "옵시디언 마스터 클래스(생산성을 바꾸는 기록 습관)", link: "https://inf.run/uUCMv", categories: ["AI 생산성"], thumbnailUrl: "https://cdn.inflearn.com/public/files/courses/337714/cover/01jyn838cx48pfk0hfh77c2k2q", instructor: "조영수(데이먼)", rating: 4.9, reviewCount: 99, studentCount: 588, regularPrice: 132000, payPrice: 132000, discountRate: 0, isBest: true, skillTags: ["업무 생산성", "obsidian"], hookText: "옵시디언 마스터 클래스(생산성을 바꾸는 기록 습관)", hookSub: "조영수(데이먼) · ⭐ 4.9 · 수강생 588명" }
];

const Club = {
    // 2025-01-20
    GOORMTHON_UNIV: { name: "구름톤 유니브", link: "https://9oormthon.university/", dots: "🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "2월 26일 2026", recruitEnd: "3월 23일 2026", activity: ["3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], description: "'함께 성장'이라는 핵심가치를 실현하며 전국의 대학생들과 자유롭게 교류하고 학습하며 성장하는 카카오와 구름이 함께하는 대학생 대상 해커톤", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.SPRING, Field.REACT_NATIVE] },
    // 2025-02-18
    COTATO_1: { name: "코테이토 (1학기)", link: "https://www.cotato.kr/", dots: "🌕🌗", icon: "🥔", themeColor: "slate-500", recruitStart: "2월 19일 2026", recruitEnd: "2월 24일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "IT 서비스 기획부터 개발, 출시에 이르기까지 전 과정을 경험할 수 있는 대학생 IT 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.NODE, Field.SPRING] },
    // 2025-03-08
    SOPT_1: { name: "SOPT (1학기)", link: "https://www.sopt.org/", icon: "📣", themeColor: "neon-green", dots: "🌕🌕🌗", recruitStart: "3월 7일 2026", recruitEnd: "3월 13일 2026 18:00", activity: ["3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], description: "국내 최대 규모 대학생 연합 IT 벤처 창업 동아리로 13년간 2400명이 수료하고 210개 서비스를 만든 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING, Field.FLUTTER] },
    // 2025-02-17
    UMC_1: { name: "UMC (1학기)", link: "https://umc.makeus.in/", dots: "🌕🌗", icon: "🪐", themeColor: "slate-500", recruitStart: "2월 16일 2026", recruitEnd: "3월 8일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "University MakeUs Challenge의 약자로, 전국 30여개 대학이 참여하는 국내 최대 규모의 IT 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.NODE, Field.SPRING] },
    LIKELION: { name: "멋쟁이사자처럼 대학", link: "https://likelion.net/", dots: "🌕", icon: "🦁", themeColor: "slate-500", recruitStart: "2월 26일 2026", recruitEnd: "3월 7일 2026", activity: ["3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], description: "아이디어를 실현하고자 하는 의지를 가진 비전공자, 전공자 대학생들이 함께 모여 IT 서비스를 개발하고 기업가정신을 배우는 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.DJANGO, Field.SPRING] },
    // 2026-04-17
    YAPP_1: { name: "YAPP (1학기)", link: "https://www.yapp.co.kr/", dots: "🌕🌕🌕", icon: "📱", themeColor: "slate-500", recruitStart: "4월 17일 2026", recruitEnd: "4월 26일 2026", activity: ["3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "Your Application Partner의 약자로, 기획자, 디자이너, 개발자가 함께 서비스를 만들고 운영하며 성장하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
    // 2026-12-28
    DDD_1: { name: "DDD (1학기)", link: "https://dddstudy.kr/conference", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "12월 28일 2026", recruitEnd: "1월 10일 2027", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "Develop, Design, Discover의 약자로, 디자이너와 개발자가 만나 새로운 가치를 발견하고 함께 성장하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
    // 2026-04-18
    CMC_1: { name: "CMC (1학기)", link: "https://cmc.neordinary.com/", dots: "🌕🌕🌗", icon: "🚀", themeColor: "slate-500", recruitStart: "4월 18일 2026", recruitEnd: "4월 24일 2026", activity: ["3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "MakeUs Challenge의 약자로, 기획, 디자인, 개발 직군이 모여 실제 서비스를 런칭하고 운영하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING, Field.REACT_NATIVE] },
    // 2026-05-12
    NEXTERS_SUMMER: { name: "넥스터즈 (여름방학)", link: "https://nexters.co.kr/", dots: "🌕🌕🌕", icon: "🌊", themeColor: "slate-500", recruitStart: "5월 12일 2026", recruitEnd: "5월 19일 2026", activity: ["7월", "8월", "9월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "디자이너와 개발자가 모여 8주 동안 서비스를 만들고 런칭하는 것을 목표로 하는 동아리", fields: [Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.BACKEND] },
    // 2026-05-25
    PIROGRAMMING_SUMMER: { name: "피로그래밍 (여름방학)", link: "https://pirogramming.com/", dots: "🌕", icon: "☕", themeColor: "slate-500", recruitStart: "5월 25일 2026", recruitEnd: "6월 5일 2026", activity: ["7월", "8월"], eligibility: [Eligibility.UNIVERSITY], description: "Python 웹 프로그래밍을 함께 공부하고 실제 서비스를 개발하며 성장하는 동아리", fields: [Field.WEB, Field.DJANGO] },
    // 2025-06-09
    TOBIGS_H2: { name: "투빅스 (하반기)", link: "https://www.datamarket.ai.kr/", dots: "🌕🌕", icon: "📊", themeColor: "slate-500", recruitStart: "6월 4일 2026", recruitEnd: "6월 23일 2026", activity: ["7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "데이터 분석 및 AI 분야에 대한 학술적 깊이를 추구하며 함께 성장하는 데이터 분석 연합 동아리", fields: [Field.ML, Field.DL] },
    // 2026-05-22
    DND_SUMMER: { name: "DnD (여름방학)", link: "https://dnd.ac/", dots: "🌕🌕", icon: "🎲", themeColor: "slate-500", recruitStart: "6월 1일 2026", recruitEnd: "6월 14일 2026", activity: ["7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "'프로젝트에 즐거움을, 모두에게 기회를'이라는 슬로건으로 8주간 기획자와 디자이너가 함께 협업하는 동아리", fields: [Field.PM, Field.DESIGN, Field.UX, Field.WEB, Field.IOS, Field.ANDROID, Field.SPRING] },
    // 2026-06-01
    AUSG: { name: "AUSG", link: "https://www.instagram.com/ausg.awskrug/", dots: "🌕🌕🌗", icon: "☁️", themeColor: "slate-500", recruitStart: "6월 1일 2026", recruitEnd: "6월 30일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "AWSKRUG University Student Group의 약자로, AWS를 공부하고 활용하는 대학생들의 커뮤니티", fields: [Field.CLOUD, Field.NONE] },
    // 2026-06-08
    BOAZ_H2: { name: "보아즈 (하반기)", link: "https://www.bigdataboaz.com/", dots: "🌕🌕🌕", icon: "📈", themeColor: "slate-500", recruitStart: "6월 8일 2026", recruitEnd: "6월 24일 2026", activity: ["7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "국내 최초 빅데이터 동아리로, 6개월간 장기 프로젝트와 컨퍼런스 발표를 진행", fields: [Field.DATA_ANALYSIS, Field.DATA_VIZ, Field.DATA_ENGINEERING] },
    // 2026-07-16
    DEPROMEET_SUMMER: { name: "디프만 (여름방학)", link: "https://www.depromeet.com/", dots: "🌕🌕🌕", icon: "🤝", themeColor: "slate-500", recruitStart: "7월 16일 2026", recruitEnd: "8월 2일 2026", activity: ["7월", "8월", "9월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "디자이너와 개발자가 만나 사용자 중심의 프로덕트를 만들고 함께 성장하는 동아리", fields: [Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
    // 2026-07-16
    KUSITMS_2: { name: "큐시즘 (2학기)", link: "https://kusitms.com/", icon: "🎯", themeColor: "slate-500", dots: "🌕🌕🌗", recruitStart: "7월 16일 2026", recruitEnd: "7월 20일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "기획자, 디자이너, 개발자가 함께 모여 IT 서비스를 기획하고 개발하는 대학생 연합 IT 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.BACKEND] },
    // 2025-07-24
    PROMETHEUS_2: { name: "프로메테우스 (2학기)", link: "https://prometheus-ai.net/", dots: "🌕🌕🌕", icon: "🔥", themeColor: "slate-500", recruitStart: "7월 24일 2025", recruitEnd: "8월 2일 2025", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "AI 기술을 활용하여 사회적 가치를 창출하는 것을 목표로 하는 AI 연합 동아리", fields: [Field.AI] },
    // 2025-07-25
    CLOUD_CLUB_2: { name: "클라우드 클럽 (하반기)", link: "https://www.cloudclub.kr/", dots: "🌕🌗", icon: "☁️", themeColor: "slate-500", recruitStart: "7월 25일 2025", recruitEnd: "8월 4일 2025", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "클라우드 기술에 대한 지식을 공유하고 함께 성장하는 대학생 클라우드 엔지니어링 동아리", fields: [Field.CLOUD, Field.VENDOR_NEUTRAL] },
    // 2025-08-07
    TAVE_2: { name: "TAVE (2학기)", link: "https://www.tave-wave.com/", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "8월 10일 2026", recruitEnd: "8월 17일 2026 23:59", activity: ["9월", "10월", "11월", "12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "TAVE는 Technology Wave의 약자로, AI/DATA, 디자인, 개발 분야가 모여 심화 스터디 및 협업 프로젝트를 수행하며 가치를 창출하는 연합 IT동아리", fields: [Field.DESIGN, Field.ANDROID, Field.WEB, Field.BACKEND, Field.DATA_ANALYSIS, Field.DL] },
    // 2025-08-15
    ITTA_2: { name: "잇타 (2학기)", link: "https://www.instagram.com/its_stime_", dots: "🌕🌗", icon: "✨", themeColor: "slate-500", recruitStart: "8월 15일 2025", recruitEnd: "8월 24일 2025", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "IT's TIME의 줄임말로, 기획자, 디자이너, 개발자가 모여 IT 프로젝트를 진행하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.BACKEND] },
    // 2025-08-18
    COTATO_2: { name: "코테이토 (2학기)", link: "https://www.cotato.kr/", dots: "🌕🌗", icon: "🥔", themeColor: "slate-500", recruitStart: "8월 17일 2026", recruitEnd: "8월 23일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "IT 서비스 기획부터 개발, 출시에 이르기까지 전 과정을 경험할 수 있는 대학생 IT 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.NODE, Field.SPRING] },
    UMC_2: { name: "UMC (2학기)", link: "https://umc.makeus.in/", dots: "🌕🌗", icon: "🪐", themeColor: "slate-500", recruitStart: "8월 18일 2025", recruitEnd: "8월 28일 2025", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "University MakeUs Challenge의 약자로, 전국 30여개 대학이 참여하는 국내 최대 규모의 IT 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.NODE, Field.SPRING] },
    // 2025-08-20
    CEOS_2: { name: "CEOS (2학기)", link: "https://www.instagram.com/ceos.sinchon/", dots: "🌕🌕", icon: "🦄", themeColor: "slate-500", recruitStart: "8월 13일 2026", recruitEnd: "8월 23일 2026 22:00", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.SINCHON], description: "신촌지역 4개 대학(서강대, 연세대, 이화여대, 홍익대) 학생들이 모여 창업 및 IT 서비스를 개발하는 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.SPRING] },
    // 2026-08-22
    JECT: { name: "JECT (젝트)", link: "https://ject.kr/", dots: "🌕🌗", icon: "🧪", themeColor: "slate-500", recruitStart: "8월 22일 2026", recruitEnd: "9월 6일 2026 23:30", activity: ["9월", "10월", "11월", "12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "다양한 포지션 멤버들과 협업할 수 있는 IT 사이드 프로젝트 동아리. 실제 사용자 기반 서비스를 개발·운영하는 4개월 팀 프로젝트", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.BACKEND, Field.APP] },
    // 2025-09-06
    SOPT_2: { name: "SOPT (2학기)", link: "https://www.sopt.org/", dots: "🌕🌕🌗", icon: "📣", themeColor: "slate-500", recruitStart: "8월 29일 2026", recruitEnd: "9월 4일 2026 18:00", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "국내 최대 규모 대학생 연합 IT 벤처 창업 동아리로 13년간 2400명이 수료하고 210개 서비스를 만든 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING, Field.FLUTTER] },
    // 2025-09-08
    SIPE_2: { name: "sipe (2학기)", link: "https://sipe.team/", dots: "🌕🌗", icon: "☘️", themeColor: "slate-500", recruitStart: "9월 8일 2025", recruitEnd: "9월 22일 2025", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.WORKER], description: "Side Project Enthusiasts의 약자로, 사이드 프로젝트에 대한 열정을 가진 사람들이 모여 함께 성장하는 동아리", fields: [Field.NONE] },
    // 2026-10-16
    YAPP_2: { name: "YAPP (2학기)", link: "https://www.yapp.co.kr/", dots: "🌕🌕🌕", icon: "📱", themeColor: "slate-500", recruitStart: "10월 16일 2026 15:00", recruitEnd: "10월 25일 2026 23:59", activity: ["11월", "12월", "1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "Your Application Partner의 약자로, 기획자, 디자이너, 개발자가 함께 서비스를 만들고 운영하며 성장하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
    // 2026-10-12
    CMC_2: { name: "CMC (2학기)", link: "https://cmc.neordinary.com/", dots: "🌕🌕🌗", icon: "🚀", themeColor: "slate-500", recruitStart: "10월 12일 2026", recruitEnd: "10월 25일 2026 23:59", activity: ["11월", "12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "MakeUs Challenge의 약자로, 기획, 디자인, 개발 직군이 모여 실제 서비스를 런칭하고 운영하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING, Field.REACT_NATIVE] },
    // 2025-10-30
    DDD_2: { name: "DDD (2학기)", link: "https://www.instagram.com/dynamic_ddd", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "10월 30일 2025", recruitEnd: "11월 12일 2025", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "Develop, Design, Discover의 약자로, 디자이너와 개발자가 만나 새로운 가치를 발견하고 함께 성장하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
    // 2025-11-11
    NEXTERS_WINTER: { name: "넥스터즈 (겨울방학)", link: "https://nexters.co.kr/", dots: "🌕🌕🌕", icon: "🌊", themeColor: "slate-500", recruitStart: "11월 16일 2026", recruitEnd: "11월 22일 2026", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "디자이너와 개발자가 모여 8주 동안 서비스를 만들고 런칭하는 것을 목표로 하는 동아리", fields: [Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.BACKEND] },
    // 2026-11-16
    DND_WINTER: { name: "DnD (겨울방학)", link: "https://dnd.ac/", dots: "🌕🌕", icon: "🎲", themeColor: "slate-500", recruitStart: "11월 16일 2026", recruitEnd: "12월 6일 2026", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "'프로젝트에 즐거움을, 모두에게 기회를'이라는 슬로건으로 8주간 기획자와 디자이너가 함께 협업하는 동아리", fields: [Field.PM, Field.DESIGN, Field.UX, Field.WEB, Field.IOS, Field.ANDROID, Field.SPRING] },
    // 2026-11-20
    PIROGRAMMING_WINTER: { name: "피로그래밍 (겨울방학)", link: "https://pirogramming.com/", dots: "🌕", icon: "☕", themeColor: "slate-500", recruitStart: "11월 20일 2026", recruitEnd: "11월 29일 2026 23:59", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY], description: "Python 웹 프로그래밍을 함께 공부하고 실제 서비스를 개발하며 성장하는 동아리", fields: [Field.WEB, Field.DJANGO] },
    // 2026-11-30
    BOAZ_H1: { name: "보아즈 (상반기)", link: "https://www.bigdataboaz.com/", dots: "🌕🌕", icon: "📈", themeColor: "slate-500", recruitStart: "11월 30일 2026", recruitEnd: "12월 20일 2026", activity: ["1월", "2월", "3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "국내 최초 빅데이터 동아리로, 6개월간 장기 프로젝트와 컨퍼런스 발표를 진행", fields: [Field.DATA_ANALYSIS, Field.DATA_VIZ, Field.DATA_ENGINEERING] },
    // 2025-12-17
    TOBIGS_H1: { name: "투빅스 (상반기)", link: "https://www.datamarket.ai.kr/recruiting", dots: "🌕🌕", icon: "📊", themeColor: "slate-500", recruitStart: "11월 30일 2026", recruitEnd: "12월 27일 2026 23:59", activity: ["1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "데이터 분석 및 AI 분야에 대한 학술적 깊이를 추구하며 함께 성장하는 데이터 분석 연합 동아리", fields: [Field.ML, Field.DL] },
    // 2025-12-22
    TEAM_WHITE: { name: "팀 화이트 (1학기)", link: "https://www.instagram.com/ateamwhite/", dots: "🌕🌕", icon: "🏳️", themeColor: "slate-500", recruitStart: "12월 14일 2026", recruitEnd: "1월 10일 2027", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "브랜드의 본질을 배우고 알리는 브랜드 전문가 양성 기관 (선교육 후선발)", fields: [Field.MARKETING] },
    // 2026-11-02
    SIPE_1: { name: "sipe (1학기)", link: "https://sipe.team/", dots: "🌕🌗", icon: "☘️", themeColor: "slate-500", recruitStart: "11월 2일 2026", recruitEnd: "11월 16일 2026 23:59", activity: ["1월", "2월", "3월", "4월", "5월"], eligibility: [Eligibility.WORKER], description: "Side Project Enthusiasts의 약자로, 사이드 프로젝트에 대한 열정을 가진 사람들이 모여 함께 성장하는 동아리", fields: [Field.NONE] },
    // 2026-01-12
    CLOUD_CLUB_1: { name: "클라우드 클럽 (상반기)", link: "https://www.cloudclub.kr/", dots: "🌕🌗", icon: "☁️", themeColor: "slate-500", recruitStart: "1월 12일 2026", recruitEnd: "1월 25일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "클라우드 기술에 대한 지식을 공유하고 함께 성장하는 대학생 클라우드 엔지니어링 동아리", fields: [Field.CLOUD, Field.VENDOR_NEUTRAL] },
    // 2026-01-17
    KUSITMS_1: { name: "큐시즘 (1학기)", link: "https://kusitms.com/", icon: "🎯", themeColor: "slate-500", dots: "🌕🌕🌗", recruitStart: "1월 17일 2026", recruitEnd: "1월 24일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "기획자, 디자이너, 개발자가 함께 모여 IT 서비스를 기획하고 개발하는 대학생 연합 IT 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.BACKEND] },
    // 2026-01-28
    MASHUP: { name: "MASH-UP", link: "https://mash-up.kr/", icon: "🧩", themeColor: "neon-blue", dots: "🌕🌕🌕", recruitStart: "1월 28일 2026", recruitEnd: "2월 15일 2026", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "개발과 디자인에 진심인 사람들이 모여 웹/앱 서비스 출시를 목표로 하는 IT 연합동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.NODE, Field.SPRING] },
    // 2026-02-01
    PROMETHEUS_1: { name: "프로메테우스 (1학기)", link: "https://prometheus-ai.net/", dots: "🌕🌕🌕", icon: "🔥", themeColor: "slate-500", recruitStart: "2월 1일 2026", recruitEnd: "2월 14일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "AI 기술을 활용하여 사회적 가치를 창출하는 것을 목표로 하는 AI 연합 동아리", fields: [Field.AI] },
    // 2026-02-04
    TAVE_1: { name: "TAVE (1학기)", link: "https://www.tave-wave.com/", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "2월 4일 2026", recruitEnd: "2월 15일 2026", activity: ["3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "TAVE는 Technology Wave의 약자로, AI/DATA, 디자인, 개발 분야가 모여 심화 스터디 및 협업 프로젝트를 수행하며 가치를 창출하는 연합 IT동아리", fields: [Field.DESIGN, Field.WEB, Field.BACKEND, Field.DATA_ANALYSIS, Field.DL] },
    // 2026-02-06
    ITTA_1: { name: "잇타 (1학기)", link: "https://www.instagram.com/its_stime_", dots: "🌕🌗", icon: "✨", themeColor: "slate-500", recruitStart: "2월 6일 2026", recruitEnd: "2월 14일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "IT's TIME의 줄임말로, 기획자, 디자이너, 개발자가 모여 IT 프로젝트를 진행하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.BACKEND] },
    // 2026-02-10
    DF: { name: "DF (1학기)", link: "", dots: "🌕🌕", icon: "📊", themeColor: "slate-500", recruitStart: "2월 10일 2026", recruitEnd: "2월 24일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "경영학도를 위한 데이터 분석 입문 및 경진대회(Kaggle) 참여 동아리", fields: [Field.DATA_ANALYSIS] },
    POST_UNIV: { name: "포스트유니브 (1학기)", link: "https://www.instagram.com/postuniv_official/", dots: "🌕🌕", icon: "🎨", themeColor: "slate-500", recruitStart: "2월 10일 2026", recruitEnd: "2월 22일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "대학생이 직접 만드는 크리에이티브 매거진 & 광고 기획 동아리", fields: [Field.MARKETING, Field.DESIGN] },
    ADPOWER: { name: "애드파워 (1학기)", link: "http://adpower.org/", dots: "🌕🌕🌗", icon: "⚡", themeColor: "slate-500", recruitStart: "2월 10일 2026", recruitEnd: "3월 1일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "광고의 힘을 믿는 대학생들의 모임, PBA 프로젝트 수행", fields: [Field.MARKETING, Field.PM] },
    // 2026-02-12
    DEPROMEET_1: { name: "디프만 (1학기)", link: "https://www.depromeet.com/", dots: "🌕🌕🌕", icon: "🤝", themeColor: "slate-500", recruitStart: "2월 12일 2026", recruitEnd: "2월 18일 2026", activity: ["3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "디자이너와 개발자가 만나 사용자 중심의 프로덕트를 만들고 함께 성장하는 동아리", fields: [Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
    // 2026-02-13
    CEOS_1: { name: "CEOS (1학기)", link: "https://www.instagram.com/ceos.sinchon/", dots: "🌕🌕", icon: "🦄", themeColor: "slate-500", recruitStart: "2월 13일 2026", recruitEnd: "2월 24일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.SINCHON], description: "신촌지역 4개 대학(서강대, 연세대, 이화여대, 홍익대) 학생들이 모여 창업 및 IT 서비스를 개발하는 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.SPRING] },
    // 2026-02-14
    PROGRAPHY: { name: "프로그래피 Prography", link: "https://prography.org/", icon: "💻", themeColor: "neon-pink", dots: "🌕🌕🌗", recruitStart: "2월 14일 2026", recruitEnd: "2월 26일 2026", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "디자이너, 개발자, P.O, 마케터가 모여 하나의 프로덕트를 만들고 운영하며 함께 성장하는 IT 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.IOS, Field.ANDROID, Field.WEB, Field.SPRING, Field.MARKETING] },
    MCL: { name: "MCL (1학기)", link: "http://mcl.or.kr/", dots: "🌕🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "2월 14일 2026", recruitEnd: "2월 25일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "전략적 사고와 논리력을 기르는 마케팅 전략 학회 (대기업 연계 프로젝트 중심)", fields: [Field.MARKETING, Field.PM] },
    // 2026-02-15
    ADPIA: { name: "애드피아 (1학기)", link: "http://www.adpia.or.kr/", dots: "🌕🌕", icon: "📣", themeColor: "slate-500", recruitStart: "2월 15일 2026", recruitEnd: "3월 5일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "35년 전통의 대학생 연합 광고 동아리 (기획/카피/디자인/영상 로테이션)", fields: [Field.MARKETING, Field.DESIGN, Field.UX] },
    // 2026-02-18
    EIC: { name: "EIC (1학기)", link: "http://fki-eic.org/", dots: "🌕🌕", icon: "🏢", themeColor: "slate-500", recruitStart: "2월 18일 2026", recruitEnd: "2월 28일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "전경련 산하 경제경영 동아리. 시장경제 심화 학습 및 다양한 기업 탐방", fields: [Field.MARKETING, Field.PM] },
    // 2026-02-20
    SOME: { name: "SoME (1학기)", link: "https://cafe.naver.com/koreansome", dots: "🌕🌕🌗", icon: "🧩", themeColor: "slate-500", recruitStart: "1월 26일 2026", recruitEnd: "2월 8일 2026", activity: ["3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], description: "기업의 실제 과제로 문제 정의부터 솔루션 제안까지 경험하는 실전 프로젝트형 연합 경영컨설팅 학회", fields: [Field.MARKETING, Field.PM] },
    // 2026-02-24
    YLC: { name: "YLC (1학기)", link: "http://ylc.or.kr/", dots: "🌕🌕", icon: "🌐", themeColor: "slate-500", recruitStart: "2월 6일 2026", recruitEnd: "2월 17일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "전국 규모의 예비 리더 양성 경제 동아리 (경제 세미나, 인적 네트워크)", fields: [Field.MARKETING, Field.PM] },
    // 2026-05-23
    TEAM_WHITE_2: { name: "팀 화이트 (2학기)", link: "https://www.instagram.com/ateamwhite/", dots: "🌕🌕", icon: "🏳️", themeColor: "slate-500", recruitStart: "5월 23일 2026", recruitEnd: "6월 8일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "브랜드의 본질을 배우고 알리는 브랜드 전문가 양성 기관 (하반기 활동)", fields: [Field.MARKETING] },
    // 2026-07-19
    EIC_2: { name: "EIC (2학기)", link: "http://fki-eic.org/", dots: "🌕🌕", icon: "🏢", themeColor: "slate-500", recruitStart: "7월 19일 2026", recruitEnd: "8월 11일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "전경련 산하 경제경영 동아리, 하반기 신입 회원 모집", fields: [Field.MARKETING, Field.PM] },
    // 2026-07-27
    POST_UNIV_2: { name: "포스트유니브 (2학기)", link: "https://www.instagram.com/postuniv_official/", dots: "🌕🌕", icon: "🎨", themeColor: "slate-500", recruitStart: "7월 27일 2026", recruitEnd: "8월 11일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "대학생이 직접 만드는 크리에이티브 매거진 & 광고 기획 (하반기)", fields: [Field.MARKETING, Field.DESIGN] },
    // 2026-07-30
    SOME_2: { name: "SoME (2학기)", link: "https://cafe.naver.com/koreansome", dots: "🌕🌕🌗", icon: "🧩", themeColor: "slate-500", recruitStart: "7월 27일 2026", recruitEnd: "8월 11일 2026", activity: ["9월", "10월", "11월", "12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY], description: "기업의 실제 과제로 문제 정의부터 솔루션 제안까지 경험하는 실전 프로젝트형 연합 경영컨설팅 학회 (하반기)", fields: [Field.MARKETING, Field.PM] },
    // 2026-07-31
    YLC_2: { name: "YLC (2학기)", link: "http://ylc.or.kr/", dots: "🌕🌕", icon: "🌐", themeColor: "slate-500", recruitStart: "7월 31일 2026", recruitEnd: "8월 11일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "전국 규모의 예비 리더 양성 경제 동아리 (하반기 모집)", fields: [Field.MARKETING, Field.PM] },
    // 2026-08-10
    DF_2: { name: "DF (2학기)", link: "", dots: "🌕🌕", icon: "📊", themeColor: "slate-500", recruitStart: "8월 10일 2026", recruitEnd: "8월 24일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "데이터 분석 입문 및 경진대회 참여 동아리 (하반기)", fields: [Field.DATA_ANALYSIS] },
    // 2026-08-14
    MCL_2: { name: "MCL (2학기)", link: "http://mcl.or.kr/", dots: "🌕🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "8월 14일 2026", recruitEnd: "8월 25일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "전략적 사고와 논리력을 기르는 마케팅 전략 학회 (하반기 모집)", fields: [Field.MARKETING, Field.PM] },
};

const BootcampCost = {
    FREE: "무료",
    GOV_FUNDED: "국비지원",
    PAID: "유료"
};

const Bootcamp = {
    // ── 2026-12-26 전수조사: 날짜는 공식 페이지 기준, 공식 날짜가 없으면 "공고 확인" ──

    // 대기업·기업형 (무료/채용연계)
    SSAFY_1: { name: "SSAFY (상반기)", searchName: "SSAFY(싸피) 상반기", link: "https://www.ssafy.com/", dots: "🌕🌕🌕", icon: "💙", themeColor: "slate-500", recruitStart: "4월 27일 2026", recruitEnd: "5월 11일 2026", activity: ["7월", "8월", "9월", "10월", "11월", "12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "삼성에서 운영하는 12개월 집중 SW 교육. 수료 후 삼성 계열사 입사 기회 제공", fields: [Field.WEB, Field.BACKEND, Field.ANDROID] },
    SSAFY_2: { name: "SSAFY (하반기)", searchName: "SSAFY(싸피) 하반기", link: "https://www.ssafy.com/", dots: "🌕🌕🌕", icon: "💙", themeColor: "slate-500", recruitStart: "10월 26일 2026", recruitEnd: "11월 9일 2026", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "삼성에서 운영하는 1년 집중 SW·AI 교육 17기. AI 응용·피지컬 AI 트랙, 월 100만원 교육지원금, 2027년 1월 입과", fields: [Field.AI, Field.WEB, Field.BACKEND] },
    WOOWACOURSE: { name: "우아한테크코스", link: "https://www.woowacourse.io/", dots: "🌕🌕🌕", icon: "🍊", themeColor: "slate-500", recruitStart: "추후 공지", recruitEnd: "추후 공지", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.FREE], description: "우아한형제들에서 운영하는 실무형 개발자 교육 프로그램. 다음 교육은 AI 시대에 맞춰 개편 중이며 선발 일정은 추후 공지 (26.11.25 공지)", fields: [Field.WEB, Field.BACKEND, Field.ANDROID] },
    KAKAO_TECH_FULLSTACK: { name: "카카오 테크 부트캠프 (풀스택)", link: "https://kakaotechbootcamp.com/", dots: "🌕🌕🌕", icon: "💛", themeColor: "slate-500", recruitStart: "10월 19일 2026", recruitEnd: "11월 15일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "Java, React, SpringBoot, MySQL을 활용한 풀스택 개발자 양성 과정입니다. 교육 일정: 26.12.28 - 27.6.29", fields: [Field.WEB, Field.BACKEND] },
    KAKAO_TECH_AI: { name: "카카오 테크 부트캠프 (AI 실무)", link: "https://kakaotechbootcamp.com/", dots: "🌕🌕🌕", icon: "💛", themeColor: "slate-500", recruitStart: "10월 19일 2026", recruitEnd: "11월 15일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "AI 이론과 LLM 기반 서비스 개발을 배우고, 서비스 구현·기술 통합 역량을 키우는 실무 개발자 과정입니다. (DeepLearning, NLP, FastAPI, Transformer)", fields: [Field.AI, Field.DL] },
    KAKAO_TECH_CLOUD: { name: "카카오 테크 부트캠프 (클라우드 네이티브)", link: "https://kakaotechbootcamp.com/", dots: "🌕🌕🌕", icon: "💛", themeColor: "slate-500", recruitStart: "10월 19일 2026", recruitEnd: "11월 15일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "클라우드 네이티브 환경에서 백엔드 개발과 서비스 운영 전 과정을 경험하며 실전 역량을 키우는 과정입니다. (Java, SpringBoot, Docker, Kubernetes)", fields: [Field.CLOUD, Field.BACKEND] },
    APPLE_ACADEMY: { name: "Apple Developer Academy", link: "https://developeracademy.postech.ac.kr/", dots: "🌕🌕🌕", icon: "🍎", themeColor: "slate-500", recruitStart: "5월 14일 2026", recruitEnd: "12월 9일 2026 13:00", activity: ["3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.FREE], description: "Apple과 POSTECH이 운영하는 9개월 iOS 개발 교육 (2027 기수). 장비 무상대여 + 월 110만원 장학금", fields: [Field.IOS, Field.DESIGN] },
    KRAFTON_JUNGLE: { name: "크래프톤 정글 (SW-AI 랩)", link: "https://jungle.krafton.com/", dots: "🌕🌕🌗", icon: "🌿", themeColor: "slate-500", recruitStart: "12월 28일 2026", recruitEnd: "1월 17일 2027", activity: ["2월", "3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "크래프톤에서 운영하는 약 22주 AI-Native 개발자 몰입 교육 SW-AI 랩 14기 (27.2.22~8.6). 국비지원(내일배움카드) 또는 자비 참여 가능", fields: [Field.BACKEND, Field.AI], banner: { image: "https://jungle.krafton.com/images/courses/hero/art-sw-ai-lab.webp" } },
    KRAFTON_JUNGLE_GAME: { name: "크래프톤 정글 (게임랩·게임테크랩)", link: "https://jungle.krafton.com/", dots: "🌕🌕🌗", icon: "🌿", themeColor: "slate-500", recruitStart: "12월 28일 2026", recruitEnd: "1월 17일 2027", activity: ["3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "크래프톤에서 운영하는 약 24주 게임 개발 몰입 교육. 게임랩 7기(예비 게임 제작자)·게임테크랩 5기(예비 게임 프로그래머), 27.3.2~8.18", fields: [Field.DEVELOPER] },
    SOFTEER: { name: "현대차그룹 소프티어 부트캠프", link: "https://softeerbootcamp.com/", dots: "🌕🌕🌕", icon: "🚗", themeColor: "slate-500", recruitStart: "10월 19일 2026", recruitEnd: "11월 3일 2026", activity: ["12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "현대자동차·기아가 운영하는 8주 채용연계형 부트캠프 9기. 웹 백엔드·데이터 엔지니어링·서비스 기획 (26.12.28~27.2.26)", fields: [Field.BACKEND, Field.DATA_ENGINEERING, Field.PM] },
    SK_AIGEN: { name: "SK AIGEN", link: "http://aigen.sk.com", dots: "🌕🌕🌕", icon: "🔺", themeColor: "slate-500", recruitStart: "11월 1일 2026", recruitEnd: "11월 15일 2026", activity: ["3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "SK가 신설한 약 22개월 풀타임 비학위 AI 인재 과정 1기 (27.3~28.12). 만 19~34세, 전공 무관, 월 300만원 상당 성장지원금", fields: [Field.AI] },
    SK_SKALA: { name: "SK SKALA", link: "http://2026skala.co.kr/", dots: "🌕🌕🌕", icon: "🔺", themeColor: "slate-500", recruitStart: "4월 20일 2026", recruitEnd: "5월 13일 2026", activity: ["7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "SK그룹 채용연계형 AI 교육 SKALA 4기. 판교·광주·울산 오프라인 약 5개월, 교육비 전액·SK 장학금 월 100만원·교육지원금 월 최대 50만원", fields: [Field.AI, Field.LLM, Field.CLOUD] },
    LG_AIMERS: { name: "LG Aimers", link: "https://www.lgaimers.ai/", dots: "🌕🌕", icon: "❤️", themeColor: "slate-500", recruitStart: "5월 22일 2026", recruitEnd: "6월 16일 2026", activity: ["6월", "7월", "8월", "9월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "LG AI연구원이 운영하는 청년 AI 교육. 온라인 AI 교육 후 온·오프라인 해커톤, 만 19~29세 미취업 청년 대상", fields: [Field.AI, Field.ML, Field.DL] },
    KT_AIVLE_1: { name: "KT AIVLE School (상반기)", link: "https://aivle.kt.co.kr/", dots: "🌕🌕", icon: "🔴", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["8월", "9월", "10월", "11월", "12월", "1월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "KT에서 운영하는 AI 전문가 양성 6개월 과정. 내일배움카드 필요", fields: [Field.AI] },
    KT_AIVLE_2: { name: "KT AIVLE School (하반기)", link: "https://aivle.kt.co.kr/", dots: "🌕🌕", icon: "🔴", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "KT에서 운영하는 AI 전문가 양성 6개월 과정. 내일배움카드 필요", fields: [Field.AI] },

    // 기업 운영 K-디지털 트레이닝
    HYUNDAI_AUTOEVER: { name: "현대오토에버 모빌리티 SW 스쿨", link: "https://edu.rapa.or.kr/recruitment/428", dots: "🌕🌕", icon: "🚗", themeColor: "slate-500", recruitStart: "10월 2일 2026", recruitEnd: "1월 3일 2027", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "현대오토에버가 운영하는 6개월(1,000시간) 모빌리티 SW 교육 5기. 웹/앱·스마트팩토리·클라우드·IT보안 4개 트랙, 자부담 60만원", fields: [Field.WEB, Field.APP, Field.CLOUD] },
    WOORI_FISA: { name: "우리FISA", link: "https://www.woorifisa.com/", dots: "🌕🌕", icon: "🏦", themeColor: "slate-500", recruitStart: "2027년 1월 예정", recruitEnd: "추후 공지", activity: ["3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "우리에프아이에스가 운영하는 984시간 금융 IT 교육 7기. 클라우드 엔지니어링·AI 엔지니어링·클라우드 서비스 개발 중 1개, 자부담 50만원·훈련장려금 월 30만원", fields: [Field.CLOUD, Field.AI, Field.BACKEND] },
    KT_CLOUD_TECH_UP: { name: "kt cloud TECH UP", link: "https://ktcloud.kpii.or.kr", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "kt cloud가 만든 디지털 실무 인재 육성 프로그램. 풀스택·프론트엔드·백엔드·클라우드 네이티브·PM 등 과정 (26.12.31~27.7.13)", fields: [Field.WEB, Field.BACKEND, Field.CLOUD, Field.PM] },
    SKT_FLY_AI: { name: "SKT FLY AI", link: "https://www.skttechacademy.com", dots: "🌕🌕", icon: "🔺", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "SK텔레콤이 운영하는 약 10주 AI 실무 K-디지털 트레이닝 과정. 우수 수료생 SK텔레콤 신입 지원 우대", fields: [Field.AI] },
    HANWHA_VEDA: { name: "한화비전 VEDA", link: "https://www.vedacademy.co.kr/", dots: "🌕🌕", icon: "🧡", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "한화비전이 운영하는 약 5개월 비전 엣지 디바이스 SW 개발자 과정. 우수 수료생 인턴 서류·코딩테스트 면제", fields: [Field.AI, Field.DEVELOPER] },
    LIG_EMBEDDED_SW: { name: "LIG D&A 임베디드 SW 스쿨", link: "https://ligdna.recruiter.co.kr/career/jobs/128296", dots: "🌕🌕", icon: "🛡️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "LIG D&A가 운영하는 약 6개월 방산 임베디드 SW 교육. 수료생 채용 우대", fields: [Field.DEVELOPER] },
    SAP_CODE: { name: "SAP CODE 아카데미", link: "https://www.sap-code.co.kr", dots: "🌕🌕", icon: "💠", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "SAP코리아가 운영하는 약 9개월 SAP 실무 K-디지털 트레이닝 과정. 현직자 강의와 채용 연계", fields: [Field.DEVELOPER] },
    ENCORE_AI_CAMPUS: { name: "SK네트웍스 Family AI 캠퍼스", link: "https://encorecampus.ai/", dots: "🌕", icon: "🎓", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "SK네트웍스 계열 엔코아가 운영하는 약 6개월 오프라인 AI 캠퍼스. LLM 지식그래프 AI 엔지니어링·AI Ready 데이터 엔지니어링 캠프", fields: [Field.LLM, Field.DATA_ENGINEERING] },
    POSCO_AI_BIGDATA: { name: "포스코 청년 AI·Big Data 아카데미", link: "https://youth.posco.com/posco/edu/index.php?mod=academy&pag=aca01", dots: "🌕🌕", icon: "🏭", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "포스코가 운영하는 약 12주 합숙형 AI·빅데이터 교육. 숙식 제공, 우수 수료생 포스코그룹 인턴 기회", fields: [Field.AI, Field.DATA_ANALYSIS] },
    WOORI_WON_IT: { name: "우리WON 청년 IT 아카데미", link: "https://wooriwonit.com/", dots: "🌕", icon: "🏦", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "우리금융그룹이 운영하는 600시간 청년 IT 교육. 노트북 대여·참여수당 지원", fields: [Field.DEVELOPER] },
    SK_SHIELDUS_ROOKIES: { name: "SK쉴더스 루키즈", link: "https://ssra.kr", dots: "🌕🌕", icon: "🛡️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 22일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "SK쉴더스가 운영하는 AI 사이버보안·SOC 스페셜리스트(보안) 양성 과정 8기 (26.12.29~27.6.30), 자부담 50만원", fields: [Field.DEVELOPER, Field.AI] },

    // 정부·공공·대학
    SWM_SEOUL: { name: "AI·SW마에스트로 서울", link: "https://swmaestro.ai/", dots: "🌕🌕🌕", icon: "🎓", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.FREE], description: "과기정통부 주관 AI·SW 핵심 인재 양성 프로그램 17기. 월 100만원 장학금, IT기기 300만원, 팀별 1,200만원 지원. 경쟁률 19:1", fields: [Field.NONE] },
    SWM_BUSAN: { name: "AI·SW마에스트로 부산", link: "https://swmaestro.ai/busan/", dots: "🌕🌕🌕", icon: "🎓", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.FREE], description: "과기정통부 주관 AI·SW 핵심 인재 양성 프로그램 부산센터 17기. 월 100만원 장학금, IT기기 300만원, 팀별 1,200만원 지원. 150명 선발", fields: [Field.NONE] },
    GYEONGSAN_42: { name: "42경산", link: "https://apply.42gyeongsan.kr", dots: "🌕🌕", icon: "🔢", themeColor: "slate-500", recruitStart: "상시 지원", recruitEnd: "상시 지원", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.FREE], description: "교수·교재·학비 없는 동료학습 SW 교육. 5기 라피신 1차 27.1.25~2.19(4월 입과), 2차 5월·3차 7월 예정", fields: [Field.DEVELOPER] },
    CODYSSEY: { name: "코디세이 (이노베이션아카데미)", link: "https://codyssey.kr", dots: "🌕🌕", icon: "🧭", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.FREE], description: "과기정통부·이노베이션아카데미가 운영하는 동료학습 기반 AI·SW 인재 양성 과정. AI 네이티브·AI 올인원 과정, 학습 기준 충족 시 장학금 지원", fields: [Field.AI, Field.DEVELOPER] },
    YEARDREAM_SCHOOL: { name: "이어드림스쿨", link: "https://yeardream2026.elice.page/home/main", dots: "🌕🌕", icon: "🌱", themeColor: "slate-500", recruitStart: "4월 6일 2026", recruitEnd: "5월 10일 2026", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "중소벤처기업부가 지원하는 만 39세 이하 미취업 청년 대상 AI 기술인력 양성 과정 6기. 전국 5개 권역, 기본 약 7개월+심화 3개월", fields: [Field.AI, Field.ML, Field.DATA_ANALYSIS] },
    WHITEHAT_SCHOOL: { name: "화이트햇 스쿨", link: "https://whsedu.kr", dots: "🌕🌕", icon: "🛡️", themeColor: "slate-500", recruitStart: "4월 27일 2026", recruitEnd: "5월 13일 2026", activity: ["6월", "7월", "8월", "9월", "10월", "11월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "과기정통부·KISA가 운영하는 정보보호(보안) 인재 양성 과정 4기. 만 15~26세 학생·비재직자 대상 약 6개월, 420명 선발", fields: [Field.DEVELOPER] },
    KISA_BOB: { name: "BoB 차세대 보안리더 양성", link: "https://bobedu.kr", dots: "🌕🌕🌕", icon: "🛡️", themeColor: "slate-500", recruitStart: "4월 30일 2026", recruitEnd: "5월 28일 2026", activity: ["7월", "8월", "9월", "10월", "11월", "12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "과기정통부·KISA가 운영하는 최정예 화이트해커(보안) 양성 프로그램 BoB 15기. 취약점 분석·디지털포렌식 등 5개 트랙, 110명 선발", fields: [Field.DEVELOPER] },
    KSHIELD_JUNIOR: { name: "K-Shield 주니어", link: "https://www.kisa.or.kr/1041402", dots: "🌕🌕", icon: "🛡️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "KISA가 운영하는 청년 구직자 대상 실무형 사이버보안(보안) 교육. 온라인 기초+오프라인 정규 과정, 인턴십 연계", fields: [Field.DEVELOPER] },
    SESAC: { name: "서울시 청년취업사관학교 SeSAC", link: "https://sesac.seoul.kr/sesac/course/offline/courseList.do", dots: "🌕", icon: "🌰", themeColor: "slate-500", recruitStart: "11월 2일 2026", recruitEnd: "12월 22일 2026", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "서울시가 운영하는 청년 무료 IT·AI 교육. 자치구 캠퍼스별 웹·클라우드·데이터·AI·서비스기획 과정, 과정마다 모집 일정이 다름", fields: [Field.WEB, Field.BACKEND, Field.AI, Field.CLOUD, Field.PM] },
    SESAC_AI_PLUS: { name: "SeSAC AI⁺ Academy (빅테크 캠퍼스)", link: "https://aisesac.seoul.kr", dots: "🌕", icon: "🌰", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "서울시·대한상공회의소가 Microsoft·Intel·Salesforce·KT 등과 운영하는 빅테크 기업 AI 교육 캠퍼스", fields: [Field.AI, Field.LLM, Field.CLOUD] },
    SNU_KDT_FINTECH: { name: "서울대 빅데이터 핀테크 AI 고급 전문가", link: "https://www.snukdt.com/abs/notice/notice.php?ptype=view&idx=324&page=&code=notice", dots: "🌕🌕", icon: "🎓", themeColor: "slate-500", recruitStart: "11월 23일 2026", recruitEnd: "12월 16일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "서울대학교가 운영하는 K-디지털 트레이닝 핀테크 AI 과정 15기. 교과 4개월+기업 AX 프로젝트 3개월 (26.12.30~27.8.19), 자부담 60만원", fields: [Field.AI, Field.ML, Field.DATA_ANALYSIS] },

    // 멋쟁이사자처럼
    LIKELION_BE_JAVA: { name: "멋사 백엔드 (Java)", link: "https://bootcamp.likelion.net/school/kdt-backendj-29th", dots: "🌕", icon: "🦁", themeColor: "slate-500", recruitStart: "10월 22일 2026", recruitEnd: "12월 20일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "멋쟁이사자처럼 백엔드 부트캠프 29기. Java, Spring 중심 약 6개월 실시간 온라인 과정 (26.12.22~27.6.10)", fields: [Field.BACKEND] },
    LIKELION_CLOUD: { name: "멋사 클라우드", link: "https://bootcamp.likelion.net/school/kdt-cld-10th", dots: "🌕", icon: "🦁", themeColor: "slate-500", recruitStart: "11월 17일 2026", recruitEnd: "12월 27일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "멋쟁이사자처럼 AWS 클라우드 엔지니어링(DevOps) 부트캠프 10기. 약 5개월 실시간 온라인 과정 (26.12.29~27.5.28)", fields: [Field.CLOUD] },
    LIKELION_AI: { name: "멋사 AI 엔지니어 (NLP)", link: "https://bootcamp.likelion.net/school/kdt-aiplus_nlp-7th", dots: "🌕", icon: "🦁", themeColor: "slate-500", recruitStart: "11월 11일 2026", recruitEnd: "12월 21일 2026", activity: ["12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "멋쟁이사자처럼 10주 완성 AI 엔지니어 자연어처리(NLP) 과정 7기. 동대문캠퍼스 오프라인 (26.12.23~27.2.25)", fields: [Field.AI, Field.LLM] },
    LIKELION_HDC_AIOT: { name: "멋사 HDC랩스 AIoT", link: "https://bootcamp.likelion.net/school/kdt-genaidev-1st", dots: "🌕", icon: "🦁", themeColor: "slate-500", recruitStart: "11월 9일 2026", recruitEnd: "12월 27일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "멋쟁이사자처럼 HDC랩스 AIoT 부트캠프 1기. 강남 오프라인 약 6개월 과정 (26.12.28~27.7.2), 자부담 50만원", fields: [Field.AI, Field.ML] },

    // 스파르타 내일배움캠프
    NBC_BACKEND: { name: "내일배움캠프 백엔드 올인원", link: "https://nbcamp.spartaclub.kr/commerce", dots: "🌕", icon: "🏋️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "스파르타 내일배움캠프 백엔드 올인원 과정. Java·Spring·JPA 중심 100% 온라인 (26.12.30~27.7.1). 국비지원", fields: [Field.BACKEND] },
    NBC_JAVA: { name: "내일배움캠프 게임 서버 개발", link: "https://nbcamp.spartaclub.kr/advanced-java", dots: "🌕", icon: "🏋️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "스파르타 내일배움캠프 단기 심화 과정. Java·Spring·Redis·WebSocket 게임 서버 개발 (26.12.28~27.2.17). 국비지원", fields: [Field.BACKEND] },
    NBC_PM: { name: "내일배움캠프 상품기획·PM", link: "https://nbcamp.spartaclub.kr/pm-product", dots: "🌕", icon: "🏋️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "스파르타 내일배움캠프 상품기획·PM 과정. 생성형 AI를 활용한 데이터 기반 PM 온라인 과정 (26.12.28~27.6.11). 국비지원", fields: [Field.PM] },
    NBC_MARKETER: { name: "내일배움캠프 마케터", link: "https://nbcamp.spartaclub.kr/digital_marketer", dots: "🌕", icon: "🏋️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "스파르타 내일배움캠프 콘텐츠 마케터 과정. 생성형 AI 기반 디지털 마케팅 온라인 과정 (27.2.15~7.14). 국비지원", fields: [Field.MARKETING] },

    // 코드잇 스프린트
    CODEIT_SPRING: { name: "코드잇 스프린트 Spring 백엔드", link: "https://sprint.codeit.kr/track/backend-spring", dots: "🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 3일 2027", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 Spring 백엔드 부트캠프. AWS 활용 약 7개월 실시간 온라인 과정 (26.12.29~27.7.27), 자부담 60만원, 선착순 마감", fields: [Field.BACKEND, Field.CLOUD] },
    CODEIT_FULLSTACK: { name: "코드잇 스프린트 풀스택", link: "https://sprint.codeit.kr/track/fullstack", dots: "🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 3일 2027", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 풀스택 엔지니어 부트캠프. 클라우드 기반 풀스택 약 7개월 실시간 온라인 과정 (26.12.29~27.7.28)", fields: [Field.WEB, Field.BACKEND, Field.CLOUD] },
    CODEIT_AI: { name: "코드잇 스프린트 AI 엔지니어", link: "https://sprint.codeit.kr/track/ai", dots: "🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 3일 2027", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 AI 엔지니어 부트캠프. 자연어처리·컴퓨터비전 딥러닝 약 7개월 온라인 과정 (26.12.29~27.7.27)", fields: [Field.AI, Field.DL], banner: { image: "https://codeit-assets.codeit.com/admin/production/65e80af5ea17f569453d32a9/image/1715158863335/sp-main-image.png" } },
    CODEIT_PRODUCT_DESIGN: { name: "코드잇 스프린트 프로덕트 디자인", link: "https://sprint.codeit.kr/track/product-design", dots: "🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 3일 2027", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 프로덕트 디자인 부트캠프. 생성형 AI·데이터 활용 디자인/기획 약 7개월 과정 (26.12.29~27.7.26)", fields: [Field.DESIGN, Field.PM] },
    CODEIT_AI_APP: { name: "코드잇 스프린트 AI 서비스 개발자", link: "https://sprint.codeit.kr/admissions/793", dots: "🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 20일 2027", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 AI 서비스 개발자 부트캠프. Next.js·LLM·RAG 강남 온·오프라인 혼합 약 6개월 과정 (27.1.27~7.28)", fields: [Field.LLM, Field.WEB, Field.BACKEND] },
    CODEIT_LLM: { name: "코드잇 스프린트 LLM 엔지니어", link: "https://sprint.codeit.kr/admissions/826", dots: "🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 21일 2027", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 LLM 응용 엔지니어 부트캠프. 온·오프라인 혼합 약 6개월 과정 (27.1.28~7.29)", fields: [Field.LLM, Field.AI] },
    CODEIT_DATA_SCIENTIST: { name: "코드잇 스프린트 데이터 과학자", link: "https://sprint.codeit.kr/admissions/859", dots: "🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 27일 2027", activity: ["2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 데이터 과학자 부트캠프. AI 모델링·데이터 사이언스 약 6개월 혼합 과정 (27.2.3~7.30)", fields: [Field.ML, Field.DATA_ANALYSIS] },
    CODEIT_IT_FOUNDER: { name: "코드잇 스프린트 IT 서비스 창업", link: "https://sprint.codeit.kr/track/it-founder", dots: "🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "2월 4일 2027", activity: ["2월", "3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 1인 IT 서비스 창업 부트캠프. 생성형 AI 활용 사업 개발 온라인 과정 (27.2.11~8.26)", fields: [Field.PM] },

    // 기타 사설 부트캠프
    ELICE_AI_AGENT: { name: "엘리스트랙 AI 비즈니스 에이전트", link: "https://ai-campus.elice.page/home/ai-business-agent-track", dots: "🌕", icon: "🐰", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 28일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "엘리스트랙 AI 비즈니스 에이전트 트랙(서울 8기·부산 9기·춘천 10기). 약 4개월 반 오프라인 과정 (26.12.30~27.5.14), 자부담 0원", fields: [Field.AI, Field.LLM] },
    AIFFEL_AI_AGENT: { name: "아이펠 AI 에이전트", link: "https://aiffel.io/ai-agent", dots: "🌕", icon: "🧪", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "2월 10일 2027", activity: ["2월", "3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "모두의연구소 아이펠 AI 에이전트 5기. 가산 온·오프라인 병행 6개월 과정 (27.2.11~8.13), 자부담 0원", fields: [Field.AI, Field.LLM], banner: { image: "https://framerusercontent.com/assets/5dJFhTsNbElObs1MObhvFGz6Dc.png", position: "left center" } },
    AIFFEL_LLM: { name: "아이펠 LLM 엔지니어", link: "https://aiffel.io/llm-engr", dots: "🌕", icon: "🧪", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "3월 10일 2027", activity: ["3월", "4월", "5월", "6월", "7월", "8월", "9월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "모두의연구소 아이펠 LLM 엔지니어 과정. LLM 서비스 개발 약 6개월 혼합 과정 (27.3.11~9.3), 자부담 0원", fields: [Field.LLM], banner: { image: "https://framerusercontent.com/assets/OIjs5WF1ICscFpuWWNE7MJOidhA.png", position: "right center" } },
    PROGRAMMERS_DEVCOURSE_BE: { name: "프로그래머스 데브코스 백엔드", link: "https://school.programmers.co.kr/learn/courses/26360", dots: "🌕", icon: "💻", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "11월 18일 2026", activity: ["11월", "12월", "1월", "2월", "3월", "4월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "그렙 프로그래머스 데브코스 클라우드 기반 백엔드 15기. 온라인 약 5개월 과정 (26.11.20~27.4.30)", fields: [Field.BACKEND, Field.CLOUD] },

    // ── 2026-12-28 추가 전수조사 (부트텐트·고용24로 찾고 공식 페이지로 확인, 공식 날짜 없으면 "공고 확인") ──

    // 기업 연계 (한국전파진흥협회 DX캠퍼스 등)
    AWS_CLOUD_AI_ENGINEER: { name: "AWS Cloud AI Engineer School", link: "https://edu.rapa.or.kr/recruitment/29143", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "아마존 주관·한국전파진흥협회 운영 KDT AI 캠퍼스 AWS Cloud AI Engineer School 1기. 약 6.5개월(1,080시간) 가산 DX캠퍼스, 자부담 0원·훈련장려금 월 최대 80만원·AWS 크레딧·생성형 AI 툴 제공 (교육일정 추후 공지)", fields: [Field.AI, Field.ML, Field.CLOUD] },
    AWS_CLOUD_AI_BUILDERS: { name: "AWS Cloud AI Builders School", link: "https://edu.rapa.or.kr/recruitment/28942", dots: "🌕🌕", icon: "🛠️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "아마존 주관·한국전파진흥협회 운영 KDT AI 캠퍼스 AWS 기반 생성형 AI 서비스 개발 1기. 약 6.5개월(1,080시간) 가산 DX캠퍼스, 자부담 0원·훈련장려금 월 최대 80만원·AWS 멘토링 (교육일정 추후 공지)", fields: [Field.LLM, Field.AI, Field.CLOUD] },
    AWS_CLOUD_SCHOOL: { name: "AWS Cloud School (한국전파진흥협회)", link: "https://edu.rapa.or.kr/recruitment/1250", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "AWS·한국전파진흥협회 AWS Cloud School 13기(Infra Deep dive). 약 6.5개월 가산 DX캠퍼스 대면, 내일배움카드 무료·AWS 공인교육 7과정·SAA 응시료 지원·노트북 제공 (다음 기수 공고 확인, 지난 기수 13기 25.12.23~26.7.10)", fields: [Field.CLOUD] },
    AWS_AI_SCHOOL: { name: "AWS AI School (한국전파진흥협회)", link: "https://edu.rapa.or.kr/recruitment/18358", dots: "🌕🌕", icon: "🤖", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "AWS·한국전파진흥협회 AWS AI School 2기(AWS 기반 AI 플랫폼 개발자). 약 6.5개월 가산 DX캠퍼스, 내일배움카드 무료·AWS 공인교육·DVA 응시료 지원·노트북 제공 (다음 기수 공고 확인, 지난 기수 2기 25.12.23~26.7.10)", fields: [Field.AI, Field.ML, Field.CLOUD] },
    HYUNDAI_ROTEM_AI: { name: "현대로템 K-방산 AI모델 개발과정", link: "https://edu.rapa.or.kr/recruitment/1473", dots: "🌕🌕", icon: "🛡️", themeColor: "slate-500", recruitStart: "6월 16일 2026", recruitEnd: "8월 12일 2026", activity: ["8월", "9월", "10월", "11월", "12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "현대로템·한국전파진흥협회 K-방산 AI모델 개발과정 8기. 6개월(960시간) 강남 교육장, 전차 AI 모델 프로젝트·현대로템 재직자 멘토링·훈련장려금 월 30만원 수준 (26.08.12~27.02.17)", fields: [Field.AI, Field.ML, Field.DL] },
    HL_INTELLIGENT_VEHICLE: { name: "HL만도·HL클레무브 Intelligent Vehicle School", link: "https://edu.rapa.or.kr/recruitment/11015", dots: "🌕🌕", icon: "🚗", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "HL만도·HL클레무브·한국전파진흥협회 Intelligent Vehicle School 5기. 6개월 가산 DX캠퍼스, 임베디드·자율주행 SW, 우수 수료생 HL 특별채용 전형 (다음 기수 공고 확인, 지난 기수 5기 25.12.22~26.6.25)", fields: [Field.DEVELOPER] },
    LG_HELLOVISION_DATA: { name: "LG헬로비전 DATA School", link: "https://edu.rapa.or.kr/recruitment/2870", dots: "🌕🌕", icon: "📊", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "LG헬로비전·한국전파진흥협회 DATA School 6기. 6개월(1,000시간) 서초 교육장, 데이터 분석·ML·MLOps, 노트북 제공·LG헬로비전 지원 시 서류 가산점 (다음 기수 공고 확인, 지난 기수 6기 25.12.16~26.6.19)", fields: [Field.DATA_ANALYSIS, Field.ML] },
    WINS_CLOUD_SECURITY: { name: "WINS Cloud Security School", link: "https://edu.rapa.or.kr/recruitment/21659", dots: "🌕🌕", icon: "🔐", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "윈스·한국전파진흥협회 WINS Cloud Security School 3기. 6개월(1,000시간) 부산 센텀 교육장, 보안솔루션·취약점 분석·클라우드 보안, 수료생 채용연계 (26년 12월 개강 예정)", fields: [Field.CLOUD] },
    TELECHIPS_EMBEDDED: { name: "텔레칩스 차량용 반도체 임베디드 스쿨", link: "https://edu.rapa.or.kr/recruitment/1257", dots: "🌕🌕", icon: "🔌", themeColor: "slate-500", recruitStart: "11월 2일 2026", recruitEnd: "11월 30일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "텔레칩스·한국전파진흥협회 차량용 임베디드 SW 스쿨 6기. 6개월(1,000시간) 가산 DX캠퍼스, C·RTOS·임베디드 리눅스, 우수 수료생 텔레칩스 채용 연계 (26.12.14~27.06.17)", fields: [Field.DEVELOPER] },
    INTEL_AI_APP_SEOUL: { name: "인텔 인공지능 응용앱 크리에이터 (서울 경기대)", link: "https://edu.rapa.or.kr/recruitment/21103", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "인텔·한국전파진흥협회 인공지능 응용앱 크리에이터 양성과정 5기(경기대 서울캠퍼스). 약 6개월(944시간), 생성형 AI·CV·NLP·MLOps, 엔씨소프트 협업 프로젝트·노트북 대여 (다음 기수 공고 확인, 지난 기수 5기 25.12.29~26.7.1)", fields: [Field.AI, Field.LLM, Field.ML] },
    INTEL_AI_APP_GOYANG: { name: "인텔 인공지능 응용앱 크리에이터 (고양)", link: "https://edu.rapa.or.kr/recruitment/22790", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "인텔·한국전파진흥협회 인공지능 응용앱 크리에이터 양성과정 6기(고양 주엽). 약 6개월(944시간), 생성형 AI·CV·LLM 앱 개발, 엔씨소프트 협업 프로젝트·훈련장려금 (다음 기수 공고 확인, 지난 기수 6기 25.12.29~26.6.25)", fields: [Field.AI, Field.LLM, Field.ML] },
    INTEL_AI_APP_CHANGWON: { name: "인텔 인공지능 응용앱 크리에이터 (창원대)", link: "https://edu.rapa.or.kr/recruitment/24427", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "인텔·한국전파진흥협회 인공지능 응용앱 크리에이터 양성과정 8기(창원대). 약 6개월(944시간), 생성형 AI·CV·NLP·MLOps, 자부담 50만원·훈련장려금 월 최대 40만원 (다음 기수 공고 확인, 지난 기수 8기 26.7.1~26.12.23)", fields: [Field.AI, Field.LLM, Field.ML] },
    ROKEY_ROBOTICS_AI: { name: "두산로보틱스 ROKEY 부트캠프 (AI·로봇)", link: "https://dr-rokey.com/introduction", dots: "🌕🌕", icon: "🤖", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "두산로보틱스 ROKEY AI·로봇 엔지니어 양성 과정. 이론 4개월(온라인)+프로젝트 2개월(구로 교육장 대면), 협동로봇·ROS·비전 실습, 훈련장려금 지급 (기수별 일정은 공고 확인)", fields: [Field.AI, Field.ML, Field.DL] },
    HRI_AI_INSIGHT: { name: "현대그룹 HYUNDAI AI Insight Campus", link: "https://aicampus.hri.co.kr/", dots: "🌕🌕", icon: "🏢", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "현대그룹(현대경제연구원 운영) KDT AI 캠퍼스. 온디바이스 AI·AI 서비스 개발·AI 엔지니어·AI 데이터 분석 4개 과정, 교육비 무료·장학금 150만원·훈련장려금 월 최대 40만원 (26.12.28~27.8.11)", fields: [Field.AI, Field.DL, Field.DATA_ANALYSIS] },
    ACORN_HANWHA_ML: { name: "에이콘아카데미 한화에어로스페이스 AI 머신러닝 엔지니어", link: "https://aicampus-on.kr/", dots: "🌕🌕", icon: "✈️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "에이콘아카데미 홍대 KDT AI 캠퍼스, 한화에어로스페이스 연계 머신러닝 엔지니어·생성형 AI 서비스 개발 6개월 과정. 전액 무료", fields: [Field.ML, Field.AI, Field.LLM] },
    MEGAZONE_AI_SECURITY: { name: "메가존클라우드 AI 보안 엔지니어 부트캠프", link: "https://is.mbccomputer.co.kr/front/education/course/2206", dots: "🌕🌕", icon: "🛡️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 10일 2027", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "MBC아카데미컴퓨터학원 일산 KDT AI 캠퍼스, 메가존 그룹 취업 연계. 교육비 0원, 월 최대 40만원 훈련장려금, 6개월 (27.1.11 개강)", fields: [Field.CLOUD, Field.AI, Field.LLM] },
    NEOWIZ_K_GAME_ACADEMY: { name: "네오위즈 Advanced K-Game Academy", link: "https://ch.mbccomputer.co.kr/front/education/course/1585", dots: "🌕🌕", icon: "🎮", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 3일 2027", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "네오위즈·MBC아카데미(천호)가 운영하는 게임 기획·Unity 개발 정규 8~9개월 과정, 최대 100% 국비·네오위즈 현직자 멘토링·본사 방문 (27.01.04 개강)", fields: [Field.DEVELOPER] },
    MBC_STRAFFIC_MOBILITY: { name: "에스트래픽 스마트 모빌리티 DX Academy", link: "https://bs.mbccomputer.co.kr/front/education/course/1709", dots: "🌕", icon: "🚦", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 12일 2027", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "교통 솔루션 기업 에스트래픽·MBC아카데미 부산이 운영하는 스마트 모빌리티 AI·풀스택 개발 정규 6개월 과정, 최대 100% 국비·기업 멘토링·취업 우대 (27.01.13 개강)", fields: [Field.WEB, Field.BACKEND, Field.SPRING, Field.AI] },
    MCEA_NCAI_LLM: { name: "미래융합교육원 생성형 AI(LLM·RAG) 개발자 (NC AI)", link: "https://mcea.co.kr/133", dots: "🌕", icon: "🔮", themeColor: "slate-500", recruitStart: "11월 12일 2026", recruitEnd: "12월 29일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "대전 미래융합교육원 NC AI 맞춤형 AI 서비스 개발자 과정. 전액 국비, 월 최대 60만원, 1,040시간 (26.12.30~27.7.1)", fields: [Field.LLM, Field.AI, Field.BACKEND] },

    // 대학·공공
    KU_INISW: { name: "고려대 지능정보 SW 아카데미", link: "https://inisw.kr", dots: "🌕🌕", icon: "🐯", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 28일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "고려대 지능정보 SW아카데미(한국경제신문 등 공동)의 AI Agent 기반 지능형 머신러닝 엔지니어 9기. 교육비 무료, 월 40만원 훈련수당 (26.12.30~27.6.1)", fields: [Field.AI, Field.ML, Field.DL, Field.LLM] },
    KOPO_BUNDANG_AI_SW: { name: "한국폴리텍 하이테크 (분당 인공지능소프트웨어과)", link: "https://www.kopo.ac.kr/ctc/content.do?menu=5312", dots: "🌕🌕", icon: "🏫", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "한국폴리텍대학 분당융합기술교육원 2027 하이테크과정. 10개월(1월·3월 개강), Java·Python 기초·AI 에이전트·RAG·피지컬 AI, 교육비 전액 무료", fields: [Field.AI, Field.LLM, Field.BACKEND] },
    KOPO_HIGHTECH_IT: { name: "한국폴리텍 하이테크 (대전 클라우드보안·인공지능·게임AI)", link: "https://www.kopo.ac.kr/daejeon/content.do?menu=8383", dots: "🌕", icon: "🏫", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "한국폴리텍대학의 전문대졸 이상 대상 10개월 무료 직업교육 하이테크과정. 대전캠퍼스 클라우드보안과·인공지능과·게임AI콘텐츠학과 등 모집", fields: [Field.CLOUD, Field.AI, Field.DEVELOPER] },
    ICT_POLY_CLOUD_NETWORK: { name: "ICT폴리텍 클라우드 네트워크 시스템 관리자 과정", link: "https://hgft.ict.ac.kr/content/info06", dots: "🌕", icon: "🌐", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "3월 3일 2027", activity: ["3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "ICT폴리텍대학(경기 광주)의 클라우드·네트워크·보안 KDT 약 6개월 과정, 자부담 30만원·기숙사·식사 무료·병역 연기 가능 (27.03.04~27.08.25)", fields: [Field.CLOUD] },
    ICT_POLY_DB_AI: { name: "ICT폴리텍 AI 운영 DB 시스템 엔지니어 과정", link: "https://hgft.ict.ac.kr/content/info02", dots: "🌕", icon: "🗃️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "3월 7일 2027", activity: ["3월", "4월", "5월", "6월", "7월", "8월", "9월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "ICT폴리텍대학(경기 광주)의 네트워크·DB·OCI 클라우드 엔지니어 약 6개월 과정, 교육비·기숙사·식사 전액 무료·자격증 응시권 2회 (27.03.08~27.09.02)", fields: [Field.DATA_ENGINEERING, Field.CLOUD] },

    // 사설 부트캠프·학원
    ESTCAMP_IOS: { name: "이스트캠프 iOS 앱 개발 실전 과정", link: "https://estcamp.co.kr/", dots: "🌕🌕", icon: "🍎", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["12월", "1월", "2월", "3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "이스트소프트 이스트캠프의 SwiftUI·UIKit iOS 앱 개발 국비 과정. 월 최대 30만원 훈련장려금·스터디카페 지원 (26.12.29~27.5.18)", fields: [Field.IOS, Field.APP] },
    CODEIT_DATA_ANALYST: { name: "코드잇 스프린트 AI 활용 데이터 분석가", link: "https://sprint.codeit.kr/track/data", dots: "🌕", icon: "📊", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 28일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "코드잇 스프린트 AI 활용 데이터 분석가 부트캠프. 100% 실시간 온라인, 인턴십 100% 보장·맥북 대여·1:1 커리어 멘토링 (26.12.29~27.7.27)", fields: [Field.DATA_ANALYSIS, Field.AI] },
    AIFFEL_AI_DATA: { name: "아이펠 AI 데이터 인텔리전스", link: "https://aiffel.io/ai-data", dots: "🌕", icon: "📈", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "모두의연구소 아이펠 AI 데이터 인텔리전스 3기. 6개월 온라인 50%·오프라인 50%, 수강료 0원·훈련장려금 최대 240만원·Claude 팀 플랜 지원 (26.12.29~27.06.23)", fields: [Field.DATA_ANALYSIS, Field.AI, Field.ML] },
    PROGRAMMERS_DEVCOURSE_GENAI_BE: { name: "프로그래머스 데브코스 생성형 AI 활용 백엔드", link: "https://school.programmers.co.kr/learn/courses/26118", dots: "🌕", icon: "🧠", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "8월 20일 2026", activity: ["8월", "9월", "10월", "11월", "12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "그렙 프로그래머스 데브코스 생성형 AI 활용 백엔드 개발 9기. 100% 온라인 약 6개월, 자부담 최대 60만원·훈련장려금 최대 174만원 (26.08.26~27.02.26)", fields: [Field.BACKEND, Field.AI] },
    PROGRAMMERS_DEVCOURSE_SPRING_MSA: { name: "프로그래머스 데브코스 (심화) Spring AI·MSA 백엔드", link: "https://school.programmers.co.kr/learn/courses/26328", dots: "🌕", icon: "🌱", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 17일 2026", activity: ["12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "그렙 프로그래머스 데브코스 Spring AI와 MSA를 활용한 백엔드 단기심화 10기. 10주 온·오프 병행, 자부담 30만원(500만원 상당 국비) (26.12.21~27.02.24)", fields: [Field.SPRING, Field.BACKEND, Field.AI] },
    OZ_BX_DESIGN: { name: "오즈코딩스쿨 AI BX 프로덕트 디자이너 캠프", link: "https://ozcodingschool.com/ozcoding/bxdesigncamp/b", dots: "🌕", icon: "🎨", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 29일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "오즈코딩스쿨(넥스트러너스) AI BX 프로덕트 디자이너 캠프. 100% 온라인 풀타임, AI·BX·UX/UI 포트폴리오 3개, 자부담 50만원·훈련장려금 월 최대 90만원(자격별) (26.12.30~27.05.27)", fields: [Field.DESIGN, Field.UX] },
    OPENPATH_UXUI_PORTFOLIO: { name: "오픈패스 UX/UI 포트폴리오 과정", link: "https://openpath.kr/event/view/portfolio-2027-1", dots: "🌕", icon: "🎨", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 31일 2026", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "듀오톤 오픈패스의 8주 실무형 UX/UI 포트폴리오 과정(강남 오프라인 월·수·금), 내일배움카드 자부담 444,870원·듀오톤 인턴십 기회 (27.01.08~27.03.03)", fields: [Field.UX, Field.DESIGN] },
    HIMEDIA_IBM_AI_AGENT: { name: "하이미디어 IBM 클라우드네이티브 AI에이전트 부트캠프", link: "https://new.ai-kdt.co.kr/", dots: "🌕", icon: "🧠", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "하이미디어아카데미 종로의 IBM 커리큘럼(프론트·백엔드·DevOps·AI Agent) 7기 국비 과정. 자부담 0~60만원, 1,040시간 (26.12.29~27.7.7)", fields: [Field.WEB, Field.BACKEND, Field.CLOUD, Field.AI] },
    SIST_AI_CLOUD_BE: { name: "쌍용교육센터 생성형 AI 에이전트 클라우드 백엔드 부트캠프", link: "https://www.sist.co.kr/employment/gangnam/index.jsp", dots: "🌕", icon: "🖥️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "쌍용교육센터 강남의 Java·Spring·AWS·Docker/K8s·LLM 에이전트 백엔드 국비 과정. 자부담 40만원, 월별 개강 (1월반 27.1.19~27.7.2)", fields: [Field.BACKEND, Field.SPRING, Field.CLOUD, Field.AI] },
    MBC_ACADEMY_AIX: { name: "MBC아카데미 기업맞춤형 AI+X 융복합 인재 양성", link: "https://sr.mbccomputer.co.kr/front/education/course/1530", dots: "🌕", icon: "📺", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 11일 2027", activity: ["1월", "2월", "3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "MBC아카데미컴퓨터학원 신림의 KDT 4~5개월 과정. Python 데이터분석·ML/DL·RAG·LangChain·웹서비스, 최대 100% 지원 (27.1.12 개강)", fields: [Field.DATA_ANALYSIS, Field.AI, Field.LLM, Field.WEB] },
    MBC_UNITY_GAME: { name: "MBC아카데미 AI·유니티 게임제작 부트캠프", link: "https://ch.mbccomputer.co.kr/front/education/course/136", dots: "🌕", icon: "🕹️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 3일 2027", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "MBC아카데미 컴퓨터학원(천호)의 기업연계형 AI·유니티 게임 개발 정규 7개월 과정, 최대 100% 국비·협력 기업 취업 연계 (27.01.04 개강)", fields: [Field.DEVELOPER] },
    MBC_BUSAN_VR_GAME: { name: "MBC아카데미 부산 유니티 VR 게임개발자 과정", link: "https://bs.mbccomputer.co.kr/front/education/course/1741", dots: "🌕", icon: "🥽", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "1월 11일 2027", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "MBC아카데미 부산 캠퍼스의 기업주도형 유니티 게임·VR 개발 정규 6개월 과정, 최대 100% 국비·노트북 제공·협력 기업 취업 연계 (27.01.12 개강)", fields: [Field.DEVELOPER] },
    DWIT_AI_SECURITY: { name: "대우능력개발원 AI 기반 정보보안 전문가 과정", link: "https://www.dwit.ai.kr/bootcamps/ai-security", dots: "🌕", icon: "🛡️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 30일 2026", activity: ["12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "대우능력개발원(상봉)의 AI 기반 정보보안(보안) 전문가 6개월 국비 과정(910시간), 교육비 0~40만원·NVIDIA DGX 실습·300개 기업 채용 협약 (26.12.30 개강)", fields: [Field.DEVELOPER, Field.AI] },
};

// 부트캠프 진행 방식 (목록의 "방식" 칸)
const BootcampMode = {
    ONLINE: "온라인",
    OFFLINE: "오프라인",
    HYBRID: "온·오프라인"
};

// 부트캠프 혜택 태그 (공식 페이지에 적힌 것만 붙입니다)
const BootcampTag = {
    HIRING: "채용 연계",
    INTERN: "인턴십",
    STIPEND: "지원금",
    LAPTOP: "장비 지원",
    HOUSING: "숙식 제공",
    MENTORING: "현직자 멘토링",
    NON_MAJOR: "비전공 가능",
    CARD: "내일배움카드"
};

// 부트캠프별 진행 정보. 키는 Bootcamp의 키와 같아야 합니다. 공식 페이지에서 확인한 값만 넣고, 모르면 칸을 비웁니다.
// mode: BootcampMode, location: 교육 장소(시·구), hours: 요일·시간, eduStart/eduEnd: 교육 기간("YYYY-MM-DD"),
// duration: 총 기간(날짜를 모를 때), costText: 실제 부담 금액, tags: BootcampTag 목록
const BootcampInfo = {
    SSAFY_1: { mode: BootcampMode.OFFLINE, location: "서울·대전·광주·구미·부울경", duration: "12개월", costText: "무료", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    KAKAO_TECH_AI: { mode: BootcampMode.HYBRID, location: "경기 성남 판교", hours: "평일 09:00~18:00", eduStart: "2026-12-28", eduEnd: "2027-06-29", duration: "6개월", costText: "자부담 60만원", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    KRAFTON_JUNGLE_GAME: { mode: BootcampMode.OFFLINE, location: "경기 용인", eduStart: "2027-03-02", eduEnd: "2027-08-18", duration: "24주", costText: "자부담 60만원", tags: [BootcampTag.INTERN, BootcampTag.HOUSING, BootcampTag.MENTORING, BootcampTag.CARD] },
    LG_AIMERS: { mode: BootcampMode.HYBRID, eduStart: "2026-06-22", eduEnd: "2026-09-20", duration: "약 3개월 (9기 기준)", tags: [BootcampTag.HIRING, BootcampTag.NON_MAJOR] },
    WOORI_FISA: { mode: BootcampMode.OFFLINE, location: "서울 마포 상암", hours: "평일 09:00~18:00", duration: "984시간", costText: "자부담 50만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    ENCORE_AI_CAMPUS: { mode: BootcampMode.OFFLINE, duration: "6개월", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.NON_MAJOR] },
    SWM_SEOUL: { location: "서울 마포", duration: "약 8개월 (예비 2개월 + 본 연수 6개월)", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    YEARDREAM_SCHOOL: { mode: BootcampMode.ONLINE, duration: "기본 6개월 + 심화 3개월", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.NON_MAJOR] },
    SESAC: { mode: BootcampMode.OFFLINE, location: "서울 자치구별 캠퍼스", costText: "무료" },
    LIKELION_CLOUD: { mode: BootcampMode.ONLINE, hours: "평일 09:00~19:00", eduStart: "2026-12-29", eduEnd: "2027-05-28", duration: "880시간 (약 5개월)", costText: "교육비 최대 100% 지원 (자부담은 카드 유형별)", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    NBC_JAVA: { mode: BootcampMode.ONLINE, hours: "월~금 09:00~21:00", duration: "7주", tags: [BootcampTag.INTERN, BootcampTag.LAPTOP, BootcampTag.CARD] },
    CODEIT_FULLSTACK: { mode: BootcampMode.ONLINE, hours: "월~금 09:00~19:00", eduStart: "2026-12-29", eduEnd: "2027-07-28", duration: "7개월", costText: "자부담 60만원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    CODEIT_LLM: { mode: BootcampMode.HYBRID, location: "서울 강남", hours: "월~금 09:00~19:00 (오프라인 기간 10:00~19:00)", eduStart: "2027-01-28", eduEnd: "2027-07-29", duration: "6개월", costText: "자부담 0원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    AIFFEL_AI_AGENT: { mode: BootcampMode.HYBRID, location: "서울 금천 가산", hours: "평일 10:00~18:00", eduStart: "2027-02-11", eduEnd: "2027-08-13", duration: "6개월", costText: "자부담 0원", tags: [BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    AWS_CLOUD_AI_BUILDERS: { mode: BootcampMode.OFFLINE, location: "서울 금천 가산", duration: "1,080시간 (약 6.5개월)", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    HL_INTELLIGENT_VEHICLE: { mode: BootcampMode.OFFLINE, location: "서울 금천 가산", hours: "1일 7시간 (요일 미기재)", eduStart: "2025-12-23", eduEnd: "2026-06-25", duration: "6개월", tags: [BootcampTag.HIRING, BootcampTag.MENTORING, BootcampTag.CARD] },
    INTEL_AI_APP_SEOUL: { mode: BootcampMode.OFFLINE, location: "서울 서대문", hours: "1일 8시간 (요일 미기재)", eduStart: "2025-12-29", eduEnd: "2026-07-01", duration: "944시간 (118일)", costText: "자부담 0원 (첫 수강 기준)", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    HRI_AI_INSIGHT: { mode: BootcampMode.HYBRID, location: "서울 금천 가산·동대문", hours: "평일 09:00~18:00", eduStart: "2026-12-28", eduEnd: "2027-08-11", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    MBC_STRAFFIC_MOBILITY: { location: "부산 부산진", hours: "월~금 09:30~18:00", eduStart: "2027-01-13", duration: "6개월", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.MENTORING] },
    KOPO_HIGHTECH_IT: { location: "대전 동구", duration: "10개월", costText: "무료" },
    CODEIT_DATA_ANALYST: { mode: BootcampMode.ONLINE, hours: "월~금 09:00~19:00", eduStart: "2026-12-29", eduEnd: "2027-07-27", duration: "30주", costText: "자부담 60만원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    OZ_BX_DESIGN: { mode: BootcampMode.ONLINE, hours: "월~금 10:00~19:00", eduStart: "2026-12-30", eduEnd: "2027-05-27", duration: "20주", costText: "자부담 50만원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    MBC_ACADEMY_AIX: { location: "서울 관악 신림", hours: "월~금 09:30~18:10", eduStart: "2027-01-12", duration: "4~5개월", tags: [BootcampTag.HIRING, BootcampTag.STIPEND] },
    SSAFY_2: { duration: "12개월", costText: "무료", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.NON_MAJOR] },
    KAKAO_TECH_CLOUD: { mode: BootcampMode.HYBRID, location: "경기 성남 판교", hours: "평일 09:00~18:00", eduStart: "2026-12-28", eduEnd: "2027-06-29", duration: "약 6개월", costText: "자부담 60만원", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    SOFTEER: { mode: BootcampMode.OFFLINE, location: "서울 강남 (학동역)", hours: "평일 전일제 (시간 미기재)", eduStart: "2026-12-28", eduEnd: "2027-02-26", duration: "8주", costText: "무료", tags: [BootcampTag.HIRING, BootcampTag.LAPTOP, BootcampTag.NON_MAJOR] },
    KT_AIVLE_1: { mode: BootcampMode.OFFLINE, location: "전국 5개 KT 거점", duration: "6개월", tags: [BootcampTag.MENTORING] },
    KT_CLOUD_TECH_UP: { mode: BootcampMode.ONLINE, hours: "평일 09:00~18:00", eduStart: "2026-12-31", eduEnd: "2027-07-13", duration: "약 7개월", costText: "자부담 60만원", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    HANWHA_VEDA: { mode: BootcampMode.OFFLINE, location: "서울 강남", hours: "평일 09:00~17:00 (프로젝트 기간 09:00~18:00)", eduStart: "2026-03-23", eduEnd: "2026-08-28", duration: "약 5개월 (810시간)", costText: "자부담 50만원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    POSCO_AI_BIGDATA: { mode: BootcampMode.HYBRID, duration: "12주", costText: "무료", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.HOUSING] },
    SWM_BUSAN: { location: "부산 부산진구", duration: "약 8개월 (예비 2개월 + 본 연수 6개월)", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    WHITEHAT_SCHOOL: { mode: BootcampMode.HYBRID, duration: "약 6개월", tags: [BootcampTag.MENTORING] },
    SESAC_AI_PLUS: { location: "서울 (마포·중구·종로·동작·서대문)", costText: "무료" },
    LIKELION_AI: { mode: BootcampMode.OFFLINE, location: "서울 중구 (동대문)", hours: "평일 09:30~19:00", eduStart: "2026-12-23", eduEnd: "2027-02-25", duration: "10주 (343시간)", costText: "최대 0원 (국비 최대 100%)", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    NBC_PM: { mode: BootcampMode.ONLINE, hours: "평일 09:00~21:00", eduStart: "2026-12-28", eduEnd: "2027-06-10", duration: "약 5개월", costText: "자부담 60만원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.CARD] },
    CODEIT_AI: { mode: BootcampMode.ONLINE, hours: "평일 09:00~19:00", eduStart: "2026-12-29", eduEnd: "2027-07-27", duration: "약 7개월", costText: "자부담 60만원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    CODEIT_DATA_SCIENTIST: { mode: BootcampMode.HYBRID, location: "서울 강남", hours: "평일 09:00~19:00 (오프라인 기간 10:00~19:00)", eduStart: "2027-02-03", eduEnd: "2027-07-30", duration: "약 6개월", costText: "자부담 0원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    AIFFEL_LLM: { mode: BootcampMode.HYBRID, location: "서울 금천 (가산디지털단지)", hours: "평일 10:00~18:00", eduStart: "2027-03-11", eduEnd: "2027-09-03", duration: "약 6개월", costText: "자부담 0원", tags: [BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    AWS_CLOUD_SCHOOL: { mode: BootcampMode.OFFLINE, location: "서울 금천 (가산)", hours: "1일 8시간 (요일·시각 미기재)", eduStart: "2025-12-23", eduEnd: "2026-07-10", duration: "6.5개월 (1,050시간)", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    LG_HELLOVISION_DATA: { mode: BootcampMode.OFFLINE, location: "서울 서초", hours: "1일 8시간 (요일·시각 미기재)", eduStart: "2025-12-16", eduEnd: "2026-06-19", duration: "6개월 (1,000시간)", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    INTEL_AI_APP_GOYANG: { mode: BootcampMode.OFFLINE, location: "경기 고양 (주엽)", hours: "1일 8시간 (요일·시각 미기재)", eduStart: "2025-12-29", eduEnd: "2026-06-25", duration: "약 6개월 (944시간)", costText: "자부담 0원 (첫 수강 전액 지원)", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    ACORN_HANWHA_ML: { mode: BootcampMode.OFFLINE, location: "서울 마포 (홍대입구)", hours: "평일 09:00~18:00", duration: "6개월", costText: "무료", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    MCEA_NCAI_LLM: { mode: BootcampMode.OFFLINE, location: "대전 서구", hours: "09:00~18:00 (요일 미기재)", eduStart: "2026-12-30", eduEnd: "2027-07-01", duration: "약 6개월 (1,040시간)", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.HOUSING, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    ICT_POLY_CLOUD_NETWORK: { mode: BootcampMode.OFFLINE, location: "경기 광주", eduStart: "2027-03-04", eduEnd: "2027-08-25", duration: "6개월 (800시간)", costText: "자부담 30만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.HOUSING, BootcampTag.NON_MAJOR] },
    AIFFEL_AI_DATA: { mode: BootcampMode.HYBRID, location: "서울 서남권", hours: "평일 10:00~18:00", eduStart: "2026-12-29", eduEnd: "2027-06-23", duration: "6개월", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    OPENPATH_UXUI_PORTFOLIO: { mode: BootcampMode.OFFLINE, location: "서울 강남", hours: "월·수·금 10:00~19:00", eduStart: "2027-01-08", eduEnd: "2027-03-03", duration: "8주", costText: "자부담 444,870원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    MBC_UNITY_GAME: { mode: BootcampMode.OFFLINE, location: "서울 강동 (천호)", hours: "평일 09:00~19:10", eduStart: "2027-01-04", duration: "7개월", costText: "최대 0원 (국비 최대 100%)", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    WOOWACOURSE: { mode: BootcampMode.OFFLINE, location: "경기 성남 판교", hours: "평일 10:00~18:00", duration: "약 10개월", costText: "무료", tags: [BootcampTag.NON_MAJOR] },
    APPLE_ACADEMY: { mode: BootcampMode.OFFLINE, location: "경북 포항", hours: "평일 4시간 (오전/오후 랜덤 배정)", eduStart: "2027-03-08", duration: "9개월", costText: "무료", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING] },
    SK_AIGEN: { duration: "약 22개월", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    KT_AIVLE_2: { mode: BootcampMode.OFFLINE, location: "전국 5개 KT 거점", duration: "6개월", tags: [BootcampTag.MENTORING] },
    SKT_FLY_AI: { mode: BootcampMode.OFFLINE, duration: "약 10주 (420시간)", tags: [BootcampTag.HIRING, BootcampTag.MENTORING] },
    LIG_EMBEDDED_SW: { duration: "약 6개월", tags: [BootcampTag.HIRING] },
    WOORI_WON_IT: { mode: BootcampMode.OFFLINE, location: "서울 마포", hours: "평일 09:00~18:00", eduStart: "2026-08-25", eduEnd: "2026-12-11", duration: "600시간 (약 4개월)", costText: "무료", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    GYEONGSAN_42: { mode: BootcampMode.OFFLINE, location: "경북 경산", hours: "24시간 자율 (연중무휴 캠퍼스)", duration: "라피신 4주 + 본과정 최대 24개월", costText: "무료", tags: [BootcampTag.STIPEND, BootcampTag.NON_MAJOR] },
    KISA_BOB: { mode: BootcampMode.OFFLINE, duration: "약 8개월 (7월~이듬해 2월)", tags: [BootcampTag.MENTORING] },
    SNU_KDT_FINTECH: { mode: BootcampMode.OFFLINE, location: "서울 관악", hours: "풀타임 (시간 미표기)", eduStart: "2026-12-30", eduEnd: "2027-08-19", duration: "7개월", costText: "자부담 60만원", tags: [BootcampTag.CARD] },
    LIKELION_HDC_AIOT: { mode: BootcampMode.OFFLINE, location: "서울 강남", hours: "평일 09:30~18:30", eduStart: "2026-12-28", eduEnd: "2027-07-02", duration: "약 6개월 (960시간)", costText: "자부담 50만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    NBC_MARKETER: { mode: BootcampMode.ONLINE, hours: "평일 09:00~21:00", eduStart: "2026-12-28", eduEnd: "2027-06-10", duration: "약 21주", costText: "자부담 60만원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.CARD] },
    CODEIT_PRODUCT_DESIGN: { mode: BootcampMode.ONLINE, hours: "평일 09:00~19:00", eduStart: "2026-12-29", eduEnd: "2027-07-26", duration: "약 30주", costText: "자부담 60만원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    CODEIT_IT_FOUNDER: { mode: BootcampMode.ONLINE, hours: "평일 09:00~19:00", eduStart: "2027-02-11", eduEnd: "2027-08-26", duration: "약 6개월", costText: "자부담 60만원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.CARD] },
    PROGRAMMERS_DEVCOURSE_BE: { mode: BootcampMode.ONLINE, hours: "09:00~18:00 (실시간)", eduStart: "2026-11-20", eduEnd: "2027-04-30", duration: "약 5개월", costText: "자부담 50만원", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    AWS_AI_SCHOOL: { mode: BootcampMode.OFFLINE, location: "서울 금천 (가산)", hours: "1일 8시간", eduStart: "2025-12-23", eduEnd: "2026-07-10", duration: "6.5개월 (1,040시간)", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    WINS_CLOUD_SECURITY: { mode: BootcampMode.OFFLINE, location: "부산 해운대 (센텀)", hours: "1일 8시간 (공휴일·일부 주말 제외)", duration: "6개월 (1,000시간)", costText: "자부담 60만원", tags: [BootcampTag.HIRING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    INTEL_AI_APP_CHANGWON: { mode: BootcampMode.OFFLINE, location: "경남 창원", hours: "1일 8시간", eduStart: "2026-07-01", eduEnd: "2026-12-23", duration: "약 6개월 (944시간)", costText: "자부담 50만원", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    MEGAZONE_AI_SECURITY: { location: "경기 고양 (일산)", hours: "평일 09:00~18:00", eduStart: "2027-01-11", duration: "6개월", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.NON_MAJOR] },
    KU_INISW: { mode: BootcampMode.OFFLINE, location: "서울 성북 (고려대 안암)", hours: "평일 09:00~18:00", eduStart: "2026-12-30", eduEnd: "2027-06-01", duration: "약 5개월 (800시간)", costText: "무료", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.CARD] },
    ICT_POLY_DB_AI: { location: "경기 광주", eduStart: "2027-03-08", eduEnd: "2027-09-02", duration: "6개월 (960시간)", costText: "무료", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.HOUSING, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    PROGRAMMERS_DEVCOURSE_GENAI_BE: { mode: BootcampMode.ONLINE, hours: "09:00~18:00", eduStart: "2026-08-26", eduEnd: "2027-02-26", duration: "약 6개월", costText: "자부담 최대 60만원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    HIMEDIA_IBM_AI_AGENT: { mode: BootcampMode.OFFLINE, location: "서울 종로", hours: "평일 09:30~18:30", eduStart: "2026-12-29", eduEnd: "2027-07-07", duration: "1,040시간 (130일)", costText: "자부담 0~60만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    MBC_BUSAN_VR_GAME: { mode: BootcampMode.HYBRID, location: "부산 부산진 (부전동)", hours: "평일 09:30~18:10", eduStart: "2027-01-12", duration: "6개월", costText: "자부담 0원~ (최대 100% 국비)", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.NON_MAJOR] },
    KAKAO_TECH_FULLSTACK: { mode: BootcampMode.HYBRID, location: "성남 판교", hours: "평일 09:00~18:00", eduStart: "2026-12-28", eduEnd: "2027-06-29", duration: "6개월", costText: "자부담 60만원", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    KRAFTON_JUNGLE: { mode: BootcampMode.OFFLINE, location: "경기 용인", eduStart: "2027-02-22", eduEnd: "2027-08-06", duration: "약 22주", costText: "자부담 50만원", tags: [BootcampTag.INTERN, BootcampTag.HOUSING, BootcampTag.MENTORING, BootcampTag.CARD] },
    SK_SKALA: { mode: BootcampMode.OFFLINE, location: "판교·광주·울산", hours: "평일 09:00~18:00", duration: "약 5개월", costText: "교육비 전액 지원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.HOUSING, BootcampTag.MENTORING] },
    HYUNDAI_AUTOEVER: { mode: BootcampMode.OFFLINE, location: "서울 가산", eduStart: "2026-12-30", eduEnd: "2027-07-05", duration: "6개월(1,000시간)", costText: "자부담 60만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    SAP_CODE: { duration: "약 9개월", tags: [BootcampTag.HIRING] },
    SK_SHIELDUS_ROOKIES: { mode: BootcampMode.HYBRID, location: "서울 중구", hours: "평일 09:00~18:00", eduStart: "2026-12-29", eduEnd: "2027-06-30", duration: "약 6개월(960시간)", costText: "자부담 50만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    CODYSSEY: { location: "서울 강남", tags: [BootcampTag.STIPEND] },
    KSHIELD_JUNIOR: { mode: BootcampMode.HYBRID, duration: "380시간 (온라인 80 + 오프라인 300)", tags: [BootcampTag.INTERN] },
    LIKELION_BE_JAVA: { mode: BootcampMode.ONLINE, hours: "평일 하루 약 9시간", eduStart: "2026-12-22", eduEnd: "2027-06-10", duration: "약 6개월", costText: "내일배움카드 유형별 상이 (최대 100% 지원)", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.CARD] },
    NBC_BACKEND: { mode: BootcampMode.ONLINE, hours: "평일 09:00~21:00", eduStart: "2026-12-30", eduEnd: "2027-07-01", duration: "약 6개월", costText: "자부담 60만원", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.CARD] },
    CODEIT_SPRING: { mode: BootcampMode.ONLINE, hours: "평일 09:00~19:00", eduStart: "2026-12-29", eduEnd: "2027-07-27", duration: "약 7개월", costText: "자부담 60만원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    CODEIT_AI_APP: { mode: BootcampMode.HYBRID, location: "서울 강남", hours: "평일 09:00~19:00 (오프라인 기간 10:00~19:00)", eduStart: "2027-01-27", eduEnd: "2027-07-28", duration: "약 6개월", costText: "자부담 0원", tags: [BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    ELICE_AI_AGENT: { mode: BootcampMode.HYBRID, location: "서울 강남·부산 동구·춘천", hours: "평일 10:00~18:00", eduStart: "2026-12-30", eduEnd: "2027-05-14", duration: "약 4.5개월(647시간)", costText: "자부담 0원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    AWS_CLOUD_AI_ENGINEER: { mode: BootcampMode.OFFLINE, location: "서울 가산", duration: "약 6.5개월(1,080시간)", costText: "자부담 0원", tags: [BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    HYUNDAI_ROTEM_AI: { mode: BootcampMode.OFFLINE, location: "서울 강남", eduStart: "2026-08-12", eduEnd: "2027-02-17", duration: "6개월(960시간)", tags: [BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.CARD] },
    TELECHIPS_EMBEDDED: { mode: BootcampMode.OFFLINE, location: "서울 가산", hours: "하루 8시간", eduStart: "2026-12-14", eduEnd: "2027-06-17", duration: "6개월(1,000시간)", costText: "자부담 60만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.CARD] },
    ROKEY_ROBOTICS_AI: { mode: BootcampMode.HYBRID, location: "서울 구로", hours: "09:30~16:30 (또는 18:30)", duration: "6개월", costText: "국비 지원 (금액 미명시)", tags: [BootcampTag.HIRING, BootcampTag.INTERN, BootcampTag.STIPEND, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    NEOWIZ_K_GAME_ACADEMY: { location: "서울 강동 (천호)", hours: "평일 09:30~18:00", eduStart: "2027-01-04", duration: "8~9개월", costText: "최대 100% 국비 지원 (구직자 최대 수강료 0원)", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR] },
    KOPO_BUNDANG_AI_SW: { location: "성남 분당", duration: "10개월", costText: "무료", tags: [BootcampTag.NON_MAJOR] },
    ESTCAMP_IOS: { mode: BootcampMode.ONLINE, hours: "평일 09:00~18:00", eduStart: "2026-12-29", eduEnd: "2027-05-18", duration: "4.5개월", tags: [BootcampTag.STIPEND] },
    PROGRAMMERS_DEVCOURSE_SPRING_MSA: { mode: BootcampMode.HYBRID, location: "서울 서초", hours: "09:00~18:00", eduStart: "2026-12-21", eduEnd: "2027-02-24", duration: "10주", costText: "자부담 30만원", tags: [BootcampTag.STIPEND, BootcampTag.LAPTOP, BootcampTag.MENTORING, BootcampTag.CARD] },
    SIST_AI_CLOUD_BE: { mode: BootcampMode.OFFLINE, location: "서울 강남", hours: "09:00~18:00", eduStart: "2027-01-19", eduEnd: "2027-07-02", duration: "약 5.5개월(896시간)", costText: "자부담 40만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
    DWIT_AI_SECURITY: { mode: BootcampMode.OFFLINE, location: "서울 중랑 (상봉)", hours: "평일 09:00~17:30", eduStart: "2026-12-30", duration: "6개월(910시간)", costText: "자부담 0~40만원", tags: [BootcampTag.HIRING, BootcampTag.STIPEND, BootcampTag.MENTORING, BootcampTag.NON_MAJOR, BootcampTag.CARD] },
};


const HackathonPrize = {
    PRIZE: "상금",
    RECRUITMENT: "채용우대",
    RESEARCH: "연구지원",
    CERTIFICATE: "수료증"
};

// 대회 진행 방식 (확인된 대회만 표시. 비어 있으면 필터에서 빠짐)
const HackathonMode = {
    ONLINE: "온라인",
    OFFLINE: "오프라인",
    HYBRID: "온·오프라인",
};

const Hackathon = {
    SWIFT_CHALLENGE: { name: "Apple Swift Student Challenge", link: "https://developer.apple.com/swift-student-challenge/", dots: "🌕🌕🌕", icon: "🍎", themeColor: "slate-500", recruitStart: "2월 8일 2027", recruitEnd: "3월 1일 2027 16:59", activity: ["2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.CERTIFICATE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "Apple 주관 학생 개발자 대회. 어떤 Apple 플랫폼용 앱이든 혼자 만들어 제출, 수상자 전원 Apple Developer Program 1년 멤버십, 한국 시각 3/1 16:59 마감", fields: [Field.IOS], addedAt: "2026-02-17" },
    SCPC: { name: "Samsung SCPC", link: "https://research.samsung.com/scpc", dots: "🌕🌕🌕", icon: "💙", themeColor: "slate-500", recruitStart: "6월 11일 2026", recruitEnd: "7월 5일 2026", activity: ["6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "약 1억원", mode: HackathonMode.HYBRID, description: "삼성전자 주관 프로그래밍 경진대회. AI/알고리즘 트랙 분리, 총상금 약 1억원, 삼성 채용 우대", fields: [Field.AI, Field.BACKEND], addedAt: "2026-02-17" },
    SKT_FELLOWSHIP: { name: "SKT AI Fellowship", link: "https://devocean.sk.com/community/aiFellowshipRecruitment.do", dots: "🌕🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "4월 15일 2026", recruitEnd: "5월 15일 2026", activity: ["4월", "5월", "6월", "7월", "8월", "9월", "10월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.RESEARCH], prizeAmount: "", description: "SKT 주관 AI 연구 지원 프로그램. 팀당 연구지원금 600만원 + 멘토링 제공", fields: [Field.AI], addedAt: "2026-02-17" },
    SHAKE: { name: "shake!", link: "https://shake.codes/", dots: "🌕🌕", icon: "🤝", themeColor: "slate-500", recruitStart: "5월 23일 2026", recruitEnd: "11월 15일 2026", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "300만원", mode: HackathonMode.OFFLINE, description: "경인지역 7개 대학 연합 알고리즘 대회. 학교별 선발전 후 본선 2027년 1월 9일(아주대)", fields: [Field.BACKEND], addedAt: "2026-02-17" },
    ASCII_THON: { name: "ASCII-THON", link: "https://www.asciithon.dev/", dots: "🌕", icon: "💻", themeColor: "slate-500", recruitStart: "1월 7일 2026", recruitEnd: "1월 23일 2026", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "1,100만원", mode: HackathonMode.OFFLINE, description: "아주대 주관 수도권 대학 연합 해커톤. 무박 2일(1/30~31) 진행", fields: [Field.WEB, Field.BACKEND, Field.APP], addedAt: "2026-02-17" },
    GOORMTHON_SPRING: { name: "9oormthon in JEJU (spring)", link: "https://9oormthon.goorm.io/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "1월 24일 2025", recruitEnd: "2월 5일 2025", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "구름(goorm) 주관 제주도 3박 4일 해커톤. 프론트엔드, 백엔드, 디자인, 기획 분야 참가 가능", fields: [Field.WEB, Field.BACKEND, Field.DESIGN, Field.PM], addedAt: "2026-02-24" },
    GOORMTHON_SUMMER: { name: "9oormthon in JEJU (summer)", link: "https://9oormthon.goorm.io/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "7월 6일 2026", recruitEnd: "7월 19일 2026", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.CERTIFICATE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "[행사 취소] 구름(goorm) 주관 제주도 3박 4일 해커톤 18기. 모집 후 운영상 사정으로 행사가 취소됨", fields: [Field.WEB, Field.BACKEND, Field.DESIGN, Field.PM], addedAt: "2026-02-24" },
    GOORMTHON_FALL: { name: "9oormthon in JEJU (fall)", link: "https://9oormthon.goorm.io/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "8월 26일 2025", recruitEnd: "9월 8일 2025", activity: ["8월", "9월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "구름(goorm) 주관 제주도 3박 4일 해커톤. 프론트엔드, 백엔드, 디자인, 기획 분야 참가 가능", fields: [Field.WEB, Field.BACKEND, Field.DESIGN, Field.PM], addedAt: "2026-02-24" },
    GOORMTHON_WINTER: { name: "9oormthon in JEJU (winter)", link: "https://9oormthon.goorm.io/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "11월 4일 2025", recruitEnd: "11월 17일 2025", activity: ["11월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "구름(goorm) 주관 제주도 3박 4일 해커톤. 프론트엔드, 백엔드, 디자인, 기획 분야 참가 가능", fields: [Field.WEB, Field.BACKEND, Field.DESIGN, Field.PM], addedAt: "2026-02-24" },
    ZERO100_BUILDERTHON: { name: "Zero100 글로벌 바이브코딩 빌더톤 in 서울", link: "https://luma.com/pb000fua", dots: "🌕", icon: "👩‍💻", themeColor: "slate-500", recruitStart: "3월 7일 2026", recruitEnd: "3월 19일 2026", activity: ["3월", "4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.HYBRID, description: "Women in Vibe Coding 주관 온·오프라인(서울) 바이브코딩 빌더톤", fields: [Field.AI, Field.WEB], addedAt: "2026-03-23" },
    DDALKKAKTON: { name: "딸깍톤", link: "https://ttalkkakthon.vibecodingclub.kr/", dots: "🌕", icon: "🎉", themeColor: "slate-500", recruitStart: "3월 14일 2026", recruitEnd: "3월 20일 2026", activity: ["3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "바이브 코딩 클럽 주관 해커톤. 만우절에 진심인 개발자들의 축제, 숭실대 오프라인 진행", fields: [Field.AI], addedAt: "2026-03-23" },
    AGENT_HACKATHON: { name: "비즈니스 리더를 위한 Agent Hackathon", link: "https://events.teams.microsoft.com/event/b1532464-68b5-4997-825d-bc3430d621a3@97f42f55-f1db-4804-b1eb-08db083efd4f", dots: "🌕", icon: "🤖", themeColor: "slate-500", recruitStart: "3월 19일 2026", recruitEnd: "3월 26일 2026", activity: ["3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "메가존클라우드 주관 오프라인(양재 엘타워) AI 에이전트 해커톤. 3월 27일 하루 동안 GitHub Copilot·Microsoft AI Foundry로 프로토타입 제작, 우승팀 AI 구축 인건비 500만원 지원", fields: [Field.AI], addedAt: "2026-03-23" },
    RALPHTHON: { name: "Ralphthon @SF", link: "https://luma.com/kxoq82yq", dots: "🌕", icon: "🌉", themeColor: "slate-500", recruitStart: "3월 14일 2026", recruitEnd: "3월 29일 2026", activity: ["3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "Team Attention 주관, OpenAI 후원 샌프란시스코 오프라인 해커톤. 현금 상금이 아닌 API 크레딧·ChatGPT Pro 시상", fields: [Field.AI], addedAt: "2026-03-23" },
    VIBE_CODING_CONTEST: { name: "바이브코딩 공모전", link: "http://koreaitac.com/2025/landing/vibe_coding.asp", dots: "🌕", icon: "🎵", themeColor: "slate-500", recruitStart: "3월 16일 2026", recruitEnd: "4월 3일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "600만원", mode: HackathonMode.ONLINE, description: "코리아교육그룹 주최 온라인 바이브코딩 공모전. 주제는 AI 활용 차세대 교육 솔루션, 총상금 600만원", fields: [Field.AI, Field.WEB], addedAt: "2026-03-23" },
    SNOWFLAKE_HACKATHON: { name: "Snowflake AI & DATA Hackathon 2026", link: "https://www.snowflake.com/snowflake-hackathon-2026-korea/", dots: "🌕", icon: "❄️", themeColor: "slate-500", recruitStart: "3월 17일 2026", recruitEnd: "4월 5일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.HYBRID, description: "Snowflake 주관 AI·데이터 해커톤. 온라인 제출 후 서울 강남에서 오프라인 본선, MacBook 등 상품 시상", fields: [Field.AI], addedAt: "2026-03-23" },
    LABOR_DATA_AI_CONTEST: { name: "제5회 고용노동 공공데이터·AI 활용 공모전", link: "https://www.2026datacontest.co.kr/", dots: "🌕", icon: "📊", themeColor: "slate-500", recruitStart: "3월 16일 2026", recruitEnd: "5월 14일 2026 16:00", activity: ["3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,800만원", description: "고용노동부 주최, 한국장애인고용공단·한국고용정보원 주관 공공데이터·AI 활용 공모전", fields: [Field.AI, Field.DATA_ANALYSIS], addedAt: "2026-03-23" },
    HRD_AI_CHALLENGE: { name: "2026 HRD 미래산업 인재혁신 박람회 미래혁신 아이디어 챌린지", link: "https://onoffmix.com/event/340393", dots: "🌕", icon: "💡", themeColor: "slate-500", recruitStart: "3월 30일 2026", recruitEnd: "4월 26일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "900만원", mode: HackathonMode.HYBRID, description: "고용노동부·한국산업인력공단 주최 미래혁신 아이디어 챌린지. AI 아이디어(대학생)·AI 업무혁신(재직자) 등 3개 부문, 온라인 발표평가 후 6월 16일 부산 벡스코 박람회에서 시상, 총상금 900만원", fields: [Field.AI], addedAt: "2026-04-29" },
    CMUX_AIM_HACKATHON: { name: "CMUX x AIM 해커톤", link: "https://luma.com/zun4wf73", dots: "🌕", icon: "🎯", themeColor: "slate-500", recruitStart: "4월 14일 2026", recruitEnd: "4월 26일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "600만원", mode: HackathonMode.OFFLINE, description: "AI Nexus 주최, Manaflow(cmux)·AIM Intelligence 공동 주관 오프라인(서울 강남) AI 해커톤", fields: [Field.AI], addedAt: "2026-04-29" },
    CLAUDE_CODE_HACKATHON: { name: "Built with Opus 4.7: a Claude Code hackathon", link: "https://cerebralvalley.ai/e/built-with-4-7-hackathon", dots: "🌕", icon: "🤖", themeColor: "slate-500", recruitStart: "4월 18일 2026", recruitEnd: "4월 19일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.ONLINE, description: "Cerebral Valley & Anthropic 주관 온라인 Claude Code 해커톤(4/21~4/27). 현금 상금이 아닌 총 $100,000 상당 Claude API 크레딧 시상", fields: [Field.AI], addedAt: "2026-04-29" },
    AI_EDUTHON: { name: "전국민 AI 경진대회 - AI 에듀톤", link: "https://aichallenge4all.or.kr/competitions/ai-education", dots: "🌕", icon: "🇰🇷", themeColor: "slate-500", recruitStart: "5월 1일 2026", recruitEnd: "5월 31일 2026", activity: ["5월", "6월", "7월", "10월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "1,700만원", mode: HackathonMode.OFFLINE, description: "과학기술정보통신부 주최 전국민 AI 경진대회의 예비교원(학부생) 트랙. 5월 모집, AI 활용 수업계획서·지도안 개발과 모의 수업 시연, 총상금 1,700만원", fields: [Field.AI], addedAt: "2026-04-29" },
    TOUR_DATA_CONTEST: { name: "2026 관광데이터 활용 공모전 (웹·앱 개발 부문)", link: "https://api.visitkorea.or.kr/#/cntSearchDetail?no=1", dots: "🌕", icon: "🗺️", themeColor: "slate-500", recruitStart: "3월 30일 2026", recruitEnd: "5월 6일 2026 16:00", activity: ["4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "4,250만원", mode: HackathonMode.ONLINE, description: "한국관광공사 주관 온라인 관광데이터 활용 공모전", fields: [Field.DATA_ANALYSIS], addedAt: "2026-04-29" },
    ICT_WOMEN_LEADER: { name: "2026 차세대 ICT여성리더 육성 협업 프로젝트", link: "https://kibwa.org/notice/aaiprl3u0fi", dots: "🌕", icon: "👩", themeColor: "slate-500", recruitStart: "4월 8일 2026", recruitEnd: "6월 10일 2026 14:00", activity: ["4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.RESEARCH], prizeAmount: "", description: "과학기술정보통신부 주최, 정보통신산업진흥원·한국IT여성기업인협회 주관 협업 프로젝트 지원사업. 4개 팀에 시제품 제작비를 프로젝트별 500만원 이내(총 2,000만원) 지원", fields: [Field.DEVELOPER], addedAt: "2026-04-29" },
    BUILD_WITH_AI_DAEJEON: { name: "Build with AI Hackathon 2026 in Daejeon", link: "https://ticketa.co/event/rshxbzui", dots: "🌕", icon: "🛠️", themeColor: "slate-500", recruitStart: "4월 1일 2026", recruitEnd: "5월 8일 2026", activity: ["4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "GDG Daejeon 주관 오프라인(대전 유성구) AI 해커톤", fields: [Field.AI], addedAt: "2026-04-29" },
    NEXON_MECATHON: { name: "넥슨 패스트 트랙 해커톤 '2026 메커톤'", link: "https://maplestoryworlds.career.greetinghr.com/ko/home", dots: "🌕🌕", icon: "🎮", themeColor: "slate-500", recruitStart: "4월 23일 2026", recruitEnd: "5월 11일 2026 23:59", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "2,000만원", mode: HackathonMode.OFFLINE, description: "넥슨코리아 주관 오프라인(판교) 패스트 트랙 해커톤", fields: [Field.DEVELOPER], addedAt: "2026-04-29" },
    PIWUDA_PROJECT: { name: "제16회 글로벌 피우다프로젝트", link: "https://ictcocpiuda.imweb.me/", dots: "🌕", icon: "🌸", themeColor: "slate-500", recruitStart: "4월 1일 2026", recruitEnd: "5월 17일 2026 23:59", activity: ["4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,000만원", description: "ICT콤플렉스 피우다프로젝트 주관 한국·일본 노인돌봄 ICT솔루션 개발 대회", fields: [Field.DEVELOPER], addedAt: "2026-04-29" },
    GOV_AI_INNOVATION: { name: "2026 공공기관 AI 혁신 챌린지", link: "https://aichallenge4all.or.kr/competitions/public-ai", dots: "🌕🌕", icon: "🏛️", themeColor: "slate-500", recruitStart: "6월 1일 2026", recruitEnd: "8월 28일 2026 18:00", activity: ["6월", "7월", "8월"], eligibility: [Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,200만원", mode: HackathonMode.OFFLINE, description: "과기정통부·재정경제부 주최, 한국지능정보사회진흥원(NIA) 주관 공공기관 대상 AI 실증·우수사례 경진대회. 총상금 1,200만원 규모", fields: [Field.AI], addedAt: "2026-04-29" },
    BLOCKCHAIN_AI_HACKATHON: { name: "2026 블록체인 & AI 해커톤", link: "https://opendid.org/hackathon/2026/", dots: "🌕", icon: "⛓️", themeColor: "slate-500", recruitStart: "5월 1일 2026", recruitEnd: "5월 31일 2026", activity: ["5월", "6월", "7월", "8월", "9월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "3,000만원", mode: HackathonMode.OFFLINE, description: "행정안전부 후원, 한국디지털인증협회 주최 오프라인 AI·블록체인 해커톤. 모바일 신분증 활용 서비스 개발, 총상금 3,000만원", fields: [Field.AI, Field.BACKEND], addedAt: "2026-05-29" },
    CODEGATE_AI_STARTUP: { name: "2026 코드게이트 AI 스타트업 해커톤", link: "https://event-us.kr/hancomedu/event/126525", dots: "🌕", icon: "🔐", themeColor: "slate-500", recruitStart: "5월 20일 2026", recruitEnd: "7월 8일 2026", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "2,500만원", mode: HackathonMode.OFFLINE, description: "코드게이트보안포럼 주최·한컴 후원 오프라인(서울) AI 스타트업 해커톤. AI 기반 MVP 제작 무박 2일(7/21~22) 후 7/23 데모데이, 총상금 2,500만원", fields: [Field.AI], addedAt: "2026-05-29" },
    NAMUHX_HACKATHON: { name: "2nd 나무엑스 Hackathon", link: "https://event-us.kr/skintellixhackathon/event/125194", dots: "🌕", icon: "🤖", themeColor: "slate-500", recruitStart: "5월 26일 2026 15:00", recruitEnd: "6월 24일 2026 23:59", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "500만원", mode: HackathonMode.OFFLINE, description: "SK인텔릭스 주관 오프라인(워커힐 호텔) AI 해커톤. 나무엑스 AI 로봇 활용 시나리오 제안, 총상금 500만원", fields: [Field.AI], addedAt: "2026-06-04" },
    DACON_WEB_MINIGAME: { name: "DACON 웹 미니게임 해커톤", link: "https://daker.ai/public/hackathons/monthly-hackathon-web-minigame-challenge", dots: "🌕", icon: "🎮", themeColor: "slate-500", recruitStart: "5월 4일 2026 10:00", recruitEnd: "5월 26일 2026 10:00", activity: ["5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "100만원", mode: HackathonMode.ONLINE, description: "DACON 주관 온라인 웹 미니게임 해커톤", fields: [Field.WEB], addedAt: "2026-06-04" },
    NL_DATA_CONTEST: { name: "2026 도서관 데이터 활용 공모전", link: "https://www.data4library.kr/noticeV?cn=239", dots: "🌕", icon: "📚", themeColor: "slate-500", recruitStart: "6월 1일 2026", recruitEnd: "8월 7일 2026", activity: ["6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.CERTIFICATE], prizeAmount: "약 540만원", description: "국립중앙도서관 주관 도서관 데이터 활용 공모전. 최대 8팀 시상, 총 약 540만원, 상장 수여. 지원 이메일: libdata@korea.kr", fields: [Field.DATA_ANALYSIS], addedAt: "2026-07-07" },
    JST_DODREAM: { name: "2026 JST공유대학 두드림 챌린지", link: "https://www.jbnu.ac.kr/web/Board/214481/detailView.do?menu=", dots: "🌕", icon: "🎓", themeColor: "slate-500", recruitStart: "6월 26일 2026", recruitEnd: "6월 27일 2026 17:00", activity: ["8월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "360만원", mode: HackathonMode.OFFLINE, description: "JST공유대학 두드림(Do-Dream) 챌린지 해커톤 경진대회. 시상규모 360만원", fields: [Field.DEVELOPER], addedAt: "2026-07-07" },
    MIRAE_ASSET_AI: { name: "미래에셋증권 제10회 AI페스티벌", link: "https://miraeassetfesta.com/", dots: "🌕🌕🌕", icon: "💰", themeColor: "slate-500", recruitStart: "7월 6일 2026", recruitEnd: "7월 20일 2026", activity: ["7월", "8월", "9월", "10월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "5,500만원", description: "미래에셋증권 주관 AI 페스티벌. 총 시상규모 5,500만원", fields: [Field.AI], addedAt: "2026-07-07" },
    YOGIYO_HACKATHON: { name: "요기요 해커톤", link: "https://wesangcareer.ninehire.site/yogiyo_hackathon", dots: "🌕🌕", icon: "🍽️", themeColor: "slate-500", recruitStart: "6월 22일 2026", recruitEnd: "7월 12일 2026", activity: ["7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "", mode: HackathonMode.HYBRID, description: "요기요 × 오라클 해커톤. 최우수상 200만원, 우수상 100만원, 장려상 50만원 상당 상품. 최우수팀 인턴 2개월 기회, 수상팀 서류/과제 전형 면제", fields: [Field.DEVELOPER], addedAt: "2026-07-07" },
    BDAI_SUPERBAI_HACKATHON: { name: "제1회 B.D.A.I × Superb AI 해커톤", link: "https://bdai-superbai-hackathon-landingpage.figma.site", dots: "🌕", icon: "🧠", themeColor: "slate-500", recruitStart: "6월 22일 2026", recruitEnd: "7월 7일 2026", activity: ["7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "100만원", mode: HackathonMode.HYBRID, description: "B.D.A.I × Superb AI 주관 실무형 AI 해커톤. 총상금 100만원, 1등 팀 인턴십 우대, 현직자 멘토링", fields: [Field.AI], addedAt: "2026-07-07" },
    BDAI_SUPERBAI_VISION_2027: { name: "제2회 Superb AI × BDAI Vision AI Hackathon", link: "https://bdai.co.kr/lectures/contest/18/", dots: "🌕", icon: "👁️", themeColor: "slate-500", recruitStart: "11월 16일 2026", recruitEnd: "12월 24일 2026 18:00", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "100만원", mode: HackathonMode.HYBRID, description: "Superb AI × BDAI 주최 Vision AI 해커톤. 제조·산업안전·물류·모빌리티 트랙 중 택1, 대학(원)생·취준생 대상, 정원 도달로 12/24 조기 마감. 산출물 제출 2/14, 최종 발표 2/27 오프라인, 1~3등 Superb AI 인재풀 등록", fields: [Field.AI], addedAt: "2026-12-27" },
    ASK_2027: { name: "AI Co-Scientist Challenge Korea 2027 (ASK 2027, Track 1·2)", link: "https://aifactory.space/en/competitions/9332", dots: "🌕🌕", icon: "🔬", themeColor: "slate-500", recruitStart: "12월 11일 2026", recruitEnd: "1월 7일 2027 18:00", activity: ["2월", "3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "3,200만원 + $1,000", mode: HackathonMode.ONLINE, description: "과학기술정보통신부 주최, NST·KIST 주관 온라인 AI 연구동료 경진대회. Track 1·2 같은 기간 접수, 총상금은 Track 1 1,200만원, Track 2 2,000만원 + 크레딧 $1,000", fields: [Field.AI], banner: { image: "https://cdn.aifactory.space/images/20261211052025_5Aws2aypp1JD6PPmieauMW.png", fit: "contain" }, addedAt: "2026-12-26" },
    KIWOOM_AI_TRADING: { name: "제1회 키움증권 AI 트레이딩 에이전트 해커톤", link: "https://openapi.kiwoom.com/m/hackathon/hackathonIntro?dummyVal=0", dots: "🌕🌕", icon: "📈", themeColor: "slate-500", recruitStart: "12월 17일 2026", recruitEnd: "1월 22일 2027", activity: ["2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "1,000만원", description: "키움증권 주관 AI 트레이딩 에이전트 해커톤. 본선 24시간(2/13~14), 총상금 1,000만원, 우수자 체험형 인턴 기회", fields: [Field.AI], addedAt: "2026-12-26" },
    DEEPX_NPU_CHALLENGE: { name: "DEEPX NPU Physical AI Challenge 2027", link: "https://challenge.deepx.ai/2027/", dots: "🌕🌕", icon: "🧠", themeColor: "slate-500", recruitStart: "12월 28일 2026", recruitEnd: "1월 8일 2027 18:00", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "4,000만원", mode: HackathonMode.HYBRID, description: "딥엑스·한국AI반도체팹리스산업협회·서울대 AI반도체대학원사업단 주최 NPU 피지컬 AI 챌린지. 본선 50팀 개발키트 지원, 총상금 4,000만원", fields: [Field.AI], banner: { image: "https://challenge.deepx.ai/media/key-visual.jpg" }, addedAt: "2026-12-26" },
    AICD_GLOBAL_HACKATHON: { name: "AICD Global Hackathon 2027: App + Agent (한국 예선)", link: "https://aicommunitydays.ai/hackathon/south-korea", dots: "🌕", icon: "🌐", themeColor: "slate-500", recruitStart: "12월 1일 2026", recruitEnd: "1월 6일 2027 07:59", activity: ["1월", "2월", "3월", "4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.CERTIFICATE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "AI Community Days 주최 온라인 글로벌 해커톤. 앱과 AI 에이전트를 만들어 영어로 데모, 2~5명 팀, 한국 데모데이 2/8~2/21, 무료 참가, 한국 시각 1/6 07:59 마감", fields: [Field.AI, Field.APP], banner: { image: "https://aicommunitydays.ai/images/aicd-share.jpg" }, addedAt: "2026-12-26" },
    NEXT_PRODUCT_MAKERTHON: { name: "NEXT PRODUCT : 피지컬 AI 메이커톤", link: "https://event-us.kr/m/141765/66839", dots: "🌕", icon: "🦾", themeColor: "slate-500", recruitStart: "12월 22일 2026", recruitEnd: "1월 10일 2027", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "성균관대 앵커사업단 주관 오프라인 피지컬 AI 메이커톤. 성균관대·동국대·서울과기대·숙명여대·홍익대 재학생 4인 1팀, 대상 200만원·최우수상 150만원·우수상 100만원", fields: [Field.AI, Field.DEVELOPER], addedAt: "2026-12-26" },
    SEOUL_TOUR_PROMPTHON: { name: "2026 서울관광 프롬프톤", link: "https://prompt2026.sto.or.kr/", dots: "🌕", icon: "🗼", themeColor: "slate-500", recruitStart: "11월 9일 2026", recruitEnd: "11월 29일 2026", activity: ["12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,400만원", mode: HackathonMode.OFFLINE, description: "서울관광재단 주최 생성형 AI·바이브 코딩 서울관광 서비스 해커톤. 서울관광플라자 24시간(12/11~12), 프로젝트 인수 총 1,400만원", fields: [Field.AI], addedAt: "2026-12-26" },
    DACON_HUMAN_IN_THE_LOOP: { name: "데이콘 월간 해커톤: HUMAN IN THE LOOP", link: "https://teaser.daker.ai/dacon-human-in-the-loop", dots: "🌕", icon: "🔁", themeColor: "slate-500", recruitStart: "12월 2일 2026", recruitEnd: "1월 4일 2027 10:00", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "100만원", mode: HackathonMode.HYBRID, description: "데이콘 주관 1인 바이브코딩 해커톤. AI로 대회 플랫폼 서비스 개선안을 기획·구현, 최종 발표 1/29 오프라인, 총상금 100만원", fields: [Field.AI, Field.WEB, Field.PM], banner: { image: "https://teaser.daker.ai/dacon-human-in-the-loop/share-image?v=u3hm4h", fit: "contain" }, addedAt: "2026-12-26" },
    TWILIO_VOICE_AI: { name: "Twilio Voice AI Hackathon", link: "https://twilio.devpost.com/", dots: "🌕🌕", icon: "📞", themeColor: "slate-500", recruitStart: "12월 2일 2026", recruitEnd: "1월 26일 2027 10:00", activity: ["12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "$30,000", mode: HackathonMode.ONLINE, description: "Twilio 주최 온라인 글로벌 음성 AI 해커톤(Devpost, 영어). 한국 시각 1/26 10:00 마감, 총상금 3만 달러", fields: [Field.AI, Field.BACKEND], addedAt: "2026-12-26" },
    GENRANK_CONTEST_2027: { name: "GenRank.com 개발·영상 공모전 2027", link: "https://www.genrank.com/ko-kr/contest", dots: "🌕", icon: "🏅", themeColor: "slate-500", recruitStart: "12월 21일 2026", recruitEnd: "1월 11일 2027 23:59", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,000만원", mode: HackathonMode.ONLINE, description: "어크로스(GenRank.com) 주최 온라인 개발·영상 공모전. 만 14세 이상 국내 거주자 참가, 총상금 1,000만원", fields: [Field.AI, Field.DEVELOPER], addedAt: "2026-12-26" },
    COM2US_COMON_3: { name: "제3회 컴투스 글로벌 게임개발 공모전 '컴:온'", link: "https://contest.com2us.com/", dots: "🌕🌕", icon: "🎮", themeColor: "slate-500", recruitStart: "12월 23일 2026", recruitEnd: "2월 25일 2027 23:59", activity: ["12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "4,000만원", mode: HackathonMode.ONLINE, description: "컴투스·컴투스홀딩스·게임문화재단 주최 게임개발 공모전. 만 14세 이상 개인 또는 10인 이내 팀, 대상 2,000만원, 총상금 4,000만원", fields: [Field.DEVELOPER], addedAt: "2026-12-26" },
    HACKON_WINTER_AI: { name: "HACK:ON 겨울 AI 해커톤", link: "https://hackon.kr/e/629ff289", dots: "🌕", icon: "⛄", themeColor: "slate-500", recruitStart: "12월 6일 2026", recruitEnd: "1월 4일 2027 23:59", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "HACK:ON 주관 오프라인(디캠프 마포) 하루 AI 해커톤(1/9). 주제 자유, 상품·ElevenLabs 크레딧. 접수 기간은 Dev-Event 기준", fields: [Field.AI, Field.WEB], banner: { image: "https://hackon.kr/og.png?v=1112", position: "left center" }, addedAt: "2026-12-26" },
    GGJ27_HACKON_ONLINE: { name: "GGJ27 HACK:ON Online (글로벌 게임잼 2027)", link: "https://hackon.kr/e/a197e855", dots: "🌕", icon: "🕹️", themeColor: "slate-500", recruitStart: "12월 1일 2026", recruitEnd: "1월 29일 2027 19:00", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.ONLINE, description: "글로벌 게임잼 공식 온라인 장소. 1/29 19:00~1/31 17:00 게임 제작, 참가비 없음, 1~4인. 접수 시작일은 글로벌 게임잼 등록 시작일 기준", fields: [Field.DEVELOPER], addedAt: "2026-12-26" },
    SPEED_DEMON_2: { name: "Speed Demon II: Golden Gate Grand Prix", link: "https://speeddemon.dev/2027/kr/", dots: "🌕", icon: "🏎️", themeColor: "slate-500", recruitStart: "12월 14일 2026", recruitEnd: "1월 29일 2027 23:59", activity: ["12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "$2,000", mode: HackathonMode.ONLINE, description: "Hackathon Raptors 주최 온라인 해커톤. 느린 언어로 짠 코드를 최적화하는 대회, 한국 시각 1/29 23:59 마감", fields: [Field.BACKEND, Field.DEVELOPER], addedAt: "2026-12-26" },
    CAU_AI_STARTUP_HACKATHON: { name: "CAU AI 창업 해커톤", link: "https://forms.gle/1FFpjPvKxya1V4q1A", dots: "🌕", icon: "🦉", themeColor: "slate-500", recruitStart: "12월 22일 2026", recruitEnd: "1월 3일 2027", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.CERTIFICATE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "(주)스타트런·중앙대 캠퍼스타운 AI 창업 해커톤. AI 전공 대학(원)생·예비 창업자·AI 기업 재직자 대상, 대상·최우수상·우수상 상장", fields: [Field.AI, Field.PM], addedAt: "2026-12-26" },
    CHEONAN_AI_IDEA_CONTEST: { name: "2026 천안시 AI 기본사회를 위한 아이디어 경진대회", link: "https://walla.my/v/tl4z1eDix3EfJ11qyOrR", dots: "🌕", icon: "💡", themeColor: "slate-500", recruitStart: "12월 8일 2026", recruitEnd: "1월 2일 2027 23:59", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "300만원", mode: HackathonMode.OFFLINE, description: "한국기술교육대 앵커사업단 주최·주관 AI 아이디어 경진대회. 전국 대학(원)생 2~4인 팀, 총상금 300만원 상당", fields: [Field.AI, Field.PM], addedAt: "2026-12-26" },
    NEBIUS_AI_BUILDER: { name: "Nebius AI Builder Hackathon", link: "https://nebiusaibuilderhackathon.devpost.com/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "12월 18일 2026", recruitEnd: "3월 12일 2027 05:00", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "$50,000", mode: HackathonMode.ONLINE, description: "Nebius 주최 온라인 글로벌 AI 해커톤(Devpost, 영어). 한국 참가 가능, 한국 시각 3/12 05:00 마감, 총상금 5만 달러", fields: [Field.AI, Field.CLOUD], addedAt: "2026-12-26" },
    OPEN_AGENTIC_WEB: { name: "Open Agentic Web Challenge", link: "https://cognizant-agenticweb.devpost.com/", dots: "🌕", icon: "🕸️", themeColor: "slate-500", recruitStart: "11월 12일 2026 13:00", recruitEnd: "1월 12일 2027 01:00", activity: ["12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "$10,000", mode: HackathonMode.ONLINE, description: "Cognizant 주최 온라인 AI 에이전트 챌린지(Devpost, 영어). MIT NANDA·Mozilla·AWS 기술 참여, 한국 시각 1/12 01:00 마감, 총상금 1만 달러", fields: [Field.AI, Field.WEB], addedAt: "2026-12-26" },
    MOBIS_ROBOTICS_CHALLENGE_2027: { name: "2027 MOBIS Robotics Challenge (현대모비스 로보틱스 경진대회)", link: "https://mobis-robotics-challenge.com/", dots: "🌕🌕🌕", icon: "🦾", themeColor: "slate-500", recruitStart: "11월 9일 2026", recruitEnd: "12월 4일 2026 17:00", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "4,500만원", mode: HackathonMode.HYBRID, description: "현대모비스 주최 로보틱스 경진대회. 국내 대학(원) 재학생 3인 팀 권장, 1월 온라인 교육 후 2월 집중 교육·본선, 1~3위 특별 전형, 총상금 4,500만원", fields: [Field.AI, Field.DEVELOPER], addedAt: "2026-12-26" },
    GG_AUTONOMOUS_DRIVING_2027: { name: "2027 경기도 대학생 자율주행 경진대회", link: "https://ggzerocity.or.kr/?p=38&page=1&viewMode=view&reqIdx=202609211320453864", dots: "🌕", icon: "🚗", themeColor: "slate-500", recruitStart: "9월 21일 2026", recruitEnd: "10월 5일 2026 17:00", activity: ["10월", "11월", "12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "경기도 주최, 차세대융합기술연구원·성균관대 주관 자율주행 경진대회. 경기도 소재 대학 학부생 1~5인 팀 20팀, 2/23 차세대융합기술연구원(수원)에서 대회", fields: [Field.AI, Field.DEVELOPER], addedAt: "2026-12-26" },
    JUNCTIONX_KOREA_2026: { name: "JunctionX Korea 2026 (정션 해커톤)", link: "https://hackjunction.app/hackathons/junctionx-korea-2026", dots: "🌕🌕", icon: "🧩", themeColor: "slate-500", recruitStart: "7월 9일 2026", recruitEnd: "7월 26일 2026 23:55", activity: ["8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "Junction이 여는 아시아 최대 규모 글로벌 해커톤의 한국 대회. 포항 POSTECH 체육관에서 2박 3일(8/21~23), 개발자·디자이너·기획자 개인 또는 최대 4인 팀", fields: [Field.DEVELOPER, Field.DESIGN, Field.PM], addedAt: "2026-12-27" },
    AI_LITERACY_CONTEST_2027: { name: "제1회 AI 문해력 경진대회", link: "https://iapqb.org/challenge/?src=teca", dots: "🌕", icon: "🏆", themeColor: "slate-500", recruitStart: "12월 27일 2026", recruitEnd: "1월 31일 2027 23:59", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [], prizeAmount: "", mode: HackathonMode.ONLINE, description: "AI가 정리한 글을 원문과 비교해 틀린 내용을 찾는 온라인 대회. 객관식 15문항 20분, 참가비 없음", fields: [Field.AI], addedAt: "2026-12-28" },
    BANK_IN_TERMINAL: { name: "Bank in Terminal: 개발자를 위한 금융 AI 해커톤", link: "https://bank-in-terminal.swyp.im", dots: "🌕", icon: "🏦", themeColor: "slate-500", recruitStart: "12월 29일 2026", recruitEnd: "1월 10일 2027 23:00", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "65만원", mode: HackathonMode.OFFLINE, description: "바이올렛페이(point3)·스위프 공동 주최 금융 AI 해커톤. 터미널에서 실제 송금되는 개발자 도구 제작, 마루180 무박 2일(1/15~16), 60명 개인 신청 후 4인 팀 배정, 참가비 33,333원, 총상금 65만원", fields: [Field.AI, Field.WEB, Field.BACKEND], addedAt: "2026-12-30" },
    SKHYNIX_AI_HACKATHON: { name: "SK하이닉스 AI 해커톤 2026", link: "https://skhynix-hackathon.com/ai-2026", dots: "🌕🌕🌕", icon: "💾", themeColor: "slate-500", recruitStart: "9월 21일 2026", recruitEnd: "9월 28일 2026 17:00", activity: ["10월", "11월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "1억원", mode: HackathonMode.HYBRID, description: "SK하이닉스 주최 AI 해커톤. 학력·전공·경력 무관 개인 참가, 온라인 예선 2회 후 코엑스 본선(11/11), 총상금 1억원, 우수자 서류·SKCT 면제", fields: [Field.AI], addedAt: "2026-12-30" },
    NHN_NAN: { name: "NHN 게임×AI 해커톤 NAN 2026", link: "https://inside.nhn.com/news/969", dots: "🌕🌕🌕", icon: "🎮", themeColor: "slate-500", recruitStart: "7월 10일 2026", recruitEnd: "8월 10일 2026", activity: ["9월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "8,000만원", mode: HackathonMode.OFFLINE, description: "NHN 주최 채용 연계형 게임×AI 해커톤. 만 19세 이상 최대 3인 팀, 판교 NHN 사옥 48시간(9/4~6), 대상 5,000만원, 수상자 전원 최종 면접 기회", fields: [Field.AI, Field.DEVELOPER], addedAt: "2026-12-30" },
    KRAFTON_AI_RND: { name: "크래프톤 AI R&D 해커톤", link: "https://kraftonai-hackathon.com/", dots: "🌕🌕", icon: "🔬", themeColor: "slate-500", recruitStart: "3월 25일 2026", recruitEnd: "3월 27일 2026 12:00", activity: ["3월", "4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "900만원", mode: HackathonMode.HYBRID, description: "크래프톤 주최 AI R&D 해커톤. 전공·나이·학력·경력 무관, 온라인 예선(3/28~29) 후 역삼 오피스 본선(4/4~5), 총상금 900만원, 상위 10명 최종 면접 패스트트랙", fields: [Field.AI, Field.ML], addedAt: "2026-12-30" },
    WANTED_AI_CHAMPIONSHIP: { name: "원티드 AI Championship 2026", link: "https://www.wanted.co.kr/ai-builders/2026-ai-championship/services", dots: "🌕🌕", icon: "🏆", themeColor: "slate-500", recruitStart: "8월 24일 2026", recruitEnd: "9월 18일 2026", activity: ["9월", "10월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,700만원", mode: HackathonMode.HYBRID, description: "원티드랩 주최 AI 서비스 개발 해커톤. 만 19세 이상 개인 또는 최대 5인 팀, 실제로 작동하는 서비스 제출, 본선 20팀 데모데이(10/17), 총상금 1,700만원", fields: [Field.AI, Field.WEB, Field.APP], addedAt: "2026-12-30" },
    JOCODING_AX_HACKATHON: { name: "AX 인재전쟁 해커톤 1기 (OpenAI × 조코딩AX파트너스)", link: "https://hackathon.jocodingax.ai/", dots: "🌕🌕", icon: "⚔️", themeColor: "slate-500", recruitStart: "6월 23일 2026", recruitEnd: "7월 10일 2026", activity: ["6월", "7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "", mode: HackathonMode.HYBRID, description: "OpenAI·조코딩AX파트너스 AI 해커톤. 만 19세 이상 개인 참가, 온라인 예선 후 60명 본선(7/18 여의도), 1등 OpenAI 크레딧 $10,000, 참여 기업 채용 검토", fields: [Field.AI], addedAt: "2026-12-30" },
    QWEN_AUTORAG_HACKATHON: { name: "Build with Qwen: AutoRAG Hackathon 2026", link: "https://luma.com/pcd9sjr8", dots: "🌕🌕", icon: "🔎", themeColor: "slate-500", recruitStart: "11월 23일 2026", recruitEnd: "11월 29일 2026 23:59", activity: ["12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,500만원", mode: HackathonMode.OFFLINE, description: "알리바바 클라우드·Markr·브레인크루 주최 RAG 해커톤. 코엑스 하루 진행(12/10), 1~4인 팀, 오픈소스 기여·자유 아이디어 2개 트랙, 총상금 1,500만원", fields: [Field.AI, Field.LLM], addedAt: "2026-12-30" },
    WEATHER_AI_HACKATHON: { name: "2026 기상·기후 AI 해커톤 경진대회", link: "https://weatherhackathon.kr", dots: "🌕", icon: "🌦️", themeColor: "slate-500", recruitStart: "6월 8일 2026", recruitEnd: "7월 3일 2026 18:00", activity: ["7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,000만원", mode: HackathonMode.HYBRID, description: "기상청 기상기후인재개발원 주최 AI 해커톤. 기상·기후 교육 콘텐츠 제작, 만 19세 이상 내국인 4인 이하 팀, 천안 본선 1박 2일(8/21~22), 총상금 1,000만원", fields: [Field.AI, Field.WEB], addedAt: "2026-12-30" },
    HALLYM_AI_STARTUP_HACKATHON: { name: "2026 AI 활용 전국 대학생 창업 해커톤", link: "https://www.hallym.ac.kr/bbs/hallym/155/391676/artclView.do", dots: "🌕", icon: "🚀", themeColor: "slate-500", recruitStart: "10월 27일 2026", recruitEnd: "11월 11일 2026 17:00", activity: ["11월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "1,500만원", mode: HackathonMode.OFFLINE, description: "한림대·KERIS의 AI(에듀테크) 활용 창업 해커톤. 전국 대학생 2~4인 25팀, 한림대 레크리에이션센터 이틀 진행(11/19~20), 총상금 1,500만원", fields: [Field.AI, Field.PM], addedAt: "2026-12-30" },
};

// ── 리뷰 데이터 ──
const REVIEW_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfms2odn-YeFNjFg2clwSWZeoxA3C_UwGYs5hnkEh4pybxjAA/viewform?usp=sharing&ouid=117181654823215253990";

const ReviewData = {};

function getReviews(clubName) {
    return ReviewData[clubName] || [];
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

// ── 대회 총상금 · 접수 상태 ──
// 정렬용 근사 환율(1달러 ≈ 1,400원). 화면에는 원문 금액을 그대로 보여 주고, 순서를 정할 때만 씁니다.
const USD_TO_MANWON = 0.14;

// "4,000만원", "약 1억원", "$30,000", "2,000만원 + $1,000" → 만원 단위 숫자 (없으면 0)
// 총상금 규모 필터: 라벨 → 최소 금액(만원)
const PRIZE_SIZE_FILTERS = {
    '1,000만원 이상': 1000,
    '100만원 이상': 100,
    '상금 금액 공개': 0.0001,
};

function prizeToManwon(amount) {
    if (!amount) return 0;
    let total = 0;
    for (const part of amount.split('+')) {
        const p = part.replace(/,/g, '').replace(/약/g, '').trim();
        let m;
        if ((m = p.match(/\$\s*([\d.]+)/))) {
            total += parseFloat(m[1]) * USD_TO_MANWON;
        } else if ((m = p.match(/([\d.]+)\s*억/))) {
            total += parseFloat(m[1]) * 10000;
            const rest = p.match(/억\s*([\d.]+)\s*만/);
            if (rest) total += parseFloat(rest[1]);
        } else if ((m = p.match(/([\d.]+)\s*만/))) {
            total += parseFloat(m[1]);
        }
    }
    return total;
}

function getPrizeAmountHtml(club, size = 'base') {
    if (!club.prizeAmount) return '';
    const text = size === 'lg' ? 'text-base' : 'text-sm';
    return `<span class="${text} font-extrabold text-violet-700 dark:text-violet-300 whitespace-nowrap">💰 ${club.prizeAmount}</span>`;
}

// "1월 7일 2027 18:00" → Date. 시간이 없으면 시작일은 0시, 마감일은 그날 끝으로 봅니다.
function parseRecruitDateTime(str, endOfDay) {
    const d = parseDate(str || '');
    if (!d) return null;
    const t = str.match(/(\d{1,2}):(\d{2})\s*$/);
    if (t) d.setHours(parseInt(t[1]), parseInt(t[2]), 0, 0);
    else if (endOfDay) d.setHours(23, 59, 59, 999);
    return d;
}

// 'open'(접수중) | 'upcoming'(접수예정) | 'closed'(마감)
function getRecruitStatus(club, now = new Date()) {
    const start = parseRecruitDateTime(club.recruitStart, false);
    const end = parseRecruitDateTime(club.recruitEnd, true);
    if (end && now > end) return 'closed';
    if (start && now < start) return 'upcoming';
    return 'open';
}

function getRecruitStatusBadge(club) {
    const status = getRecruitStatus(club);
    if (status === 'open') return `<span class="shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">접수중</span>`;
    if (status === 'upcoming') return `<span class="shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 text-xs font-semibold">접수예정</span>`;
    return `<span class="shrink-0 whitespace-nowrap px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs font-semibold">마감</span>`;
}

// 접수중(마감 임박 순) → 접수예정(시작 빠른 순) → 마감(최근 마감 순)
function sortHackathonsByStatus(list, now = new Date()) {
    const rank = { open: 0, upcoming: 1, closed: 2 };
    const time = d => (d ? d.getTime() : 0);
    return list.map(club => ({
        club,
        status: getRecruitStatus(club, now),
        start: parseRecruitDateTime(club.recruitStart, false),
        end: parseRecruitDateTime(club.recruitEnd, true)
    })).sort((a, b) => {
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        if (a.status === 'open') return time(a.end) - time(b.end);
        if (a.status === 'upcoming') return time(a.start) - time(b.start);
        return time(b.end) - time(a.end);
    }).map(x => x.club);
}

function parseDate(str) {
    const parts = str.match(/(\d+)월 (\d+)일 (\d+)/);
    if (!parts) return null;
    return new Date(parts[3], parts[1] - 1, parts[2]);
}

function calculateScore(dots) {
    let score = 0;
    for (const char of dots) {
        if (char === '🌕') score += 1;
        if (char === '🌗') score += 0.5;
    }
    return score;
}

function parseMonthDay(str) {
    const parts = str.match(/(\d+)월\s*(\d+)일/);
    if (!parts) return null;
    return { month: parseInt(parts[1]), day: parseInt(parts[2]) };
}

function getMarketingClubs() {
    return Object.values(Club).filter(club =>
        club.fields.some(f => f.name === Field.MARKETING.name || f.name === Field.MANAGEMENT.name || f.name === Field.PM.name)
    ).sort((a, b) => {
        const dateA = parseMonthDay(a.recruitStart);
        const dateB = parseMonthDay(b.recruitStart);
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        if (dateA.month !== dateB.month) return dateA.month - dateB.month;
        return dateA.day - dateB.day;
    });
}

const NON_DEV_FIELDS = new Set([
    Field.MARKETING.name, Field.MANAGEMENT.name,
    Field.PM.name, Field.DESIGN.name, Field.UX.name
]);

function hasDevPosition(club) {
    return club.fields.some(f => !NON_DEV_FIELDS.has(f.name));
}

function getAllClubs() {
    if (window.isHackathonPage) return sortHackathonsByStatus(Object.values(Hackathon));
    if (window.isBootcampPage) return sortBootcampsByStatus(Object.values(Bootcamp));
    if (window.isMarketingPage) return getMarketingClubs();
    return Object.values(Club).filter(club => hasDevPosition(club)).sort((a, b) => {
        const dateA = parseMonthDay(a.recruitStart);
        const dateB = parseMonthDay(b.recruitStart);
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        if (dateA.month !== dateB.month) return dateA.month - dateB.month;
        return dateA.day - dateB.day;
    });
}

function getPageName() {
    if (window.isHackathonPage) return 'hackathon';
    if (window.isBootcampPage) return 'bootcamp';
    if (window.isMarketingPage) return 'marketing';
    return 'it';
}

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

// ── 해커톤 목록형 화면 ──
const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

// 접수 마감까지 남은 날짜. 접수 예정이면 시작일, 마감이면 '마감'
function getDdayInfo(club, now = new Date()) {
    const status = getRecruitStatus(club, now);
    if (status === 'upcoming') {
        const start = parseRecruitDateTime(club.recruitStart, false);
        return { status, label: start ? `${start.getMonth() + 1}.${String(start.getDate()).padStart(2, '0')} 시작` : '접수 예정', days: null };
    }
    if (status === 'closed') return { status, label: '마감', days: null };
    const end = parseRecruitDateTime(club.recruitEnd, true);
    if (!end) return { status, label: '접수 중', days: null };
    const days = Math.round((startOfDay(end) - startOfDay(now)) / 86400000);
    return { status, label: days <= 0 ? 'D-day' : `D-${days}`, days };
}

// "1월 4일 2027 10:00" → "1.04 (월) 10:00". 올해가 아닌 지난 날짜는 연도를 붙입니다.
function formatShortDate(str, now = new Date()) {
    const d = parseDate(str || '');
    if (!d) return str || '';
    const t = (str.match(/(\d{1,2}:\d{2})\s*$/) || [])[1];
    const isPast = d < startOfDay(now);
    const year = isPast && d.getFullYear() !== now.getFullYear() ? `${d.getFullYear()}.` : '';
    const time = t && t !== '23:59' ? ` ${t}` : '';
    return `${year}${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')} (${WEEKDAYS_KO[d.getDay()]})${time}`;
}

function getDdayClass(info) {
    if (info.status === 'upcoming') return 'text-blue-700 dark:text-blue-400';
    if (info.status === 'closed') return 'text-slate-400 dark:text-slate-500';
    if (info.days !== null && info.days <= 7) return 'text-orange-700 dark:text-orange-400';
    return 'text-slate-900 dark:text-slate-100';
}

function escapeAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function getFieldTags(club) {
    return club.fields.map(f => `<span class="px-1.5 py-0.5 rounded ${f.class} text-xs font-medium whitespace-nowrap">${f.name}</span>`).join('');
}

function getModeTag(club) {
    return club.mode ? `<span class="font-medium text-slate-700 dark:text-slate-300">${club.mode}</span> · ` : '';
}

function getHackathonPrizeHtml(club) {
    const amount = club.prizeAmount ? `<span class="font-semibold tabular-nums whitespace-nowrap">${club.prizeAmount}</span>` : '';
    const badges = club.prize.map(p => getPrizeBadge(p)).join('');
    return `${amount}<div class="flex flex-wrap gap-1 ${amount ? 'mt-1' : ''}">${badges}</div>`;
}

// ── 이번 주 추가 · 관심 저장 (해커톤 페이지) ──
// 이번 주 추가: 대회 항목의 addedAt("YYYY-MM-DD", 한국 시간 기준 추가한 날)이 오늘 포함 최근 7일 안이면 새 대회로 봅니다.
// 관심 저장: 로그인 없이 이 브라우저(localStorage)에만 대회 키를 저장합니다.
const NEW_HACKATHON_DAYS = 7;
const SAVED_HACKATHONS_STORAGE_KEY = 'teca:saved-hackathons';

function getKstDayNumber(date = new Date()) {
    const kst = new Date(date.getTime() + 9 * 3600 * 1000);
    return Math.floor(Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()) / 86400000);
}

function isNewHackathon(club, now = new Date()) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(club.addedAt || '');
    if (!m) return false;
    const added = Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000);
    const diff = getKstDayNumber(now) - added;
    return diff >= 0 && diff < NEW_HACKATHON_DAYS;
}

function getNewHackathons(now = new Date()) {
    return Object.values(Hackathon).filter(club => isNewHackathon(club, now));
}

function getSavedHackathonKeys() {
    try {
        const list = JSON.parse(localStorage.getItem(SAVED_HACKATHONS_STORAGE_KEY) || '[]');
        return Array.isArray(list) ? list.filter(key => Object.prototype.hasOwnProperty.call(Hackathon, key)) : [];
    } catch (e) {
        return [];
    }
}

function setSavedHackathonKeys(keys) {
    try {
        localStorage.setItem(SAVED_HACKATHONS_STORAGE_KEY, JSON.stringify(keys));
        return true;
    } catch (e) {
        return false;
    }
}

function getHackathonKey(club) {
    const ref = getItemRef(club);
    if (ref && ref.page === 'hackathon') return ref.key;
    return Object.keys(Hackathon).find(key => Hackathon[key] === club) || null;
}

function isSavedHackathon(club) {
    const key = getHackathonKey(club);
    return !!key && getSavedHackathonKeys().includes(key);
}

function getNewBadgeHtml(club, now) {
    return isNewHackathon(club, now) ? `<span class="ml-1.5 align-middle text-[11px] font-bold tracking-wide text-primary">NEW</span>` : '';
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
            <td class="px-3 py-3.5 align-top text-sm tabular-nums whitespace-nowrap">${formatShortDate(club.recruitEnd, now)}</td>
            <td class="px-3 py-3.5 align-top text-sm text-right"><div class="flex flex-col items-end">${getHackathonPrizeHtml(club)}</div></td>
            <td class="px-3 py-3.5 align-top"><div class="flex flex-wrap gap-1">${getFieldTags(club)}</div></td>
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
                    ${getFieldTags(club)}
                </span>
            </span>
            ${getSaveButtonHtml(club, '-mt-1 -mr-1.5')}
        </div>`;
    }).join('');
    decoratePastWinnerCards(container);
}

function renderHackathonSidebar() {
    const now = new Date();
    const all = Object.values(Hackathon).filter(matchesListPreset);
    const withInfo = all.map(club => ({ club, info: getDdayInfo(club, now) }));
    const open = withInfo.filter(x => x.info.status === 'open');
    const upcoming = withInfo.filter(x => x.info.status === 'upcoming');

    const summary = document.getElementById('hackathon-summary');
    if (summary) {
        // 이번 주(최근 7일) 새로 추가된 대회 수는 버튼 없이 주황 문구로만
        const newCount = all.filter(club => isNewHackathon(club, now)).length;
        const newText = newCount > 0 ? ` · <span class="font-semibold text-primary dark:text-orange-400">이번 주 ${newCount}개 새로 추가</span>` : '';
        summary.innerHTML = `접수 중 ${open.length} · 접수 예정 ${upcoming.length}${newText} · ${now.getMonth() + 1}월 ${now.getDate()}일 기준`;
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

// ── 부트캠프 목록형 화면 (해커톤·대회 페이지와 같은 구성) ──
// 'open'(모집 중) | 'upcoming'(모집 예정) | 'tbd'(일정 미정: 공고 확인·추후 공지) | 'closed'(마감)
// '상시 지원'처럼 날짜 없이 늘 받는 곳은 모집 중으로 봅니다.
function isAlwaysOpen(club) {
    return /상시/.test(club.recruitStart || '') || /상시/.test(club.recruitEnd || '');
}

function getBootcampStatus(club, now = new Date()) {
    if (isAlwaysOpen(club)) return 'open';
    const start = parseRecruitDateTime(club.recruitStart, false);
    const end = parseRecruitDateTime(club.recruitEnd, true);
    if (end && now > end) return 'closed';
    if (start && now < start) return 'upcoming';
    if (end || start) return 'open';
    return 'tbd';
}

// 모집 중(마감 임박 순, 상시는 뒤) → 모집 예정(시작 빠른 순) → 일정 미정 → 마감(최근 마감 순)
function sortBootcampsByStatus(list, now = new Date()) {
    const rank = { open: 0, upcoming: 1, tbd: 2, closed: 3 };
    const time = d => (d ? d.getTime() : Infinity);
    return list.map((club, i) => ({
        club,
        i,
        status: getBootcampStatus(club, now),
        start: parseRecruitDateTime(club.recruitStart, false),
        end: parseRecruitDateTime(club.recruitEnd, true)
    })).sort((a, b) => {
        if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
        if (a.status === 'open') return (time(a.end) - time(b.end)) || (a.i - b.i);
        if (a.status === 'upcoming') return (time(a.start) - time(b.start)) || (a.i - b.i);
        if (a.status === 'closed') return (b.end.getTime() - a.end.getTime()) || (a.i - b.i);
        return a.i - b.i;
    }).map(x => x.club);
}

function getBootcampDdayInfo(club, now = new Date()) {
    const status = getBootcampStatus(club, now);
    if (status === 'open' && isAlwaysOpen(club)) return { status, label: '상시', days: null };
    if (status === 'upcoming') {
        const start = parseRecruitDateTime(club.recruitStart, false);
        return { status, label: `${start.getMonth() + 1}.${String(start.getDate()).padStart(2, '0')} 시작`, days: null };
    }
    if (status === 'closed') return { status, label: '마감', days: null };
    if (status === 'tbd') return { status, label: '공고 확인', days: null };
    const end = parseRecruitDateTime(club.recruitEnd, true);
    if (!end) return { status, label: '모집 중', days: null };
    const days = Math.round((startOfDay(end) - startOfDay(now)) / 86400000);
    return { status, label: days <= 0 ? 'D-day' : `D-${days}`, days };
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


// ── 부트캠프 필터용 지역 (BootcampInfo.location 글자로 나눕니다. 여러 곳에서 하면 여러 지역) ──
const BOOTCAMP_REGIONS = [
    ['서울', /서울|강남|마포|서초|종로|가산|구로|신촌|신림|관악|성북|동대문|중구|중랑|강동|서대문|금천/],
    ['경기', /경기|성남|판교|분당|고양|일산|용인/],
    ['부산·울산·경남', /부산|부울경|울산|창원|경남/],
    ['대구·경북', /대구|경북|포항|경산|구미/],
    ['대전·충청', /대전|충청|충남|충북|천안/],
    ['광주·전라', /광주|전남|전북|전라/],
    ['강원', /강원|춘천/],
];

function getBootcampRegions(club) {
    const loc = getBootcampInfo(club).location || '';
    // "경기 광주"는 경기로만 셉니다
    const text = loc.replace(/경기\s*광주/g, '경기');
    return BOOTCAMP_REGIONS.filter(([, re]) => re.test(text)).map(([name]) => name);
}

// ── 부트캠프 목록 칸: 이름·모집 상태·마감일·태그·교육 기간·시간·방식·비용 ──
function getBootcampInfo(club) {
    const ref = getItemRef(club);
    return (ref && BootcampInfo[ref.key]) || {};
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

function renderBootcampSidebar() {
    const now = new Date();
    const withInfo = Object.values(Bootcamp).filter(matchesListPreset).map(club => ({ club, info: getBootcampDdayInfo(club, now) }));
    const open = withInfo.filter(x => x.info.status === 'open');
    const upcoming = withInfo.filter(x => x.info.status === 'upcoming');

    const summary = document.getElementById('bootcamp-summary');
    if (summary) summary.textContent = `전체 ${withInfo.length}곳 · 모집 중 ${open.length} · 모집 예정 ${upcoming.length} · ${now.getMonth() + 1}월 ${now.getDate()}일 기준`;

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

// ── 사이드바 사진 배너 (부트캠프·해커톤/대회 페이지, '이번 주 마감' 위) ──
// 정사각형(1:1) 사진 타일. 페이지마다 최대 4개, 마감된 항목은 자동으로 빠집니다.
// 1) 사진: Hackathon·Bootcamp 데이터의 각 항목에 banner: { image, fit, position } 를 넣습니다.
//    image: 그 항목 공식 페이지에 있는 공식 이미지 주소만 (링커리어 같은 모음 사이트 이미지 금지). 링크는 항목의 공식 link.
//    fit(선택): 'cover'(기본, 정사각형으로 잘라 꽉 채움) | 'contain'(글자가 많은 가로형 포스터: 다 보이게 넣고 빈 곳은 같은 사진을 흐리게 깔기)
//    position(선택): cover로 자를 때 기준 위치 (CSS object-position, 기본 'center'. 예: 'left center')
// 2) 고정 배너(제휴 등): SidebarBanners에 넣은 항목이 먼저 나옵니다.
//    { key, sponsored, start, end, image, fit, position } — key만 필수. sponsored: true면 'AD' 표시,
//    start/end: 배너를 띄울 기간 (예: "12월 27일 2026"), image 등을 넣으면 항목의 banner 대신 씁니다.
// 3) 자동 채우기: 남은 칸은 banner 사진이 있는 항목 중 마감이 가까운 순(접수 중 → 상시 → 접수 예정은 시작이 빠른 순)으로 채웁니다.
// 통계: 화면에 절반 이상 보이면 banner_impression, 누르면 banner_click (banner_id = "페이지:키")
const SIDEBAR_BANNER_MAX = 4;
const SidebarBanners = {
    hackathon: [],
    bootcamp: [],
};

function getSidebarBanners(page, now = new Date()) {
    const source = page === 'hackathon' ? Hackathon : Bootcamp;
    const ddayOf = page === 'hackathon' ? getDdayInfo : getBootcampDdayInfo;
    const toBanner = (key, extra = {}) => {
        const club = source[key];
        if (!club || !club.link) return null;
        const b = { ...(club.banner || {}), ...extra, key, club, info: ddayOf(club, now) };
        if (!b.image || b.info.status === 'closed' || b.info.status === 'tbd') return null;
        return b;
    };

    const pinned = (SidebarBanners[page] || [])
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

// ── 지난 수상작 ──
// 대회별 지난 회차 수상작 링크. 키는 Hackathon의 키와 같아야 합니다.
// type: PastWinnerType 중 하나. 공식 발표(주최 측 페이지)를 먼저 넣고, 인터뷰·블로그는 보조 자료로 붙입니다.
// 링커리어 같은 공모전 모음 사이트 링크는 넣지 않습니다.
const PastWinnerType = {
    OFFICIAL: "공식 발표",
    INTERVIEW: "기사·인터뷰",
    BLOG: "블로그",
};

const HackathonPastWinners = {
    SWIFT_CHALLENGE: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "2026 수상자 4명 소개 (Apple 뉴스룸)", url: "https://www.apple.com/kr/newsroom/2026/05/ai-meets-accessibility-in-this-years-swift-student-challenge/" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "2025 수상자 4명 소개 (Apple 뉴스룸)", url: "https://www.apple.com/kr/newsroom/2025/05/meet-four-of-this-years-swift-student-challenge-winners/" },
        { edition: "2024", type: PastWinnerType.OFFICIAL, title: "2024 수상자 3명 소개 (Apple 뉴스룸)", url: "https://www.apple.com/kr/newsroom/2024/05/meet-three-swift-student-challenge-winners-changing-the-future-through-coding/" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "역대 Distinguished Winners 소개", url: "https://developer.apple.com/swift-student-challenge/distinguished-winners" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "정윤재 LeViola 수상 (KAIST 뉴스)", url: "https://news.kaist.ac.kr/news/html/news/?mode=V&mng_no=61490" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "한국인 우수 수상자 5명 (지디넷)", url: "https://zdnet.co.kr/view/?no=20250618140419" },
        { edition: "2024", type: PastWinnerType.INTERVIEW, title: "한국인 우수 수상자 2명 (이데일리)", url: "https://www.edaily.co.kr/News/Read?newsId=01413686638924016&mediaCodeNo=257" },
        { edition: "2024", type: PastWinnerType.BLOG, title: "한국인 역대 수상작 모음 (GitHub)", url: "https://github.com/wwdc-kr/Submissions" },
    ],
    SCPC: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "제12회 수상자 발표 (삼성 뉴스룸)", url: "https://news.samsung.com/kr/%eb%af%b8%eb%9e%98-ai%c2%b7sw-%ec%9d%b8%ec%9e%ac%eb%a5%bc-%eb%b0%9c%ea%b5%b4%ed%95%98%eb%8a%94-%ec%82%bc%ec%84%b1%ec%a0%84%ec%9e%90-%ec%a0%9c12%ed%9a%8c-%eb%8c%80%ed%95%99%ec%83%9d-%ed%94%84" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "제11회 수상자 발표 (삼성 뉴스룸)", url: "https://news.samsung.com/kr/ai-%EC%9D%B8%EC%9E%AC-%EB%B0%9C%EA%B5%B4%EC%97%90-%EB%82%98%EC%84%A0-%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EC%A0%9C11%ED%9A%8C-%EB%8C%80%ED%95%99%EC%83%9D-%ED%94%84%EB%A1%9C%EA%B7%B8" },
        { edition: "2024", type: PastWinnerType.OFFICIAL, title: "제10회 수상자 발표 (삼성 뉴스룸)", url: "https://news.samsung.com/kr/%EC%98%AC%ED%95%B4-%EC%B5%9C%EA%B3%A0%EC%9D%98-%EB%8C%80%ED%95%99%EC%83%9D-%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9E%98%EB%A8%B8%EB%8A%94-%EB%88%84%EA%B5%AC-%EC%82%BC%EC%84%B1%EC%A0%84%EC%9E%90-%EC%A0%9C10" },
        { edition: "2023", type: PastWinnerType.OFFICIAL, title: "제9회 수상자 발표 (삼성 뉴스룸)", url: "https://news.samsung.com/kr/%EB%AF%B8%EB%9E%98-%EC%86%8C%ED%94%84%ED%8A%B8%EC%9B%A8%EC%96%B4-%EC%9D%B8%EC%9E%AC%EB%93%A4%EC%9D%B4-%EB%AA%A8%EC%98%80%EB%8B%A4-%EC%A0%9C9%ED%9A%8C-scpc-%EB%8C%80%ED%95%99%EC%83%9D-%ED%94%84" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "역대 수상자 명예의 전당 (공식)", url: "https://research.samsung.com/scpc" },
        { edition: "2016", type: PastWinnerType.INTERVIEW, title: "2016 1~3위 수상자 인터뷰 (삼성 뉴스룸)", url: "https://news.samsung.com/kr/%EC%83%81-%EB%B0%9B%EC%9D%80-%EA%B2%83%EB%8F%84-%EC%A2%8B%EC%A7%80%EB%A7%8C-%EC%A2%8B%EC%95%84%ED%95%98%EB%8A%94-%EB%AC%B8%EC%A0%9C-%EC%9B%90-%EC%97%86%EC%9D%B4-%ED%92%80%EC%96%B4%EB%B4%90" },
        { edition: "2020", type: PastWinnerType.BLOG, title: "2020 본선 수상 후기", url: "https://cyberflower.github.io/2020/11/19/scpc_final.html" },
        { edition: "2018", type: PastWinnerType.BLOG, title: "2018 본선 5등상 후기", url: "https://blog.encrypted.gg/203" },
    ],
    SKT_FELLOWSHIP: [
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "7기 수료식·최우수연구상 3팀", url: "https://news.sktelecom.com/216961" },
        { edition: "2024", type: PastWinnerType.OFFICIAL, title: "6기 성료·우수연구팀 4팀", url: "https://news.sktelecom.com/208536" },
        { edition: "2023", type: PastWinnerType.OFFICIAL, title: "5기 성료·대상/우수/장려 팀", url: "https://news.sktelecom.com/199818" },
        { edition: "2022", type: PastWinnerType.OFFICIAL, title: "4기 성료·대상/최우수/우수 팀", url: "https://news.sktelecom.com/183323" },
        { edition: "2021", type: PastWinnerType.OFFICIAL, title: "3기 우수연구팀 4팀 발표", url: "https://news.sktelecom.com/172888" },
        { edition: "2024", type: PastWinnerType.INTERVIEW, title: "6기 우수상 성신여대팀 (학교 소식)", url: "https://www.sungshin.ac.kr/main_kor/10941/subview.do?enc=Zm5jdDF8QEB8JTJGYmJzJTJGbWFpbl9rb3IlMkYzMTkyJTJGMTM4MjYyJTJGYXJ0Y2xWaWV3LmRvJTNG" },
        { edition: "2020", type: PastWinnerType.INTERVIEW, title: "2기 최우수팀 서울대 (SNU NOW)", url: "https://now.snu.ac.kr/past/73/4/2047" },
        { edition: "2022", type: PastWinnerType.INTERVIEW, title: "4기 3위팀 등 수료생 인터뷰 (SK커리어스)", url: "https://www.skcareersjournal.com/3236" },
    ],
    SHAKE: [
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "shake! 2025 최종 순위 (공식)", url: "https://shake.codes/results/2025" },
        { edition: "2024", type: PastWinnerType.OFFICIAL, title: "shake! 2024 최종 순위 (공식)", url: "https://shake.codes/results/2024" },
        { edition: "2023", type: PastWinnerType.OFFICIAL, title: "shake! 2023 최종 순위 (공식)", url: "https://shake.codes/results/2023" },
        { edition: "2022", type: PastWinnerType.OFFICIAL, title: "shake! 2022 최종 순위 (공식)", url: "https://shake.codes/results/2022" },
        { edition: "2021", type: PastWinnerType.OFFICIAL, title: "shake! 2021 최종 순위 (공식)", url: "https://shake.codes/results/2021" },
        { edition: "2020", type: PastWinnerType.OFFICIAL, title: "shake! 2020 최종 순위 (공식)", url: "https://shake.codes/results/2020" },
        { edition: "2019", type: PastWinnerType.OFFICIAL, title: "shake! 2019 최종 순위 (공식)", url: "https://shake.codes/results/2019" },
        { edition: "2021", type: PastWinnerType.BLOG, title: "2021 대상(1위) 수상 이력", url: "https://blog.cube219.me/about/award/" },
    ],
    ASCII_THON: [
        { edition: "2026", type: PastWinnerType.BLOG, title: "서비스 트랙 1등 Linkcare (GitHub)", url: "https://github.com/garden0324/garden0324" },
    ],
    GOORMTHON_SPRING: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "구름톤 전시관 (역대 출품작)", url: "https://9oormthon.goorm.io/collection" },
        { edition: "2026 봄", type: PastWinnerType.BLOG, title: "17기 최우수상 후기", url: "https://velog.io/@happynj2697/%EC%9D%B4%EB%A0%87%EA%B2%8C-%ED%96%89%EB%B3%B5%ED%95%9C-%ED%95%B4%EC%BB%A4%ED%86%A4%EC%9D%B4-%EC%9E%88%EC%97%88%EB%82%98-%EA%B5%AC%EB%A6%84%ED%86%A4-17%EA%B8%B0" },
        { edition: "2023 봄", type: PastWinnerType.BLOG, title: "5기 최우수상 똑닮안 후기", url: "https://velog.io/@dev_jiminn/Kakao-X-Goorm-%EA%B5%AC%EB%A6%84%ED%86%A4-5%EA%B8%B0-%EC%96%B4%EB%95%A0%EB%83%90%EB%A9%B4%EC%9A%94-3%EB%B0%95-4%EC%9D%BC%EA%B0%84%EC%9D%98-%EC%97%AC%EC%A0%95" },
    ],
    GOORMTHON_SUMMER: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "구름톤 전시관 (역대 출품작)", url: "https://9oormthon.goorm.io/collection" },
        { edition: "2024 여름", type: PastWinnerType.BLOG, title: "10기 대상 뿌리 후기", url: "https://joy.pe.kr/9oormthon-10th-review/" },
        { edition: "2023 여름", type: PastWinnerType.BLOG, title: "6기 1등 수상작 수눌수눌 (GitHub)", url: "https://github.com/9oormthon-6th" },
        { edition: "2023 여름", type: PastWinnerType.OFFICIAL, title: "6기 1등작 수눌수눌 전시 페이지 (공식)", url: "https://9oormthon.goorm.io/8cc5cd2c-2069-406f-8ae4-6d86bc1c8146" },
    ],
    GOORMTHON_FALL: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "구름톤 전시관 (역대 출품작)", url: "https://9oormthon.goorm.io/collection" },
        { edition: "2025 가을", type: PastWinnerType.BLOG, title: "15기 대상 호롱 후기", url: "https://velog.io/@seul9085/%EA%B5%AC%EB%A6%84%ED%86%A4-in-JEJU-15%EA%B8%B0-%EC%88%98%EC%83%81-%ED%9B%84%EA%B8%B0-%EB%8C%80%EC%83%81-%EC%84%9C%EB%A5%98%ED%95%A9%EA%B2%A9-%ED%8C%81" },
        { edition: "2025 가을", type: PastWinnerType.BLOG, title: "15기 최우수상 포트홀맵 제주 후기", url: "https://velog.io/@elaus00/%EA%B5%AC%EB%A6%84%ED%86%A4-15%EA%B8%B0-%ED%9B%84%EA%B8%B0-2" },
        { edition: "2023 가을", type: PastWinnerType.BLOG, title: "8기 최우수상 로그하맨 후기", url: "https://velog.io/@ptq124/%EA%B5%AC%EB%A6%84%ED%86%A49oormthon-8%EA%B8%B0-%ED%9B%84%EA%B8%B0" },
        { edition: "2023 가을", type: PastWinnerType.BLOG, title: "7기 최우수상 일있수꽝? (GitHub)", url: "https://github.com/goormthon/frontend" },
    ],
    GOORMTHON_WINTER: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "구름톤 전시관 (역대 출품작)", url: "https://9oormthon.goorm.io/collection" },
        { edition: "2024 겨울", type: PastWinnerType.OFFICIAL, title: "12기 최우수상 쉬이맨들 (공식 전시관)", url: "https://9oormthon.goorm.io/1754e699-7fb0-80ed-a242-da2065ec24b3" },
        { edition: "2025 겨울", type: PastWinnerType.BLOG, title: "16기 대상 삼춘한수 후기", url: "https://www.doyoon.fyi/blog/goormthon-16-retrospective" },
        { edition: "2024 겨울", type: PastWinnerType.BLOG, title: "12기 최우수상 후기", url: "https://velog.io/@horang12/%EA%B5%AC%EB%A6%84%ED%86%A4-%EC%B5%9C%EC%9A%B0%EC%88%98%EC%83%81-%ED%9B%84%EA%B8%B0" },
        { edition: "2024 겨울", type: PastWinnerType.BLOG, title: "9기 대상 스와이프 제주 후기", url: "https://velog.io/@seochan99/%EA%B5%AC%EB%A6%84%ED%86%A4-%EC%A0%9C%EC%A3%BC-9%EA%B8%B0-%ED%9B%84%EA%B8%B0%EC%8A%A4%EC%99%80%EC%9D%B4%ED%94%84-%EC%A0%9C%EC%A3%BC-%EA%B5%AC%EB%A6%84x%EC%B9%B4%EC%B9%B4%EC%98%A4-%EB%8C%80%EC%83%81" },
        { edition: "2022 겨울", type: PastWinnerType.BLOG, title: "4기 대상 바로해루 후기", url: "https://velog.io/@eamon3481/%EA%B5%AC%EB%A6%84%ED%86%A4kakao-x-goorm-in-Jeju-4%EA%B8%B0-%ED%9B%84%EA%B8%B0-%EB%B0%94%EB%A1%9C%ED%95%B4%EB%A3%A8" },
        { edition: "2022 겨울", type: PastWinnerType.BLOG, title: "4기 최우수상 나의 탐라 회고", url: "https://velog.io/@jmjmjmz732002/%EA%B5%AC%EB%A6%84%ED%86%A4-4%EA%B8%B0-%EC%B5%9C%EC%9A%B0%EC%88%98%EC%83%81-%EB%82%98%EC%9D%98-%ED%83%90%EB%9D%BC-%ED%9A%8C%EA%B3%A0" },
    ],
    ZERO100_BUILDERTHON: [
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "2025 AI 빌더톤 수상팀 소개 (전자신문)", url: "https://www.etnews.com/20251217000434" },
    ],
    DDALKKAKTON: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "딸깍톤 2026 순위·출품작 갤러리", url: "https://ttalkkakthon.vibecodingclub.kr/gallery" },
        { edition: "2026", type: PastWinnerType.BLOG, title: "3위 팀 'AI야 해줘' 후기", url: "https://velog.io/@d159123/%EB%82%98%EC%9D%98-%EC%B2%AB-%ED%95%B4%EC%BB%A4%ED%86%A4-%EB%94%B8%EA%B9%8D%ED%86%A4" },
    ],
    RALPHTHON: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "서울 2회 안내 속 1회 1·2위 팀", url: "https://luma.com/v68q8un9" },
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "GS 랄프톤 외부부문 1위 소개", url: "https://ralphthon.org/stories/gs-2026-agents-at-work/" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "SF 우승팀 Orchid 소개 (EO)", url: "https://www.eomag.io/article/ralphthon" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "서울 1회 1위팀 가사봇 (서울경제)", url: "https://www.sedaily.com/article/20015256" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "카카오 AI 돛 랄프톤 1위 (국제뉴스)", url: "https://www.gukjenews.com/news/articleView.html?idxno=3711370" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "ICML 랄프톤 트랙별 우승 (벤처스퀘어)", url: "https://www.venturesquare.net/1099291" },
        { edition: "2026", type: PastWinnerType.BLOG, title: "서울 1회 심사위원 후기(1·3위 소개)", url: "https://briandwjang.substack.com/p/8d3" },
    ],
    SNOWFLAKE_HACKATHON: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "2026 해커톤 트랙별 우승 발표", url: "https://www.snowflake.com/ko/news/press-releases/hackathon-2026-results/" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "2026 트랙별 1위 소개 (벤처스퀘어)", url: "https://www.venturesquare.net/1079505/" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "2026 우승팀 상권·정정당당 (디지털투데이)", url: "https://www.digitaltoday.co.kr/news/articleView.html?idxno=662058" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "2025 스트림릿 해커톤 1~4위 (바이라인)", url: "https://byline.network/2025/05/16-496/" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "2025 스트림릿 해커톤 결과 (벤처스퀘어)", url: "https://www.venturesquare.net/969168" },
    ],
    LABOR_DATA_AI_CONTEST: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "제5회 시상식 보도자료 (고용노동부)", url: "https://eiec.kdi.re.kr/policy/materialView.do?num=284507" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "역대 수상작 모음집 공지", url: "https://www.2026datacontest.co.kr/filaboard/detail.php?c=n&v=v&s=128" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "제5회 수상작 14개 소개 (파이낸셜뉴스)", url: "https://www.fnnews.com/news/202607211359556967" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "제5회 우수작 14개 선정 (뉴시스)", url: "https://www.newsis.com/view/NISX20260721_0003716925" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "제4회 수상작 소개 (헤럴드경제)", url: "https://biz.heraldcorp.com/article/10526839" },
        { edition: "2023", type: PastWinnerType.BLOG, title: "제2회 우수상 BalanceUp 소개", url: "https://www.datasciencelabs.org/blog/%EA%B3%A0%EC%9A%A9%EB%85%B8%EB%8F%99%EB%B6%80-%EA%B3%B5%EB%AA%A8%EC%A0%84/" },
    ],
    CLAUDE_CODE_HACKATHON: [
        { edition: "2026 4월", type: PastWinnerType.OFFICIAL, title: "Opus 4.7 해커톤 수상자 발표", url: "https://claude.com/blog/meet-the-winners-of-built-with-opus-4-7-claude-code-hackathon" },
        { edition: "2026 2월", type: PastWinnerType.OFFICIAL, title: "Opus 4.6 해커톤 수상자 발표", url: "https://claude.com/blog/meet-the-winners-of-our-built-with-opus-4-6-claude-code-hackathon" },
        { edition: "2026 4월", type: PastWinnerType.INTERVIEW, title: "4.7 수상자 6팀 소개 (EdTech Innovation Hub)", url: "https://www.edtechinnovationhub.com/news/a-doctor-a-carpenter-and-a-teacher-win-anthropics-global-opus-47-hackathon" },
        { edition: "2026 2월", type: PastWinnerType.INTERVIEW, title: "4.6 1위 CrossBeam 창업자 발표 세션", url: "https://claude.com/code-with-claude/session/sf-ext-listen-first-then-keep-thinking" },
        { edition: "2026 2월", type: PastWinnerType.INTERVIEW, title: "4.6 비개발자 수상자들 (GIGAZINE)", url: "https://gigazine.net/gsc_news/en/20260425-anthropic-hackathon" },
        { edition: "2026 2월", type: PastWinnerType.INTERVIEW, title: "4.6 변호사·의사 수상 (서울경제 영문)", url: "https://en.sedaily.com/news/2026/02/25/lawyers-doctors-sweep-ai-hackathon-as-builder-era-dawns" },
        { edition: "2026 2월", type: PastWinnerType.INTERVIEW, title: "4.6 3위 심장내과 의사 기사 (iMagazine)", url: "https://imagazine.pl/?p=256286" },
        { edition: "2026 4월", type: PastWinnerType.BLOG, title: "4.7 2위 Wrench Board 저장소", url: "https://github.com/Junkz3/wrench-board" },
    ],
    AI_EDUTHON: [
        { edition: "2022", type: PastWinnerType.INTERVIEW, title: "2022 SW·AI 에듀톤 교대 예선 1위 (전북일보)", url: "https://jjan.kr/article/20220614580219" },
    ],
    TOUR_DATA_CONTEST: [
        { edition: "2022", type: PastWinnerType.INTERVIEW, title: "2022 수상작 발표 기사 (스타뉴스)", url: "https://www.starnewskorea.com/business-life/2022/10/11/2022101110434988199" },
        { edition: "2021", type: PastWinnerType.INTERVIEW, title: "2021 대상 인디웨이·슈잉 (쿠키뉴스)", url: "https://www.kukinews.com/article/view/kuk202111180041" },
        { edition: "2025", type: PastWinnerType.BLOG, title: "2025 우수상 여기유 수상 소식", url: "https://xn--ok0b236bp0a.com/notice/3" },
        { edition: "2023", type: PastWinnerType.BLOG, title: "2023 우수상 DIB 개발 회고", url: "https://velog.io/@jmjmjmz732002/%ED%9A%8C%EA%B3%A0-2023-%EA%B4%80%EA%B4%91-%EB%8D%B0%EC%9D%B4%ED%84%B0-%ED%99%9C%EC%9A%A9-%EA%B3%B5%EB%AA%A8%EC%A0%84-%EC%9A%B0%EC%88%98%EC%83%81-DIB-%EB%B0%B1%EC%97%94%EB%93%9C-%EA%B0%9C%EB%B0%9C%EC%9E%90%EC%9E%85%EB%8B%88%EB%8B%A4" },
    ],
    ICT_WOMEN_LEADER: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "2026 협업프로젝트 최우수상 보도자료", url: "https://www.newswire.co.kr/newsRead.php?no=1048179" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "2026 최우수상 에버트레져 (바이라인)", url: "https://byline.network/2026/12/8394082094820438203482430/" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "한국IT여성의 날 시상 기사 (지디넷)", url: "https://zdnet.co.kr/view?no=20261126224734" },
    ],
    NEXON_MECATHON: [
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "메커톤 2026 수상팀 발표 (디스이즈게임)", url: "https://www.thisisgame.com/articles/427760" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "대상 해냈씌스·세컨드빅뱅 (디지털데일리)", url: "https://www.ddaily.co.kr/page/view/2026071316540699196" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "메커톤 2026 수상작 소개 (게임톡)", url: "https://www.gametoc.co.kr/news/articleView.html?idxno=109940" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "메커톤 2026 성료·수상작 (경향게임스)", url: "https://www.khgames.co.kr/news/articleView.html?idxno=306321" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "차수별 수상작 정리 (청년일보)", url: "https://www.youthdaily.co.kr/news/article.html?no=222909" },
    ],
    PIWUDA_PROJECT: [
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "2026 왕중왕전 수상팀 (전자신문)", url: "https://m.etnews.com/20260903000062" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "제15회 수상팀 (공식)", url: "https://ictcocpiuda.imweb.me/29" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "제14회 수상팀 (공식)", url: "https://ictcocpiuda.imweb.me/28" },
        { edition: "2024", type: PastWinnerType.OFFICIAL, title: "제13회 수상팀 (공식)", url: "https://ictcocpiuda.imweb.me/19" },
        { edition: "2024", type: PastWinnerType.OFFICIAL, title: "제12회 수상팀 (공식)", url: "https://ictcocpiuda.imweb.me/21" },
        { edition: "2023", type: PastWinnerType.OFFICIAL, title: "제11회 수상팀 (공식)", url: "https://ictcocpiuda.imweb.me/22" },
        { edition: "2023", type: PastWinnerType.OFFICIAL, title: "제10회 수상팀 (공식)", url: "https://ictcocpiuda.imweb.me/23" },
        { edition: "2022", type: PastWinnerType.OFFICIAL, title: "제9회 수상팀 (공식)", url: "https://ictcocpiuda.imweb.me/24" },
    ],
    GOV_AI_INNOVATION: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "성과대회 결과·대상 (과기정통부 보도자료)", url: "https://eiec.kdi.re.kr/policy/materialView.do?num=288672" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "인천공항 대상 수상 (아시아경제)", url: "https://view.asiae.co.kr/article/2026102814365400989" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "도로공사 2개 부문 수상 (일간투데이)", url: "https://www.dtoday.co.kr/news/articleView.html?idxno=800375" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "해양환경공단 최우수상 (에너지신문)", url: "https://www.energy-news.co.kr/news/articleView.html?idxno=229348" },
    ],
    BLOCKCHAIN_AI_HACKATHON: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "2026 수상팀 발표 (공식)", url: "https://opendid.org/hackathon/2026/results" },
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "2026 해커톤 성료·수상팀 (라온 뉴스룸)", url: "https://www.raongroup.com/ko/about/news_list/view/518" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "2025 수상팀 발표 (공식)", url: "https://opendid.org/hackathon/2025/results?view_mode=hkt_results" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "대상 파스칼팀 인터뷰 (지디넷)", url: "https://zdnet.co.kr/view?no=20261101144548" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "최우수상 B301팀 인터뷰 (지디넷)", url: "https://zdnet.co.kr/view?no=20261101153035" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "우수상 모비스코어 인터뷰 (지디넷)", url: "https://zdnet.co.kr/view?no=20261110210629" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "2025 대상 위임팀 등 결과 (보안뉴스)", url: "http://www.boannews.com/news/articleView.html?idxno=139471" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "우수상 투데이알피지 인터뷰 (지디넷)", url: "https://zdnet.co.kr/view/?no=20251022215854" },
    ],
    NAMUHX_HACKATHON: [
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "제2회 대상 '가드' 등 결과 (머니투데이)", url: "https://www.mt.co.kr/living/2026/07/06/2026070610364417628" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "제2회 수상팀 발표 (아이뉴스24)", url: "http://inews24.com/view/1982708" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "제2회 결선·수상팀 (인사이트코리아)", url: "https://www.insightkorea.co.kr/news/articleView.html?idxno=249616" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "제1회 대상 '이음' 등 결과 (아시아경제 영문)", url: "https://view.asiae.co.kr/en/article/2025120809113903102" },
    ],
    NL_DATA_CONTEST: [
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "2025 최종 결과 발표 (국립중앙도서관)", url: "https://www.nl.go.kr/NL/contents/N50601000000.do?schM=view&id=53422&schBcid=normal0202" },
        { edition: "2024", type: PastWinnerType.OFFICIAL, title: "2024 최종 심사결과 (도서관 정보나루)", url: "https://www.data4library.kr/noticeV?cn=207" },
        { edition: "2021", type: PastWinnerType.OFFICIAL, title: "제6회 빅데이터 공모전 결과 (전신)", url: "https://www.nl.go.kr/NL/contents/N50603000000.do?schM=view&id=40024&schBcid=normal0302" },
    ],
    JST_DODREAM: [
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "2025 대상 군산대 plowdata팀 (대학저널)", url: "https://dhnews.co.kr/news/view/1065573925886605" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "2025 대상 수상 소식 (중앙이코노미뉴스)", url: "https://www.joongangenews.com/news/articleView.html?idxno=433567" },
    ],
    MIRAE_ASSET_AI: [
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "제10회 대상 '다햄' 팀 공시 에이전트 (스마트투데이)", url: "https://www.smarttoday.co.kr/ko-kr/articles/113131" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "제9회 대상 수상팀 소개 (스마트투데이)", url: "https://www.smarttoday.co.kr/ko-kr/articles/93789" },
        { edition: "2024", type: PastWinnerType.INTERVIEW, title: "2024 AI·DATA 페스티벌 대상 (스마트투데이)", url: "https://www.smarttoday.co.kr/ko-kr/articles/62106" },
        { edition: "2023", type: PastWinnerType.INTERVIEW, title: "2023 빅데이터 페스티벌 대상 (스마트투데이)", url: "https://www.smarttoday.co.kr/ko-kr/articles/36093" },
        { edition: "2024", type: PastWinnerType.INTERVIEW, title: "2024 대상 '퍼스널LLM' 조선대팀 (학교 소식)", url: "https://www4.chosun.ac.kr/sw/12333/subview.do?enc=Zm5jdDF8QEB8JTJGYmJzJTJGc3clMkYxMTI5JTJGMjE2NzY1JTJGYXJ0Y2xWaWV3LmRvJTNG" },
        { edition: "2022", type: PastWinnerType.INTERVIEW, title: "2022 빅데이터 페스티벌 수상팀 (전자신문)", url: "https://m.etnews.com/20221125000202" },
        { edition: "2022", type: PastWinnerType.BLOG, title: "ESG 부문 최우수상 수상 코드 (GitHub)", url: "https://github.com/ghghgj/2022-mirae-asset-bigdata-festival" },
    ],
    YOGIYO_HACKATHON: [
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "요기요×오라클 해커톤 수상팀 (인사이트)", url: "https://www.insight.co.kr/news/572521" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "수상 3팀·프로젝트 소개 (로이슈)", url: "https://www.lawissue.co.kr/view.php?ud=202609081947403123204ead0791_12" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "대상 '먹크크' 등 결과 보도 (스페셜타임스)", url: "https://www.specialtimes.co.kr/news/articleView.html?idxno=460257" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "AI 해커톤 성료 보도 (인더뉴스)", url: "https://www.inthenews.co.kr/news/article.html?no=91578" },
    ],
    BDAI_SUPERBAI_HACKATHON: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "제1회 1등 'SEEN' 수상자 소개 (슈퍼브에이아이)", url: "https://blog-ko.superb-ai.com/vision-ai-hackathon-industrial-safety/" },
    ],
    BDAI_SUPERBAI_VISION_2027: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "제1회 1등 'SEEN' 수상자 소개 (슈퍼브에이아이)", url: "https://blog-ko.superb-ai.com/vision-ai-hackathon-industrial-safety/" },
    ],
    ASK_2027: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "ASK 2026 시상식 보도자료 (과기정통부)", url: "https://www.korea.kr/briefing/pressReleaseView.do?newsId=156757738" },
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "트랙별 수상팀 전체 명단 (한국연구재단 웹진)", url: "https://webzine.nrf.re.kr/magazine/2605/sub9.php" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "트랙별 대상·최우수 수상팀 (NK경제)", url: "http://www.nkeconomy.com/news/articleView.html?idxno=16459" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "트랙1 최우수상 아주대팀 (학교 뉴스)", url: "https://www.ajou.ac.kr/kr/ajou/studentNews.do?mode=view&articleNo=367873" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "트랙1 최우수상 Turb Surfers (베리타스알파)", url: "https://www.veritas-a.com/news/articleView.html?idxno=611254" },
        { edition: "2026", type: PastWinnerType.BLOG, title: "트랙1 대상 DIL 연구실 소식", url: "https://sites.google.com/view/kanggroup/news" },
        { edition: "2026", type: PastWinnerType.BLOG, title: "트랙1 우수상 수상 (서울대 BI연구실)", url: "https://snu-bi.github.io/awards/" },
    ],
    SEOUL_TOUR_PROMPTHON: [
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "수상 6팀·프로젝트 소개 (숙박매거진)", url: "https://www.sukbakmagazine.com/news/articleView.html?idxno=70308" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "트랙별 수상팀 정리 (디스커버리뉴스)", url: "https://www.discoverynews.kr/news/articleView.html?idxno=1109607" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "프롬프톤 성료·최우수 'Seoul Ready' (서울시티)", url: "https://www.seoulcity.co.kr/news/articleView.html?idxno=553204" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "수상팀 결과 보도 (이뉴스투데이)", url: "http://www.enewstoday.co.kr/news/articleView.html?idxno=2503865" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "프롬프톤 성료·수상 6팀 (천지일보)", url: "https://www.newscj.com/news/articleView.html?idxno=3457237" },
    ],
    COM2US_COMON_3: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "제2회 수상작 발표 (컴투스온)", url: "https://on.com2us.com/content/2nd-comon-contest-winners-announcement/" },
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "제2회 수상작 보도자료", url: "https://on.com2us.com/press/%EC%A0%9C2%ED%9A%8C-%EC%BB%B4%ED%88%AC%EC%8A%A4-%EA%B8%80%EB%A1%9C%EB%B2%8C-%EA%B2%8C%EC%9E%84%EA%B0%9C%EB%B0%9C-%EA%B3%B5%EB%AA%A8%EC%A0%84-%EC%BB%B4%EC%98%A8-%EC%88%98%EC%83%81/" },
        { edition: "2025", type: PastWinnerType.OFFICIAL, title: "제2회 개막 글 (1회 대상작 소개)", url: "https://on.com2us.com/content/comon2025/" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "제1회 수상작 4편 기사 (엑스포츠뉴스)", url: "https://www.xportsnews.com/article/1984347" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "제1회 수상작 기사 (지디넷)", url: "https://zdnet.co.kr/view/?no=20250409151111" },
        { edition: "2025", type: PastWinnerType.INTERVIEW, title: "제1회 수상작 기사 (쿠키뉴스)", url: "https://www.kukinews.com/article/view/kuk202504090074" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "제2회 대상 '소울 블레이드' (게임메카)", url: "https://www.gamemeca.com/view.php?gid=1773790" },
    ],
    SPEED_DEMON_2: [
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "Speed Demon 2026 결과·수상팀", url: "https://www.raptors.dev/project/speed-demon-2026-every-millisecond-is-a-soul" },
        { edition: "2026", type: PastWinnerType.OFFICIAL, title: "Speed Demon 2026 수상자 페이지", url: "https://speeddemon.dev/winners" },
        { edition: "2026", type: PastWinnerType.BLOG, title: "글쓰기상 수상 후기 (Cache Me)", url: "https://dev.to/manusingh/i-misread-my-profiler-my-rewrite-made-it-slower-and-two-lines-cut-memory-by-60-ja3" },
        { edition: "2026", type: PastWinnerType.BLOG, title: "글쓰기상 수상 후기 (deez attacher)", url: "https://dev.to/realist/my-ab-rig-had-95-confidence-intervals-and-was-wrong-in-both-directions-14l6" },
        { edition: "2026", type: PastWinnerType.BLOG, title: "4위 팀 후기 (상위권 결과 언급)", url: "https://dev.to/nikhil_09/the-run-that-counted-faster-than-third-place-on-two-tracks-and-still-fourth-489g" },
    ],
    GG_AUTONOMOUS_DRIVING_2027: [
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "2026 대회 대상 '오토갱' (경인일보)", url: "https://www.kyeongin.com/article/1759025" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "2026 본선 결과 기사 (아시아투데이)", url: "https://www.asiatoday.co.kr/kn/view.php?key=20260212010004392" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "2026 본선·시상 기사 (이데일리)", url: "https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=02004086645349864" },
        { edition: "2026", type: PastWinnerType.INTERVIEW, title: "수상팀 멘토링 기사 (경기일보)", url: "https://www.kyeonggi.com/article/20260708580389" },
    ],
};

const PAST_WINNER_TYPE_ORDER = [PastWinnerType.OFFICIAL, PastWinnerType.INTERVIEW, PastWinnerType.BLOG];
const PAST_WINNER_TYPE_CLASS = {
    [PastWinnerType.OFFICIAL]: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    [PastWinnerType.INTERVIEW]: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    [PastWinnerType.BLOG]: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

let pastWinnersByName = null;
function getPastWinnersByName(name) {
    if (!pastWinnersByName) {
        pastWinnersByName = {};
        Object.entries(HackathonPastWinners).forEach(([key, items]) => {
            if (Hackathon[key] && items.length) {
                pastWinnersByName[Hackathon[key].name] = [...items].sort((a, b) =>
                    String(b.edition).localeCompare(String(a.edition)) ||
                    PAST_WINNER_TYPE_ORDER.indexOf(a.type) - PAST_WINNER_TYPE_ORDER.indexOf(b.type));
            }
        });
    }
    return pastWinnersByName[name] || [];
}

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

// ── 동아리 공식 채널·후기 ──
// 키는 기수 표시를 뺀 동아리 키입니다 (SOPT_1·SOPT_2 → SOPT, NEXTERS_SUMMER → NEXTERS, TOBIGS_H1 → TOBIGS). getClubLinks(key) 로 읽어요.
// channels: 동아리 공식 홈페이지에 걸린 링크만 (모음 사이트 금지). type 은 화면에 그대로 보이는 이름 (Instagram, LinkedIn, YouTube, 블로그, 브런치, 미디엄, Facebook, Threads, GitHub, 카카오톡 채널)
// reviews: 참가자가 직접 쓴 후기·회고 글 {title, author, site, date: "YYYY-MM-DD", url}. 광고·모음 사이트 제외. 화면에서는 최신순으로 최대 5개만 보여요.
// 2026-12-27 수집. 새 후기를 찾으면 해당 동아리 reviews 에 한 줄 추가하면 됩니다.
const ClubLinks = {
    AUSG: {"reviews": [{"title": "AUSG(아우쓱) 후기: 두 기수를 지내며 써보는 IT 동아리 회고 글", "author": "개발자 단민", "site": "블로그", "date": "2022-06-14", "url": "https://www.jeong-min.com/11-ausg/"}, {"title": "AUSG 3개월간의 회고록 Part.2", "author": "coffee-con", "site": "velog", "date": "2021-10-30", "url": "https://velog.io/@coffee-con/AUSG-3%EA%B0%9C%EC%9B%94%EA%B0%84%EC%9D%98-%ED%9A%8C%EA%B3%A0%EB%A1%9D-Part.2-g6twpv4k"}, {"title": "AUSG 3개월간의 회고록 Part.1", "author": "coffee-con", "site": "velog", "date": "2021-09-19", "url": "https://velog.io/@coffee-con/AUSG-3%EA%B0%9C%EC%9B%94%EA%B0%84%EC%9D%98-%ED%9A%8C%EA%B3%A0%EB%A1%9D-Part.1"}, {"title": "AUSG 2기로 활동하게 됐습니다.", "author": "Yoonho", "site": "블로그", "date": "2018-09-05", "url": "https://blog.yoonho.site/2018-09-05-ausg-2th/"}]},
    BOAZ: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/boaz_bigdata"}, {"type": "YouTube", "url": "https://www.youtube.com/@bigdataboaz4452"}, {"type": "미디엄", "url": "https://medium.com/@boaz.team.research"}], "reviews": [{"title": "[BOAZ] 26기 분석 합격 후기", "author": "@gksmfly", "site": "velog", "date": "2026-08-30", "url": "https://velog.io/@gksmfly/BOAZ-26%EA%B8%B0-%EB%B6%84%EC%84%9D"}, {"title": "[BOAZ] 20기 엔지니어링 합격 후기", "author": "Jiwan Ahn", "site": "velog", "date": "2023-01-11", "url": "https://velog.io/@synoti21/BOAZ-20%EA%B8%B0-%EC%97%94%EC%A7%80%EB%8B%88%EC%96%B4%EB%A7%81-%ED%95%A9%EA%B2%A9-%ED%9B%84%EA%B8%B0-%EA%B0%9C%EC%9D%B8%EC%A0%81%EC%9D%B8-%EC%9D%B4%EC%95%BC%EA%B8%B0"}, {"title": "BOAZ 시각화 부문 합격 후기", "author": "김수", "site": "velog", "date": "2023-01-11", "url": "https://velog.io/@snghx/%EB%B3%B4%EC%95%84%EC%A6%88BOAZ-%EC%8B%9C%EA%B0%81%ED%99%94-%EB%B6%80%EB%AC%B8-%ED%95%A9%EA%B2%A9-%ED%9B%84%EA%B8%B0"}, {"title": "보아즈 분석 부문 합격 후기", "author": "장우솔", "site": "velog", "date": "2022-08-05", "url": "https://velog.io/@jus6886/%EB%B3%B4%EC%95%84%EC%A6%88-%EB%B6%84%EC%84%9D-%EB%B6%80%EB%AC%B8-%ED%95%A9%EA%B2%A9-%ED%9B%84%EA%B8%B0"}]},
    CEOS: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/ceos.sinchon/"}, {"type": "GitHub", "url": "https://github.com/CEOS-Developers"}], "reviews": [{"title": "[CEOS] 신촌연합 IT 창업동아리 세오스 23기 백엔드 서류+면접 최종합격 후기", "author": "신애", "site": "velog", "date": "2026-08-11", "url": "https://velog.io/@shinae1023/CEOS-%EC%84%B8%EC%98%A4%EC%8A%A4-23%EA%B8%B0-%EB%B0%B1%EC%97%94%EB%93%9C-%EC%84%9C%EB%A5%98%EB%A9%B4%EC%A0%91-%EC%B5%9C%EC%A2%85%ED%95%A9%EA%B2%A9-%ED%9B%84%EA%B8%B0"}, {"title": "CEOS 세오스 21기 백엔드 합격 후기", "author": "찰롱지", "site": "velog", "date": "2025-03-03", "url": "https://velog.io/@challonsy/CEOS-%EC%84%B8%EC%98%A4%EC%8A%A4-21%EA%B8%B0-%EB%B0%B1%EC%97%94%EB%93%9C-%ED%95%A9%EA%B2%A9-%ED%9B%84%EA%B8%B0"}, {"title": "CEOS 20th 프론트엔드 활동 후기, 회고", "author": "tissue", "site": "velog", "date": "2025-02-07", "url": "https://velog.io/@gabujwb/CEOS-20th-%ED%94%84%EB%A1%A0%ED%8A%B8%EC%97%94%EB%93%9C-%ED%99%9C%EB%8F%99-%ED%9B%84%EA%B8%B0-%ED%9A%8C%EA%B3%A0"}, {"title": "세오스(CEOS) 합격 후기", "author": "JEONG KI MIN", "site": "velog", "date": "2024-03-04", "url": "https://velog.io/@nimikgnoej/%EC%84%B8%EC%98%A4%EC%8A%A4CEOS-%ED%95%A9%EA%B2%A9-%ED%9B%84%EA%B8%B0"}, {"title": "CEOS 15기, 16기, 17기 회고", "author": "krkorklo", "site": "velog", "date": "2023-08-26", "url": "https://velog.io/@krkorklo58/CEOS-15%EA%B8%B0-16%EA%B8%B0-17%EA%B8%B0-%ED%9A%8C%EA%B3%A0"}]},
    CLOUD_CLUB: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/cloudclub.kr/"}, {"type": "LinkedIn", "url": "https://www.linkedin.com/company/cloudclub-kr"}, {"type": "YouTube", "url": "https://www.youtube.com/@cloudclub-kr"}, {"type": "GitHub", "url": "https://github.com/cloud-club"}], "reviews": [{"title": "클라우드 클럽 활동 후기", "author": "김유경", "site": "velog", "date": "2025-07-11", "url": "https://velog.io/@yukyung_16/%ED%81%B4%EB%9D%BC%EC%9A%B0%EB%93%9C-%ED%81%B4%EB%9F%BD-%ED%99%9C%EB%8F%99-%ED%9A%8C%EA%B3%A0"}]},
    CMC: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/cmc__official/"}, {"type": "LinkedIn", "url": "https://www.linkedin.com/company/central-makeus-challenge-cmc/"}], "reviews": [{"title": "cmc 17기 Server 활동 후기 🎓", "author": "노을", "site": "velog", "date": "2025-08-25", "url": "https://velog.io/@0sunset0/cmc-17%EA%B8%B0-Server-%ED%99%9C%EB%8F%99-%ED%9B%84%EA%B8%B0"}, {"title": "CMC 12기 iOS 파트 회고", "author": "bono", "site": "velog", "date": "2023-03-30", "url": "https://velog.io/@haeun_/CMC-12기-iOS-회고"}, {"title": "[대외활동] 메이커스(MakeUs) 7기 안드로이드 수료!", "author": "에짱", "site": "velog", "date": "2021-08-20", "url": "https://velog.io/@ejjjang0414/%EB%A9%94%EC%9D%B4%EC%BB%A4%EC%8A%A4MakeUs-7%EA%B8%B0-%EC%88%98%EB%A3%8C"}]},
    COTATO: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/cotato_official/"}, {"type": "GitHub", "url": "https://github.com/IT-Cotato"}, {"type": "카카오톡 채널", "url": "https://pf.kakao.com/_LQLyG"}], "reviews": [{"title": "집:적 | 해커톤 1등, 보이지 않는 집안일의 기여를 기록하다", "author": "di", "site": "velog", "date": "2026-09-17", "url": "https://velog.io/@manduu/%EC%A7%91%EC%A0%81-%ED%95%B4%EC%BB%A4%ED%86%A4-1%EB%93%B1-%EB%B3%B4%EC%9D%B4%EC%A7%80-%EC%95%8A%EB%8A%94-%EC%A7%91%EC%95%88%EC%9D%BC%EC%9D%98-%EA%B8%B0%EC%97%AC%EB%A5%BC-%EA%B8%B0%EB%A1%9D%ED%95%98%EB%8B%A4"}, {"title": "IT 연합 동아리 코테이토 활동 회고록", "author": "박상현", "site": "velog", "date": "2026-04-07", "url": "https://velog.io/@noeyhgnas/IT%EC%97%B0%ED%95%A9-%EB%8F%99%EC%95%84%EB%A6%AC-%EC%BD%94%ED%85%8C%EC%9D%B4%ED%86%A0-%ED%99%9C%EB%8F%99-%ED%9A%8C%EA%B3%A0%EB%A1%9D"}, {"title": "[IT 연합동아리 코테이토] 10기 회고", "author": "CHO YOUNG SEO", "site": "velog", "date": "2025-02-23", "url": "https://velog.io/@jjwm10625/IT-%EC%97%B0%ED%95%A9%EB%8F%99%EC%95%84%EB%A6%AC-%EC%BD%94%ED%85%8C%EC%9D%B4%ED%86%A0-10%EA%B8%B0-%ED%9A%8C%EA%B3%A0"}, {"title": "코테이토 5th-cokathon 회고", "author": "채은", "site": "velog", "date": "2025-02-02", "url": "https://velog.io/@codmsdlrltgjqm/%EC%BD%94%ED%85%8C%EC%9D%B4%ED%86%A0-5th-cokathon-%ED%9A%8C%EA%B3%A0"}, {"title": "IT 연합 동아리 '코테이토' 백엔드 파트장 회고록 - 1", "author": "우기", "site": "velog", "date": "2024-08-26", "url": "https://velog.io/@qjvk2880/IT-%EC%97%B0%ED%95%A9-%EB%8F%99%EC%95%84%EB%A6%AC-%EC%BD%94%ED%85%8C%EC%9D%B4%ED%86%A0-%EB%B0%B1%EC%97%94%EB%93%9C-%ED%8C%8C%ED%8A%B8%EC%9E%A5-%ED%9A%8C%EA%B3%A0%EB%A1%9D"}]},
    DDD: {"reviews": [{"title": "[연합동아리 DDD 12기] 서버 합격 회고", "author": "이승준", "site": "velog", "date": "2025-05-06", "url": "https://velog.io/@sengjun0624/%EC%97%B0%ED%95%A9%EB%8F%99%EC%95%84%EB%A6%AC-DDD-12%EA%B8%B0-%EC%84%9C%EB%B2%84-%ED%95%A9%EA%B2%A9-%ED%9A%8C%EA%B3%A0"}, {"title": "DDD 9기 서버 파트 합격 후기, OT", "author": "Choo의 머릿속", "site": "블로그", "date": "2023-05-20", "url": "https://choo.oopy.io/381f3909-7d4e-45de-b610-945d6e339077"}]},
    DEPROMEET: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/depromeet/"}, {"type": "LinkedIn", "url": "https://www.linkedin.com/company/depromeet/"}, {"type": "미디엄", "url": "https://depromeet.medium.com/"}, {"type": "GitHub", "url": "https://github.com/depromeet/"}], "reviews": [{"title": "막내온탑 막내가 뽀개주는 💥뽀각💥팀 중간 회고", "author": "조혜원", "site": "디스콰이엇", "date": "2024-07-28", "url": "https://disquiet.io/articles/8BsoaA"}, {"title": "🏊‍♂️수영 기록 아카이빙 서비스, Swimie 중간 회고", "author": "양원채", "site": "디스콰이엇", "date": "2024-07-28", "url": "https://disquiet.io/articles/kmszo2"}, {"title": "⚾️ 내가 만들어가는 야구장 좌석 시야 서비스, SPOT! 중간 회고", "author": "신은지", "site": "디스콰이엇", "date": "2024-07-27", "url": "https://disquiet.io/articles/Q0sEPn"}, {"title": "[디프만] 14기 서버 활동 회고", "author": "yb__char 차윤범", "site": "velog", "date": "2024-02-24", "url": "https://velog.io/@uiurihappy/%EB%94%94%ED%94%84%EB%A7%8C-14%EA%B8%B0-%EC%84%9C%EB%B2%84-%ED%9A%8C%EA%B3%A0"}]},
    DND: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/dnd.ac"}, {"type": "LinkedIn", "url": "https://www.linkedin.com/company/dndacademy/"}, {"type": "YouTube", "url": "https://www.youtube.com/channel/UCLzVjG8j1m4X8TSpMF-x5yw"}, {"type": "Facebook", "url": "https://www.facebook.com/DNDACADEMY"}, {"type": "GitHub", "url": "https://github.com/dnd-side-project"}], "reviews": [{"title": "[모여락 ①] DND 14기 프론트엔드 회고", "author": "@meteorqz6", "site": "velog", "date": "2026-11-21", "url": "https://velog.io/@meteorqz6/%EB%AA%A8%EC%97%AC%EB%9D%BD-DND-14%EA%B8%B0-%ED%9A%8C%EA%B3%A0"}, {"title": "DND 15기, 둘픽을 출시하며 배운 것들 - 백엔드 개발 회고 (초안)", "author": "윤준석", "site": "velog", "date": "2026-09-13", "url": "https://velog.io/@junseok0304/DND-15%EA%B8%B0-%EB%91%98%ED%94%BD%EC%9D%84-%EC%B6%9C%EC%8B%9C%ED%95%98%EB%A9%B0-%EB%B0%B0%EC%9A%B4-%EA%B2%83%EB%93%A4-%EB%B0%B1%EC%97%94%EB%93%9C-%EA%B0%9C%EB%B0%9C-%ED%9A%8C%EA%B3%A0"}, {"title": "DND 12기 합격 & 활동 후기", "author": "정동환", "site": "velog", "date": "2025-03-02", "url": "https://velog.io/@ehdghks12/DND-12%EA%B8%B0-%ED%95%A9%EA%B2%A9-%ED%99%9C%EB%8F%99-%ED%9B%84%EA%B8%B0"}, {"title": "[DND] 합격 및 활동 후기", "author": "RTUnu12", "site": "velog", "date": "2024-08-30", "url": "https://velog.io/@rtunu12/DND-%ED%95%A9%EA%B2%A9-%EB%B0%8F-%ED%99%9C%EB%8F%99-%ED%9B%84%EA%B8%B0"}, {"title": "DND 10기 활동 후기 및 남의위키 제작기", "author": "여경", "site": "velog", "date": "2024-06-10", "url": "https://velog.io/@spolice/namui-wikiDnD"}]},
    GOORMTHON_UNIV: {"channels": [{"type": "블로그", "url": "https://9oormthonuniv.tistory.com/"}], "reviews": [{"title": "[후기] 구름톤 유니브 4기 시즌톤 회고", "author": "용", "site": "velog", "date": "2025-12-11", "url": "https://velog.io/@pop9814/%EA%B5%AC%EB%A6%84%ED%86%A4-%EC%9C%A0%EB%8B%88%EB%B8%8C-4%EA%B8%B0-%EC%8B%9C%EC%A6%8C%ED%86%A4-%ED%9B%84%EA%B8%B0"}, {"title": "KaKao X 9oormthonUNIV 경기대학교 기획파트 1차 스터디 회고", "author": "스트링", "site": "velog", "date": "2025-04-12", "url": "https://velog.io/@kimzooci/KaKao-X-9oormthonUNIV-%EA%B2%BD%EA%B8%B0%EB%8C%80%ED%95%99%EA%B5%90-%EA%B8%B0%ED%9A%8D%ED%8C%8C%ED%8A%B8-1%EC%B0%A8-%EC%8A%A4%ED%84%B0%EB%94%94-%ED%9A%8C%EA%B3%A0"}, {"title": "[KDC] 구름톤 유니브 3rd 스터디 후기", "author": "다은", "site": "velog", "date": "2024-10-04", "url": "https://velog.io/@dooo_it_ly/KDC-%EA%B5%AC%EB%A6%84%ED%86%A4-%EC%9C%A0%EB%8B%88%EB%B8%8C-3rd-%EC%8A%A4%ED%84%B0%EB%94%94-%ED%9B%84%EA%B8%B0"}, {"title": "[대외활동] 구름톤 유니브 2기 벚꽃톤 프론트엔드 기술 회고 (최우수상 발표몇분팀)", "author": "진지현", "site": "velog", "date": "2024-07-12", "url": "https://velog.io/@zz4536/%EB%8C%80%EC%99%B8%ED%99%9C%EB%8F%99-%EA%B5%AC%EB%A6%84%ED%86%A4-%EC%9C%A0%EB%8B%88%EB%B8%8C-2%EA%B8%B0-%EB%B2%9A%EA%BD%83%ED%86%A4-%ED%9A%8C%EA%B3%A0"}, {"title": "[ 구름톤 유니브 2기 ] 벚꽃톤 회고", "author": "라마", "site": "velog", "date": "2024-03-25", "url": "https://velog.io/@sda5124/%EA%B5%AC%EB%A6%84%ED%86%A4-%EC%9C%A0%EB%8B%88%EB%B8%8C-2%EA%B8%B0-%EB%B2%9A%EA%BD%83%ED%86%A4-%ED%9A%8C%EA%B3%A0"}]},
    ITTA: {"reviews": [{"title": "[회고록] 대학생 연합 IT 동아리, 잇타 5기 활동 회고", "author": "Minha Kang", "site": "velog", "date": "2024-08-18", "url": "https://velog.io/@m2na/%ED%9A%8C%EA%B3%A0%EB%A1%9D-%EB%8C%80%ED%95%99%EC%83%9D-%EC%97%B0%ED%95%A9-IT-%EB%8F%99%EC%95%84%EB%A6%AC-%EC%9E%87%ED%83%80-5%EA%B8%B0-%ED%99%9C%EB%8F%99-%ED%9A%8C%EA%B3%A0"}]},
    JECT: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/ject.official"}, {"type": "GitHub", "url": "https://github.com/JECT-Study"}], "reviews": [{"title": "[젝트 4기 최종 활동 리뷰] 인플레이스(Inflace) 프론트엔드 개발 회고", "author": "Seonghoon Cho", "site": "velog", "date": "2026-07-13", "url": "https://velog.io/@shunn2/%EC%A0%9D%ED%8A%B8-4%EA%B8%B0-%EC%B5%9C%EC%A2%85-%ED%99%9C%EB%8F%99-%EB%A6%AC%EB%B7%B0-%EC%9D%B8%ED%94%8C%EB%A0%88%EC%9D%B4%EC%8A%A4Inflace-%ED%94%84%EB%A1%A0%ED%8A%B8%EC%97%94%EB%93%9C-%EA%B0%9C%EB%B0%9C-%ED%9A%8C%EA%B3%A0"}, {"title": "젝트 마무리 후기", "author": "박상준", "site": "velog", "date": "2026-07-12", "url": "https://velog.io/@sj0724/%EC%A0%9D%ED%8A%B8-%EB%A7%88%EB%AC%B4%EB%A6%AC-%ED%9B%84%EA%B8%B0"}, {"title": "Ject 4기 활동 리뷰 (2차)", "author": "B1nz", "site": "velog", "date": "2026-07-11", "url": "https://velog.io/@202158069/Ject-4%EA%B8%B0-%ED%99%9C%EB%8F%99-%EB%A6%AC%EB%B7%B0-2%EC%B0%A8"}, {"title": "젝트 4기 회고(1)", "author": "sohyoeun", "site": "velog", "date": "2026-06-20", "url": "https://velog.io/@she1018/%EC%A0%9D%ED%8A%B8-4%EA%B8%B0-%ED%9A%8C%EA%B3%A01"}, {"title": "젝트 최종 활동 후기", "author": "ljh", "site": "velog", "date": "2025-10-22", "url": "https://velog.io/@whdgur5717/%EC%A0%9D%ED%8A%B8-%ED%99%9C%EB%8F%99-%ED%9B%84%EA%B8%B0"}]},
    KUSITMS: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/kusitms_official/"}, {"type": "LinkedIn", "url": "https://www.linkedin.com/company/kusitms-official/"}, {"type": "YouTube", "url": "https://www.youtube.com/@KUSITMS_Official"}, {"type": "블로그", "url": "https://blog.naver.com/kusitms28"}, {"type": "GitHub", "url": "https://github.com/kusitms-com"}], "reviews": [{"title": "[큐시즘 34기] OB 초청 데이", "author": "광천토굴새우젓", "site": "velog", "date": "2026-12-09", "url": "https://velog.io/@heremyhands77/%ED%81%90%EC%8B%9C%EC%A6%98-34%EA%B8%B0-OB-%EC%B4%88%EC%B2%AD-%EB%8D%B0%EC%9D%B4"}, {"title": "큐시즘 34기, 전시회를 마치다", "author": "윤지", "site": "velog", "date": "2026-12-05", "url": "https://velog.io/@jjuyaluv0608/%ED%81%90%EC%8B%9C%EC%A6%98-34%EA%B8%B0-%EC%A0%84%EC%8B%9C%ED%9A%8C%EB%A5%BC-%EB%A7%88%EC%B9%98%EB%8B%A4"}, {"title": "[한국대학생IT경영학회 / 큐시즘] - 밋업 프로젝트 중간 회고", "author": "aG", "site": "velog", "date": "2026-11-25", "url": "https://velog.io/@yunji1014/%ED%95%9C%EA%B5%AD%EB%8C%80%ED%95%99%EC%83%9DIT%EA%B2%BD%EC%98%81%ED%95%99%ED%9A%8C-%ED%81%90%EC%8B%9C%EC%A6%98-%EB%B0%8B%EC%97%85-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%EC%A4%91%EA%B0%84-%ED%9A%8C%EA%B3%A0"}, {"title": "한국대학생IT경영학회 큐시즘 34기 밋업 중간 회고", "author": "고슴이", "site": "velog", "date": "2026-11-18", "url": "https://velog.io/@peisonger/%ED%95%9C%EA%B5%AD%EB%8C%80%ED%95%99%EC%83%9DIT%EA%B2%BD%EC%98%81%ED%95%99%ED%9A%8C-%ED%81%90%EC%8B%9C%EC%A6%98-34%EA%B8%B0-%EB%B0%8B%EC%97%85-%EC%A4%91%EA%B0%84-%ED%9A%8C%EA%B3%A0"}, {"title": "바라보던 하늘이, 우리가 오가는 일상이 되도록 ✈️ — KUSITMS 34기 기업 프로젝트 회고", "author": "chaeyeon", "site": "velog", "date": "2026-10-11", "url": "https://velog.io/@zx_0501/%EB%B0%94%EB%9D%BC%EB%B3%B4%EB%8D%98-%ED%95%98%EB%8A%98%EC%9D%B4-%EC%9A%B0%EB%A6%AC%EA%B0%80-%EC%98%A4%EA%B0%80%EB%8A%94-%EC%9D%BC%EC%83%81%EC%9D%B4-%EB%90%98%EB%8F%84%EB%A1%9D-KUSITMS-34%EA%B8%B0-%EA%B8%B0%EC%97%85-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-%ED%9A%8C%EA%B3%A0"}]},
    LIKELION: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/likelion.official/"}, {"type": "YouTube", "url": "https://www.youtube.com/channel/UCYaDkwVaOhuoe_LuFr3lWkA"}, {"type": "브런치", "url": "https://brunch.co.kr/@likelion"}, {"type": "Facebook", "url": "https://www.facebook.com/likelion.net"}, {"type": "카카오톡 채널", "url": "https://pf.kakao.com/_iyUBM"}], "reviews": [{"title": "멋쟁이 사자처럼 13기 중앙 해커톤 회고록", "author": "오다현", "site": "velog", "date": "2025-08-27", "url": "https://velog.io/@imcute0703123/%EB%A9%8B%EC%9F%81%EC%9D%B4-%EC%82%AC%EC%9E%90%EC%B2%98%EB%9F%BC-13%EA%B8%B0-%EC%A4%91%EC%95%99-%ED%95%B4%EC%BB%A4%ED%86%A4-%ED%9A%8C%EA%B3%A0%EB%A1%9D"}, {"title": "서강대학교 멋쟁이사자처럼 운영진 회고", "author": "정인영", "site": "블로그", "date": "2025-02-27", "url": "https://inyoung.dev/sogang-likelion-management-retrospect/"}, {"title": "[회고] 멋쟁이사자처럼 대학 12기, 중앙해커톤 후기 - 본선 진출", "author": "기영", "site": "velog", "date": "2024-11-01", "url": "https://velog.io/@hky035/essay-likelion-12th"}, {"title": "[회고] 멋쟁이사자처럼 11기 대학, 대표의 회고", "author": "GraceKim", "site": "velog", "date": "2023-12-04", "url": "https://velog.io/@gracekim527/%ED%9A%8C%EA%B3%A0-%EB%A9%8B%EC%9F%81%EC%9D%B4%EC%82%AC%EC%9E%90%EC%B2%98%EB%9F%BC-11%EA%B8%B0-%EB%8C%80%ED%95%99-%EB%8C%80%ED%91%9C%EC%9D%98-%ED%9A%8C%EA%B3%A0"}, {"title": "[회고] 멋쟁이 사자처럼 대학 10기 활동 후기 🦁", "author": "chaevivi", "site": "velog", "date": "2023-03-13", "url": "https://velog.io/@chaevivi/%ED%9A%8C%EA%B3%A0-%EB%A9%8B%EC%9F%81%EC%9D%B4-%EC%82%AC%EC%9E%90%EC%B2%98%EB%9F%BC-%EB%8C%80%ED%95%99-10%EA%B8%B0-y6nm24na"}]},
    MASHUP: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/official_mashup_/"}, {"type": "블로그", "url": "https://mash-up.tistory.com/"}, {"type": "Facebook", "url": "https://www.facebook.com/mashupgroup/"}, {"type": "GitHub", "url": "https://github.com/mash-up-kr/"}], "reviews": [{"title": "Mash-Up 15기 Node Team 지원 회고 1편 (지원 계기편)", "author": "Younha Lee", "site": "velog", "date": "2025-02-25", "url": "https://velog.io/@ayeon0/Mash-Up-15%EA%B8%B0-%EB%85%B8%EB%93%9C%ED%8C%80-%EC%A7%80%EC%9B%90-%ED%9A%8C%EA%B3%A0"}, {"title": "Mash-Up 12th Project 회고", "author": "sanghoon Ahn", "site": "velog", "date": "2022-09-26", "url": "https://velog.io/@dvhuni/Mash-Up-12th-Project-%ED%9A%8C%EA%B3%A0"}, {"title": "Mash-Up 12기 후기", "author": "노력을 즐겼던 사람", "site": "velog", "date": "2022-09-04", "url": "https://velog.io/@prayme/Mash-Up-12%EA%B8%B0-%ED%9B%84%EA%B8%B0"}, {"title": "IT 동아리 Mash-Up 면접 준비 및 실제 면접 후기", "author": "otterji (수달하는 코딩)", "site": "velog", "date": "2022-04-16", "url": "https://velog.io/@otterji/IT-%EB%8F%99%EC%95%84%EB%A6%AC-Mash-Up-%EB%A9%B4%EC%A0%91-%EC%A4%80%EB%B9%84-%EB%B0%8F-%EC%8B%A4%EC%A0%9C-%EB%A9%B4%EC%A0%91-%ED%9B%84%EA%B8%B0"}, {"title": "[회고] 매시업 11기 회고", "author": "Hocaron", "site": "velog", "date": "2021-12-12", "url": "https://velog.io/@haron/%EB%A7%A4%EC%8B%9C%EC%97%85-11%EA%B8%B0-%ED%95%B4%EC%BB%A4%ED%86%A4-%ED%9A%8C%EA%B3%A0"}]},
    NEXTERS: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/team_nexters"}, {"type": "LinkedIn", "url": "https://www.linkedin.com/company/team-nexters"}, {"type": "GitHub", "url": "https://github.com/nexters"}, {"type": "카카오톡 채널", "url": "https://pf.kakao.com/_xdxmnnj"}], "reviews": [{"title": "NEXTERS 28기를 맺으면서", "author": "김평안", "site": "블로그", "date": "2026-03-22", "url": "https://bepyan.me/post/nexters-28"}, {"title": "[넥스터즈 27기 회고] 대학생인 내가 현업자들 면접을 본 건에 대하여...", "author": "홍규진", "site": "velog", "date": "2025-09-02", "url": "https://velog.io/@kyujenius/nexters27th"}, {"title": "넥스터즈 1주차 회고", "author": "주노", "site": "velog", "date": "2024-08-06", "url": "https://velog.io/@junho5336/넥스터즈-1주차-회고"}, {"title": "NEXTERS 24기를 맺으면서 [2부]", "author": "김평안", "site": "블로그", "date": "2024-05-29", "url": "https://bepyan.me/post/nexters-24-2"}, {"title": "NEXTERS 24기를 맺으면서 [1부]", "author": "김평안", "site": "블로그", "date": "2024-03-31", "url": "https://bepyan.me/post/nexters-24/"}]},
    PIROGRAMMING: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/pirogramming_official/"}, {"type": "GitHub", "url": "https://github.com/pirogramming-project"}, {"type": "카카오톡 채널", "url": "https://pf.kakao.com/_xdHxdXK"}], "reviews": [{"title": "[피로그래밍] 19기 활동 후기, 짧은 회고", "author": "minseo", "site": "블로그", "date": "2024-06-01", "url": "https://mingdodev.github.io/blog/do/2024-06-01-retrospect-pirogramming-19th/"}, {"title": "[피로그래밍] 18기 서류 · 면접 최종 합격 후기", "author": "yoonthegarden", "site": "velog", "date": "2023-12-10", "url": "https://velog.io/@garden-y/%ED%94%BC%EB%A1%9C%EA%B7%B8%EB%9E%98%EB%B0%8D-18%EA%B8%B0-%ED%9B%84%EA%B8%B0"}, {"title": "[피로그래밍 19기] 피로그래밍 지원, 자소서, 면접", "author": "미키오", "site": "velog", "date": "2023-08-27", "url": "https://velog.io/@mikio/please-apply-piro"}]},
    PROGRAPHY: {"reviews": [{"title": "프로그라피 Android 10기 지원 후기", "author": "범드로이드", "site": "velog", "date": "2025-03-11", "url": "https://velog.io/@luckydut97/%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9D%BC%ED%94%BC-Android-10%EA%B8%B0%EC%97%90-%ED%95%A9%EA%B2%A9%ED%95%98%EB%A9%B0"}, {"title": "2024 Prography IT DAY", "author": "염준우", "site": "velog", "date": "2024-01-08", "url": "https://velog.io/@wyt_cpri/2024-%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9D%BC%ED%94%BC-IT-DAY"}, {"title": "IT 연합동아리 프로그라피 8기 회고, 6개월간의 여정", "author": "yeton", "site": "velog", "date": "2023-09-05", "url": "https://velog.io/@yeton37/IT-%EC%97%B0%ED%95%A9%EB%8F%99%EC%95%84%EB%A6%AC-%ED%94%84%EB%A1%9C%EA%B7%B8%EB%9D%BC%ED%94%BC-%ED%9B%84%EA%B8%B0-6%EA%B0%9C%EC%9B%94%EA%B0%84%EC%9D%98-%EC%97%AC%EC%A0%95"}, {"title": "프로그라피 8기 수료, 그리고 회고", "author": "강주혁", "site": "블로그", "date": "2023-08-26", "url": "https://kangju.dev/log/2023-08-26"}]},
    SIPE: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/sipe_team"}, {"type": "LinkedIn", "url": "https://www.linkedin.com/company/sipe.team"}, {"type": "YouTube", "url": "https://www.youtube.com/@sipe_team"}, {"type": "GitHub", "url": "https://github.com/sipe-team"}], "reviews": [{"title": "[회고] IT 현직자 동아리 SIPE 5기 활동 후기", "author": "오소현", "site": "velog", "date": "2026-08-08", "url": "https://velog.io/@osohyun0224/%ED%9A%8C%EA%B3%A0-IT-%ED%98%84%EC%A7%81%EC%9E%90-%EB%8F%99%EC%95%84%EB%A6%AC-SIPE-5%EA%B8%B0-%ED%99%9C%EB%8F%99-%ED%9B%84%EA%B8%B0"}, {"title": "IT 커뮤니티 SIPE 3기 운영진 마침표.", "author": "최윤한", "site": "블로그", "date": "2025-03-08", "url": "https://unan.palms.blog/sipe-3rd"}, {"title": "사이프 3기를 마무리하며", "author": "진용", "site": "velog", "date": "2025-03-02", "url": "https://velog.io/@image5956/%EC%82%AC%EC%9D%B4%ED%94%84-3%EA%B8%B0%EB%A5%BC-%EB%A7%88%EB%AC%B4%EB%A6%AC%ED%95%98%EB%A9%B0"}, {"title": "IT 커뮤니티를 직접 만드는 사람이 있다?! SIPE(사이프) 1기 회고글", "author": "개발자 단민", "site": "블로그", "date": "2024-01-08", "url": "https://www.jeong-min.com/53-sipe/"}]},
    SOPT: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/sopt_official/"}], "reviews": [{"title": "[SOPT] Android Part 회고", "author": "Ryan", "site": "velog", "date": "2025-07-29", "url": "https://velog.io/@last_game/SOPT-Android-Part-회고"}, {"title": "SOPT 기획 파트 회고 (1) 8주 간의 여정", "author": "김두식", "site": "브런치", "date": "2025-07-15", "url": "https://brunch.co.kr/@songhyun88/3"}, {"title": "[SOPT] 36기 AT SOPT 서버 파트 합격 후기", "author": "kaswhy", "site": "velog", "date": "2025-04-06", "url": "https://velog.io/@kaswhy/SOPT-36%EA%B8%B0-AT-SOPT-%EC%84%9C%EB%B2%84-%ED%8C%8C%ED%8A%B8-%ED%95%A9%EA%B2%A9-%ED%9B%84%EA%B8%B0"}, {"title": "[SOPT] 36기 Android 최종 합격 후기", "author": "코코아의 앱 개발일지", "site": "velog", "date": "2025-03-31", "url": "https://velog.io/@nahy-512/SOPT-36th-Android-%EC%B5%9C%EC%A2%85-%ED%95%A9%EA%B2%A9-%ED%9B%84%EA%B8%B0"}, {"title": "5개월간 iOS앱을 리팩터링하며 알게된점(SOPT회고)(1)", "author": "Youth", "site": "velog", "date": "2023-12-18", "url": "https://velog.io/@kimscastle/5%EA%B0%9C%EC%9B%94%EA%B0%84-iOS%EC%95%B1%EC%9D%84-%EB%A6%AC%ED%8C%A9%ED%84%B0%EB%A7%81%ED%95%98%EB%A9%B0-%EC%95%8C%EA%B2%8C%EB%90%9C%EC%A0%90SOPT%ED%9A%8C%EA%B3%A01"}]},
    TAVE: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/tave_wave/"}, {"type": "블로그", "url": "https://blog.naver.com/t-ave"}, {"type": "카카오톡 채널", "url": "https://pf.kakao.com/_wJbyG"}], "reviews": [{"title": "[인문/네트워킹] TAVE 후반기 프로젝트 Modam 1.0.0 ver을 출시하며", "author": "황록", "site": "velog", "date": "2026-01-27", "url": "https://velog.io/@hwangrock1220/%EB%84%A4%ED%8A%B8%EC%9B%8C%ED%82%B9TAVE-%ED%9B%84%EB%B0%98%EA%B8%B0-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8-Modam-1.0.0-ver%EC%9D%84-%EC%B6%9C%EC%8B%9C%ED%95%98%EB%A9%B0"}, {"title": "[인문/네트워킹] TAVE 전반기 활동을 마치며", "author": "황록", "site": "velog", "date": "2025-11-03", "url": "https://velog.io/@hwangrock1220/%EB%84%A4%ED%8A%B8%EC%9B%8C%ED%82%B9TAVE-TAVE-%EC%A0%84%EB%B0%98%EA%B8%B0-%ED%99%9C%EB%8F%99%EC%9D%84-%EB%A7%88%EC%B9%98%EB%A9%B0"}, {"title": "TAVE 12기 백엔드 수료 후기", "author": "Kyungmin", "site": "velog", "date": "2024-02-09", "url": "https://velog.io/@kyungmin/TAVE-12%EA%B8%B0-%EB%B0%B1%EC%97%94%EB%93%9C-%EC%88%98%EB%A3%8C-%ED%9B%84%EA%B8%B0"}]},
    TOBIGS: {"reviews": [{"title": "[투빅스] 활동 후기", "author": "Geunha Kim", "site": "velog", "date": "2025-08-25", "url": "https://velog.io/@gnabrygna/%ED%88%AC%EB%B9%85%EC%8A%A4-%ED%99%9C%EB%8F%99-%ED%9B%84%EA%B8%B0"}, {"title": "투빅스 20&21기 컨퍼런스 - 나만의 AI 펫프로필 만들기 후기", "author": "경민수의 블로그", "site": "블로그", "date": "2024-07-14", "url": "https://gyeongminsu.github.io/posts/Tobigs2021Conference_PetAIProfile/"}, {"title": "투빅스 19&20기 컨퍼런스 - RAG를 이용한 “투빅이 가이드 챗봇” 후기", "author": "경민수의 블로그", "site": "블로그", "date": "2024-01-14", "url": "https://gyeongminsu.github.io/posts/Tobigs1920Conference_RAGChatbot/"}, {"title": "2021 회고록", "author": "히치키치", "site": "velog", "date": "2021-12-26", "url": "https://velog.io/@hixkix59/2021-%ED%9A%8C%EA%B3%A0%EB%A1%9D"}]},
    UMC: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/uni_makeus_challenge"}], "reviews": [{"title": "[UMC/SpringBoot] 9기 면접 합격 후기", "author": "김세은", "site": "velog", "date": "2025-09-16", "url": "https://velog.io/@seeuneunse114/UMCSpringBoot-9%EA%B8%B0-%EB%A9%B4%EC%A0%91"}, {"title": "[UMC] 데모데이 트러블슈팅", "author": "김선화", "site": "velog", "date": "2025-08-14", "url": "https://velog.io/@sunhwaa/UMC-01"}, {"title": "(UMC) 6기 회고록 - SpringBoot", "author": "jimmy", "site": "velog", "date": "2024-09-03", "url": "https://velog.io/@jimmy0524/UMC-6%EA%B8%B0-%ED%9A%8C%EA%B3%A0%EB%A1%9D-SpringBoot"}, {"title": "UMC 회고록", "author": "이하은", "site": "velog", "date": "2024-02-21", "url": "https://velog.io/@dlgkdms4660/UMC-%ED%9A%8C%EA%B3%A0%EB%A1%9D"}]},
    YAPP: {"channels": [{"type": "Instagram", "url": "https://www.instagram.com/about.yapp/"}, {"type": "LinkedIn", "url": "https://www.linkedin.com/company/yappu/"}, {"type": "미디엄", "url": "https://medium.com/@about.yapp"}, {"type": "Threads", "url": "https://www.threads.com/@about.yapp"}, {"type": "GitHub", "url": "https://github.com/YAPP-Github"}, {"type": "카카오톡 채널", "url": "https://pf.kakao.com/_aGxofd"}], "reviews": [{"title": "YAPP 24기 Server 합격 과정 및 OT 후기", "author": "박준수", "site": "velog", "date": "2024-05-11", "url": "https://velog.io/@junsu1222/YAPP-24%EA%B8%B0-Server-%ED%95%A9%EA%B2%A9-%EA%B3%BC%EC%A0%95-%EB%B0%8F-OT-%ED%9B%84%EA%B8%B0"}, {"title": "IT 연합 동아리 YAPP 22기 프론트엔드 서류 + 면접 회고", "author": "김아현", "site": "velog", "date": "2023-09-30", "url": "https://velog.io/@naro-kim/YAPP-22%EA%B8%B0-%ED%94%84%EB%A1%A0%ED%8A%B8%EC%97%94%EB%93%9C-%EC%84%9C%EB%A5%98-%EB%A9%B4%EC%A0%91-%ED%9A%8C%EA%B3%A0"}, {"title": "IT 연합동아리 YAPP 20기 후기｜Time Flies", "author": "hoya", "site": "velog", "date": "2022-09-14", "url": "https://velog.io/@hoyaho/YAPP-20%EA%B8%B0-%ED%99%9C%EB%8F%99-%ED%9B%84%EA%B8%B0"}]},
};

const CLUB_LINKS_MAX_REVIEWS = 5;
function getClubLinksKey(key) {
    return String(key || '').replace(/_(\d+|H\d|SUMMER|WINTER)$/, '');
}
function getClubLinks(key) {
    const entry = ClubLinks[getClubLinksKey(key)] || {};
    const channels = (entry.channels || []).filter(c => /^https:\/\//.test(c.url));
    const reviews = (entry.reviews || [])
        .filter(r => /^https:\/\//.test(r.url))
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, CLUB_LINKS_MAX_REVIEWS);
    return { channels, reviews };
}

// ── 상세 패널 추가 정보 ──
// 공식 페이지(주최 측)에서만 모은 값. 항목마다 있는 칸만 넣고, 패널은 값이 있는 칸만 보여 줍니다. 키는 Hackathon·Bootcamp·Club 키와 같아야 합니다.
// 칸: organizer(주최) eligibility(자격) team(팀 구성) location(장소) theme(주제) curriculum(교육 내용) cost(비용) selection(선발 절차) howToApply(접수 방법)
//     schedule[{label,date}](일정) eventStart/eventEnd("YYYY-MM-DD", 대회·교육 실제 시작·끝, 구조화 데이터에 씀) prizes[{rank,amount}] prizeNote benefits[] images[](공식 이미지만) sources[](확인한 공식 페이지)
//     memo: 관리용 메모(화면에 안 보임). 2026-12-27 수집.
const ItemDetails = {
    hackathon: {
        VIBE_CODING_CONTEST: {"organizer": "주최: 코리아교육그룹 / 주관: 코리아IT아카데미 교육혁신위원회", "eligibility": "AI 도구를 활용할 수 있는 누구나 (Cursor, v0, Claude Code 등 개인 계정으로 참여)", "team": "개인 또는 2~4인 팀", "location": "온라인 / 시상식: 코리아교육그룹 본사 (서울 강남구 도곡동)", "theme": "AI 활용 차세대 교육 솔루션 (교육 현장의 페인 포인트를 AI로 해결)", "selection": "심사 기준: AI 활용 능력, 기술적 완성도, 실무 적합성, 창의성 및 확장성", "howToApply": "온라인 신청 후 GitHub 저장소 주소, 배포 URL, AI 활용 리포트, 참가 동의서를 이메일로 제출", "schedule": [{"label": "참가 접수", "date": "2026년 3월 16일 ~ 4월 3일"}, {"label": "주제 공개", "date": "2026년 4월 6일"}, {"label": "집중 개발", "date": "2026년 4월 6일 ~ 4월 13일"}, {"label": "최종 제출", "date": "2026년 4월 13일 24:00"}, {"label": "시상식", "date": "2026년 4월 25일"}], "eventStart": "2026-04-06", "eventEnd": "2026-04-13", "prizes": [{"rank": "대상 (1팀)", "amount": "300만원"}, {"rank": "최우수상 (1팀)", "amount": "200만원"}, {"rank": "우수상 (1팀)", "amount": "100만원"}], "benefits": ["코리아교육그룹 IT 부서 즉시 채용 기회", "참가자 선착순 상품 (문화상품권, 코리아IT아카데미 수강권 등)"], "sources": ["https://koreaitac.com/2025/landing/vibe_coding.asp"], "memo": "2026년 회차(종료). 500여 팀 참가"},
        SEOUL_TOUR_PROMPTHON: {"organizer": "서울관광재단", "eligibility": "대학생 및 일반인 (미성년자 불가, 외국인 가능)", "team": "1~3인 (총 20팀, 60명 내외)", "location": "서울관광플라자 4층 다목적홀 (대회의실)", "theme": "Track 1 내 손안의 AI 컨시어지 / Track 2 서울관광 데이터의 재발견", "howToApply": "공식 홈페이지(prompt2026.sto.or.kr)에서 접수", "schedule": [{"label": "접수", "date": "2026년 11월 9일 ~ 11월 29일"}, {"label": "서류 심사", "date": "2026년 11월 30일 ~ 12월 1주차"}, {"label": "결과 발표", "date": "2026년 12월 1주차 말 (개별 안내)"}, {"label": "본 행사(무박 2일)", "date": "2026년 12월 11일 16:00 ~ 12월 12일 16:00"}], "eventStart": "2026-12-11", "eventEnd": "2026-12-12", "prizes": [{"rank": "최우수상 (1팀)", "amount": "500만원"}, {"rank": "우수상 (2팀)", "amount": "각 300만원"}, {"rank": "장려상 (3팀)", "amount": "각 100만원"}], "prizeNote": "총 1,400만원 (시상금이 아닌 서비스 저작권·프로젝트 인수 비용)", "sources": ["https://prompt2026.sto.or.kr/", "https://discuss.pytorch.kr/t/topic/12489"]},
        MIRAE_ASSET_AI: {"organizer": "미래에셋증권 × 네이버클라우드", "location": "서울 미래에셋센터원 (결선)", "theme": "AI 에이전트 개발 (금융상품 / 연금 / 공시 3개 부문, HyperCLOVA X 활용)", "schedule": [{"label": "접수", "date": "2026년 7월 6일 ~ 7월 20일"}, {"label": "결선", "date": "2026년 10월 19일"}]},
        JST_DODREAM: {"organizer": "JST공유대학 (운영사무국: (주)스마트크리에이터)", "eligibility": "JST공유대학(원) 및 참여대학(원) 재학생 (전북대·군산대·원광대·전주대·우석대·호원대·군장대·전주비전대·전북과학대·전주기전대), 40명 내외 선착순", "location": "라한호텔 전주", "theme": "AI로 전북 지역 산업 문제 해결 (미래수송기기 / 에너지신산업 / 농생명·바이오 / Physical AI)", "schedule": [{"label": "신청 마감", "date": "2026년 6월 27일 17:00"}, {"label": "사전교육(오프라인, 필수 이수)", "date": "2026년 6월 29일 ~ 7월 1일 (전북대 공과대학 8호관)"}, {"label": "사전교육(온라인)", "date": "2026년 7월 2일 ~ 7월 31일"}, {"label": "해커톤 본선(1박 2일)", "date": "2026년 8월 19일 ~ 8월 20일"}], "eventStart": "2026-08-19", "eventEnd": "2026-08-20", "prizes": [{"rank": "대상 (1팀)", "amount": "100만원"}, {"rank": "최우수상 (1팀)", "amount": "70만원"}, {"rank": "우수상 (1팀)", "amount": "50만원"}, {"rank": "장려상 (7팀)", "amount": "각 20만원"}], "prizeNote": "총 360만원", "sources": ["https://www.jbnu.ac.kr/web/Board/214481/detailView.do?menu="], "memo": "공식 공지에 신청 시작일이 없어 공지일(6월 26일)을 시작일로 표기"},
        TOUR_DATA_CONTEST: {"organizer": "한국관광공사·카카오", "eligibility": "대한민국 국민 누구나 (국내 거주자 한정, 동일 서비스로 본 공모전 수상 또는 공사 지원사업 수혜 시 참가 불가)", "team": "팀당 최대 5명", "theme": "한국관광공사 OpenAPI를 필수 활용한 웹·앱 등 신규 관광 서비스 개발", "selection": "예비심사 → 1차 심사 → 최종 심사", "howToApply": "한국관광콘텐츠랩 > 공모전에서 온라인 접수 (제안서 PDF)", "schedule": [{"label": "접수", "date": "2026년 3월 30일 ~ 5월 6일 16:00"}, {"label": "예비심사", "date": "2026년 5월"}, {"label": "서비스 개발", "date": "2026년 5월 ~ 9월"}, {"label": "1차·최종 심사", "date": "2026년 10월"}, {"label": "시상식", "date": "2026년 11월"}], "prizes": [{"rank": "대상 (1팀, 문화체육관광부장관상)", "amount": "1,000만원"}, {"rank": "최우수상 (5팀, 한국관광공사 사장상)", "amount": "각 300만원"}, {"rank": "우수상 (10팀, 한국관광공사 사장상)", "amount": "각 100만원"}, {"rank": "장려상 (15팀, 한국관광공사 사장상)", "amount": "각 50만원"}, {"rank": "특별상 (지역관광기관별 1팀, 기관장상)", "amount": "상금 미표기"}], "sources": ["https://conlab.visitkorea.or.kr/TAP/#/cntSearchDetail?no=1"]},
        HRD_AI_CHALLENGE: {"organizer": "주최: 고용노동부·한국산업인력공단 / 주관: 대·중소기업상생인력양성협의회 및 K-하이테크 플랫폼 25개 기관", "eligibility": "포트폴리오 부문: 특성화고 재학생 / AI 아이디어 부문: 2~4년제 대학 재학생 / AI 업무혁신 부문: 중소기업 재직자 및 기업 담당자(고용보험 가입자)", "team": "개인 또는 3~6인 팀", "location": "발표 평가: 온라인 / 시상: 부산 벡스코 제2전시장 4A~4D홀", "schedule": [{"label": "접수", "date": "2026년 3월 30일 ~ 4월 26일"}, {"label": "서류평가", "date": "2026년 4월 27일 ~ 4월 29일"}, {"label": "1차 합격 발표", "date": "2026년 4월 30일"}, {"label": "2차 발표 평가 (온라인)", "date": "2026년 5월 29일"}, {"label": "최종 발표 및 시상 (박람회 현장)", "date": "2026년 6월 16일"}], "prizeNote": "총 900만원 (고용노동부 장관상·한국산업인력공단 이사장상 등, 순위별 내역 미확인)", "sources": ["https://onoffmix.com/event/340393", "https://stat.jbnu.ac.kr/bbs/stat/834/346802/download.do"], "memo": "원래 공식 사이트(hrd미래산업.kr)는 '사이트 준비중' 화면만 나와 온오프믹스 신청 페이지로 연결. 부문·순위별 상금 내역은 미확인"},
        AGENT_HACKATHON: {"organizer": "메가존클라우드", "eligibility": "개발팀 리더, 개발자·기획자·디자이너 실무자, PM/PO, 시니어 개발자", "location": "서울 양재 엘타워", "theme": "GitHub Copilot(SDK·CLI)과 Microsoft AI Foundry로 AI SaaS·AI Agent 프로토타입 만들기 (SharePoint, Microsoft Graph, Teams 활용 시 가산점)", "schedule": [{"label": "해커톤", "date": "2026년 3월 27일 09:00 ~ 20:00"}, {"label": "발표·시상", "date": "2026년 3월 27일 17:30 ~ 18:00"}], "eventStart": "2026-03-27", "eventEnd": "2026-03-27", "prizes": [{"rank": "우승팀", "amount": "AI 구축 인건비 500만원 지원 + 팀원 전원 AirPods Pro 3"}], "prizeNote": "현금 상금이 아니라 프로토타입 고도화를 위한 전문 인력 비용 지원. 우승팀은 메가존클라우드 ISV 파트너로 Microsoft Marketplace 솔루션 게시 특전", "sources": ["https://events.teams.microsoft.com/event/b1532464-68b5-4997-825d-bc3430d621a3@97f42f55-f1db-4804-b1eb-08db083efd4f"], "memo": "행사 종료. 공식 페이지에 연도 미표기(3월 27일 금요일 = 2026년)"},
        JUNCTIONX_KOREA_2026: {"organizer": "Junction (경상북도·POSTECH)", "eligibility": "글로벌 해커톤에 관심 있는 성인·대학생·일반인 개발자, 디자이너, 기획자 (2007년생 및 그 이전 출생자)", "team": "개인 또는 최대 4인 1팀", "location": "포항 POSTECH 체육관", "theme": "HACK OUR ORIGIN. 트랙 파트너가 낸 과제를 2박 3일 동안 미션 3개로 풀고 데모·최종 발표", "howToApply": "hackjunction.app에서 온라인 지원서 제출 후 서류 심사로 참가자(개인·팀) 선정", "schedule": [{"label": "신청", "date": "2026년 7월 9일 ~ 7월 26일 23:55"}, {"label": "합격자 발표", "date": "2026년 8월 5일"}, {"label": "접수·개막·트랙 발표", "date": "2026년 8월 21일 17:00 ~ 21:00"}, {"label": "데모 엑스포·최종 발표·폐막", "date": "2026년 8월 23일 13:00 ~ 18:00"}], "eventStart": "2026-08-21", "eventEnd": "2026-08-23", "sources": ["https://hackjunction.app/hackathons/junctionx-korea-2026"], "memo": "2026-12-27 공식 Junction Platform 페이지(브라우저로 읽음). 상금 공개 안 됨. 문의 메일·인스타그램은 넣지 않음."},
        SWIFT_CHALLENGE: {"organizer": "Apple", "eligibility": "한국은 만 14세 이상, 재학 중이거나 졸업한 지 90일 이내인 학생(학교, 홈스쿨, Apple Developer Academy) 또는 고교 졸업 6개월 이내 대학 입학 예정자 등. 풀타임 개발자로 일하는 사람은 불가", "team": "개인 (단체 제출 불가)", "theme": "관심 있는 주제로 앱 제작. 2027년부터 모든 Apple 플랫폼(iOS, iPadOS, macOS, tvOS, visionOS, watchOS)용 앱 제출 가능", "howToApply": "공식 페이지에서 앱 프로젝트 ZIP(500MB 이하) 제출. 3분 안에 체험할 수 있고 인터넷 없이 동작해야 하며 내용은 영어 (Xcode 27 또는 Swift Playground 4.7 이상)", "schedule": [{"label": "Meet with Apple 온라인 세션: Get ready for the Swift Student Challenge", "date": "2027년 1월 14일"}, {"label": "Meet with Apple 온라인 세션: Create your app's story", "date": "2027년 2월 4일"}, {"label": "제출 기간", "date": "2027년 2월 8일 ~ 2월 28일 23:59 (태평양시간, 한국 시각 3월 1일 16:59)"}], "prizeNote": "수상자 전원 Apple Developer Program 1년 멤버십 + 기념 선물. 수상자 중 Distinguished Winners는 쿠퍼티노 Apple 초청 행사", "images": ["https://developer.apple.com/news/images/og/ssc-27-launch-og.jpg", "https://developer.apple.com/swift-student-challenge/videos/ssc27-hero-desktop_2x.jpg"], "sources": ["https://developer.apple.com/swift-student-challenge/", "https://developer.apple.com/swift-student-challenge/eligibility/", "https://developer.apple.com/swift-student-challenge/policy/"], "memo": "공식 페이지에 수상자 수·초청 인원은 명시되어 있지 않음. 결과 발표일 미공지"},
        SCPC: {"organizer": "삼성전자 Samsung Research", "eligibility": "대학(원)생 및 휴학생, 전공·나이 제한 없음", "location": "예선: 온라인 / 본선·시상식: 삼성전자 서울R&D캠퍼스 (서울 서초구 우면동)", "theme": "AI 트랙: AI Agent Harness를 활용한 창의적 문제 해결 / 알고리즘 트랙: 제한 시간 내 알고리즘 문제 풀이(C, C++, Java). 두 트랙 중복 지원 불가", "schedule": [{"label": "접수 (2026)", "date": "2026년 6월 11일 ~ 7월 5일"}, {"label": "AI 트랙 온라인 1차 예선", "date": "2026년 7월 6일 ~ 7월 12일"}, {"label": "알고리즘 트랙 온라인 1차 예선", "date": "2026년 7월 10일 ~ 7월 11일"}, {"label": "AI 트랙 온라인 2차 예선", "date": "2026년 7월 29일 ~ 8월 5일"}, {"label": "알고리즘 트랙 온라인 2차 예선", "date": "2026년 8월 1일"}, {"label": "AI 트랙 본선", "date": "2026년 8월 21일"}, {"label": "알고리즘 트랙 본선", "date": "2026년 8월 28일"}, {"label": "시상식", "date": "2026년 8월 28일"}], "prizeNote": "2026 순위별 상금 미기재. 2015년부터 누적 총상금 12억 3천만원", "images": ["https://cdn.codeground.org/nsr/images/meta/3_SCPC.png", "https://cdn.codeground.org/nsr/images/newsevent/scpc_2026/2026scpc.jpg"], "sources": ["https://research.samsung.com/scpc"], "memo": "2026(제12회) 기준, 대회 종료. 2027 일정 미공지. 채용 우대는 삼성전자 뉴스룸 모집 공고에 명시, 2026 총상금은 미기재"},
        SKT_FELLOWSHIP: {"organizer": "SK텔레콤 (데보션 AI 펠로우십)", "eligibility": "AI 기술/개발에 관심 있는 학부생 및 대학원생 (2025년 7기 기준)", "team": "3인 1팀", "theme": "기초(데이터 인텔리전스, 모델 최적화)·특화(Vision, 멀티모달, 생성형 AI)·응용(Edge, Physical, Agentic AI) 중 택1, 약 6개월 연구 (7기 기준)", "selection": "서류 → 온라인 PT 심사", "howToApply": "팀 구성 후 데보션(DEVOCEAN) 사이트에서 연구 제안서 제출", "schedule": [{"label": "모집 (2025년 7기)", "date": "2025년 4월 21일 ~ 5월 9일"}, {"label": "최종 발표 (2025년 7기)", "date": "2025년 5월 26일"}, {"label": "활동 기간 (2025년 7기)", "date": "약 6개월, 11월 중순까지"}], "benefits": ["팀당 연구비 600만원", "현업 개발자 멘토링", "기술 분야별 우수팀 총 1,000만원 시상", "수료자 전원 SKT JT(Junior Talent) 채용 1차 전형 면제", "사업화·특허 출원·전시 지원"], "images": ["https://news-static.sktelecom.com/wp-content/uploads/2025/04/DEVOCEAN-AI-Fellowship-7%EA%B8%B0-%EB%8C%80%ED%95%99%ED%8F%AC%EC%8A%A4%ED%84%B0PC.png", "https://news-static.sktelecom.com/wp-content/uploads/2025/04/Devocean-AI-fellowship_FB.png"], "sources": ["https://news.sktelecom.com/211355", "https://news.sktelecom.com/tag/ai%ED%8E%A0%EB%A1%9C%EC%9A%B0%EC%8B%AD"], "memo": "데보션 모집 페이지는 접속 불가. SKT 뉴스룸 공식 보도자료(2025년 7기) 기준이며 2026년(8기) 모집 공지는 뉴스룸에서 찾지 못함"},
        SHAKE: {"organizer": "주최: 아주대학교 SW중심대학사업단·RISE사업단 / 주관: 7개 대학 알고리즘 동아리(A.N.S.I., KHUA, NPC, CTP, Koala, 영과일, SWAG) / 후원: 현대모비스", "eligibility": "아주대·경희대·성균관대·인하대·한국항공대·한양대 ERICA·단국대 학부생, 학교별 선발전 통해 최대 10명. 2026학년도 1학기 이상 재학. ICPC Korea 수상자·역대 shake! 3위 이내 제외", "team": "개인전 (1인 1팀)", "location": "아주대학교 혜강관 209호", "theme": "알고리즘 문제 풀이 (C/C++, Java, Python3, DOMjudge 채점)", "howToApply": "각 학교 선발전을 통해 본선 진출", "schedule": [{"label": "아주대·인하대 선발전", "date": "2026년 5월 23일"}, {"label": "경희대·성균관대 선발전", "date": "2026년 5월 30일"}, {"label": "한국항공대 선발전", "date": "2026년 10월 31일"}, {"label": "한양대 ERICA 선발전", "date": "2026년 11월 12일"}, {"label": "단국대 선발전", "date": "2026년 11월 15일"}, {"label": "본선", "date": "2027년 1월 9일 12:00 ~ 18:00"}], "eventStart": "2027-01-09", "eventEnd": "2027-01-09", "prizes": [{"rank": "대상 (1명)", "amount": "100만원"}, {"rank": "최우수상 (2명)", "amount": "각 50만원"}, {"rank": "우수상 (2명)", "amount": "각 30만원"}, {"rank": "장려상 (4명)", "amount": "각 10만원 + 로지텍 마우스"}, {"rank": "후원 기업 특별상 (10명)", "amount": "독거미 키보드"}, {"rank": "특별상", "amount": "후원사 상품"}], "images": ["https://shake.codes/images/og/shake-2026.png"], "sources": ["https://shake.codes/"]},
        ASCII_THON: {"organizer": "주최: 아주대학교 / 공동주관: 서울시립대학교, 인하대학교, 중앙대학교", "eligibility": "협력 대학(아주대·서울시립대·인하대·중앙대) 재학생", "team": "3~5인 팀, 최대 100명(20~25팀)", "location": "아주대학교 혜강관", "theme": "디지털 소외계층을 위한 안전하고 포용적인 기술 (서비스 개발 트랙 / 보안 트랙, 세부 주제는 당일 공개)", "howToApply": "공식 사이트 참가 신청 페이지 (현재 마감)", "schedule": [{"label": "1차 접수", "date": "2026년 1월 7일 ~ 1월 16일"}, {"label": "2차 접수 (1차 미달 시)", "date": "2026년 1월 19일 ~ 1월 23일"}, {"label": "참가자 확정 안내", "date": "2026년 1월 26일"}, {"label": "해커톤 (무박 2일)", "date": "2026년 1월 30일 11:00 ~ 1월 31일 13:00"}], "eventStart": "2026-01-30", "eventEnd": "2026-01-31", "prizes": [{"rank": "최우수상 (트랙별 1팀)", "amount": "200만원"}, {"rank": "우수상 (트랙별 2팀)", "amount": "각 100만원"}, {"rank": "장려상 (트랙별 3팀)", "amount": "각 50만원"}], "prizeNote": "총상금 1,100만원(두 트랙 12팀), 세금 공제 후 지급. 최우수상 아주대 총장상", "sources": ["https://www.asciithon.dev/", "https://www.asciithon.dev/tracks", "https://www.asciithon.dev/awards"], "memo": "2026년 제1회 기준, 행사 종료"},
        GOORMTHON_SPRING: {"organizer": "구름(goorm Inc.) / 고용노동부·한국산업인력공단 'K-Hightech Platform' 사업", "eligibility": "만 20세 이상 누구나 (대학생, 현업 기획자·디자이너·개발자 등) — 현재 공식 페이지(여름 회차) 기준", "location": "제주 (구름스퀘어 in JEJU / 플레이스캠프 제주) — 여름 회차 기준", "cost": "선발 시 보증금 5만원 (수료 시 전액 환급) — 여름 회차 기준", "benefits": ["숙소·점심·셔틀 제공", "공식 수료증", "AWS 배포 환경 제공"], "sources": ["https://9oormthon.goorm.io/"], "memo": "공식 페이지에는 여름 회차만 안내되어 있고 봄 회차 일정은 확인 불가. 위 정보는 여름 회차 기준. 주최는 카카오가 아닌 구름(goorm)으로 표기"},
        GOORMTHON_SUMMER: {"organizer": "구름(goorm Inc.) / 고용노동부·한국산업인력공단 'K-Hightech Platform' 사업", "eligibility": "만 20세 이상 누구나 (대학생, 현업 기획자·디자이너·개발자 등)", "location": "교육장: 구름스퀘어 in JEJU(제주시 도남로 168-12 3층) / 숙소·해커톤: 플레이스캠프 제주(서귀포시 성산읍)", "theme": "제주에서 3박 4일 해커톤, 세 번째 해커톤 주제는 시작 후 공개", "cost": "선발 시 보증금 5만원 (수료 시 전액 환급)", "selection": "지원서 기반 선발", "schedule": [{"label": "모집 (18기)", "date": "2026년 7월 6일 ~ 7월 19일"}, {"label": "행사", "date": "취소 (구름 공식 공지)"}], "prizeNote": "수상팀 상장 및 에어팟·키보드·마우스 등 상품", "benefits": ["1인 1실 숙소 2박 3일", "전 일정 점심 제공", "해커톤 장소 왕복 셔틀", "네트워킹 비어파티·카페 쿠폰", "공식 수료증", "AWS EKS 배포 환경 제공", "구름 K-Digital Training 지원 시 서류 면제"], "images": ["https://oopy.lazyrockets.com/api/rest/cdn/image/019f348e-7612-718c-ae07-5b4e33b5d28d.png"], "sources": ["https://9oormthon.goorm.io/", "https://9oormthon.goorm.io/notice/18th"], "memo": "18기(2026년 여름) 기준. 구름 운영팀이 내부 운영상의 사정으로 행사 취소를 공지함. 주최는 카카오가 아닌 구름(goorm)"},
        GOORMTHON_FALL: {"organizer": "구름(goorm Inc.) / 고용노동부·한국산업인력공단 'K-Hightech Platform' 사업", "eligibility": "만 20세 이상 누구나 (대학생, 현업 기획자·디자이너·개발자 등) — 현재 공식 페이지(여름 회차) 기준", "location": "제주 (구름스퀘어 in JEJU / 플레이스캠프 제주) — 여름 회차 기준", "cost": "선발 시 보증금 5만원 (수료 시 전액 환급) — 여름 회차 기준", "benefits": ["숙소·점심·셔틀 제공", "공식 수료증", "AWS 배포 환경 제공"], "sources": ["https://9oormthon.goorm.io/"], "memo": "공식 페이지에는 여름 회차만 안내되어 있고 가을 회차 일정은 확인 불가. 위 정보는 여름 회차 기준. 주최는 카카오가 아닌 구름(goorm)으로 표기"},
        GOORMTHON_WINTER: {"organizer": "구름(goorm Inc.) / 고용노동부·한국산업인력공단 'K-Hightech Platform' 사업", "eligibility": "만 20세 이상 누구나 (대학생, 현업 기획자·디자이너·개발자 등) — 현재 공식 페이지(여름 회차) 기준", "location": "제주 (구름스퀘어 in JEJU / 플레이스캠프 제주) — 여름 회차 기준", "cost": "선발 시 보증금 5만원 (수료 시 전액 환급) — 여름 회차 기준", "benefits": ["숙소·점심·셔틀 제공", "공식 수료증", "AWS 배포 환경 제공"], "sources": ["https://9oormthon.goorm.io/"], "memo": "공식 페이지에는 여름 회차만 안내되어 있고 겨울 회차 일정은 확인 불가. 위 정보는 여름 회차 기준. 주최는 카카오가 아닌 구름(goorm)으로 표기"},
        ZERO100_BUILDERTHON: {"organizer": "Women in Vibe Coding (글로벌 비영리 커뮤니티) / 호스트: Wilt Venture Builder, Codepresso, POPUP STUDIO, DRIMAES, Kiaora Ventures 등", "eligibility": "코딩 경험 불필요. AI 활용 희망자, 직장인, 예비 창업자, 경력 재시작자 등 (만들고 싶은 서비스 간단 소개 제출)", "location": "서울 (상세 장소는 등록자에게 안내) + 온라인", "theme": "4주간 바이브코딩으로 AI 서비스 개발, 한국·싱가포르·룩셈부르크·베트남 연결", "selection": "선착순 확정 (조기 마감 가능)", "howToApply": "Luma 이벤트 페이지에서 신청 (현재 종료, 대기자 등록만 가능)", "schedule": [{"label": "커뮤니티 킥오프 (오프라인)", "date": "3월 20일(금)"}, {"label": "Learn (온라인)", "date": "3월 24일(화)"}, {"label": "Build (온라인)", "date": "3월 30일 ~ 4월 9일"}, {"label": "데모데이 (오프라인)", "date": "4월 18일(토)"}], "eventStart": "2026-03-20", "eventEnd": "2026-04-18", "benefits": ["ZERO100 Alumni 네트워크", "Women in Vibe Coding 글로벌 커뮤니티 멤버십", "바이브코딩 A–Z 온라인 강의 및 라이브 세션"], "images": ["https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=1,anim=false,background=white,quality=75,width=800,height=420/event-social/c8/9bbd39af-0374-472e-bcee-97ebc4919f22.png"], "sources": ["https://luma.com/pb000fua"], "memo": "공식 페이지에 연도 미표기(요일상 2026년), 지난 이벤트로 표시"},
        DDALKKAKTON: {"organizer": "바이브 코딩 클럽 (Vibe Coding Club)", "eligibility": "개인 또는 팀 지원, 비개발자 특별 전형 있음", "team": "최대 4인 (개인 신청 후 팀 구성 가능)", "location": "숭실대학교 정보과학관 102호", "theme": "만우절에 세상을 뒤집을 엉뚱한 서비스 만들기 (AI 해커톤)", "cost": "참가비 2만원 (점심 포함, 미확정 시 전액 환불)", "selection": "선착순 30명, 이후 예비 번호 부여. 심사는 AI 평가 + 상호평가", "howToApply": "공식 사이트에서 신청, 확정자 개별 메일", "schedule": [{"label": "모집", "date": "2026년 3월 14일 17:00 ~ 3월 20일 23:59"}, {"label": "대회", "date": "2026년 3월 28일 10:00 ~ 18:00"}], "eventStart": "2026-03-28", "eventEnd": "2026-03-28", "images": ["https://ttalkkakthon.vibecodingclub.kr/images/og.png"], "sources": ["https://ttalkkakthon.vibecodingclub.kr/"], "memo": "2026 행사 종료. 노트북·충전기 지참 필수"},
        RALPHTHON: {"organizer": "Team Attention / 후원: OpenAI, Naver D2SF, 한강파트너스, 카카오벤처스, Bass Ventures, Weights & Biases", "eligibility": "샌프란시스코 오프라인 참가자, 신청 후 승인 필요", "team": "1~4인", "location": "400 Alabama St, San Francisco, CA 94110, USA", "theme": "AI 에이전트가 자율 코딩하는 동안 참가자는 네트워킹하는 해커톤 (오전 스펙 작성·에이전트 세팅)", "howToApply": "Luma에서 참가 신청 후 승인 (현재 지난 이벤트)", "schedule": [{"label": "행사 (잠정, 연도 미표기)", "date": "3월 28일 08:30 ~ 20:00"}, {"label": "제출 마감", "date": "3월 28일 16:30"}, {"label": "시상", "date": "3월 28일 19:30"}], "eventStart": "2026-03-28", "eventEnd": "2026-03-28", "prizes": [{"rank": "1위", "amount": "API 크레딧 $10,000 + ChatGPT Pro 6개월"}, {"rank": "2위", "amount": "API 크레딧 $5,000 + ChatGPT Pro 6개월"}, {"rank": "3위", "amount": "API 크레딧 $3,000 + ChatGPT Pro 6개월"}], "benefits": ["승인된 참가자 전원 OpenAI API 크레딧 $100"], "images": ["https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=1,anim=false,background=white,quality=75,width=800,height=420/event-social/49/fa2735ff-d969-4b48-a12d-65eaa59925bd.png"], "sources": ["https://luma.com/kxoq82yq"], "memo": "공식 페이지에 연도 미표기, 일정은 잠정(Tentative)으로 표기, 지난 이벤트"},
        SNOWFLAKE_HACKATHON: {"organizer": "Snowflake (Snowflake 한국 사용자 그룹) / 파트너: 넥스트레이드, 리치고, SPH, 아정당, Elev8", "eligibility": "한국 거주자 누구나 참가 가능 (Snowflake 30일 트라이얼 계정 필요, 4/29 본선 참석 필수, Snowflake·파트너사 임직원과 가족 제외)", "team": "1~4인 (개인 참가 가능)", "location": "본선: 서울 강남구 강남대로 422 레드버튼 컬처스테이지 2층", "theme": "테크(개발) 트랙 / 비즈니스(아이디어) 트랙, Snowflake Marketplace 데이터 활용 자유 주제", "cost": "참가비 무료", "howToApply": "개인별 등록(같은 팀명) → Snowflake 트라이얼 계정 생성 → 4/12까지 템플릿·소스코드·10분 이내 영상 제출", "schedule": [{"label": "참가 등록", "date": "2026년 3월 17일 ~ 4월 5일"}, {"label": "해커톤 웨비나", "date": "2026년 4월 1일"}, {"label": "결과물 제출", "date": "2026년 4월 1일 ~ 4월 12일"}, {"label": "Top 3 결선 진출 발표", "date": "2026년 4월 20일"}, {"label": "본선 참가 신청 마감", "date": "2026년 4월 22일"}, {"label": "본선 참가자 발표", "date": "2026년 4월 24일"}, {"label": "본선", "date": "2026년 4월 29일 15:30 ~ 20:00"}], "eventStart": "2026-04-29", "eventEnd": "2026-04-29", "prizes": [{"rank": "테크 트랙 1위", "amount": "MacBook Pro 14 (M5)"}, {"rank": "테크 트랙 2위", "amount": "Mac mini (M4)"}, {"rank": "테크 트랙 3위", "amount": "신라호텔 숙박권"}, {"rank": "비즈니스 트랙 1위", "amount": "MacBook Air 13 (M5)"}, {"rank": "비즈니스 트랙 2위", "amount": "AirPods Max"}, {"rank": "비즈니스 트랙 3위", "amount": "신라호텔 더 파크뷰 2인 식사권"}], "prizeNote": "제세공과금(상품가 약 22%) 수상자 부담", "images": ["https://www.snowflake.com/wp-content/uploads/2026/03/Hackathon-2026.png"], "sources": ["https://www.snowflake.com/snowflake-hackathon-2026-korea/"], "memo": "2026 행사 종료"},
        LABOR_DATA_AI_CONTEST: {"organizer": "고용노동부 / 주관: 한국장애인고용공단·한국고용정보원 (운영사무국: (주)씽굿)", "eligibility": "고용노동 공공데이터와 AI기술을 모두 활용한 아이디어 기획 또는 제품·서비스 개발이 가능한 개인 또는 단체(팀·기업 등)", "team": "개인 또는 2~4인 단체", "theme": "① 아이디어 기획: 공공데이터·AI 활용 국민행복 증진 아이디어 / ② 제품 및 서비스 개발: 공공데이터·AI 활용 제품·서비스 개발(기존 서비스 개선 포함)", "selection": "서류심사(예비적격 → 1차 → 2차) → 발표(PT) 심사", "howToApply": "공모전 홈페이지에서 온라인 접수 (참가신청서·제안서/사업계획서·데이터 명세서 등)", "schedule": [{"label": "접수", "date": "2026년 3월 16일 ~ 5월 14일 16:00"}, {"label": "서류심사 결과발표", "date": "2026년 6월 17일"}, {"label": "수상후보작 검증", "date": "2026년 6월 17일 ~ 6월 30일"}, {"label": "멘토링", "date": "2026년 7월 6일 ~ 7월 10일"}, {"label": "발표심사 및 시상식", "date": "2026년 7월 21일"}], "prizes": [{"rank": "제품·서비스 개발 최우수상 (1점, 고용노동부장관상)", "amount": "400만원"}, {"rank": "제품·서비스 개발 우수상 (2점)", "amount": "각 200만원"}, {"rank": "제품·서비스 개발 장려상 (4점)", "amount": "각 100만원"}, {"rank": "아이디어 기획 최우수상 (1점, 고용노동부장관상)", "amount": "200만원"}, {"rank": "아이디어 기획 우수상 (2점)", "amount": "각 100만원"}, {"rank": "아이디어 기획 장려상 (4점)", "amount": "각 50만원"}], "prizeNote": "총 1,800만원 (부상은 온누리상품권으로 지급)", "benefits": ["상장 및 부상(온누리상품권)", "가점(최대 2점): 국가중점데이터·주관기관 데이터 활용, 예비창업자 등"], "images": ["https://www.2026datacontest.co.kr/assets/img/og_2026.png"], "sources": ["https://www.2026datacontest.co.kr/"], "memo": "일정은 기관 사정에 따라 조정될 수 있음(공식 안내)"},
        CMUX_AIM_HACKATHON: {"organizer": "AI Nexus 주최, Manaflow(cmux)·AIM Intelligence 공동 주관", "team": "개인 또는 최대 4인 팀", "location": "서울 강남 부띠크모나코(Monacospace) — 상세 주소는 승인 후 안내", "theme": "IDE 없이 터미널과 AI 코딩 에이전트만으로 하루 만에 만들기 / 트랙: Developer Tooling, Business & Applications, AI Safety & Security", "howToApply": "Luma 페이지에서 참가 신청 (승인제, 정원 제한)", "schedule": [{"label": "해커톤", "date": "2026년 4월 26일 08:00 ~ 20:00"}, {"label": "제출 마감·1차 심사", "date": "2026년 4월 26일 18:00"}, {"label": "결선 피칭·시상", "date": "2026년 4월 26일 19:30 ~ 20:00"}], "eventStart": "2026-04-26", "eventEnd": "2026-04-26", "prizes": [{"rank": "대상", "amount": "300만원"}, {"rank": "트랙별 우승 (3개 트랙)", "amount": "각 100만원"}, {"rank": "학생 특별상", "amount": "Azure 크레딧 $5,000"}], "benefits": ["전 참가자 Gemini·GCP API 크레딧 (총 $40,000)", "아침·점심·저녁 제공", "우수 참가자 Manaflow·AIM Intelligence 면접 기회"], "images": ["https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=1,anim=false,background=white,quality=75,width=800,height=420/event-social/6i/ff492322-cc8d-40d7-8c14-611d331a8b79.png"], "sources": ["https://luma.com/zun4wf73"], "memo": "공식 페이지에 연도 표기 없이 '4월 26일(일)'로 표시, 종료된 행사"},
        CLAUDE_CODE_HACKATHON: {"organizer": "Cerebral Valley · Anthropic", "eligibility": "엔지니어·빌더 누구나 (지원서 승인제, 500명 한정)", "team": "최대 2인", "location": "온라인 (전면 원격)", "theme": "Opus 4.7과 Claude Code로 일주일 동안 프로젝트 제작", "howToApply": "공식 페이지에서 지원서 제출 후 승인", "schedule": [{"label": "신청 마감", "date": "2026년 4월 19일 (미국 시각)"}, {"label": "해커톤 기간", "date": "2026년 4월 21일 ~ 4월 27일 (미 동부시간)"}], "eventStart": "2026-04-21", "eventEnd": "2026-04-27", "prizeNote": "총 $100,000 상당 Claude API 크레딧", "benefits": ["선정 참가자 1인당 Claude API 크레딧 $500"], "images": ["https://cerebralvalley.ai/api/e/og/built-with-4-7-hackathon?v=1777398214801"], "sources": ["https://cerebralvalley.ai/e/built-with-4-7-hackathon"], "memo": "공식 페이지 기준 종료된 행사, 심사위원은 Claude 팀"},
        AI_EDUTHON: {"organizer": "주최: 과학기술정보통신부 / 주관: NIPA·한국과학창의재단·NIA·TTA", "eligibility": "AI 교육에 관심 있는 예비교원(교·사대 재학생, 일반대 교직과정 이수자) — 학부생 대상, 대학원생 불가", "team": "2인 1팀", "theme": "국내 AI 도구/서비스를 활용한 수업계획서(5차시 이상)·수업지도안(1차시) 개발 및 모의 수업 시연", "selection": "예선(수업계획서·지도안) → 부트캠프 워크숍 → 결선(모의 수업 시연, 전문가·동료 평가)", "howToApply": "대회 홈페이지(aieduthon.or.kr) 참가신청 탭에서 신청서·수업계획서·지도안 등 업로드", "schedule": [{"label": "참가자 모집", "date": "2026년 5월"}, {"label": "예선 (대학별 예선캠프)", "date": "2026년 5월 ~ 6월"}, {"label": "부트캠프", "date": "2026년 6월 ~ 7월"}, {"label": "해커톤 (충북 오송)", "date": "2026년 7월 3일 ~ 7월 4일"}, {"label": "결선 (제주)", "date": "2026년 10월 30일 ~ 10월 31일"}, {"label": "시상식 (서울 DDP)", "date": "2026년 12월 11일"}], "prizes": [{"rank": "최우수상 (6팀, 과기정통부장관상)", "amount": "150만원"}, {"rank": "우수상 (8팀, 한국과학창의재단이사장상)", "amount": "100만원"}, {"rank": "장려상 (11팀, 한국정보교육학회장상)", "amount": "기념품"}], "benefits": ["결선 진출팀 AI 교육 경험 교원 멘토링(부트캠프 워크숍)"], "images": ["https://file.aichallenge4all.or.kr/images/og-main.png"], "sources": ["https://aichallenge4all.or.kr/competitions/ai-education"], "memo": "총 25팀 수상, 상금 총액 1,700만원. 공식 페이지에는 모집이 '2026년 5월'로만 나와 있어 접수일은 5월 1일~31일로 표기"},
        ICT_WOMEN_LEADER: {"organizer": "주최: 과학기술정보통신부 / 주관: 정보통신산업진흥원·한국IT여성기업인협회", "eligibility": "여성기업인(임원급 이상) 1명이 총괄책임, ICT 경력보유 여성·창업 준비 여성·이공계 여자대학(원)생 등이 참여인력으로 참가", "team": "여성 4~5명 (총괄책임 1명 + 참여인력 3~4명)", "howToApply": "이메일 접수", "schedule": [{"label": "신청 (연장)", "date": "2026년 4월 8일 ~ 6월 10일 14:00"}], "prizeNote": "상금이 아닌 시제품 제작비 지원 (4개 프로젝트, 프로젝트별 500만원 이내, 총 2,000만원)", "sources": ["https://kibwa.org/notice/aaiprl3u0fi"], "memo": "접수 마감이 연장 공고로 6월 10일까지 늘어남"},
        BUILD_WITH_AI_DAEJEON: {"organizer": "GDG Daejeon 주최, 충남대학교 공동 주관", "eligibility": "Google AI 기술에 관심 있는 개발자·학생·현업 종사자 (노트북·Google 계정 필수)", "team": "1~2인", "location": "충남대학교 공대5호관 410호 (대전 유성구 대학로 99)", "theme": "상상하라, 구현하라, 증명하라 — 세부 주제는 당일 공개 (Gemini, Vertex AI, AI Studio, Antigravity, Gemini CLI 활용)", "cost": "참가비 10,000원 (충남대 재학생은 당일 참석 시 환불)", "selection": "1차 투표로 상위 10팀 선정 → 팀별 3분 최종 발표", "howToApply": "ticketa 이벤트 페이지에서 티켓 신청", "schedule": [{"label": "일반 신청", "date": "2026년 4월 1일 ~ 5월 8일 23:59"}, {"label": "충남대 재학생 신청", "date": "2026년 4월 13일 ~ 5월 8일 23:59"}, {"label": "해커톤 (확정예정)", "date": "2026년 5월 9일 10:00 ~ 17:00"}], "eventStart": "2026-05-09", "eventEnd": "2026-05-09", "prizes": [{"rank": "1등 (1팀)", "amount": "Google Play 카드 30만원"}, {"rank": "2등 (1팀)", "amount": "Google Play 카드 20만원"}, {"rank": "3등 (1팀)", "amount": "Google Play 카드 10만원"}, {"rank": "4~10등 (7팀)", "amount": "각 Google Play 카드 2만원"}], "benefits": ["전원 한정판 Gemini 에코백", "피자 점심", "참가 확인증"], "images": ["https://vlizxsubseudvtswwsjd.supabase.co/storage/v1/object/public/event-images/rshxbzui/d8ea1e7f-e14e-4fc9-baed-8bb90e6be601.webp"], "sources": ["https://ticketa.co/event/rshxbzui"], "memo": "행사일은 공식 페이지에 '확정예정'으로 표기"},
        NEXON_MECATHON: {"organizer": "(주)넥슨코리아", "eligibility": "만 19세 이상 게임 개발에 관심 있는 누구나. 1회차: 대학(원)생(졸업예정자 포함) 최대 80명 / 2회차: 일반인 최대 80명, 재직 여부 무관 (넥슨코리아·계열사 임직원 제한)", "team": "2~5인 팀 (개인 신청 시 운영사무국이 직군별로 최대 5인 팀 매칭, 권장: 기획 1·아트 2·프로그래밍 2)", "location": "넥슨코리아 사옥 (경기 성남시 분당구 판교로256번길 7)", "theme": "메이플스토리를 활용한 패스트 트랙 게임 제작 해커톤", "schedule": [{"label": "접수", "date": "2026년 4월 23일 ~ 5월 11일 23:59"}, {"label": "참가자 발표", "date": "2026년 5월 22일"}, {"label": "오프라인 팀빌딩", "date": "1회차 2026년 5월 30일 / 2회차 6월 6일"}, {"label": "온라인 교육", "date": "2026년 6월 13일, 6월 20일"}, {"label": "해커톤 1회차 (대학(원)생)", "date": "2026년 7월 3일 ~ 7월 5일"}, {"label": "해커톤 2회차 (일반)", "date": "2026년 7월 10일 ~ 7월 12일"}], "eventStart": "2026-07-03", "eventEnd": "2026-07-12", "prizes": [{"rank": "대상 (회차별 1팀)", "amount": "550만원"}, {"rank": "최우수상 (회차별 1팀)", "amount": "300만원"}, {"rank": "우수상 (회차별 1팀)", "amount": "150만원"}], "prizeNote": "무박 3일 해커톤, 오프라인 팀빌딩·온라인 교육 필수 참석. 개인 노트북 지참", "benefits": ["식사·간식 및 별도 휴식 공간 제공 (숙박 미제공)", "팀당 공용 모니터 1대 제공"], "images": ["https://opening-attachments.greetinghr.com/2026-04-22/f200e5a9-5faf-4863-83de-e212f6755859/w1536_01.png.webp"], "sources": ["https://maplestoryworlds.career.greetinghr.com/ko/home"], "memo": "1회차(대학(원)생)와 2회차(일반)로 나누어 진행"},
        PIWUDA_PROJECT: {"organizer": "ICT콤플렉스(ICT COC) 피우다프로젝트 운영사무국", "eligibility": "해당 주제에 관심 있는 누구나", "team": "3~5인 팀", "theme": "한국·일본의 사회공공문제(노인돌봄) 해결을 위한 ICT 솔루션 개발", "selection": "권역별 예선 → 중간 → 최종심사 → 전국 왕중왕전(전 권역 통합 심사)", "howToApply": "공식 홈페이지에서 상세 내용 확인 및 신청서 제출", "schedule": [{"label": "신청 접수", "date": "2026년 4월 1일 ~ 5월 17일 23:59"}, {"label": "사전설명회 (온라인)", "date": "2026년 4월 28일 14:00"}, {"label": "권역별 예선", "date": "2026년 5월 19일 ~ 5월 22일"}, {"label": "개발 진행(1차)", "date": "2026년 5월 22일 ~ 7월 5일"}, {"label": "오리엔테이션 (온라인)", "date": "2026년 5월 28일 14:00"}, {"label": "권역별 중간", "date": "2026년 7월 7일 ~ 7월 8일"}, {"label": "개발 진행(2차)", "date": "2026년 7월 8일 ~ 8월 17일"}, {"label": "권역별 최종심사", "date": "2026년 8월 19일"}, {"label": "전국 왕중왕전", "date": "2026년 9월 1일"}, {"label": "실증 대상물 선정 및 추진 협의", "date": "2026년 8월 28일 ~ 10월 2일"}, {"label": "실증 계약 및 현장 실증", "date": "2026년 10월 19일 ~ 10월 23일"}], "benefits": ["본선팀 전문가 멘토링·장비·공간 지원", "시범 적용·사업화 연계 지원", "권역별 상위 3팀 전국 왕중왕전 진출"], "sources": ["https://ictcocpiuda.imweb.me/"]},
        GOV_AI_INNOVATION: {"organizer": "주최: 과학기술정보통신부·재정경제부 / 주관: 한국지능정보사회진흥원(NIA)", "eligibility": "알리오(ALIO) 공시 기준 공공기관 (「공공기관의 운영에 관한 법률」 제4조 지정 기관이 주관 기관)", "team": "단독 또는 컨소시엄", "theme": "공공기관 AI 활용으로 생산성 향상·사회 안전망 강화·국민 체감 서비스 고도화", "selection": "1차 서면 심사 → 2차 발표 심사(오프라인)", "howToApply": "이메일 접수", "schedule": [{"label": "접수", "date": "2026년 6월 1일 ~ 8월 28일 18:00"}, {"label": "1차 서면 심사", "date": "2026년 9월"}, {"label": "2차 발표 심사", "date": "2026년 9월"}, {"label": "결과 발표 및 시상식", "date": "2026년 10월"}], "prizeNote": "총 상금 1,200만원 규모, 30점 내외 시상", "images": ["https://file.aichallenge4all.or.kr/images/og-main.png"], "sources": ["https://aichallenge4all.or.kr/competitions/public-ai"]},
        BLOCKCHAIN_AI_HACKATHON: {"organizer": "주최: (사)한국디지털인증협회 / 주관: 라온시큐어·글로벌디지털혁신네트워크(GDIN) / 후원: 행정안전부", "eligibility": "만 18세 이상 대학(원)생·일반인, 설립 5년 이내·시리즈 투자 이전 스타트업 또는 개인", "team": "최대 5인 팀 (중복 참여 불가)", "location": "결선: 페어몬트 앰배서더 서울", "theme": "블록체인과 AI를 활용한 서비스 — 모바일 신분증 활용 제품/서비스 제안 필수 (Open DID·OmniOne Chain 활용 시 가점)", "howToApply": "공식 페이지 참가등록 (현재 마감)", "schedule": [{"label": "온라인 모집", "date": "2026년 5월 1일 ~ 5월 31일"}, {"label": "오프라인 기술 설명회", "date": "2026년 5월 7일"}, {"label": "예선 심사 대상 선발 (24팀)", "date": "2026년 6월 12일"}, {"label": "예선 심사 (대면평가)", "date": "2026년 6월 24일 ~ 6월 25일"}, {"label": "예선 결과 발표 (10팀)", "date": "2026년 6월 29일"}, {"label": "결선 오리엔테이션", "date": "2026년 7월 1일"}, {"label": "결선 (산출물 제출 9월 21일)", "date": "2026년 7월 1일 ~ 9월 21일"}, {"label": "결선 심사·발표", "date": "2026년 9월 30일"}], "prizes": [{"rank": "대상 (1팀, 행정안전부 장관상)", "amount": "1,500만원"}, {"rank": "최우수상 (1팀, 한국조폐공사 사장상)", "amount": "600만원"}, {"rank": "우수상 (3팀, NIA·NIPA·KISA 원장상)", "amount": "각 300만원"}], "benefits": ["입상팀 창업 지원금 최대 10억원 (별도 심사)", "창업 공간·인프라 지원", "글로벌 진출·해외 투자유치 지원, 경영 컨설팅"], "images": ["https://opendid.org/img/hackathon/2026/2026_hackathon.png?v=5", "https://opendid.org/img/hackathon/2026/2026_hackathon_info.png?v=1"], "sources": ["https://opendid.org/hackathon/2026/"], "memo": "참가 신청은 마감, 결선은 2026 시큐업 & 해커톤 행사에서 진행"},
        CODEGATE_AI_STARTUP: {"organizer": "주최: (사)코드게이트보안포럼·기술보증기금 / 후원: 한컴그룹", "eligibility": "AI와 창업에 관심 있는 국내외 누구나 (기획자·개발자·마케터·디자이너 등)", "team": "3~5인 팀 (개인 신청 시 운영사무국이 팀 매칭 지원)", "location": "해커톤: 스페이스쉐어 삼성역센터 (서울 강남구 영동대로96길 20) / 데모데이·심사: 코엑스 그랜드볼룸", "theme": "AI를 활용해 현실 속 문제를 해결하고 새로운 사용자 경험과 서비스를 직접 기획·구현", "cost": "무료", "howToApply": "한컴 이벤터스 행사 페이지에서 신청", "schedule": [{"label": "접수", "date": "2026년 5월 20일 ~ 7월 8일"}, {"label": "본선 진출팀 발표 (20팀 내외)", "date": "2026년 7월 15일"}, {"label": "해커톤 (무박)", "date": "2026년 7월 21일 ~ 7월 22일"}, {"label": "데모데이·심사", "date": "2026년 7월 23일"}, {"label": "시상식", "date": "2026년 7월 24일"}], "eventStart": "2026-07-21", "eventEnd": "2026-07-23", "prizes": [{"rank": "1등 (1팀)", "amount": "2,000만원"}, {"rank": "2등 (1팀)", "amount": "300만원"}, {"rank": "3등 (1팀)", "amount": "200만원"}], "prizeNote": "총상금 2,500만원 (모집 중 1,500만원에서 증액)", "images": ["https://eventusstorage.blob.core.windows.net/evs/Image/hancomedu/126525/ProjectInfo/Cover/1d5c8c00a51644f6a84812badc526780.png"], "sources": ["https://event-us.kr/hancomedu/event/126525", "https://codegate.org"], "memo": "codegate.org 본 사이트에는 해커톤 안내가 없어 후원사(한컴) 이벤터스 신청 페이지 기준"},
        NAMUHX_HACKATHON: {"organizer": "SK인텔릭스", "eligibility": "대학생, 일반인, 직장인, 프리랜서 등 (나무엑스 사용 시나리오를 제안할 수 있는 팀)", "team": "1~4인 (본선 12팀 내외 선발)", "location": "서울 광진구 워커힐로 177 아카디아 (본선)", "theme": "SK인텔릭스 웰니스 로봇 A1(나무엑스)의 핵심 기능을 기반으로 일상 속 문제 해결 시나리오 제안", "cost": "무료", "howToApply": "이벤터스 행사 페이지에서 신청", "schedule": [{"label": "신청", "date": "2026년 5월 26일 15:00 ~ 6월 24일 23:59 (6월 17일에서 일주일 연장)"}, {"label": "예선 결과 발표", "date": "2026년 6월 26일"}, {"label": "본선 발표 사전 점검", "date": "2026년 6월 29일 또는 6월 30일 (온·오프라인)"}, {"label": "최종 발표 자료 제출", "date": "2026년 7월 1일 13:00까지"}, {"label": "본선·시상식", "date": "2026년 7월 3일 10:00 ~ 17:00 (18:00 종료 예정)"}], "eventStart": "2026-07-03", "eventEnd": "2026-07-03", "prizes": [{"rank": "대상 (1팀)", "amount": "200만원"}, {"rank": "최우수상 (1팀)", "amount": "100만원"}, {"rank": "우수상 (2팀)", "amount": "각 50만원"}, {"rank": "장려상 (4팀)", "amount": "각 25만원"}], "prizeNote": "총상금 500만원 (제세공과금 22% 제외 후 지급)", "benefits": ["전체 참가자 참가 인증서·행사 굿즈"], "images": ["https://eventusstorage.blob.core.windows.net/evs/Image/skintellixhackathon/125194/ProjectInfo/Cover/f00b1e8121e64fb48a5bef342013a8aa.png"], "sources": ["https://event-us.kr/skintellixhackathon/event/125194"], "memo": "2026년 회차(종료). 공식 페이지에 연도 표기 없음(요일 기준 2026년)"},
        DACON_WEB_MINIGAME: {"organizer": "DACON (DAKER 플랫폼)", "theme": "월간 해커톤: 10분 안에 중독시켜라 - 웹 미니게임 챌린지", "selection": "1차 대중 투표로 상위 10팀 → 2차 내부 심사위원 평가", "schedule": [{"label": "참가 접수·팀 빌딩", "date": "2026년 5월 4일 10:00 ~ 5월 26일 10:00"}, {"label": "기획서 제출", "date": "2026년 5월 7일 10:00 ~ 5월 26일 10:00"}, {"label": "웹 링크·시연영상 제출", "date": "2026년 5월 26일 10:00 ~ 6월 8일 10:00"}, {"label": "1차 대중 투표", "date": "2026년 6월 8일 12:00 ~ 6월 12일 10:00"}, {"label": "2차 내부 평가", "date": "2026년 6월 12일 10:00 ~ 6월 19일 23:59"}], "eventStart": "2026-05-04", "eventEnd": "2026-06-19", "prizes": [{"rank": "1등", "amount": "60만원"}, {"rank": "2등", "amount": "30만원"}, {"rank": "3등", "amount": "10만원"}], "prizeNote": "총상금 100만원", "sources": ["https://daker.ai/public/hackathons/monthly-hackathon-web-minigame-challenge"], "memo": "2026년 회차(종료). 참가 자격·팀 인원은 공식 페이지에 표기 없음"},
        NL_DATA_CONTEST: {"organizer": "국립중앙도서관 (디지털정보기획과·빅데이터 사무국)", "eligibility": "일반 국민 누구나 (개인 또는 단체)", "theme": "도서관 데이터(+공공데이터) 활용 ① 데이터 분석 기반 서비스 아이디어 제안 ② 융합콘텐츠 제작", "selection": "1차 서류심사 → 2차 발표심사", "howToApply": "이메일 접수 (공식 문의 메일): 신청서·동의서·서약서 + A4 15쪽 이내 원고", "schedule": [{"label": "서류 접수", "date": "2026년 6월 1일 ~ 8월 7일 24:00"}, {"label": "1차 결과 발표(서류심사)", "date": "2026년 8월 24일"}, {"label": "발표심사 자료 제출", "date": "2026년 8월 24일 ~ 8월 26일"}, {"label": "2차 발표심사", "date": "2026년 8월 28일"}, {"label": "수상작 발표", "date": "2026년 9월 14일"}, {"label": "시상식", "date": "2026년 11월"}], "prizes": [{"rank": "대상·문화체육관광부장관상 (2점)", "amount": "각 100만원"}, {"rank": "최우수상·국립중앙도서관장상 (2점)", "amount": "각 70만원"}, {"rank": "우수상·국립중앙도서관장상 (4점)", "amount": "각 50만원"}], "prizeNote": "총 8점, 약 540만원", "benefits": ["수상작 사례집(전자책) 발간"], "images": ["https://rm.nl.go.kr/imgs/images/000146/2026_%EB%8F%84%EC%84%9C%EA%B4%80_%EB%8D%B0%EC%9D%B4%ED%84%B0_%ED%99%9C%EC%9A%A9_%EA%B3%B5%EB%AA%A8%EC%A0%84_%ED%8F%AC%EC%8A%A4%ED%84%B0.jpg"], "sources": ["https://www.data4library.kr/noticeV?cn=239"], "memo": "2026년 회차(접수 종료). 일정은 변경될 수 있다고 명시"},
        YOGIYO_HACKATHON: {"organizer": "위대한상상(요기요) × 오라클", "eligibility": "만 18세 이상 개인 또는 팀 (대학(원)생·취준생 등 누구나, 외국인은 한국어 발표 가능한 국내 거주자)", "team": "1~4인 팀 (소속 무관 연합 가능, 1인 1팀)", "location": "본선 PT 오프라인 (장소는 본선 진출팀에 별도 안내)", "theme": "AI를 활용해 요기요 앱 사용 경험을 향상시킬 아이디어 (초개인화, UX 혁신, 리텐션, 라이프스타일, 소셜 혁신 등)", "selection": "예선(서류심사) → 본선(PT 심사 및 시연)", "howToApply": "구글폼 신청 + 아이디어 기획안 PDF 업로드", "schedule": [{"label": "접수", "date": "2026년 6월 22일 ~ 7월 12일 23:59"}, {"label": "본선 진출팀 발표", "date": "2026년 7월 24일"}, {"label": "본선 오리엔테이션(온라인)", "date": "2026년 7월 27일"}, {"label": "솔루션 빌드업(제품 개발)", "date": "2026년 7월 27일 ~ 8월 21일"}, {"label": "최종 결과물 제출", "date": "2026년 8월 21일 18:00"}, {"label": "PT 발표 및 시상식(오프라인)", "date": "2026년 8월 마지막 주 예정"}], "eventStart": "2026-07-27", "eventEnd": "2026-08-21", "prizes": [{"rank": "최우수상", "amount": "200만원 상당 상품"}, {"rank": "우수상", "amount": "100만원 상당 상품"}, {"rank": "장려상", "amount": "50만원 상당 상품"}], "prizeNote": "본선 진출자 전원 요기요 상품권", "benefits": ["수상팀 요기요 채용 시 서류/과제 전형 면제", "최우수팀 요기요 인턴(2개월) 기회", "수상팀 현직 개발자 커리어 멘토링", "수상팀 오라클 자격증 교육(33만원 상당) 무료", "개발 기간 오라클 클라우드 환경·엔지니어 멘토링 제공", "본선 진출자 기념품·수료증"], "images": ["https://image.ninehire.com/brand/26d5ed90-dc2c-11ee-9cd7-4dd53ffe9fec/98c862f0-5b1b-11f1-8a6b-fdc18fd76f9e.png"], "sources": ["https://wesangcareer.ninehire.site/yogiyo_hackathon"], "memo": "2026년 회차(종료). 일정 변경 가능 명시"},
        BDAI_SUPERBAI_HACKATHON: {"organizer": "BDAI × Superb AI", "eligibility": "전국 대학생 및 취업 준비생 누구나", "team": "개인 또는 팀 (최대 4인), 개인 신청 후 LMS에서 팀 구성 가능 (약 100팀 모집)", "location": "최종 발표·시상식 오프라인 (장소 추후 공지)", "theme": "Superb AI 풀 파이프라인으로 산업 현장 문제를 해결하는 비전 AI 서비스 (제조 / 산업안전·물류 / 모빌리티 트랙)", "selection": "1차 서류 심사 → 최종 발표 심사", "howToApply": "BDAI 신청 페이지(bdai.co.kr)에서 온라인 신청", "schedule": [{"label": "참가 신청·팀 빌딩", "date": "2026년 6월 22일 ~ 7월 7일 (7월 3일에서 연장)"}, {"label": "과제 공개·해커톤 시작", "date": "2026년 7월 13일"}, {"label": "중간 피드백 세션(선택)", "date": "2026년 7월 30일 ~ 7월 31일"}, {"label": "최종 결과물 제출 마감", "date": "2026년 8월 9일"}, {"label": "최종 발표 진출팀 공개", "date": "2026년 8월 15일"}, {"label": "최종 발표 및 시상식(오프라인)", "date": "2026년 8월 22일"}], "eventStart": "2026-07-13", "eventEnd": "2026-08-22", "prizes": [{"rank": "대상 (1팀)", "amount": "50만원"}, {"rank": "최우수상 (1팀)", "amount": "30만원"}, {"rank": "우수상 (1팀)", "amount": "20만원"}], "prizeNote": "총상금 100만원", "benefits": ["1등 팀 인턴십 지원 시 서류 우대", "Superb AI 플랫폼 계정 제공", "Superb AI 현직자 중간 멘토링(선택)"], "sources": ["https://bdai-superbai-hackathon-landingpage.figma.site"], "memo": "2026년 회차(종료). 랜딩 페이지에는 연장 전 접수 마감(7월 3일)이 남아 있음. 과제 제출 마감은 BDAI 일정 기준 8월 9일"},
        BDAI_SUPERBAI_VISION_2027: {"organizer": "Superb AI × BDAI", "eligibility": "대학 재학생 및 취업 준비생(졸업생 포함). 현직자 등 일반인 제외", "team": "개인 또는 최대 4인 팀", "location": "온라인 개발 + 오프라인 최종 발표 (장소 미기재)", "theme": "Superb AI 플랫폼 풀 파이프라인으로 산업 문제를 직접 정의해 Vision AI 서비스·데모 구현 (Track A 제조 / B 산업안전·물류 / C 모빌리티)", "howToApply": "BDAI LMS에서 신청·팀 구성·제출, 공지는 참가자 오픈채팅방", "schedule": [{"label": "참가 신청", "date": "2026년 11월 16일 ~ 12월 24일 18:00 (조기 마감)"}, {"label": "1차 온보딩 (Google Meet)", "date": "2027년 1월 4일 19:00"}, {"label": "팀 구성 마감", "date": "2027년 1월 10일"}, {"label": "팀 확정", "date": "2027년 1월 13일"}, {"label": "해커톤 시작·2차 온보딩", "date": "2027년 1월 18일"}, {"label": "중간 피드백", "date": "2027년 2월 3일 ~ 2월 4일"}, {"label": "최종 제출 마감", "date": "2027년 2월 14일"}, {"label": "발표 진출팀 발표", "date": "2027년 2월 20일"}, {"label": "최종 발표·시상 (오프라인)", "date": "2027년 2월 27일"}], "eventStart": "2027-01-18", "eventEnd": "2027-02-27", "prizes": [{"rank": "1등 대상 (1팀)", "amount": "50만원"}, {"rank": "2등 최우수상 (1팀)", "amount": "30만원"}, {"rank": "3등 우수상 (1팀)", "amount": "20만원"}], "benefits": ["1~3등 Superb AI 인재풀 등록"], "images": ["https://bdai.co.kr/media/contests/banners/2026/11/superb_hackathon_lms_banner_1200x300.png"], "sources": ["https://bdai.co.kr/lectures/contest/18/"], "memo": "최종 발표 장소는 추후 공지"},
        ASK_2027: {"organizer": "주최 과학기술정보통신부 / 주관 국가과학기술연구회(NST)·KIST / 운영 인공지능팩토리", "eligibility": "국내외 개인·팀 (대표자는 한국 국적). Track 1 대표자는 박사 7년 이내 신진연구자 또는 이공계 학생·졸업생", "team": "대표자 포함 최대 6인 (Track 2는 도메인 연구자와 AI 전문가가 함께 구성하는 것이 원칙)", "location": "시상식: 일산 킨텍스 (2027 대한민국 과학축제 내)", "theme": "Track 1: 지정 분야(기반바이오·반도체·산업공학·소재·수학·신약) AI 과학기술 문제 해결 / Track 2: R&D 도메인 특화 AI 에이전트 개발(자유 주제, 별도 접수)", "selection": "예선(연구계획서) → 본선(문제 해결·결과 제출)", "howToApply": "AI팩토리 대회 페이지 참가 신청 후 제출 탭에 연구계획서·자격 증빙 zip 업로드", "schedule": [{"label": "접수·예선(연구계획서 제출)", "date": "2026년 12월 11일 13:00 ~ 2027년 1월 7일 18:00"}, {"label": "사전 설명회(유튜브 라이브)", "date": "2026년 12월 17일 14:00"}, {"label": "본선 진출팀 발표", "date": "2027년 1월 21일 18:00"}, {"label": "Track 1 본선 문제 해결·결과 제출", "date": "2027년 2월 1일 ~ 2월 22일 18:00"}, {"label": "Track 2 본선 에이전트 개발·제출", "date": "2027년 2월 1일 09:00 ~ 3월 5일 18:00"}, {"label": "결과 발표", "date": "2027년 3월 29일 18:00"}, {"label": "시상식", "date": "2027년 4월 9일 10:00"}], "eventStart": "2027-02-01", "eventEnd": "2027-03-05", "prizes": [{"rank": "Track 1 대상 (1팀)", "amount": "500만원"}, {"rank": "Track 1 최우수상 (1팀)", "amount": "300만원"}, {"rank": "Track 1 우수상 (분과별 6팀)", "amount": "각 100만원"}, {"rank": "Track 2 대상 (1팀)", "amount": "500만원"}, {"rank": "Track 2 최우수상 (2팀)", "amount": "각 300만원"}, {"rank": "Track 2 우수상 (6팀)", "amount": "각 150만원"}, {"rank": "Track 2 업스테이지 대표상 (1팀)", "amount": "크레딧 $1,000"}], "prizeNote": "Track 1 총 1,200만원(우수상 6팀 중 종합 1·2위가 대상·최우수상, 상위 상금만 지급), Track 2 총 2,000만원 + 크레딧 $1,000", "benefits": ["대학 AI센터 후속 연구 연계", "국가 R&D 과제·출연연 도입 연계 가능", "Track 2 대상·최우수상 팀 후속 R&D 과제 연계(연 3억원 × 3년, 자격 확인 후)"], "images": ["https://cdn.aifactory.space/images/20261211052025_5Aws2aypp1JD6PPmieauMW.png"], "sources": ["https://aifactory.space/en/competitions/9332", "https://aifactory.space/ko/competitions/9333"], "memo": "Track 1과 Track 2는 대회 페이지가 따로 있고 접수도 따로 함"},
        KIWOOM_AI_TRADING: {"organizer": "키움증권", "eligibility": "국내 대학(원) 재학·휴학생 (전공·코딩 경험 무관, 졸업생·직장인 불가)", "team": "개인 또는 최대 3인 팀", "theme": "키움 REST API로 종목 선정·매매 판단·주문까지 하는 자율 AI 트레이딩 에이전트 (본선은 모의투자 계좌로 운용)", "selection": "서류(제안서) 심사 → 본선(개발·모의투자 운용), 발표 심사 + 모의투자 수익률로 최종 순위", "howToApply": "공식 페이지 '참가 신청하기' (본선 진출 시 키움 계좌 필요)", "schedule": [{"label": "접수", "date": "2026년 12월 17일 ~ 2027년 1월 22일"}, {"label": "서류 발표", "date": "2027년 2월 1일"}, {"label": "본선 개발·결과물 제출", "date": "2027년 2월 13일 ~ 2월 14일"}, {"label": "최종 발표·시상", "date": "2027년 2월 26일"}], "eventStart": "2027-02-13", "eventEnd": "2027-02-14", "prizes": [{"rank": "대상 (1팀)", "amount": "500만원"}, {"rank": "최우수상 (1팀)", "amount": "300만원"}, {"rank": "우수상 (1팀)", "amount": "200만원"}], "prizeNote": "총상금 1,000만원, 우수자 인턴 기회", "benefits": ["참가비 무료", "REST API 스타터 키트·에이전트 템플릿", "개발·모의투자 기간 LLM API 키 제공", "AI 에이전트·금융 교육", "본선 기술 멘토"], "images": ["https://openapi.kiwoom.com/resources/mportal/images/temp/temp_RESTAPI_Hackathon_01.png"], "sources": ["https://openapi.kiwoom.com/m/hackathon/hackathonIntro?dummyVal=0"], "memo": "장소 미기재. 일정 변경 가능 명시"},
        DEEPX_NPU_CHALLENGE: {"organizer": "㈜딥엑스, 한국AI반도체팹리스산업협회, 서울대 AI반도체대학원사업단 (후원 과기정통부 등)", "eligibility": "국내외 대학생·대학원생 (휴학생·졸업예정자 포함)", "team": "개인 또는 최대 5인 팀 (타 대학 연합 가능)", "theme": "DEEPX NPU 키트(라즈베리파이5 + DX-M1)로 피지컬 AI 구현 — Vision 또는 LLM·VLM 트랙", "selection": "서면평가(50여 팀) → 결과물 평가(18팀) → 현장심사", "howToApply": "공식 사이트 apply 페이지에서 제안서(10쪽 이내, 블라인드)·동의서·서약서 업로드", "schedule": [{"label": "접수", "date": "2026년 12월 28일 ~ 2027년 1월 8일 18:00"}, {"label": "대학 설명회 (온·오프라인)", "date": "2026년 12월 30일 13:30 ~ 14:30, 서울대 관악캠퍼스 반도체공동연구소 도연홀"}, {"label": "서면평가", "date": "2027년 1월 11일 ~ 1월 19일"}, {"label": "본선 발표", "date": "2027년 1월 20일"}, {"label": "개발 수행", "date": "2027년 1월 22일 ~ 3월 2일"}, {"label": "결과물 평가", "date": "2027년 3월 3일 ~ 3월 11일"}, {"label": "현장심사 및 시상", "date": "2027년 3월 18일"}], "eventStart": "2027-01-22", "eventEnd": "2027-03-18", "prizes": [{"rank": "대상 (1팀)", "amount": "1,000만원"}, {"rank": "최우수상 (2팀)", "amount": "각 500만원"}, {"rank": "우수상 (5팀)", "amount": "각 200만원"}, {"rank": "장려상 (10팀)", "amount": "각 100만원"}], "prizeNote": "총상금 4,000만원 (18팀)", "benefits": ["본선 50여 팀 개발 키트 무상 제공(완주 시 소유권 이전 예정)", "DEEPX 엔지니어 기술 교육·멘토링", "우수 결과물 DEEPX Model Zoo 연계", "수상팀 채용 연계 기회"], "images": ["https://challenge.deepx.ai/media/og-2027.jpg", "https://challenge.deepx.ai/media/key-visual.jpg"], "sources": ["https://challenge.deepx.ai/2027/"], "memo": "서면평가 이후 날짜는 페이지에 연도 없이 표기(2027년으로 해석). 현장심사 장소 미기재"},
        AICD_GLOBAL_HACKATHON: {"organizer": "AI Community Days", "eligibility": "학생·직장인 누구나", "team": "2~5명 (1인 1팀)", "location": "온라인 (진행 언어 영어)", "theme": "앱과 그 앱의 AI 에이전트를 만들어 국가 심사위원 앞에서 20분 라이브 데모", "cost": "무료", "selection": "국가 라운드(국가당 10팀) → 대륙 결선 → 글로벌 결선", "howToApply": "공식 사이트 CFP 폼에서 팀 등록 후 South Korea 선택 (팀원 찾기 페이지 제공)", "schedule": [{"label": "팀 모집", "date": "2026년 12월 1일 ~ 2027년 1월 6일 07:59 (한국시간)"}, {"label": "참가팀 발표", "date": "2027년 1월 10일"}, {"label": "참가팀 확정", "date": "2027년 1월 13일"}, {"label": "킥오프·개발 시작", "date": "2027년 1월 16일"}, {"label": "제출 마감", "date": "2027년 2월 8일 07:59 (한국시간)"}, {"label": "한국 데모데이", "date": "2027년 2월 8일 ~ 2월 21일"}, {"label": "아시아·중동 결선(온라인)", "date": "2027년 3월 6일 16:00 (한국시간)"}, {"label": "지역 결선 결과", "date": "2027년 3월 15일"}, {"label": "글로벌 결선(온라인 중계)", "date": "2027년 4월 24일"}], "eventStart": "2027-01-16", "eventEnd": "2027-02-21", "prizeNote": "현금 상금 미기재. 참가·결선 진출·우승 수료증, 글로벌 우승 트로피, 파트너상(Best Use of Adaption) 팀원당 $1,000 크레딧. 한국 우승팀은 아시아·중동 결선 진출", "images": ["https://aicommunitydays.ai/images/aicd-share.jpg"], "sources": ["https://aicommunitydays.ai/hackathon/south-korea", "https://aicommunitydays.ai/hackathon/rules"], "memo": "공식 규칙의 시각은 파리 기준(접수 마감 1/5 23:59, 제출 마감 2/7 23:59)이라 한국 시각으로 환산. 국가 라운드는 최소 5팀이 모여야 열림"},
        NEXT_PRODUCT_MAKERTHON: {"organizer": "메이킷올 (이벤터스 호스트 채널)", "eligibility": "참여대학(성균관대 인문사회과학캠퍼스, 동국대, 서울과기대, 숙명여대, 홍익대) 재학생 총 40명. 휴학생 가능, 군 휴학생 불가", "team": "4인 1팀 (팀으로만 참가, 중복 참가 불가)", "location": "사전행사: 성균관대학교 / 본행사: 추후 안내", "theme": "주어진 기성 제품에 AI 기술을 더해 새로운 피지컬 AI 프로덕트 만들기 (하드웨어 결과물 필수)", "cost": "무료", "howToApply": "이벤터스 페이지 '신청하기'에서 신청서 제출 (팀장이 대표로 신청)", "schedule": [{"label": "신청", "date": "2026년 12월 22일 ~ 2027년 1월 11일 00:00"}, {"label": "합격 발표", "date": "2027년 1월 13일"}, {"label": "사전교육 (온라인)", "date": "2027년 1월 14일 ~ 1월 17일"}, {"label": "사전행사 (오프라인)", "date": "2027년 1월 18일 14:00 ~ 17:00"}, {"label": "본행사 1일차 (오프라인)", "date": "2027년 1월 28일 10:00 ~ 21:00"}, {"label": "본행사 2일차 (오프라인)", "date": "2027년 1월 29일 10:00 ~ 17:00"}], "eventStart": "2027-01-28", "eventEnd": "2027-01-29", "prizes": [{"rank": "대상", "amount": "200만원"}, {"rank": "최우수상", "amount": "150만원"}, {"rank": "우수상", "amount": "100만원"}], "benefits": ["참여자 전원 피지컬 AI 기본 과정 온라인 강의 제공", "전문가 멘토링", "재료비 제공 (생성형 AI 활용 포함)"], "images": ["https://eventusstorage.blob.core.windows.net/evs/img/event/cover/1Tgns0mxZ4YZ/141765/7b54a9d77c024b9db7eaaf264abfd501.jpg"], "sources": ["https://event-us.kr/m/141765/66839"], "memo": "2026-12-29 재확인. 페이지에 연도 표기 없음(요일로 2026~2027년 확인). 총상금·상별 팀 수 미기재라 prizeAmount는 비움. 상단 일시 칸은 1/29 18:00까지, 본문은 17시까지"},
        DACON_HUMAN_IN_THE_LOOP: {"organizer": "데이콘 (신청은 DAKER)", "eligibility": "서비스 기획·UX에 관심 있고 AI·바이브코딩으로 직접 구현해보고 싶은 사람 (개발 경력 무관)", "team": "1인", "location": "최종 발표 오프라인 (장소 미기재)", "theme": "AI 기반 대회 서비스 개선 — DAKER 참가 편의·운영 효율을 높일 아이디어를 기획→UX/UI→프로토타입→발표로 구현", "selection": "단계별 제출 → 발표 평가 및 최종 심사", "howToApply": "DAKER 대회 페이지에서 참가 신청 (AI 도구 사용 시 사용 과정 기록)", "schedule": [{"label": "참가 접수·1차 기획서 제출", "date": "2026년 12월 2일 10:00 ~ 2027년 1월 4일 10:00"}, {"label": "2차 UX/UI 설계 제출", "date": "2027년 1월 6일 ~ 1월 12일"}, {"label": "3차 프로토타입 제출", "date": "2027년 1월 14일 ~ 1월 20일"}, {"label": "발표 자료 제출", "date": "2027년 1월 20일 ~ 1월 23일"}, {"label": "오프라인 발표 대상자 안내", "date": "2027년 1월 25일"}, {"label": "발표 평가 및 최종 심사(오프라인)", "date": "2027년 1월 29일"}], "eventStart": "2026-12-02", "eventEnd": "2027-01-29", "prizes": [{"rank": "1등 (1명)", "amount": "60만원"}, {"rank": "2등 (1명)", "amount": "30만원"}, {"rank": "3등 (1명)", "amount": "10만원"}], "prizeNote": "총상금 100만원", "benefits": ["수상자 상장", "우수 참가자 데이콘 채용 전형 참여 기회", "최종 발표일 특강·네트워킹"], "sources": ["https://teaser.daker.ai/dacon-human-in-the-loop"], "memo": "페이지 날짜에 연도 표기 없음(요일로 2026~2027년 확인)"},
        TWILIO_VOICE_AI: {"organizer": "Twilio (운영 Devpost)", "eligibility": "거주국 성인 연령 이상 (브라질·퀘벡·러시아·쿠바·이란·북한 등 제외)", "location": "온라인", "theme": "Conversation Relay 등 Twilio로 실시간 음성 AI 에이전트 구축 — Track 1 실무형 음성 에이전트 / Track 2 전화로 대화하는 캐릭터(NPC)", "howToApply": "Devpost에서 Join hackathon 후 데모 영상(3분 이내)·공개 저장소·테스트 번호 제출", "schedule": [{"label": "제출 기간", "date": "2026년 12월 1일 09:00 ~ 2027년 1월 25일 17:00 (미 태평양시간)"}, {"label": "심사", "date": "2027년 2월 4일 ~ 2월 16일 (미 태평양시간)"}, {"label": "수상자 발표", "date": "2027년 2월 19일 14:00 (미 태평양시간)"}], "prizes": [{"rank": "Track 1 1위", "amount": "$7,500"}, {"rank": "Track 1 2위", "amount": "$3,000"}, {"rank": "Track 2 1위", "amount": "$7,500"}, {"rank": "Track 2 2위", "amount": "$3,000"}, {"rank": "Honorable Mention (6팀)", "amount": "각 $1,500"}], "prizeNote": "총상금 $30,000, 프로젝트당 1개 상만 수상", "benefits": ["OpenAI·Anthropic·Gemini 스타터 키트 제공"], "images": ["https://d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/005/786/948/datas/large.png"], "sources": ["https://twilio.devpost.com/", "https://twilio.devpost.com/rules"], "memo": "팀 인원 상한 미기재. 마감은 한국시간 2027년 1월 26일 10:00"},
        GENRANK_CONTEST_2027: {"organizer": "GenRank.com (운영 주식회사 어크로스)", "eligibility": "만 14세 이상 국내 거주자 (국적 무관, 운영사 임직원·가족 제외)", "team": "개인 또는 2~4인 팀 (두 트랙 동시 참가 가능)", "theme": "개발 트랙: GenRank.com API로 앱·서비스·게임·봇 / 영상 트랙: GenRank.com이 나오는 영상 1편", "selection": "트랙별 10개 항목 100점 (AI 심사위원 60점 + 대표 40점)", "howToApply": "Google 로그인 → 트랙 선택·참가 등록 → 문자 인증 → 작품 제출", "schedule": [{"label": "접수", "date": "2026년 12월 21일 00:00 ~ 2027년 1월 11일 23:59"}, {"label": "인기상 집계", "date": "2027년 1월 15일 18:00"}, {"label": "결과 발표", "date": "2027년 1월 19일"}], "prizes": [{"rank": "트랙별 1위", "amount": "300만원"}, {"rank": "트랙별 2위", "amount": "100만원"}, {"rank": "트랙별 3위", "amount": "50만원"}, {"rank": "트랙별 인기상", "amount": "50만원"}], "prizeNote": "총상금 1,000만원 (개발·영상 두 트랙 합계), 인기상은 본상과 중복 가능", "benefits": ["희망 수상자 GenRank.com 인턴십 협의(보장 아님)", "참가 계정 결과 발표까지 API 한도 상향"], "images": ["https://www.genrank.com/hackathon/hack.webp", "https://www.genrank.com/hackathon/film.webp"], "sources": ["https://www.genrank.com/ko-kr/contest"], "memo": "일정·내용 변경 가능 명시"},
        COM2US_COMON_3: {"organizer": "컴투스·컴투스홀딩스·게임문화재단", "eligibility": "게임 제작에 관심 있는 학생·일반인 (만 14세 이상), 게임 기업 근로자·사업자도 참가 가능 (출품작 권리 보유 시)", "team": "개인 또는 10인 이내 팀", "theme": "일반 게임 부문(창작 게임) / AI 게임 부문(AI와의 상호작용이 핵심 플레이인 게임) — 모바일·PC·웹 플랫폼", "selection": "심사위원 1차 평가(기획서·플레이 영상) → 공개 인기투표(플레이 영상) → 심사위원 2차 평가(빌드테스트·PT 발표)", "howToApply": "공모전 페이지 상단 접수 탭(PC만) — 참가 신청서·게임 기획서 + 5분 이내 소개 영상(구글 드라이브) 제출", "schedule": [{"label": "작품 접수", "date": "2026년 12월 23일(수) 10:00 ~ 2027년 2월 25일(목) 23:59"}, {"label": "수상작 발표·시상식 (예정)", "date": "2027년 3월 ~ 4월경"}], "prizes": [{"rank": "대상 (1팀)", "amount": "2,000만원"}, {"rank": "최우수상 (1팀)", "amount": "800만원"}, {"rank": "우수상 (일반 게임 부문 2팀)", "amount": "각 300만원"}, {"rank": "우수상 (AI 게임 부문 2팀)", "amount": "각 300만원"}], "prizeNote": "총상금 4,000만원 (제세공과금 본인 부담)", "benefits": ["컴투스 입사 지원 시 가산점", "컴투스 하이브 플랫폼 무상 제공", "컴투스 현직자 멘토링"], "images": ["https://imageweb-fn.qpyou.cn/ir/gamecontest/gamecontest.png?v=202612260130"], "sources": ["https://contest.com2us.com/", "https://contest.com2us.com/gamecontest/guide"], "memo": "이미 출시한 작품, 타 공모전 수상·지원금 수혜 작품은 응모 불가 (위시리스트·데모 공개작은 가능)"},
        HACKON_WINTER_AI: {"organizer": "HACK:ON 주최 (후원: ElevenLabs·검은망고, 공간 후원 디캠프)", "team": "개인전 (팀 없이 참가, 만들던 것·빈손 모두 가능)", "location": "디캠프 마포(프론트원) 5층 세미나실, 서울 마포구 마포대로 122 (공덕역)", "theme": "자유 주제 — AI 도구로 서비스 하나를 하루 만에 만들어 배포 (다른 사람이 주소로 접속해 쓸 수 있으면 충분)", "cost": "참가비 없음", "selection": "심사 기준: 독창성 30% · 완성도 30% · 실용성 25% · 전달력 15%", "howToApply": "HACK:ON 페이지에서 로그인 후 참가 신청 (이름·이메일·전화번호)", "schedule": [{"label": "신청 마감", "date": "2027년 1월 4일(월) 23:59"}, {"label": "선정 안내 (메일)", "date": "2027년 1월 5일(화) 무렵"}, {"label": "행사", "date": "2027년 1월 9일(토) 12:30 ~ 17:30"}, {"label": "제출 마감·심사", "date": "2027년 1월 9일 16:05"}, {"label": "상위 8명 발표·시상", "date": "2027년 1월 9일 16:40 / 17:05"}], "eventStart": "2027-01-09", "eventEnd": "2027-01-09", "prizes": [{"rank": "대상", "amount": "1명"}, {"rank": "최우수상", "amount": "2명"}, {"rank": "인기상", "amount": "1명"}, {"rank": "라이징 스타상", "amount": "3명"}, {"rank": "혁신상", "amount": "2명"}, {"rank": "기술상", "amount": "2명"}, {"rank": "임팩트상", "amount": "2명"}], "prizeNote": "상 7개·수상자 13명 (현금 상금 없음), 인기상은 좋아요 1위", "benefits": ["ElevenLabs 크레딧", "검은망고 상: 3명에게 PREMIUM 배지 7일 + 매거진 소개 기사", "정원 36명"], "images": ["https://hackon.kr/og.png?v=1112"], "sources": ["https://hackon.kr/e/629ff289"], "memo": "페이지에 연도 미표기 — 1월 9일(토)·신청 마감 1월 4일(월) 요일 기준 2027년"},
        GGJ27_HACKON_ONLINE: {"organizer": "HACK:ON 주최 (Global Game Jam® 공식 장소)", "eligibility": "한국 기준 성인 (미성년자는 신청 전 운영진 문의)", "team": "개인 또는 4명까지 팀 (혼자 신청 시 원하면 팀원 매칭)", "location": "온라인", "theme": "전 세계가 같은 주제로 게임 제작 (주제는 행사 시작 시 공개)", "cost": "참가비 없음", "howToApply": "HACK:ON 페이지에서 참가 신청, 게임은 글로벌 게임잼 사이트에 업로드 (소스코드 함께 업로드 권장)", "schedule": [{"label": "행사 기간", "date": "2027년 1월 29일(금) ~ 1월 31일(일)"}, {"label": "시작·기조 영상", "date": "2027년 1월 29일 오후 7시"}, {"label": "게임 페이지 작성 마감", "date": "2027년 1월 30일 낮 12시"}, {"label": "게임 업로드", "date": "2027년 1월 31일 오후 3시 ~ 5시"}], "eventStart": "2027-01-29", "eventEnd": "2027-01-31", "images": ["https://hackon.kr/og.png?v=1112"], "sources": ["https://hackon.kr/e/a197e855"], "memo": "연도 미표기 — 요일·GGJ27 기준 2027년, 접수 기간·상금 미표기"},
        SPEED_DEMON_2: {"organizer": "Hackathon Raptors", "eligibility": "만 18세 이상", "team": "1~4인 팀 (팀마다 자동차 1대로 레이스)", "location": "온라인 (샌프란시스코는 가상 레이스 배경)", "theme": "느린 언어 36종(Lua·Perl·Tcl 등)을 JIT·네이티브 컴파일러 없이 빠르게 — 4개 트랙별 언어 선택, AI 에이전트 활용", "cost": "무료", "selection": "커밋마다 코드 실행 결과로 자동차 속도가 정해지고 순위 결정", "howToApply": "공식 페이지에서 팀 등록 → 템플릿 저장소 복사 → Speed Demon GitHub 앱 설치", "schedule": [{"label": "접수 마감", "date": "2027년 1월 29일(금) 23:59 (KST)"}, {"label": "개막·트랙 공개", "date": "2027년 1월 30일(토) 0시 (KST)"}, {"label": "예선", "date": "2027년 1월 30일(토) 01:00 ~ 17:00 (KST)"}, {"label": "레이스(48시간)", "date": "2027년 1월 31일(일) 0시 ~ 2월 2일(화) 0시 (KST)"}], "eventStart": "2027-01-30", "eventEnd": "2027-02-02", "prizes": [{"rank": "1위", "amount": "$700"}, {"rank": "2위", "amount": "$300"}, {"rank": "3위", "amount": "$150"}, {"rank": "최고 랩·최장 선두·역전상·언더독상", "amount": "각 $100"}, {"rank": "트랙별 최고 기록 (4개)·심사위원상 (2개)·클래스 우승 (3개)", "amount": "각 $50"}], "prizeNote": "현금 상금은 총 $2,000. 페이지에 크게 적힌 '상금 및 보너스' 금액은 후원사 크레딧·이용권 가치를 더한 값으로 계속 바뀜", "benefits": ["Korea Cup: 최상위 한국 팀", "Community Cup: 커뮤니티 링크로 등록한 최상위 팀", "팀 대표 국기를 자동차 뒤에 표시"], "images": ["https://speeddemon.dev/2027/share.jpg"], "sources": ["https://speeddemon.dev/2027/kr/", "https://speeddemon.dev/2027/"], "memo": "접수 마감이 한국어 페이지는 1/29 23:59(KST), 영어 페이지는 레이스 시작 시각(1/31 0시 KST)으로 달라 빠른 쪽으로 표기"},
        CAU_AI_STARTUP_HACKATHON: {"organizer": "중앙대학교 캠퍼스타운추진단·(주)스타트런 (서울캠퍼스타운, 서울시, 동작구)", "eligibility": "AI 관련 전공 대학(원)생, AI 기반 예비·초기 창업기업 및 종사자 등", "location": "중앙대학교 102관 11층 세미나실", "theme": "AI로 사회 문제를 해결할 창업 아이디어 발굴 및 MVP 구현", "curriculum": "사전교육(ZOOM), 키노트 특강, 역량강화 교육 2회, 과제 집중형 멘토링, 피칭데이 및 시상식", "selection": "신청 내용 확인 후 참가 확정 (개별 안내)", "howToApply": "구글 폼 지원서 제출", "schedule": [{"label": "모집 마감", "date": "2027년 1월 3일(일)"}, {"label": "사전교육 (ZOOM, 필수)", "date": "2027년 1월 4일(월) ~ 1월 8일(금) 중 2회, 총 6시간"}, {"label": "해커톤 1일차", "date": "2027년 1월 9일(토) 10:00 ~ 23:00"}, {"label": "해커톤 2일차", "date": "2027년 1월 10일(일) 11:00 ~ 18:00"}], "eventStart": "2027-01-09", "eventEnd": "2027-01-10", "prizes": [{"rank": "대상 (1팀)", "amount": "연구부총장상"}, {"rank": "최우수상 (1팀)", "amount": "앵커사업단장상"}, {"rank": "우수상 (1팀)", "amount": "앵커캠퍼스타운AI지역혁신센터장상"}], "benefits": ["AI 크레딧 지원", "전문가 교육 및 멘토링", "식사 및 다과 제공", "수료증 발급"], "sources": ["https://docs.google.com/forms/d/e/1FAIpQLSdoheqICnIo1DPrTfwhx25ClylGdrnOI_AWslpiR_AxAv7GTg/viewform"], "memo": "2일 무박 일정 (숙박 미제공, 첫날 종료 후 해산), 접수 시작일은 폼·포스터에 없음"},
        CHEONAN_AI_IDEA_CONTEST: {"organizer": "주최·주관: 한국기술교육대학교 앵커사업단", "eligibility": "전국 대학(원)생", "team": "2~4인 팀", "location": "천안시 일원 (세부 장소 추후 안내)", "theme": "천안시 AI기본사회 실현을 위한 AI 활용 아이디어 — AI복지·교육·안전환경·생활행정·건강돌봄·기타", "cost": "참가비 무료 (교통비 미지원)", "selection": "서류평가 → 본선 진출팀 인사이트 교육·리빙랩 2회 → 본선 발표 (오프라인 3일 필참)", "howToApply": "팀 대표 1인이 왈라 폼으로 신청, 지정 양식 다운로드 후 작성 제출 (시제품 제작 불필요)", "schedule": [{"label": "참가 신청 및 접수", "date": "2026년 12월 8일(화) ~ 2027년 1월 2일(토)"}, {"label": "서류평가", "date": "2027년 1월 7일(목)"}, {"label": "선정 결과 발표", "date": "2027년 1월 11일(월)"}, {"label": "인사이트 교육·1차 리빙랩", "date": "2027년 1월 16일(토)"}, {"label": "2차 리빙랩", "date": "2027년 1월 23일(토)"}, {"label": "최종 발표자료 제출", "date": "2027년 1월 30일(토)"}, {"label": "본선 및 시상식", "date": "2027년 2월 2일(화)"}], "eventStart": "2027-01-16", "eventEnd": "2027-02-02", "prizeNote": "총상금 300만원 상당", "images": ["https://walla.my/api/og/tl4z1eDix3EfJ11qyOrR?v=ZfgjMkitoavS"], "sources": ["https://walla.my/v/tl4z1eDix3EfJ11qyOrR"]},
        NEBIUS_AI_BUILDER: {"organizer": "Nebius (운영: Devpost)", "eligibility": "거주국 성년 이상, 지정 국가(55개국) 거주 개인·팀·법인 (브라질·퀘벡·러시아 등 제외)", "team": "개인 또는 팀 (최대 인원 규정 없음)", "location": "온라인 (일부 도시 오프라인 Builders & Brews 빌드 데이 선택 참여)", "theme": "Nebius AI Cloud 또는 Nebius Token Factory를 하나 이상 사용하는 AI 프로젝트", "selection": "심사 기준: 기술 구현, 발표·문서화, 잠재적 영향, 아이디어 품질", "howToApply": "Devpost에서 참가 등록 후 작동하는 프로젝트, 3분 이내 데모 영상, 공개 저장소(OSI 라이선스) 제출", "schedule": [{"label": "제출 기간", "date": "2026년 12월 19일 ~ 2027년 3월 12일 05:00 (KST)"}, {"label": "심사", "date": "2027년 3월 13일 ~ 4월 10일"}, {"label": "결과 발표", "date": "2027년 4월 28일경"}], "prizes": [{"rank": "대상 (1팀)", "amount": "$20,000"}, {"rank": "2위 (1팀)", "amount": "$15,000"}, {"rank": "3위 (1팀)", "amount": "$10,000"}, {"rank": "Best Use of NVIDIA", "amount": "$5,000"}, {"rank": "Best Use of Tavily", "amount": "$5,000 Tavily 크레딧"}, {"rank": "Best Use of Composio", "amount": "Composio Pro 1년 + $4,000 크레딧"}], "benefits": ["Nebius Builder Program 가입 시 크레딧 지급 (Token Factory $25, AI Cloud $25, Tavily $25)"], "images": ["https://d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/006/215/045/datas/large.png"], "sources": ["https://nebiusaibuilderhackathon.devpost.com/", "https://nebiusaibuilderhackathon.devpost.com/rules"], "memo": "공식 일정은 태평양시간 기준 (제출 2026-12-18 10:00 PT ~ 2027-03-11 12:00 PT), 위 날짜는 KST로 환산"},
        OPEN_AGENTIC_WEB: {"organizer": "Cognizant (기술 협력: Cognizant AI Lab, MIT Media Lab NANDA, Mozilla, AWS, UT Austin, AI Commons)", "eligibility": "거주국 성년 이상 개인·팀·법인 (브라질·퀘벡·러시아 등 제외)", "team": "개인 또는 팀 (최대 인원 규정 없음)", "location": "온라인", "theme": "오픈 에이전틱 웹 스펙을 따르는 에이전트 네트워크 웹사이트 제작 (.json 설명 파일, 브라우저 런타임, 인터페이스)", "selection": "심사 기준: 기술 구현, 디자인, 잠재적 영향, 아이디어 품질", "howToApply": "Devpost에서 등록 → 사이트 URL, 설명, 2분 이내 YouTube 영상, 스크린샷 제출", "schedule": [{"label": "제출 기간", "date": "2026년 11월 12일 13:00 ~ 2027년 1월 12일 01:00 (KST)"}, {"label": "심사", "date": "2027년 1월 12일 ~ 1월 19일"}, {"label": "결과 발표", "date": "2027년 1월 20일경"}], "prizes": [{"rank": "1위 (1팀)", "amount": "$5,000 + Mozilla Otari 크레딧 $1,500"}, {"rank": "2위 (1팀)", "amount": "$3,000 + Otari 크레딧 $750"}, {"rank": "3위 (1팀)", "amount": "$2,000 + Otari 크레딧 $500"}, {"rank": "임직원상 (1팀)", "amount": "Otari 크레딧 $250"}], "benefits": ["입상팀 굿즈 및 소셜 홍보"], "images": ["https://d112y698adiu2z.cloudfront.net/photos/production/challenge_thumbnails/005/839/029/datas/large.png"], "sources": ["https://cognizant-agenticweb.devpost.com/", "https://cognizant-agenticweb.devpost.com/rules"], "memo": "공식 일정은 태평양시간 기준 (제출 마감 2027-01-11 08:00 PT), 위 날짜는 KST로 환산"},
        MOBIS_ROBOTICS_CHALLENGE_2027: {"organizer": "주관: 현대모비스", "eligibility": "로보틱스 관련 전공·역량을 갖춘 국내외 학부·대학원 재학생 (졸업생 불가)", "team": "3인 1팀 (팀장 포함) — 그리퍼 기구·그리퍼 제어·시스템 통합", "theme": "액추에이터와 그리퍼로 다양한 물성을 안정적으로 다루는 그리퍼 솔루션 개발", "selection": "서류 심사(과제 수행 계획서·영상)로 본선 10팀 선발 → 온라인 사전학습·집중 교육 → 본선 미션 수행·발표·시연 심사", "howToApply": "공식 사이트의 참가 지원 링크로 팀 단위 지원서 제출", "schedule": [{"label": "지원·참가 신청", "date": "2026년 11월 9일(월) ~ 12월 4일(금) 17:00"}, {"label": "공개 설명회", "date": "2026년 11월 20일(금) 15:00"}, {"label": "예선 결과 발표", "date": "2026년 12월 17일"}, {"label": "온라인 사전학습", "date": "2027년 1월 3~4주차"}, {"label": "집중 교육 (5일·35시간)", "date": "2027년 2월 1주차 (서울대학교 현대엔지비 강의장)"}, {"label": "실물 제작 및 멘토링", "date": "2027년 2월 3주차"}, {"label": "본선·시상", "date": "2027년 2월 23일(화) 10:00"}], "eventStart": "2027-02-23", "eventEnd": "2027-02-23", "prizes": [{"rank": "금상 (1팀)", "amount": "2,000만원"}, {"rank": "은상 (1팀)", "amount": "1,000만원"}, {"rank": "동상 (1팀)", "amount": "500만원"}, {"rank": "우수상 (7팀)", "amount": "각 100만원"}, {"rank": "개인상 (3명, 기구·제어·SW 통합)", "amount": "각 100만원"}], "prizeNote": "총상금 4,500만원 (세전)", "benefits": ["금·은·동상 팀 특별전형 (그 외 별도 혜택 검토 중)", "본선 진출팀 5일·35시간 과제 특화 교육", "과제 키트(액추에이터·매니퓰레이터 등) 제공", "전담 멘토·중간 점검", "집중 교육 기간 숙식 제공"], "images": ["https://mobis-robotics-challenge.com/_data/file/df219b748a03cc075d21a71b5dd8ecd3.jpg"], "sources": ["https://mobis-robotics-challenge.com/", "https://mobis-robotics-challenge.com/web/prize", "https://mobis-robotics-challenge.com/web/eligibility", "https://mobis-robotics-challenge.com/web/schedule"], "memo": "접수 마감됨 (2026년 12월 4일), 예선 결과 발표 완료"},
        GG_AUTONOMOUS_DRIVING_2027: {"organizer": "주최: 경기도 / 주관: 차세대융합기술연구원, 성균관대학교", "eligibility": "경기도 소재 대학(전문대 포함) 재학 학부생 (2027년 2월 졸업예정자·2026년 9~12월 휴학생·대학원생·2026년 대회 선정자 제외)", "team": "1~5인 1팀, 지도교수 1인 필수 (20팀 선발)", "location": "차세대융합기술연구원 메인 로비 (수원시 영통구 광교로 145)", "theme": "유아용 전동차·카메라·라이다·초음파 센서 기반 자율주행 차량 설계 — 트랙 주행, 장애물 회피, 자율 주차", "selection": "지필 평가로 상위 20팀 선정 → 차량 수행 평가", "howToApply": "공고문 첨부 서식 작성 후 대표 메일로 제출", "schedule": [{"label": "신청", "date": "2026년 9월 21일 ~ 10월 5일 17시"}, {"label": "온라인 교육", "date": "2026년 10월 9일 ~ 10월 23일"}, {"label": "선정평가(지필)", "date": "2026년 10월 24일 11시 (성균관대 자연과학캠퍼스)"}, {"label": "실습 교육", "date": "2026년 11월 7일 (성균관대, 수원)"}, {"label": "연습 주행", "date": "2027년 2월 11일 ~ 2월 19일 (차세대융합기술연구원·성균관대)"}, {"label": "대회·시상", "date": "2027년 2월 23일 10시 ~ 18시"}], "eventStart": "2027-02-23", "eventEnd": "2027-02-23", "prizes": [{"rank": "대상 (1팀)", "amount": "경기도지사상"}, {"rank": "최우수상 (2팀)", "amount": "차세대융합기술연구원장상"}, {"rank": "우수상 (7팀)", "amount": "미표기"}, {"rank": "장려상 (10팀)", "amount": "미표기"}], "prizeNote": "공고문에 상금 액수 미표기", "images": ["https://ggzerocity.or.kr/_File/bbs//1/1789982206_0800.png"], "sources": ["https://ggzerocity.or.kr/?p=38&page=1&viewMode=view&reqIdx=202609211320453864"]},
        AI_LITERACY_CONTEST_2027: {"organizer": "주최·주관 국제AI실무자격검정원(IAPQB)", "eligibility": "만 18세 이상 누구나 (학력·전공 제한 없음)", "team": "개인 참가", "location": "온라인", "theme": "단체 대화, 공지, 표, 계약서, 환불 규정, 엑셀 수식, 번역문 등의 자료와 AI가 정리한 내용을 비교해 틀린 것 고르기. 인터넷 검색과 ChatGPT 등 AI 도구 사용 가능", "cost": "참가비 없음", "howToApply": "대회 홈페이지에서 신청한 뒤 바로 응시", "prizeNote": "면제 대상은 IAPQBCertifiedAppliedAI Foundation 1회. 국가공인이 아닌 등록민간자격(등록번호 2026-008253)", "schedule": [{"label": "참가 신청", "date": "2026년 12월 27일 ~ 2027년 1월 31일"}, {"label": "대회 (기간 중 원하는 때에 1회 응시)", "date": "2027년 1월 4일 10:00 ~ 1월 31일 23:59"}, {"label": "정답·해설 공개", "date": "2027년 2월 1일"}, {"label": "수상자 발표", "date": "2027년 2월 5일(금)"}], "prizes": [{"rank": "대상 1명", "amount": "상장, 자격시험 응시료 면제"}, {"rank": "최우수상 1명", "amount": "상장, 자격시험 응시료 면제"}, {"rank": "우수상 1명", "amount": "상장, 자격시험 응시료 면제"}, {"rank": "장려상 (상위 10%)", "amount": "상장"}], "benefits": ["1~30위 자격시험 응시료 면제 (Foundation 1회, 44,000원)", "완주자 전원 점수가 적힌 참가 확인서"], "images": ["https://iapqb.org/challenge/poster.png"], "eventStart": "2027-01-04", "eventEnd": "2027-01-31", "sources": ["https://iapqb.org/challenge/?src=teca"], "memo": "2026-12-28 주최 측 직접 등록 (이슈 #268). 검토 후 반영."},
        BANK_IN_TERMINAL: {"organizer": "바이올렛페이(point3) × 스위프(SWYP)", "eligibility": "만 19세 이상 프론트엔드·백엔드 개발자 (학생·취준생·직장인 모두 가능)", "team": "개인 신청 → 60명 선발, 당일 4인 15팀 배정", "location": "마루180 B1 이벤트홀 (서울 강남구 역삼로 180)", "theme": "터미널에서 실제 송금이 되는 개발자용 금융 도구 (서버 앱·CLI·TUI·AI 도구)", "selection": "참가자 선발 → 팀당 7~8분 발표·실제 송금 시연 심사", "howToApply": "공식 페이지에서 신청서 제출 후 참가비 결제 (결제는 1월 10일 23:30까지)", "schedule": [{"label": "접수 마감", "date": "2027년 1월 10일 23:00"}, {"label": "참가자 발표", "date": "2027년 1월 11일 21:00"}, {"label": "온라인 밋업 (필수 참석)", "date": "2027년 1월 13일 21:00 ~ 22:00"}, {"label": "해커톤", "date": "2027년 1월 15일 20:00 ~ 1월 16일 11:10 (무박 2일)"}], "eventStart": "2027-01-15", "eventEnd": "2027-01-16", "prizes": [{"rank": "1등 (1팀)", "amount": "30만원"}, {"rank": "2등 (1팀)", "amount": "15만원"}, {"rank": "특별상 (5팀)", "amount": "각 4만원 상당 배달의민족 상품권"}], "prizeNote": "총상금 65만원", "benefits": ["수상팀 바이올렛페이 인턴십·프로젝트 협업 검토", "식사 제공"], "images": ["https://bank-in-terminal.swyp.im/og-bit.jpg"], "sources": ["https://bank-in-terminal.swyp.im"], "memo": "참가비 33,333원 (미선발 시 전액 환불). 공식 페이지에 신청 시작일이 없어 신청을 확인한 날(12월 29일)로 표기"},
        SKHYNIX_AI_HACKATHON: {"organizer": "SK하이닉스 (운영 멋쟁이사자처럼, 파트너 크래프톤·Cofa·OpenAI·프로그래머스)", "eligibility": "만 18세 이상 또는 2027년 3월까지 고교 졸업(예정)자 (학력·전공·경력 무관)", "team": "개인", "location": "예선 온라인, 본선 서울 코엑스", "selection": "1차 온라인 예선 → 2차 온라인 예선 → 오프라인 본선", "howToApply": "공식 페이지에서 온라인 접수", "schedule": [{"label": "접수", "date": "2026년 9월 21일 ~ 9월 28일 17:00"}, {"label": "1차 예선 (온라인)", "date": "2026년 10월 17일 또는 10월 18일"}, {"label": "2차 예선 (온라인)", "date": "2026년 10월 31일 또는 11월 1일"}, {"label": "본선", "date": "2026년 11월 11일"}], "eventStart": "2026-10-17", "eventEnd": "2026-11-11", "prizeNote": "총상금 1억원 (순위별 금액 미기재)", "benefits": ["우수자 SK하이닉스 채용 서류 전형·SKCT 면제"], "images": ["https://d1joh5baqwskqj.cloudfront.net/cf/CMP000012/program/PRM000074/desktop.png?v=24"], "sources": ["https://skhynix-hackathon.com/ai-2026", "https://news.skhynix.co.kr/ai-hackathon-2026/"]},
        NHN_NAN: {"organizer": "NHN (후원 문화체육관광부·한국콘텐츠진흥원)", "eligibility": "만 19세 이상 누구나", "team": "최대 3인 팀 (10팀 선발)", "location": "NHN 사옥 플레이뮤지엄 (경기 성남시 분당구)", "theme": "AI를 활용한 게임 제작 (본선은 키워드 조합 과제)", "selection": "신청서·사전과제 심사 → 10팀 본선, AI 활용 능력·완성도·창의성·키워드 구현 정도 평가", "howToApply": "공식 페이지에서 신청서와 사전과제 제출", "schedule": [{"label": "접수", "date": "2026년 7월 10일 ~ 8월 10일"}, {"label": "본선 팀 발표", "date": "2026년 8월 22일"}, {"label": "본선 (48시간)", "date": "2026년 9월 4일 ~ 9월 6일"}], "eventStart": "2026-09-04", "eventEnd": "2026-09-06", "prizes": [{"rank": "대상 (1팀)", "amount": "5,000만원"}, {"rank": "최우수상 (1팀)", "amount": "2,000만원"}, {"rank": "우수상 (1팀)", "amount": "1,000만원"}, {"rank": "챌린지상 (7팀)", "amount": "각 50만원"}], "benefits": ["수상자 전원 최종 면접 기회", "입사 시 근속 보너스 최대 3,000만원"], "images": ["https://static.wanted.co.kr/events/thumbnail/1I2i46ga6yC7zCTxXEUXAe/F4NkSDmX.jpg", "https://static.wanted.co.kr/events/assets/5Fh89ZkUe6HMNDmOLBrtda/F4NQCFCC.png"], "sources": ["https://inside.nhn.com/news/969", "https://event.wanted.co.kr/nan2026-nhn"], "memo": "대회 신청 사이트(nan2026.nhn.com)가 열리지 않아 NHN 공식 뉴스룸으로 연결"},
        KRAFTON_AI_RND: {"organizer": "크래프톤", "eligibility": "전공·나이·학력·경력 무관 (외국인은 국내 체류자)", "location": "예선 온라인, 본선 크래프톤 역삼 오피스 (센터필드 EAST타워)", "theme": "AI R&D 문제를 제한 시간 안에 해결", "selection": "1차 온라인 예선 → 2차 오프라인 본선", "howToApply": "공식 페이지에서 지원", "schedule": [{"label": "접수 마감", "date": "2026년 3월 27일 12:00"}, {"label": "1차 예선 (온라인)", "date": "2026년 3월 28일 ~ 3월 29일 13:00 ~ 17:00"}, {"label": "본선 진출자 발표", "date": "2026년 3월 31일 ~ 4월 1일"}, {"label": "2차 본선", "date": "2026년 4월 4일 ~ 4월 5일"}], "eventStart": "2026-03-28", "eventEnd": "2026-04-05", "prizes": [{"rank": "1등", "amount": "500만원"}, {"rank": "2등", "amount": "300만원"}, {"rank": "3등", "amount": "100만원"}], "prizeNote": "총상금 900만원 (세전)", "benefits": ["상위 10명 채용 패스트트랙 (서류·직무 테스트·직무 면접 면제)"], "images": ["https://www.krafton.com/wp-content/uploads/2026/03/%EC%82%AC%EC%A7%84%EC%9E%90%EB%A3%8C_%ED%81%AC%EB%9E%98%ED%94%84%ED%86%A4-%E2%80%98AI-RD-%ED%95%B4%EC%BB%A4%ED%86%A4-%EA%B0%9C%EC%B5%9C%E2%80%A6-%EC%B0%B8%EA%B0%80%EC%9E%90-%EB%AA%A8%EC%A7%91.png"], "sources": ["https://kraftonai-hackathon.com/", "https://www.krafton.com/news/press/%ED%81%AC%EB%9E%98%ED%94%84%ED%86%A4-ai-rd-%ED%95%B4%EC%BB%A4%ED%86%A4-%EA%B0%9C%EC%B5%9C-%EC%B0%B8%EA%B0%80%EC%9E%90-%EB%AA%A8%EC%A7%91/"], "memo": "공식 페이지에 접수 시작일이 없어 크래프톤 모집 발표일(3월 25일)로 표기"},
        WANTED_AI_CHAMPIONSHIP: {"organizer": "원티드랩 (메인 파트너 크래프톤)", "eligibility": "만 19세 이상 대학생·대학원생·일반인", "team": "개인 또는 최대 5인 팀", "theme": "실제로 작동하는 AI 서비스 개발", "selection": "예선 심사·온라인 투표 → 본선 20팀 데모데이", "schedule": [{"label": "접수", "date": "2026년 8월 24일 ~ 9월 18일"}, {"label": "프로젝트 제출 마감", "date": "2026년 9월 20일"}, {"label": "예선 심사·온라인 투표", "date": "2026년 9월 21일 ~ 10월 5일"}, {"label": "본선 20팀 발표", "date": "2026년 10월 7일"}, {"label": "데모데이·시상", "date": "2026년 10월 17일"}], "eventStart": "2026-09-20", "eventEnd": "2026-10-17", "prizes": [{"rank": "대상 (1팀)", "amount": "1,000만원"}, {"rank": "최우수상 (1팀)", "amount": "300만원"}, {"rank": "우수상 (3팀)", "amount": "각 100만원"}, {"rank": "인기상 (1팀)", "amount": "100만원"}], "prizeNote": "총상금 1,700만원", "benefits": ["참가비 무료", "본선 팀 수료증·교통비·Upstage AI 크레딧 30달러", "제출자 원티드 프로필 'AI Builder' 배지"], "images": ["https://static.wanted.co.kr/ai-championship/2026/og_image.png"], "sources": ["https://www.wanted.co.kr/ai-builders/2026-ai-championship/services"], "memo": "모집 페이지가 닫혀 세부 일정·상금은 원티드랩 보도 내용 기준"},
        JOCODING_AX_HACKATHON: {"organizer": "OpenAI × 조코딩AX파트너스", "eligibility": "만 19세 이상 국내 거주 내국인", "team": "개인", "location": "본선 워크모어 여의도 당산역점 11층", "selection": "온라인 예선 → 60명 오프라인 본선", "howToApply": "공식 페이지에서 접수 후 온라인 예선 참가", "schedule": [{"label": "접수·온라인 예선", "date": "2026년 6월 23일 ~ 7월 10일"}, {"label": "본선 진출자 발표", "date": "2026년 7월 15일"}, {"label": "오프라인 본선", "date": "2026년 7월 18일 10:00 ~ 18:00"}], "eventStart": "2026-06-23", "eventEnd": "2026-07-18", "prizes": [{"rank": "1등", "amount": "OpenAI 크레딧 $10,000"}, {"rank": "2등", "amount": "OpenAI 크레딧 $5,000"}, {"rank": "3등", "amount": "OpenAI 크레딧 $3,000"}, {"rank": "본선 진출 60명", "amount": "각 OpenAI 크레딧 $300"}], "prizeNote": "상금은 현금이 아닌 OpenAI 크레딧", "benefits": ["예선 참가 선착순 2,000명 OpenAI 크레딧 $30", "참여 기업 채용 검토"], "images": ["https://hackathon.jocodingax.ai/ax-hackathon/assets/og-cover.jpg?v=2"], "sources": ["https://hackathon.jocodingax.ai/"]},
        QWEN_AUTORAG_HACKATHON: {"organizer": "알리바바 클라우드·Markr·브레인크루 (주관 노마다마스, 후원 과학기술정보통신부·NIPA)", "eligibility": "RAG·LLM 서비스를 만들고 싶은 누구나 (소속·경력 무관)", "team": "개인 또는 1~4인 팀 (최대 100명)", "location": "코엑스 3층 E홀 E6", "theme": "오픈소스 기여 트랙(AutoRAG Agent 개선) 또는 자유 아이디어 트랙(실용적인 RAG 서비스)", "selection": "신청서 선발 → 당일 1차 심사로 트랙별 5팀 → 결선 발표", "howToApply": "Luma 페이지에서 팀원 각자 신청", "schedule": [{"label": "접수 마감", "date": "2026년 11월 29일 23:59"}, {"label": "해커톤", "date": "2026년 12월 10일 12:10 ~ 20:00"}], "eventStart": "2026-12-10", "eventEnd": "2026-12-10", "prizes": [{"rank": "트랙별 1위", "amount": "400만원"}, {"rank": "트랙별 2위", "amount": "250만원"}, {"rank": "트랙별 3위", "amount": "100만원"}], "prizeNote": "총상금 1,500만원 (2개 트랙, 6팀)", "images": ["https://images.lumacdn.com/cdn-cgi/image/format=auto,fit=cover,dpr=1,anim=false,background=white,quality=75,width=800,height=420/event-social/wt/3b1f714d-13a7-4351-9dfb-7a24e9eb4b2b.png"], "sources": ["https://luma.com/pcd9sjr8"], "memo": "공식 페이지에 접수 시작일이 없어 시작일은 대회 정보 사이트에 올라온 날짜(11월 23일)로 표기"},
        WEATHER_AI_HACKATHON: {"organizer": "기상청 기상기후인재개발원 (후원 기후에너지환경부)", "eligibility": "만 19세 이상 내국인 (전공·소속 무관)", "team": "4인 이하 팀 (1인 가능)", "location": "사전교육·멘토링 온라인, 본선 천안 MG인재개발원", "theme": "AI를 활용한 체험·참여형 기상·기후 교육 콘텐츠 (웹 기반)", "selection": "개발계획서 서류 심사 → 본선 15팀 → 라이브 데모·발표 심사", "howToApply": "공식 페이지의 구글폼으로 접수", "schedule": [{"label": "접수", "date": "2026년 6월 8일 ~ 7월 3일 18:00"}, {"label": "본선 15팀 발표", "date": "2026년 7월 17일"}, {"label": "사전교육 (온라인)", "date": "2026년 7월 22일"}, {"label": "중간 점검·멘토링 (온라인)", "date": "2026년 8월 10일 ~ 8월 12일"}, {"label": "해커톤", "date": "2026년 8월 21일 ~ 8월 22일"}, {"label": "결과 발표", "date": "2026년 9월 9일"}], "eventStart": "2026-08-21", "eventEnd": "2026-08-22", "prizes": [{"rank": "대상 (1팀)", "amount": "500만원, 기후에너지환경부장관상"}, {"rank": "최우수상 (1팀)", "amount": "200만원, 기상청장상"}, {"rank": "우수상 (2팀)", "amount": "각 100만원, 기상청장상"}, {"rank": "장려상 (2팀)", "amount": "각 50만원, 기상기후인재개발원장상"}], "prizeNote": "총상금 1,000만원", "benefits": ["본선 팀 생성형 AI 도구 유료 플랜 지원", "노트북 대여"], "images": ["https://www.kma.go.kr/upload/cheditorupload/20260608135525_xhzlbeud.png"], "sources": ["https://weatherhackathon.kr", "https://www.kma.go.kr/kma/news/notice.jsp?bid=gongzi&mode=view&num=1193883"]},
        HALLYM_AI_STARTUP_HACKATHON: {"organizer": "한림대학교·한국교육학술정보원(KERIS)", "eligibility": "전국 대학교 재학생", "team": "2~4인 팀 (25팀)", "location": "한림대학교 레크리에이션센터 3층 체육관", "theme": "AI(에듀테크)를 활용한 창업 아이디어 (교육, 관광·교통, 고령화·돌봄·의료·복지, 골목상권, 재난·안전·환경)", "howToApply": "구글폼으로 신청", "schedule": [{"label": "접수", "date": "2026년 10월 27일 ~ 11월 11일 17:00"}, {"label": "참가 팀 발표", "date": "2026년 11월 13일"}, {"label": "오리엔테이션", "date": "2026년 11월 16일"}, {"label": "해커톤", "date": "2026년 11월 19일 ~ 11월 20일"}], "eventStart": "2026-11-19", "eventEnd": "2026-11-20", "prizes": [{"rank": "대상 (1팀)", "amount": "500만원, KERIS원장상"}, {"rank": "최우수상 (1팀)", "amount": "300만원"}, {"rank": "우수상 (2팀)", "amount": "각 200만원"}, {"rank": "특별상 (3팀)", "amount": "각 100만원"}], "prizeNote": "총상금 1,500만원 (제세공과금 22% 본인 부담)", "benefits": ["팀별 사전 멘토링", "점심 제공"], "images": ["https://www.hallym.ac.kr/CrossEditor/binary/images/000130/20261027090702867_GIEKTEYF.png"], "sources": ["https://www.hallym.ac.kr/bbs/hallym/155/391676/artclView.do"]},
    },
    bootcamp: {
        SSAFY_1: {"organizer": "삼성 주관, 고용노동부 후원 (삼성청년SW·AI아카데미)", "eligibility": "29세 이하(1996년 7월 1일 이후 출생), 국내외 4년제 대학 졸업자·졸업예정자(2026년 8월 이내, 전공 무관) 또는 지정 마이스터고 졸업(예정)자", "location": "서울·대전·광주·구미·부울경 캠퍼스", "curriculum": "16기 트랙: Python/Java(전 캠퍼스), 임베디드(서울), 데이터(서울·대전), 임베디드 로봇(광주), 모바일(구미)", "cost": "교육비 무료", "selection": "지원서 → SSAFY 적성진단 → 인터뷰 → 입과", "schedule": [{"label": "지원서 접수 (16기)", "date": "2026년 4월 27일 ~ 5월 11일 17시"}, {"label": "교육 기간", "date": "2026년 7월 ~ 2027년 6월"}], "benefits": ["최대 월 140만원 교육지원금", "1인 1GPU(RTX 5060급) 및 NVIDIA GPU 서버", "전국 캠퍼스 3D 프린터·스캐너", "삼성 SW 역량테스트 응시 기회", "삼성·5대 은행 연계 프로젝트", "맞춤형 취업 컨설팅"], "images": ["https://www.ssafy.com/swp/rps/images/SSAFY_share-img_01.png"], "sources": ["https://www.ssafy.com/ksp/servlet/swp.content.controller.SwpContentServlet?p_process=select-content-view&p_menu_cd=M0307&p_content_cd=C0307", "https://www.ssafy.com/ksp/servlet/swp.content.controller.SwpContentServlet?p_content_cd=C0102&p_menu_cd=M0102&p_process=select-content-view"], "memo": "16기(2026 상반기 모집) 모집안내 기준 — 모집 종료"},
        SSAFY_2: {"organizer": "삼성 주관, 고용노동부 후원 (삼성청년SW·AI아카데미)", "eligibility": "29세 이하(1997년 1월 1일 이후 출생), 국내외 4년제 대학 졸업자·졸업예정자(2027년 2월 이내, 전공 무관) 또는 지정 마이스터고 졸업(예정)자, 미취업자, 병역필·면제", "curriculum": "총 12개월: 기본과정 5개월(AI Application / Physical AI 트랙, 알고리즘·AI 프로젝트) + Job Fair 1개월 + 심화과정 5개월(공통·특화·자율 프로젝트) + Job Fair 1개월", "cost": "교육비 무료", "selection": "지원서 → SSAFY 적성진단(전공: 기초 코딩테스트 / 비전공: 논리 테스트) → 인터뷰 → 입과", "schedule": [{"label": "지원서 접수", "date": "2026년 10월 26일(월) ~ 11월 9일(월)"}, {"label": "SSAFY 적성진단", "date": "2026년 11월 14일(토) SW비전공·마이스터고 / 11월 21일(토) SW전공"}, {"label": "적성진단 결과 안내", "date": "2026년 11월 30일"}, {"label": "인터뷰", "date": "2026년 12월 7일(월) ~ 12월 11일(금)"}, {"label": "인터뷰 결과 안내", "date": "2026년 12월 23일"}, {"label": "입과 및 교육 시작", "date": "2027년 1월 중"}], "benefits": ["교육지원금 지급 (내일배움카드·KDT 수강 가능 시 정부 훈련장려금 추가)", "개인별 취업지원·Job Fair(채용 박람회)", "GitHub 기반 프로젝트 포트폴리오"], "images": ["https://www.ssafy.com/swp/images/sns_img.png"], "sources": ["https://www.ssafy.com/ksp/jsp/swp/apply/swpApplyProcess.jsp", "https://www.ssafy.com/ksp/servlet/swp.content.controller.SwpContentServlet?p_content_cd=C0102&p_menu_cd=M0102&p_process=select-content-view"], "memo": "17기(2026 하반기 모집) 기준 — 모집 종료, 공지사항에 17기 결과 안내 게시"},
        WOOWACOURSE: {"organizer": "우아한형제들 (테크교육개발팀)", "eligibility": "전공 무관, 프로그래밍 기본 지식·경험 보유 (재직 경험 없는 지원자 우선, 부트캠프 수료생도 지원 가능)", "location": "판교 오프라인 교육장", "curriculum": "약 10개월, 레벨 0~5 (미션 중심 학습 → 실서비스 제작 → 도구 재구현), 월~금 10시~18시 / 트랙: 웹 백엔드(100명 내외)·웹 프론트엔드(30명 내외)·모바일 안드로이드(25명 내외)", "cost": "교육비 전액 지원, 개인 부담 없음 (실습 장비는 개인 준비)", "selection": "서류 지원(온라인 코딩테스트 없음) → 5주 프리코스 → 오프라인 최종 테스트", "benefits": ["수료 후 일부 우아한형제들 신입 선발 계획 (미확정)"], "images": ["https://woowacourse.io/images/og-v2.png"], "sources": ["https://www.woowacourse.io/", "https://woowacourse.io/apply/faq/", "https://woowacourse.io/notice/2026-11-25-next-education/"], "memo": "다음 교육 일정 미정 — 2026년 11월 25일 공지: AI 시대 새 교육 과정 준비 중, 선발·교육 일정 확정 시 공지 (위 내용은 기존 FAQ 기준)"},
        KAKAO_TECH_FULLSTACK: {"organizer": "카카오 · 한국전파진흥협회 · 구름", "eligibility": "국민내일배움카드 보유·발급 가능자, 국내 거주, 최근 5년 내 KDT 미참여, 주 5일 09~18시 전일 참여 가능 (비전공자 가능)", "location": "1개월 온라인(메타버스) + 약 5개월 판교 교육장 (성남시 분당구 대왕판교로 660 유스페이스1)", "curriculum": "6개월: 1개월 Java·AI/AX·Web·Spring Boot → 2~3개월 DB·Spring Boot 심화·JS·React·클라우드&도커 (개인 프로젝트) → 4~6개월 팀 프로젝트", "cost": "수강료 0원, KDT 자기부담금 60만원 (교육비 약 1,800만원 상당 최대 97% 지원)", "selection": "지원서·포트폴리오 평가 → 내일배움카드 발급 → 인성검사 → 온라인 다대다 면접 → 최종 선발 → HRD-Net 수강신청", "schedule": [{"label": "1차 지원서 제출", "date": "2026년 10월 19일(월) ~ 11월 15일(일)"}, {"label": "1차 합격자 발표", "date": "2026년 11월 24일(화)"}, {"label": "2차 인성검사", "date": "2026년 11월 25일 ~ 11월 29일"}, {"label": "2차 면접 (온라인)", "date": "2026년 12월 1일 ~ 12월 15일"}, {"label": "최종 합격자 발표", "date": "2026년 12월 16일(수)"}, {"label": "HRD-Net 수강신청", "date": "2026년 12월 16일 ~ 12월 24일"}, {"label": "교육 기간", "date": "2026년 12월 28일(월) ~ 2027년 6월 29일(화)"}], "eventStart": "2026-12-28", "eventEnd": "2027-06-29", "benefits": ["훈련장려금 월 최대 30만원 (미취업자, 출석 80% 이상)", "성장격려금", "학습용 맥북 대여·유료 실무 도구 지원", "카카오 현직자 멘토링·특강", "이력서·포트폴리오 컨설팅", "해커톤 등 경진대회"], "images": ["https://statics.goorm.io/ktb/ktb_og_img.png"], "sources": ["https://kakaotechbootcamp.com/", "https://kakaotechbootcamp.com/fullstack"], "memo": "페이지 상단 배너는 이전 기수(교육 2026.5.12 ~ 11.17) 일정이 남아 있어 본문과 불일치 — 본문 기준으로 기재, 다음 모집 일정은 미공지"},
        KAKAO_TECH_AI: {"organizer": "카카오 · 한국전파진흥협회 · 구름", "eligibility": "국민내일배움카드 보유·발급 가능자, 국내 거주, 최근 5년 내 KDT 미참여, 평일 주간 전일 참여 가능 (관련 사전지식 필요)", "location": "1개월 온라인(메타버스) + 약 5개월 판교 교육장 (성남시 분당구 대왕판교로 660 유스페이스1)", "curriculum": "6개월: 1개월 Python·ML/DL·FastAPI → 2~3개월 Linux·Cloud·CI/CD·RAG·LangChain·LangGraph·AI Agent·MCP·LLM 서빙 (개인 프로젝트) → 4~6개월 팀 프로젝트", "cost": "수강료 0원, KDT 자기부담금 60만원 (교육비 약 1,800만원 상당 최대 97% 지원)", "selection": "지원서·포트폴리오 평가 → 내일배움카드 발급 → 인성검사 → 온라인 다대다 면접 → 최종 선발 → HRD-Net 수강신청", "schedule": [{"label": "1차 지원서 제출", "date": "2026년 10월 19일(월) ~ 11월 15일(일)"}, {"label": "1차 합격자 발표", "date": "2026년 11월 24일(화)"}, {"label": "2차 인성검사", "date": "2026년 11월 25일 ~ 11월 29일"}, {"label": "2차 면접 (온라인)", "date": "2026년 12월 1일 ~ 12월 15일"}, {"label": "최종 합격자 발표", "date": "2026년 12월 16일(수)"}, {"label": "HRD-Net 수강신청", "date": "2026년 12월 16일 ~ 12월 24일"}, {"label": "교육 기간", "date": "2026년 12월 28일(월) ~ 2027년 6월 29일(화)"}], "eventStart": "2026-12-28", "eventEnd": "2027-06-29", "benefits": ["훈련장려금 월 최대 30만원 (미취업자, 출석 80% 이상)", "학습용 맥북 대여·유료 실무 도구 지원", "카카오 현직자 멘토링·특강", "이력서·포트폴리오 컨설팅", "AI 성능 개선 대회 등 경진대회"], "images": ["https://statics.goorm.io/ktb/ktb_og_img.png"], "sources": ["https://kakaotechbootcamp.com/", "https://kakaotechbootcamp.com/ai"], "memo": "페이지 상단 배너는 이전 기수 일정이 남아 있어 본문과 불일치 — 본문 기준으로 기재, 다음 모집 일정은 미공지"},
        KAKAO_TECH_CLOUD: {"organizer": "카카오·한국전파진흥협회·구름 공동 운영", "eligibility": "국민내일배움카드 보유 또는 발급 가능자, 평일 주간 전일 참여 가능자 (최근 5년 내 KDT 참여 이력 시 제한될 수 있음)", "location": "경기 성남시 분당구 대왕판교로 660 유스페이스1 (판교 교육장), 첫 1개월 온라인 실시간", "curriculum": "1개월 온라인(Java·Spring Boot·DB·인증) → 판교에서 Linux·Network·Cloud, Docker·CI/CD·Kubernetes → 4~6개월 팀 프로젝트", "cost": "과정 수강료 0원, KDT 자기부담금 60만원 (교육비 약 1,800만원 상당 최대 97% 지원)", "selection": "지원서·포트폴리오 평가 → 인성검사 → 온라인 면접 → 최종 선발", "howToApply": "공식 사이트에서 지원서 제출, 내일배움카드 사전 발급", "schedule": [{"label": "1차 전형 지원서 제출", "date": "2026년 10월 19일 ~ 11월 15일"}, {"label": "1차 합격자 발표", "date": "2026년 11월 24일"}, {"label": "2차 전형 인성검사", "date": "2026년 11월 25일 ~ 11월 29일"}, {"label": "2차 전형 면접 (온라인 다대다)", "date": "2026년 12월 1일 ~ 12월 15일"}, {"label": "최종 합격자 발표", "date": "2026년 12월 16일"}, {"label": "HRD-Net 수강신청", "date": "2026년 12월 16일 ~ 12월 24일"}, {"label": "교육 기간", "date": "2026년 12월 28일 ~ 2027년 6월 29일"}], "eventStart": "2026-12-28", "eventEnd": "2027-06-29", "benefits": ["훈련장려금 월 최대 30만원 (미취업자, 출석 80% 이상)", "학습용 맥북 대여", "카카오 재직자 특강·현직자 멘토링", "이력서·포트폴리오 컨설팅", "자격증 응시료·전문 서적·유료 실무 도구 지원", "성장격려금"], "images": ["https://statics.goorm.io/ktb/ktb_og_img.png"], "sources": ["https://kakaotechbootcamp.com/", "https://kakaotechbootcamp.com/cloud"], "memo": "과정 페이지 상단에 이전 기수 일정(지원 26.2.26~3.22, 교육 26.5.12~11.17)과 현 기수 일정이 함께 표기됨. 메인은 5기 모집으로 표기하나 날짜는 비어 있음"},
        APPLE_ACADEMY: {"organizer": "Apple Developer Academy @ POSTECH", "eligibility": "2027년 3월 1일 기준 만 19세 이상, 해외여행 결격 사유 없는 누구나 (한국어 의사소통 필요)", "location": "경상북도 포항시 남구 지곡로 80, POSTECH C5 (대면)", "curriculum": "Challenge Based Learning 기반, Swift로 Apple 플랫폼 앱 개발 + 디자인·마케팅/비즈니스. 평일 4시간 세션(오전/오후 랜덤 배정)", "cost": "100% 전액 장학제도로 참여 비용 없음 (교내 숙소는 월 20만원 내외 개인 부담)", "selection": "지원서 제출 → 온라인 테스트 → 온라인 인터뷰", "howToApply": "공식 사이트 지원 페이지에서 계정 생성 후 지원서 제출", "schedule": [{"label": "지원서 접수", "date": "2026년 5월 14일 ~ 12월 9일 오후 1시"}, {"label": "온라인 테스트", "date": "2026년 12월 11일 ~ 12월 13일"}, {"label": "온라인 인터뷰 대상자 발표", "date": "2026년 12월 17일"}, {"label": "온라인 그룹 인터뷰", "date": "2027년 1월 19일 ~ 1월 21일"}, {"label": "최종 합격 발표", "date": "2027년 1월 27일"}, {"label": "온라인 오리엔테이션", "date": "2027년 2월"}, {"label": "교육 시작", "date": "2027년 3월 8일 (12월 종료, 9개월)"}], "eventStart": "2027-03-08", "benefits": ["학습지원장학금 매월 세후 110만원 (매년 변동 가능)", "MacBook·iPhone 등 Apple 장비 무료 대여", "Apple Developer Program 멤버십 연회비 지원", "1:1 멘토링, 알럼나이 서포트 프로그램"], "images": ["https://static.wixstatic.com/media/4d892d_ea2824ce2f9b424fa742f0ddf8ca5f81%7Emv2.png/v1/fit/w_2500,h_1330,al_c/4d892d_ea2824ce2f9b424fa742f0ddf8ca5f81%7Emv2.png"], "sources": ["https://developeracademy.postech.ac.kr/", "https://developeracademy.postech.ac.kr/apply/cohort2027-pb", "https://developeracademy.postech.ac.kr/faq", "https://developeracademy.postech.ac.kr/apply"], "memo": "6기(2027 기수) 일반전형 기준, 모집 인원 약 180명. 접수는 마감됨. 별도로 파운데이션 1기(3주) 모집이 2026년 12월 9일 ~ 2027년 1월 22일 진행 중"},
        KRAFTON_JUNGLE: {"organizer": "크래프톤 (KAIST SW사관학교 정글 커리큘럼 기반)", "eligibility": "개강 전일까지 국민내일배움카드 발급 가능, 최근 5년 내 KDT 참여 이력 없음, 합숙 전 일정 참석 가능(타 교육·직장 병행 불가)", "location": "경기도 용인시 처인구 영문로 55, 크래프톤 정글 캠퍼스 (5개월 합숙)", "curriculum": "22주: 웹서비스 → 자료구조·알고리즘 → C·컴퓨터 구조 → 운영체제(PintOS) → AI 활용·LLM/RAG/MCP/Agent → AI 팀 프로젝트", "cost": "본인부담금 50만원 (국비지원 97%, 이번 기수는 KDT 과정으로만 운영)", "selection": "온라인 지원서 + 1분 자기소개 영상 → 입학시험(제한 시간 내 웹사이트 제작) → 온라인 인터뷰 → 최종 합격", "howToApply": "공식 사이트에서 온라인 지원서와 1분 자기소개 영상 제출", "schedule": [{"label": "모집 기간", "date": "2026년 12월 28일 ~ 2027년 1월 17일"}, {"label": "학습자료 배부", "date": "2026년 12월 28일"}, {"label": "입학시험 제출", "date": "2027년 1월 18일 ~ 1월 24일"}, {"label": "입학시험 합격자 발표", "date": "2027년 1월 25일"}, {"label": "인터뷰", "date": "2027년 1월 28일 ~ 2월 2일"}, {"label": "최종 합격자 발표", "date": "2027년 2월 4일"}, {"label": "교육 기간", "date": "2027년 2월 22일 ~ 8월 6일"}], "eventStart": "2027-02-22", "eventEnd": "2027-08-06", "benefits": ["특강·밋업·채용설명회", "정글 파트너스 취업 지원·정글 인턴십", "현직자 멘토링", "수료생 커뮤니티 Jungle Dev Club"], "images": ["https://jungle.krafton.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fart-sw-ai-lab.21316358.webp&w=3840&q=75"], "sources": ["https://jungle.krafton.com/", "https://jungle.krafton.com/schedule/all", "https://jungle.krafton.com/courses/swailab"], "memo": "SW-AI Lab 14기. 세부 일정은 변동될 수 있음"},
        KRAFTON_JUNGLE_GAME: {"organizer": "크래프톤", "eligibility": "개강 전일까지 국민내일배움카드 발급 가능, 최근 5년 내 KDT 참여 이력 없음, 합숙 전 일정 참석 가능(타 교육·직장 병행 불가)", "location": "경기도 용인시 처인구 영문로 55, 크래프톤 정글 캠퍼스 (24주 합숙)", "curriculum": "게임랩 7기: 게임 제작 실습·게임잼 → PoC → 게임 완성 후 Steam 출시 / 게임테크랩 5기: 게임 엔진 제작 실습·게임잼 → 에픽 프로젝트 개발·출시", "cost": "본인부담금 60만원 (국비지원 97%, KDT 과정)", "selection": "온라인 지원서 + 1분 자기소개 영상 → (선택) 오프라인 설명회 → 입학시험 → 온라인 인터뷰 → 최종 합격", "howToApply": "공식 사이트에서 온라인 지원서와 1분 자기소개 영상 제출", "schedule": [{"label": "모집 기간", "date": "2026년 12월 28일 ~ 2027년 1월 17일"}, {"label": "학습자료 배부", "date": "2027년 1월 18일"}, {"label": "입학시험 (게임랩)", "date": "2027년 1월 23일 ~ 1월 24일"}, {"label": "입학시험 (게임테크랩)", "date": "2027년 1월 30일"}, {"label": "입학시험 합격 발표", "date": "게임랩 2027년 1월 29일 / 게임테크랩 2027년 2월 4일"}, {"label": "인터뷰", "date": "게임랩 2027년 2월 3일 ~ 2월 5일 / 게임테크랩 2월 11일 ~ 2월 16일"}, {"label": "최종 합격자 발표", "date": "게임랩 2027년 2월 11일 / 게임테크랩 2027년 2월 18일"}, {"label": "교육 기간", "date": "2027년 3월 2일 ~ 8월 18일"}], "eventStart": "2027-03-02", "eventEnd": "2027-08-18", "benefits": ["특강·밋업·채용설명회", "정글 파트너스 취업 지원·정글 인턴십", "현직자 멘토링", "Jungle Dev Club"], "images": ["https://jungle.krafton.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fart-game-lab.2e1e9118.webp&w=3840&q=75", "https://jungle.krafton.com/_next/image?url=%2F_next%2Fstatic%2Fmedia%2Fart-game-tech-lab.c3bc6735.webp&w=3840&q=75"], "sources": ["https://jungle.krafton.com/schedule/all", "https://jungle.krafton.com/courses/gamelab", "https://jungle.krafton.com/courses/gametechlab"], "memo": "게임랩 7기·게임테크랩 5기. 세부 일정은 변동될 수 있음"},
        SOFTEER: {"organizer": "현대자동차그룹 (현대자동차·기아)", "eligibility": "2026년 8월 졸업 ~ 2027년 8월 졸업 예정자(조기졸업 2027년 2월), 평일 풀타임 대면 교육 가능, 2027년 7~8월 입사 가능 (재직자·기존 참가자 불가)", "location": "7호선 학동역 인근 (상세 주소 합격자 안내), 전 과정 대면", "curriculum": "웹 백엔드(현대자동차, Java-Spring) / 데이터 엔지니어링·데이터 아키텍트(기아, Python) / 서비스 기획(기아), 약 70명 선발", "cost": "무료 (교육비 100% 현대자동차그룹 부담, 필요 장비 지급)", "selection": "서류 → 코딩테스트(백엔드·데이터)/직무역량검사(기획) → CS 지식검사/과제 → 인성검사·화상면접", "howToApply": "공식 사이트에서 트랙 1개 선택 후 지원 (제출 후 트랙 변경 불가)", "schedule": [{"label": "지원서 접수", "date": "2026년 10월 19일 ~ 11월 3일 14시"}, {"label": "서류 결과 발표", "date": "2026년 11월 6일"}, {"label": "1차 코딩테스트/직무역량검사", "date": "2026년 11월 10일"}, {"label": "2차 CS 지식검사/과제", "date": "2026년 11월 17일"}, {"label": "인성검사·화상면접", "date": "2026년 11월 30일 ~ 12월 4일"}, {"label": "최종 발표", "date": "2026년 12월 17일"}, {"label": "사전 OT (온라인)", "date": "2026년 12월 24일"}, {"label": "교육 기간", "date": "2026년 12월 28일 ~ 2027년 2월 26일 (8주)"}], "eventStart": "2026-12-28", "eventEnd": "2027-02-26", "benefits": ["최종 면접 후 현대차·기아 IT 신입 채용 연계 기회", "교육비 전액·필요 장비 지원", "우수 교육생 시상 및 혜택"], "sources": ["https://softeerbootcamp.com/"], "memo": "9기 모집 마감"},
        SK_AIGEN: {"organizer": "mySUNI 운영, SK하이닉스 후원", "eligibility": "만 19~34세 대한민국 국적자, 약 22개월 풀타임 참여 가능 (학교·직장 병행 불가), 학력·전공·코딩 경험 무관", "curriculum": "비학위 풀타임 과정. 1년차 문제 발견→AI와 학습→구현→피드백 모듈(지역사회·인문학·현장 문제·창업·커리어), 2년차 현장 커리어 경험. 약 50명", "selection": "지원서·포트폴리오 → AI 인터뷰 → 기초 사고역량 테스트 → 프로젝트 인터뷰 → 최종 선발", "howToApply": "공식 사이트에서 지원서와 포트폴리오 제출 (문의 공식 문의 메일)", "schedule": [{"label": "지원서·포트폴리오 접수", "date": "2026년 11월 1일 ~ 11월 15일 23:59"}, {"label": "AI 인터뷰", "date": "2026년 11월 중순"}, {"label": "기초 사고역량 테스트", "date": "2026년 12월 초"}, {"label": "프로젝트 인터뷰", "date": "2026년 12월 중순"}, {"label": "최종 선발", "date": "2027년 1월"}, {"label": "교육 기간", "date": "2027년 3월 ~ 2028년 12월 (약 22개월)"}], "benefits": ["월 약 300만원 성장지원금", "전용 학습 공간", "AI 도구·소프트웨어·노트북 제공", "현업 전문가·멘토 연결"], "images": ["https://www.aigen.sk.com/img/og_imageV2.jpg"], "sources": ["http://aigen.sk.com"], "memo": "1기 모집 기간 종료"},
        SK_SKALA: {"organizer": "SK그룹", "eligibility": "만 19~34세 대한민국 청년, 풀타임 오프라인 수강 가능(학업·직장·타 부트캠프 병행 불가), 판교캠퍼스는 내일배움카드로 KDT 수강 가능해야 함", "location": "판교캠퍼스·광주캠퍼스·울산캠퍼스 (100% 오프라인)", "curriculum": "SK 현직 전문가가 설계한 실무 중심 AI 커리큘럼, SK그룹 주제 기반 팀 프로젝트", "cost": "교육비 전액 지원", "selection": "지원서 → SKCT 심층검사 → 역량면접 → 합격", "howToApply": "SK Careers 채용 페이지에서 지원", "schedule": [{"label": "지원서 접수", "date": "2026년 4월 20일 ~ 5월 13일 17시"}, {"label": "SKCT (온라인 심층검사)", "date": "2026년 5월 말"}, {"label": "역량면접", "date": "2026년 5월 말"}, {"label": "합격 안내", "date": "2026년 6월 중"}, {"label": "교육 기간", "date": "2026년 7월 ~ 12월 (평일 09~18시)"}], "benefits": ["SK그룹 채용 우대", "SK 장학금 월 100만원 (출석률 90% 달성 시)", "교육지원금 최대 월 50만원", "최신 맥북 무상지원·중식 지원", "프로젝트 상금", "1:1 취업컨설팅·현직자 멘토링"], "sources": ["http://2026skala.co.kr/"], "memo": "2026년 4기 기준. 다음 기수 일정은 공식 사이트에 미공지"},
        LG_AIMERS: {"organizer": "LG AI연구원", "eligibility": "만 19~29세 미취업 청년, 학력·전공 무관 (고용보험 가입자·실업급여 수급자·유사사업 동시 참여자 불가), AI 기초 지식과 프로그래밍 경험 필요", "theme": "9기 오프라인 해커톤 과제: 투수의 다음 투구 제구 성공 확률 예측 AI 모델 (LG스포츠 출제)", "curriculum": "Phase I Essential Course: Tabular ML, 최적화·시계열, 딥러닝 NLP·LLM Agent, ML 수학, LLM 응용·평가, 지도학습", "selection": "온라인 AI 교육 이수 → 온라인 해커톤(팀별 리더보드 Private Ranking) → 상위 팀 오프라인 해커톤", "howToApply": "공식 사이트 회원가입(PASS 본인인증) 후 지원서 작성", "schedule": [{"label": "지원서 접수 (2026년 9기)", "date": "2026년 5월 22일 ~ 6월 16일"}, {"label": "교육 참가자 안내 (2026년 9기)", "date": "2026년 6월 18일"}, {"label": "Phase I 온라인 AI 교육 (2026년 9기)", "date": "2026년 6월 22일 ~ 8월 3일"}, {"label": "Phase II 온라인 해커톤 (2026년 9기)", "date": "2026년 8월 5일 ~ 9월 2일"}, {"label": "Phase III 오프라인 해커톤 (2026년 9기)", "date": "2026년 9월 19일 ~ 9월 20일"}], "prizeNote": "9기 결선 참가자 전원에게 총 1억원 규모 지원금, 상위 3팀 시상", "benefits": ["LG 공식 참여확인증(Certification) 발급", "LG 계열사 채용 박람회", "LG AI 인재풀 등록", "1:1 취업 컨설팅·모의 AI 면접 강의"], "images": ["https://www.lgresearch.ai/data/upload/image/blog/37744d24-ff8c-4ee7-857d-2e3ec49d4321.png?v=20261013"], "sources": ["https://www.lgaimers.ai/", "https://www.lgresearch.ai/news/view?seq=706"], "memo": "공식 사이트 일정은 2026년 9기(하반기) 기준. 연 2회 운영, 다음 기수 일정 미공지"},
        KT_AIVLE_1: {"organizer": "KT (고용노동부 K-Digital Training 연계)", "eligibility": "국내외 정규 2년제 대학(원) 이상 졸업(예정)자, 34세 이하(군필자 최대 39세), 오프라인 교육 참여 가능, 경제활동·타 훈련 참여 중 지원 불가", "location": "전국 5대 KT 지역 거점 (수도권·비수도권 KT 사옥)", "curriculum": "AI 개발자 / DX 컨설턴트 트랙, KT ICT 기술·비즈니스·AX 역량 교육", "benefits": ["KT그룹 기업탐방·직무체험", "현직자 멘토링", "포트폴리오 컨설팅", "경진대회·발표회"], "sources": ["https://aivle.kt.co.kr/home/main/kndApplyMain?mcd=MC00000073", "https://aivle.kt.co.kr/home/main/introMain?mcd=HM01001000", "https://aivle.kt.co.kr/home/ptl/bbs/main?mcd=MC00000058"], "memo": "공식 사이트에 기수·모집 일정·교육 기간이 텍스트로 나와 있지 않음(이미지). 공지 게시판 기준 상반기 기수인 9기 모집 공지는 2025년 12월 18일 게시, 2027년 상반기 기수는 미공지. 공식 페이지는 내일배움카드 발급 요건이 없다고 안내함"},
        KT_AIVLE_2: {"organizer": "KT (고용노동부 K-Digital Training 연계)", "eligibility": "국내외 정규 2년제 대학(원) 이상 졸업(예정)자, 34세 이하(군필자 최대 39세), 오프라인 교육 참여 가능, 경제활동·타 훈련 참여 중 지원 불가", "location": "전국 5대 KT 지역 거점 (수도권·비수도권 KT 사옥)", "curriculum": "AI 개발자 / DX 컨설턴트 트랙, KT ICT 기술·비즈니스·AX 역량 교육", "benefits": ["KT그룹 기업탐방·직무체험", "현직자 멘토링", "포트폴리오 컨설팅", "경진대회·발표회"], "sources": ["https://aivle.kt.co.kr/home/main/kndApplyMain?mcd=MC00000073", "https://aivle.kt.co.kr/home/main/introMain?mcd=HM01001000", "https://aivle.kt.co.kr/home/ptl/bbs/main?mcd=MC00000058"], "memo": "공식 사이트에 기수·모집 일정·교육 기간이 텍스트로 나와 있지 않음(이미지). 공지 게시판 기준 하반기 기수인 10기 모집 공지는 2026년 7월 29일 게시. 공식 페이지는 내일배움카드 발급 요건이 없다고 안내함"},
        HYUNDAI_AUTOEVER: {"organizer": "현대오토에버 (DX캠퍼스 운영, K-디지털 트레이닝)", "eligibility": "내일배움카드 보유·발급 가능, KDT 수강 이력 없음, 4년제 대학 재학생 또는 학사 이상 미취업자(전공 무관), 병역필·면제", "location": "서울 금천구 가산디지털1로 189 LG 가산디지털센터 12층 DX캠퍼스 2센터", "curriculum": "5기 4개 과정(각 35명): 스마트팩토리 / 웹·앱 / 클라우드 / IT보안, 정규교과 + 프로젝트 1,000시간", "cost": "자부담금 60만원 (내일배움카드 결제, 국취제 1유형 참여자 면제)", "selection": "수강신청 → 내일배움카드 발급 → 서류 → CS테스트 → 코딩테스트 → 면접 → 최종 선발", "howToApply": "공식 모집 페이지에서 과정별 수강신청 후 HRD-Net에서 내일배움카드 발급", "schedule": [{"label": "수강신청 접수", "date": "2026년 10월 2일 ~ 2027년 1월 3일 23:59"}, {"label": "CS테스트·코딩테스트", "date": "2027년 1월 5일"}, {"label": "면접 (비대면)", "date": "2027년 1월 7일"}, {"label": "교육 기간", "date": "2026년 12월 30일 ~ 2027년 7월 5일 (6개월·1,000시간)"}], "eventStart": "2026-12-30", "eventEnd": "2027-07-05", "benefits": ["훈련장려금 최대 월 30만원", "수료생 현대오토에버 채용 우대", "프로젝트 우수자 대표이사 명의 상장", "사업장 방문·채용설명회·현직자 Tech Talk"], "sources": ["https://edu.rapa.or.kr/recruitment/428"]},
        WOORI_FISA: {"organizer": "우리에프아이에스 (운영 글로벌소프트웨어캠퍼스, K-디지털 트레이닝 디지털 선도기업 아카데미)", "eligibility": "미취업자 및 졸업예정자(전공·나이 무관), 내일배움카드 보유·발급 대상, 전일 대면 교육(09~18시) 참여 가능", "location": "서울 마포구 월드컵북로 434 상암IT타워 6층", "curriculum": "클라우드 엔지니어링 / AI 엔지니어링 / 클라우드 서비스 개발 중 1개 과정 (과정별 30명, 오프라인)", "cost": "자비부담금 50만원", "selection": "지원서 → 서류 발표 → 면접·IT역량테스트 → 최종 합격", "howToApply": "공식 사이트에서 7기 모집 알림 신청 (문의 공식 문의 메일)", "schedule": [{"label": "7기 모집", "date": "2027년 1월 예정"}, {"label": "7기 개강", "date": "2027년 2월 말 ~ 3월 초 예정 (총 984시간)"}], "benefits": ["훈련장려금 월 30만원 (출석률 80% 이상)", "노트북 무료 제공", "Udemy 구독권", "PCCP·PCSQL·PCCE 응시권 중 1개", "우수 수료생 우리금융 계열사 채용 우대 (수료 후 2년)"], "sources": ["https://www.woorifisa.com/"], "memo": "7기 정확한 모집 일정은 아직 미공지"},
        KT_CLOUD_TECH_UP: {"organizer": "kt cloud (K-디지털 트레이닝)", "eligibility": "내일배움카드 보유·발급 가능(잔액 필요), 국내 거주, 최근 5년 내 KDT 참여 이력 없음, 학력·스펙 무관", "location": "ZEP 메타버스 실시간 온라인 (풀스택 기준)", "curriculum": "풀스택·프론트엔드·백엔드·생성형 AI·사이버 보안·클라우드 인프라·클라우드 네이티브·프로덕트 디자인·PM 과정. 풀스택은 7개월(React·Node.js·Spring → 프로젝트), 50명", "cost": "자비부담금 60만원 (2026년 정책 기준), 최대 18,566,400원 국비 지원", "selection": "지원서 제출 → 고용24 수강신청 → 서류 심사·선발 → 결과 안내", "howToApply": "과정 페이지의 온라인 지원서 제출 후 고용24 수강신청", "schedule": [{"label": "지원 기간 (풀스택)", "date": "2026년 12월 4일 ~ 12월 31일"}, {"label": "교육 기간 (풀스택·프론트엔드·백엔드·클라우드 네이티브·PM)", "date": "2026년 12월 31일 ~ 2027년 7월 13일"}, {"label": "교육 기간 (생성형 AI·사이버 보안·클라우드 인프라)", "date": "2026년 9월 30일 ~ 2027년 4월 20일"}, {"label": "교육 기간 (프로덕트 디자인)", "date": "2026년 10월 30일 ~ 2027년 5월 21일"}], "eventStart": "2026-12-31", "eventEnd": "2027-07-13", "benefits": ["훈련장려금 최대 월 30만원", "클라우드 실습 환경·생성형 AI 도구 지원", "노트북 대여(대상자)", "멘토링·해커톤·특강·코드리뷰·이력서 컨설팅"], "images": ["https://statics.goorm.io/ktcloud-techup/landing/og-image.png"], "sources": ["https://ktcloud.kpii.or.kr", "https://ktcloud.kpii.or.kr/fullstack/"], "memo": "모집 일정은 과정별로 다름(위 지원 기간은 풀스택 기준). 평일 09~18시"},
        SKT_FLY_AI: {"organizer": "SK텔레콤 (고용노동부·한국산업인력공단·직업능력심사평가원, K-디지털 트레이닝)", "eligibility": "대학(원) 졸업예정자·졸업생 등 취업 준비생", "curriculum": "이론 교육, Design Thinking 워크숍, 합동 해커톤, 팀별 AI 서비스 개발 (교수·AI 기업 대표·SKT 현업 개발자 멘토)", "selection": "면접·코딩테스트", "schedule": [{"label": "9기 교육 (2026년)", "date": "2026년 6월 22일부터 10주 (420시간 오프라인)"}, {"label": "9기 수료식 (2026년)", "date": "2026년 9월 4일"}], "benefits": ["우수 수료자 채용 우대 등"], "images": ["https://news-static.sktelecom.com/wp-content/uploads/2026/09/SKT-%EB%89%B4%EC%8A%A4%EB%A3%B8_Fly-AI-9%EA%B8%B0-%EC%88%98%EB%A3%8C%EC%8B%9D_Thumb_FB.jpg"], "sources": ["https://www.skttechacademy.com", "https://news.sktelecom.com/230405"], "memo": "공식 사이트는 내용을 읽을 수 없음. SK텔레콤 뉴스룸의 2026년 9기 수료 기사 기준(9기 67명), 다음 기수 일정 미확인"},
        HANWHA_VEDA: {"organizer": "한화비전 · 글로벌소프트웨어캠퍼스 · 한국능률협회컨설팅 (KDT 디지털 선도기업 아카데미)", "eligibility": "내일배움카드 발급 가능자, 풀타임 참여 및 수료 후 취업 가능자 (졸업예정자·취준생·비전공자 등)", "location": "글로벌소프트웨어캠퍼스 강남센터 (서울 강남구 도곡로 112 서한빌딩 3층)", "curriculum": "C++, 임베디드 시스템, 리눅스 프로그래밍, 디바이스 드라이버, ARM, 영상기술(인코딩/디코딩·RTP), AI CCTV 활용 프로젝트 (810시간, 주 5일)", "cost": "교육비 96% 할인, 자부담금 50만원", "selection": "서류 전형 → 통합 면접(기본 역량 테스트·지원 동기)", "howToApply": "공식 사이트 '신청하기'에서 온라인 지원 (나인하이어)", "schedule": [{"label": "추가모집 (4기)", "date": "2026년 3월 4일 ~ 3월 10일"}, {"label": "서류 전형 마감 (4기)", "date": "2026년 3월 10일"}, {"label": "통합 면접 (4기)", "date": "2026년 3월 10일 ~ 3월 13일"}, {"label": "합격자 발표 (4기)", "date": "2026년 3월 17일"}, {"label": "교육 기간 (4기)", "date": "2026년 3월 23일 ~ 8월 28일"}], "benefits": ["훈련장려금 월 최대 30만원", "한화비전 명의 수료증", "우수 수료생 채용전제형 인턴 지원 시 서류·코딩테스트 면제", "교육용 노트북·교재·라즈베리파이4 키트 제공", "프로젝트용 한화비전 CCTV 및 HW 장비 지원", "현직자 멘토링·연구세미나"], "images": ["https://cdn.imweb.me/upload/S202501020d783fca207ed/fd70cf8247ce2.png"], "sources": ["https://www.vedacademy.co.kr/"], "memo": "공식 사이트는 4기(2026년 3~8월) 기준 정보만 게시. 다음 기수 일정 미공지. 모집 인원 57명"},
        LIG_EMBEDDED_SW: {"organizer": "LIG D&A (LIG Defense&Aerospace)", "images": ["https://infra1-static.recruiter.co.kr/builder/2026/03/31/70507ff6-0aee-4565-a5c3-71ec1b523982.png"], "sources": ["https://ligdna.recruiter.co.kr/career/jobs/128296"], "memo": "공식 공고 제목은 'LIG D&A The SSEN 임베디드SW 스쿨 5기 모집'. 본문이 스크립트로만 렌더링되어 자격·일정·혜택은 공식 페이지에서 읽을 수 없음"},
        ENCORE_AI_CAMPUS: {"organizer": "SK네트웍스 Family AI 캠퍼스 (운영: 엔코아)", "eligibility": "코딩 경험·전공 무관", "location": "100% 오프라인 (교육장 주소 미기재)", "curriculum": "6개월 과정 · 멀티 에이전트 AI 오케스트레이션 / LLM 지식그래프(GraphRAG) AI 엔지니어링 / AI Ready 데이터 엔지니어링(MLOps) 캠프, 팀 프로젝트 4회 이상", "cost": "교육비 0원 (전액 정부지원)", "selection": "인터뷰 합격 후 프리코스 제공, 개강 전 교육 매니저 1:1 컨설팅", "benefits": ["훈련지원금 최대 240만원(6개월 기준, 월 최대 40만원)", "고사양 노트북 무상 대여", "프리코스 온라인 강의·웰컴키트", "AWS·GPU·유료 AI 툴·인프런 강의 등 지원(과정별 상이)", "우수 수료생·최우수 팀 장학금", "수료생 대상 단독 채용 전형"], "sources": ["https://encorecampus.ai/"], "memo": "'12월 과정 수강생 모집 중'으로만 표기, 정확한 접수 기간 미기재"},
        POSCO_AI_BIGDATA: {"organizer": "포스코 (교육과정은 POSTECH·POSCO 교수진 개발·운영)", "eligibility": "4년제 대학 졸업자 또는 1년 이내 졸업 예정자, 전 기간 합숙 가능자 (재직자 제외, 취약계층 우선 선발)", "curriculum": "12주 · Python, 통계·빅데이터 분석, 머신러닝·딥러닝, 컴퓨터비전, 자연어처리, AI 프로젝트, 제철소 스마트공장 견학", "cost": "전원 무상교육 (국민내일배움카드 발급 및 K-Digital Training 수강 가능 여부 확인 필요)", "selection": "교육신청·서류제출 → 필기시험(프로그래밍, AI 기초수학) 및 면접 → 최종 합격 발표", "howToApply": "공식 사이트 교육 신청 (문의 공식 문의 메일)", "benefits": ["숙식 제공", "교육수당 지급", "성적 우수자 포스코그룹 채용 또는 포스텍 연구인턴(2개월) 기회"], "sources": ["https://youth.posco.com/posco/edu/index.php?mod=academy&pag=aca01"], "memo": "차수당 75명 이내 선발. 모집·교육 날짜, 장소는 페이지에 미기재"},
        WOORI_WON_IT: {"organizer": "고용노동부 후원, 우리금융그룹 (K-뉴딜 아카데미), 운영 글로벌소프트웨어캠퍼스", "eligibility": "만 15~34세 미취업 청년, 전 기간 대면교육 참여 가능자 (졸업예정자·휴학생 가능, 내일배움카드 불필요)", "location": "우리FIS아카데미 (서울 마포구 월드컵북로 434 상암IT타워 6층)", "curriculum": "600시간 대면 · 금융 IT 구조, 프론트엔드(React), DB(SQL), 서버·API(Java·Spring Boot), 금융 보안, 클라우드(Docker·AWS·CI/CD), 우리WON뱅킹 개발 프로젝트", "cost": "전액 무료", "selection": "지원서 제출 → 서류 결과 발표 → 대면 면접 → 최종 결과", "howToApply": "모집 기간 중 공식 사이트에서 지원서 제출 (제출 후 수정 불가)", "schedule": [{"label": "교육 기간", "date": "2026년 8월 25일 ~ 12월 11일"}], "eventStart": "2026-08-25", "eventEnd": "2026-12-11", "benefits": ["참여수당 월 30만원(출석 80% 이상)", "자립준비청년·기초생활수급자 월 70만원 장학금", "우리금융그룹 6개 계열사 탐방·직무 체험", "현직자 특강·멘토링, AX 해커톤", "교육용 노트북 제공(외부 반출 불가)"], "images": ["https://wooriwonit.com/images/thumbnail.jpg", "https://wooriwonit.com/images/p-image.png"], "sources": ["https://wooriwonit.com/"], "memo": "공식 사이트는 2026년(8~12월) 과정 기준이며 현재 '모집마감' 표시. 다음 기수 일정 미공지"},
        SK_SHIELDUS_ROOKIES: {"organizer": "SK쉴더스", "eligibility": "국민내일배움카드 발급 가능자, 국내외 대학 3학년 이상 미취업자 (FAQ: 졸업자·졸업예정자 지원 가능)", "location": "온라인 정규교과 + SK쉴더스 본사 현장실습, 최종 프로젝트 SK쉴더스 Rookies 교육장(서울 중구)", "curriculum": "8기 · 지능형 애플리케이션 개발자 양성과정 / AI 사이버보안·SOC 스페셜리스트 양성과정 (총 960시간, 월~금 09~18시)", "cost": "본인부담금 50만원 (자비부담금 면제 대상자 제외)", "selection": "지원서 작성 → 서류 전형 → 온라인 면접 → 최종 선발", "schedule": [{"label": "설명회", "date": "2026년 11월 26일 · 12월 3일 · 12월 10일 · 12월 17일"}, {"label": "모집 마감 (선착순)", "date": "2026년 12월 22일"}, {"label": "OT", "date": "2026년 12월 29일"}, {"label": "온라인 수업", "date": "2026년 12월 30일 ~ 2027년 4월 14일"}, {"label": "오프라인 수업", "date": "2027년 4월 15일 ~ 6월 30일"}], "eventStart": "2026-12-29", "eventEnd": "2027-06-30", "benefits": ["교육용 노트북 무료 대여·교재 제공", "훈련장려금(출석률 80% 이상)", "수료 후 SK쉴더스 채용 연계 및 취업 지원", "현업 멘토 방문 지도(총 5회)"], "images": ["https://www.ssra.kr/og-image.png?v=20260202"], "sources": ["https://ssra.kr/"], "memo": "8기 기준. 우대: IT 유관학과, 장애인·보훈대상자"},
        SWM_SEOUL: {"organizer": "과학기술정보통신부 · 정보통신기획평가원 (접수 사무국: 한국정보산업연합회)", "eligibility": "대한민국 국적, 2010년 12월 31일 이전 출생, 중학교 졸업 이상 학생 또는 미취업자 (학력·전공 무관, 재직자·1~16기 수료생 제외)", "location": "서울 마포구 마포대로 89 포스트타워 7층·12층 (24시간 개방)", "selection": "지원서 검증 → 1차 기초 코딩테스트 → 2차 심화 코딩테스트 → 3차 심층면접", "howToApply": "공식 사이트(swmaestro.ai) 온라인 접수만 가능", "schedule": [{"label": "지원서 접수 (17기)", "date": "2026년 1월 12일 ~ 2월 11일"}, {"label": "1차 기초 코딩테스트 (온라인)", "date": "2026년 2월 28일"}, {"label": "2차 심화 코딩테스트 (온라인)", "date": "2026년 3월 7일"}, {"label": "3차 심층면접 (오프라인)", "date": "2026년 3월 19일 ~ 3월 22일"}, {"label": "합격자 발표", "date": "2026년 3월 25일"}, {"label": "예비 연수", "date": "2026년 4월 ~ 5월"}, {"label": "본 연수", "date": "2026년 6월 ~ 11월"}, {"label": "해외교육 (우수자)", "date": "2027년 1월 ~ 2월"}], "benefits": ["예비 연수 지원금 월 30만원(2개월)", "본 연수 장학금 월 100만원(6개월)", "IT기기 지원금 300만원(1회)", "자기주도형 학습비 50만원", "팀별 프로젝트 활동비 1,200만원", "국내외 전문가 멘토링, 창업 집중형 프로그램"], "sources": ["https://swmaestro.ai/", "https://swmaestro.ai/seoul/main/contents.do?menuNo=200091"], "memo": "2026년 제17기 공고 기준 (서울 300명 선발). 18기(2027) 일정 미공지"},
        SWM_BUSAN: {"organizer": "과학기술정보통신부 · 정보통신기획평가원 (접수 사무국: 한국정보산업연합회)", "eligibility": "대한민국 국적, 2010년 12월 31일 이전 출생, 중학교 졸업 이상 학생 또는 미취업자 (서울센터 합격자는 부산 선발 제외)", "location": "부산 부산진구 서전로 8, 18층·19층", "selection": "지원서 검증 → 1차 기초 코딩테스트 → 2차 심화 코딩테스트 → 3차 심층면접", "howToApply": "공식 사이트(swmaestro.ai/busan) 온라인 접수", "schedule": [{"label": "지원서 접수 (17기)", "date": "2026년 2월 13일 ~ 3월 12일"}, {"label": "1차 기초 코딩테스트 (온라인)", "date": "2026년 3월 28일"}, {"label": "2차 심화 코딩테스트 (온라인)", "date": "2026년 4월 4일"}, {"label": "3차 심층면접 (오프라인)", "date": "2026년 4월 17일 ~ 4월 19일"}, {"label": "합격자 발표", "date": "2026년 4월 24일"}, {"label": "예비 연수", "date": "2026년 5월 ~ 6월"}, {"label": "본 연수", "date": "2026년 7월 ~ 12월"}], "benefits": ["예비 연수 지원금 월 30만원(2개월)", "본 연수 장학금 월 100만원(6개월)", "IT기기 지원금 300만원(1회)", "자기주도형 학습비 50만원", "팀별 프로젝트 활동비 1,200만원"], "sources": ["https://swmaestro.ai/seoul/main/contents.do?menuNo=200091"], "memo": "부산 페이지는 열리지 않아 서울 사이트의 2026년 제17기 통합 공고(부산 150명 선발) 기준. 2027 일정 미공지"},
        GYEONGSAN_42: {"organizer": "(재)경산이노베이션아카데미 (42 Network 캠퍼스)", "eligibility": "전공·코딩 경험 무관 (타 42 캠퍼스 가입 이력 메일로 재가입 불가)", "location": "경북 경산시 진량읍 대구대로 201", "curriculum": "Ecole 42 방식 프로젝트 기반 동료학습 (교수·교재 없음)", "cost": "교육비 없음", "howToApply": "apply.42gyeongsan.kr 회원가입(이메일 인증) 후 지원", "schedule": [{"label": "5기 1차 라피신", "date": "2027년 1월 25일 ~ 2월 19일 (본과정 2027년 4월 입과)"}, {"label": "5기 2차 라피신", "date": "2027년 5월"}, {"label": "5기 3차 라피신", "date": "2027년 7월 (본과정 2027년 10월 입과)"}], "benefits": ["교육지원금 월 100만원(최대 24개월)", "24시간·연중무휴 캠퍼스, 380여 대 워크스테이션", "취·창업 지원"], "images": ["https://www.42network.org/wp-content/uploads/2023/07/Campus-Life-960px-1-1.jpg"], "sources": ["https://apply.42gyeongsan.kr/", "https://www.42network.org/campus/42-gyeongsan/", "https://www.gitc.or.kr/uploads/board/table57/A_68d0a2db0e870/2025092268d0a2db11eae.pdf"]},
        CODYSSEY: {"organizer": "이노베이션아카데미", "eligibility": "2007년 3월 30일 이전 출생자 또는 고졸 이상 누구나 (AI 올인원 1기 기준)", "location": "이노베이션아카데미 (서울 강남구 개포로 416)", "curriculum": "AI 올인원 · AI 네이티브 과정, 동료학습·PBL 기반 AI·SW 인재 양성", "howToApply": "코디세이 홈페이지(codysseycampus.kr) 회원가입 후 신청", "schedule": [{"label": "온라인 과정 설명회 (1기)", "date": "2026년 2월 27일"}, {"label": "입학연수 과정 신청 (1기, 선착순)", "date": "2026년 3월 3일 ~ 3월 23일"}, {"label": "입학연수 과정 (1기, 4주)", "date": "2026년 3월 30일 ~ 4월 24일"}], "benefits": ["기준 충족 시 월 100만원 장학금(최대 18개월, 총 1,800만원)", "과기정통부 장관상 등 포상 기회", "우수 교육생 해외연수", "취·창업 연계 지원"], "images": ["https://news.seoul.go.kr/economy/files/2026/02/699fd71c3fa561.95165942.png", "https://codyssey.kr/og-image.png"], "sources": ["https://codyssey.kr/", "https://codysseycampus.kr/", "https://news.seoul.go.kr/economy/archives/571194"], "memo": "일정은 2026년 AI 올인원 제1기(200명 내외) 기준. 현재 공식 사이트에 차기 모집 일정 미게시. 실제 모집 사이트는 codysseycampus.kr"},
        YEARDREAM_SCHOOL: {"organizer": "중소벤처기업부 · 중소벤처기업진흥공단 (2026년 스타트업 AI기술인력 양성 사업)", "eligibility": "만 39세 이하 대한민국 국적 청년 (기본 과정: 입문자·비전공자 / 심화 과정: AI·SW 전공자 또는 경험자, 수료생)", "location": "온라인 교육 (출석 확인용 웹캠 필요)", "curriculum": "6기 · 기본 과정 6개월 / 심화 과정 3개월(AI 실무 2개월 + 산업 특화 연계 프로젝트 1개월)", "cost": "내일배움카드 불필요", "selection": "서류 → 인적성·AI 상식 평가 → 심층 면접", "howToApply": "공식 페이지 '30초 지원하기' 온라인 폼", "schedule": [{"label": "서류 접수", "date": "2026년 4월 6일 ~ 5월 10일"}, {"label": "인적성·AI 상식 평가", "date": "2026년 5월 10일까지 (순차 안내)"}, {"label": "심층 면접", "date": "2026년 5월 12일 ~ 5월 15일"}, {"label": "최종 합격자 발표", "date": "2026년 5월 18일"}, {"label": "오리엔테이션", "date": "2026년 5월 21일 ~ 5월 22일"}], "benefits": ["GPU 등 학습 장비 지원", "인턴십 연계 시 월 50만원 지원금(1~2개월)", "이력서 첨삭·1:1 모의 면접 등 취업 지원", "Kaggle 경진대회 지원"], "images": ["https://elicebackendstorage.blob.core.windows.net/file-api-public/6cf62c08-5719-4d0c-b013-20ae0e87c051/MO.png"], "sources": ["https://yeardream2026.elice.page/home/main"], "memo": "2026년 6기 기준 (모집 종료). 2027년 일정 미공지"},
        WHITEHAT_SCHOOL: {"organizer": "과학기술정보통신부 · 한국인터넷진흥원(KISA)", "eligibility": "대한민국 국적 만 15~26세 학생 또는 비재직자 (4기: 1999년 6월 8일 ~ 2010년 12월 31일 출생)", "curriculum": "정보보호 기초·교양·필수 과목 온·오프라인 교육 + 과제형 프로젝트·멘토링 (기본교육 → 오프라인 정규과정 160시간 → 심화교육)", "howToApply": "whsedu.kr 공지사항 > 교육생 지원", "schedule": [{"label": "모집 (4기)", "date": "2026년 4월 27일 ~ 5월 13일"}, {"label": "교육 기간 (4기)", "date": "2026년 6월 ~ 11월"}], "sources": ["https://www.kisa.or.kr/401/form?postSeq=3642", "https://www.kisa.or.kr/1041404"], "memo": "whsedu.kr 본문은 읽을 수 없어 KISA 공식 공지(2026년 4기, 420명 모집) 기준. 2027 일정 미공지"},
        KISA_BOB: {"organizer": "과학기술정보통신부 · 한국인터넷진흥원(KISA)", "eligibility": "대한민국 국적 만 15세 이상 학생·비재직자 (15기: 2010년 12월 31일 이전 출생)", "curriculum": "트랙: 취약점 분석·기업보안·보안컨설팅·디지털포렌식·보안제품개발 / 집체교육 → 팀 프로젝트 → 고도화 교육, 전문가 멘토링", "howToApply": "bobedu.kr 공지사항 > 교육생 지원", "schedule": [{"label": "모집 (15기)", "date": "2026년 4월 30일 ~ 5월 28일"}, {"label": "교육 기간 (15기)", "date": "2026년 7월 ~ 2027년 2월"}], "sources": ["https://www.kisa.or.kr/401/form?postSeq=3643", "https://www.kisa.or.kr/1041404"], "memo": "bobedu.kr 본문은 읽을 수 없어 KISA 공식 공지(2026년 15기, 110명 모집) 기준. 2027 일정 미공지"},
        KSHIELD_JUNIOR: {"organizer": "한국인터넷진흥원(KISA) AI보안교육운영팀", "eligibility": "정보보호 산업계 진출을 희망하는 청년 구직자 (19세~34세)", "curriculum": "온라인 기초 80시간 + 오프라인 정규 300시간. 모의해킹·취약점 진단, 침해사고 대응·분석, 정보보호 운영, 정보보호 관리진단 4개 직무 중심 실무 프로젝트", "howToApply": "KISA 아카데미 누리집(academy.kisa.or.kr)에서 세부사항 확인 및 접수", "benefits": ["수료생 대상 협약기업 인턴십", "기업 탐방", "취업 컨설팅", "인사 담당자 모의 면접"], "sources": ["https://www.kisa.or.kr/1041402", "https://www.kisa.or.kr/402/form?lang_type=KO&page=1&postSeq=2484"], "memo": "KISA 소개 페이지(2026-07-14 수정)에 모집·교육 일정, 장소, 비용 미기재. 2025년 보도자료(2025-02-17) 기준 상반기(3~6월)·하반기(7~10월) 편성, 수료 시 과기정통부·KISA 명의 인증서 발급 예정. 2027 일정 미공지. academy.kisa.or.kr은 읽지 못함"},
        SESAC: {"organizer": "서울시 청년취업사관학교 새싹(SeSAC), 서울경제진흥원", "location": "서울 자치구별 캠퍼스 (중랑, 강동, 도봉, 강서, 성동, 성북, 구로 등)", "curriculum": "캠퍼스별 서비스기획·클라우드·AI·디지털마케팅·MD/영업 등 과정 (오프라인 과정 총 237건 목록)", "howToApply": "SeSAC 누리집 과정별 상세 페이지에서 신청", "schedule": [{"label": "중랑 · 생성형 AI 핀테크 서비스 기획자 과정 모집", "date": "2026년 11월 4일 ~ 12월 22일"}, {"label": "도봉 · AI 기반 인프라 자동화 클라우드 엔지니어 과정 모집", "date": "2026년 11월 2일 ~ 12월 20일"}, {"label": "도봉 · OCI 기반 AI 데이터센터 엔지니어 과정 모집", "date": "2026년 11월 2일 ~ 12월 20일"}, {"label": "도봉 · 인턴연계 제조AI 인재양성 부트캠프 모집", "date": "2026년 11월 2일 ~ 12월 20일"}, {"label": "강동 · 바이브코딩 클로드코드 마스터 취창업 과정 모집", "date": "2026년 11월 2일 ~ 12월 13일"}], "sources": ["https://sesac.seoul.kr/sesac/course/offline/courseList.do"], "memo": "과정마다 모집·교육 일정이 다름. 목록 첫 페이지 기준이며 지원 자격·비용·교육 기간은 과정 상세 페이지에만 있음"},
        SESAC_AI_PLUS: {"organizer": "서울시 청년취업사관학교 AI⁺ Academy, 대한상공회의소(서울SW아카데미)", "location": "서울 5개 캠퍼스: 마포(서울창업허브 본관), 중구, 종로, 동작(스페이스살림), 서대문", "curriculum": "기업 연계 과정: Microsoft AI 엔지니어, Salesforce AI CRM 엔지니어, Intel Physical AI 엔지니어, KT그룹 AX전략·멀티 에이전트 서비스 개발 등 (Oracle, NVIDIA, CJ올리브네트웍스 참여)", "selection": "서류 → 면접 → 최종 발표", "howToApply": "홈페이지 '지원하기' 버튼으로 접수 (로그인 필요)", "schedule": [{"label": "4차 모집 얼리 서류접수 (Salesforce·Intel·KT그룹)", "date": "11월 9일 ~ 11월 22일 (연도 미표기)"}, {"label": "4차 모집 일반 서류접수", "date": "11월 23일 ~ 12월 6일 (연도 미표기)"}, {"label": "Microsoft 과정 선착순 지원", "date": "~ 12월 20일 (연도 미표기)"}, {"label": "KT그룹 AX전략·멀티 에이전트 과정 교육", "date": "2026년 12월 14일 ~ 2027년 2월 25일"}], "images": ["https://cdn.imweb.me/upload/S20260317bfc4daa026918/d0fb8898051af.png"], "sources": ["https://aisesac.seoul.kr"], "memo": "과정(기업)마다 모집·교육 일정이 다름. 지원 자격·비용은 메인 페이지에 명시되지 않음"},
        SNU_KDT_FINTECH: {"organizer": "서울대학교 K-디지털 트레이닝(ABS) 교육과정 사무국", "eligibility": "대학(원) 졸업자 또는 2029년 2월 이전 졸업예정자(졸업 후 2년 이내), 국민내일배움카드 발급 가능자, 7개월 풀타임 참여 가능자", "location": "서울대학교 관악캠퍼스 호암교수회관", "curriculum": "교과교육 4개월 + 기업 현장 AX 프로젝트 3개월 (제15기)", "cost": "훈련비 95% 이상 국가 지원, 자기부담금 60만원", "selection": "서류 → 대면 면접 → 최종 합격", "howToApply": "구글 폼 지원서 작성 + 자기소개서·증빙서류 PDF 1개 업로드, 내일배움카드 동시 신청", "schedule": [{"label": "과정설명회 (Zoom·우석경제관 504호)", "date": "2026년 12월 7일"}, {"label": "서류 접수", "date": "2026년 11월 23일 ~ 12월 16일"}, {"label": "서류 합격자 발표", "date": "2026년 12월 18일"}, {"label": "대면 면접", "date": "2026년 12월 19일 ~ 12월 20일"}, {"label": "최종 합격자 발표", "date": "2026년 12월 21일"}, {"label": "교육 기간 (교과 4개월 + 기업 AX 프로젝트 3개월)", "date": "2026년 12월 30일 ~ 2027년 8월 19일"}], "eventStart": "2026-12-30", "eventEnd": "2027-08-19", "benefits": ["AX 프로젝트로 실제 기업 현안 해결 경험"], "images": ["https://www.snukdt.com/abs/img/og_logo.gif"], "sources": ["https://www.snukdt.com/abs/notice/notice.php?ptype=view&idx=324&page=&code=notice"], "memo": "제15기 공고. 페이지에 '지원 마감' 표시"},
        LIKELION_BE_JAVA: {"organizer": "멋쟁이사자처럼 (K-디지털 트레이닝, 국민내일배움카드 과정)", "eligibility": "국민내일배움카드 보유 또는 발급 가능자(최종 합격 발표 전까지 소지), 성인, 주 5일·하루 약 9시간 참여 가능자", "location": "실시간 온라인 (국내 거주 시 지역 무관, 해외 수강 불가)", "curriculum": "6개월: Java·객체지향 → MySQL·Spring Boot → AWS 배포·Docker → REST API·Spring Security·JWT → JPA·QueryDSL·CI/CD → 기업 연계 프로젝트(하들소프트)", "cost": "내일배움카드로 교육비 최대 100% 지원, 자기부담금은 카드 유형별 상이(고용24에서 확인)", "selection": "내일배움카드 신청 → 서류 제출 → 최종 합격 발표(영업일 24시간 내 개별 연락) → 고용24 수강 신청", "howToApply": "멋사 부트캠프 홈페이지에서 지원서 제출 (타 멋사 부트캠프 중복 지원 불가)", "benefits": ["훈련장려금 (월 최대 30만원, 국민취업지원제도 참여자 유형별 최대 90만원)", "노트북 무상 대여·오프라인 공간 지원", "IntelliJ IDEA Ultimate 6개월·Cursor 유료 플랜 3개월", "수료 후 단기 인턴십 제공, 정규직 전환형 인턴십 면접 기회", "수료 후 6개월 취업 지원"], "sources": ["https://bootcamp.likelion.net/school/kdt-backendj-29th"], "memo": "읽을 수 있었던 공식 페이지 사본이 2026-10-26 것이라 이후 일정 연장·변경이 반영 안 됐을 수 있음. 현재 일정은 공식 페이지에서 재확인 필요"},
        LIKELION_HDC_AIOT: {"organizer": "멋쟁이사자처럼 운영, HDC랩스 선도기업 과정 (K-디지털 트레이닝)", "eligibility": "국민내일배움카드 보유 또는 발급 가능자(최종 합격 전까지 소지), 성인, 주 5일 오프라인 참여 가능자, 전공·코딩 경험 무관", "location": "서울 강남구 테헤란로20길 12 양지빌딩 (역삼역 도보 2분), 100% 오프라인", "curriculum": "Python·SQL IoT 데이터 → LLM 분석·시각화 → 머신러닝·PyTorch·YOLO·VLM → 시계열 예측·FastAPI·AI Agent·MLOps, 실전 프로젝트 3회", "cost": "내일배움카드 보유 시 자기부담금 50만원 (정확한 금액은 고용24 확인)", "selection": "지원서 접수 → 서류 전형 → 전화 면접 → 최종 합격 → 고용24 수강신청", "howToApply": "멋사 부트캠프 과정 페이지에서 지원", "schedule": [{"label": "모집", "date": "2026년 11월 9일 ~ 12월 27일"}, {"label": "사전설명회 (YouTube 라이브)", "date": "2026년 12월 3일"}, {"label": "OT·개강", "date": "2026년 12월 28일"}, {"label": "교육 기간 (960시간, 평일 09:30~18:30)", "date": "2026년 12월 28일 ~ 2027년 7월 2일"}], "eventStart": "2026-12-28", "eventEnd": "2027-07-02", "benefits": ["수료생 전원 HDC랩스 공채 가산점", "우수 수료생 HDC랩스 서류 전형 면제", "HDC랩스 현직자 강의·멘토링", "훈련장려금 월 최대 90만원 (출석률에 따라 차등)", "학습 노트북 대여"], "images": ["https://d35ai18pny966l.cloudfront.net/course/kdt/genaidev/1st/HDCKV_B_v3_OG.png"], "sources": ["https://bootcamp.likelion.net/school/kdt-genaidev-1st"]},
        NBC_BACKEND: {"organizer": "팀스파르타(주) 내일배움캠프 (K-디지털 트레이닝, 고용24 등록명 '실시간 커머스 플랫폼 개발자 양성 과정')", "eligibility": "내일배움카드 발급 가능한 만 75세 미만 (최근 5년 내 KDT 참여 이력자·해외 거주자 불가)", "location": "100% 온라인 (월~금 09:00~21:00)", "curriculum": "Java 기초·객체지향 → Spring(API·SQL·인증) → 주문·결제·테스트·배포 → 팀 프로젝트·포트폴리오 → 인턴 근무", "cost": "수강료 60만원 (정가 21,780,000원, 국비지원)", "selection": "서류 지원(지원 동기) → 결과 발표(2영업일 내 문자) → 고용24 수강신청(선착순) → 최종 합류", "howToApply": "페이지 '선착순 지원하기'로 서류 지원 후 고용24 수강신청 (정원 100명)", "schedule": [{"label": "교육 기간", "date": "2026년 12월 30일 ~ 2027년 7월 1일"}], "eventStart": "2026-12-30", "eventEnd": "2027-07-01", "benefits": ["훈련장려금 월 최대 30만원 (개인별 상이)", "장비 대여", "Claude Code 유료 플랜 지원 (총 1년, 144만원 상당)", "수료 후 인턴십 최소 1개월~최대 3개월, 채용 전환 면접 기회", "880여 개 협력사 채용 연계"], "images": ["https://framerusercontent.com/assets/eY4NkPqWtzscs57tEXkWKeZrirA.png"], "sources": ["https://nbcamp.spartaclub.kr/commerce"], "memo": "페이지의 모집 마감 표기가 '25.09.23'으로 남아 있어 실제 모집 마감일은 확인 불가"},
        NBC_JAVA: {"organizer": "팀스파르타(주) 내일배움캠프 (고용24 등록명 '심화_AI를 활용한 백엔드 아키텍처 심화 과정')", "eligibility": "내일배움카드 발급 가능한 만 75세 미만 (최근 5년 내 KDT 참여 이력 있어도 가능, 해외 거주자 불가)", "location": "100% 온라인 (월~금 09:00~21:00)", "curriculum": "7주 게임 서버 프로젝트: 회원가입·로그인, 캐릭터·카드·덱, 매칭 큐, 랭킹, 실시간 채팅 (Java·Spring·JPA·MySQL·Redis·WebSocket·Docker)", "selection": "서류 지원(지원 동기) → 결과 발표(3영업일 내 문자) → 고용24 수강신청(선착순) → 최종 합류", "howToApply": "페이지 '선착순 지원하기'로 서류 지원 후 고용24 수강신청", "benefits": ["Claude Code 최대 6개월 제공", "고사양 장비 대여 (RTX 5060 등)", "게임 업계 포함 800여 개 기업 인턴십 연계 기회", "스팀 출시(퍼블리싱 비용) 지원, 플레이스토어 테스트 지원"], "images": ["https://framerusercontent.com/assets/mLIPw66gFutEDA1SXHZJ15rrgIY.png"], "sources": ["https://nbcamp.spartaclub.kr/advanced-java"], "memo": "공식 페이지(2026-12-25 저장본)에는 2025년 9월 22일 ~ 2026년 2월 2일 기수 일정·모집 마감 2025년 9월 23일만 표시. 26.12.28~27.2.17 일정은 페이지에서 확인 안 됨"},
        NBC_PM: {"organizer": "팀스파르타(주) 내일배움캠프 (고용24 등록명 '생성형 AI를 활용한 데이터드리븐 프로덕트 매니저 양성과정')", "eligibility": "내일배움카드 발급 가능한 만 75세 미만 (최근 5년 내 KDT 참여 이력자·해외 거주자 불가)", "location": "100% 온라인 (월~금 09:00~21:00)", "curriculum": "PM 개론 → 서비스 기획 입문·숙련·심화 → 데이터 드리븐 기획 → 그로스 해킹 → 실서비스 론칭 프로젝트 → 취업 교육 주간 (패션·뷰티 커머스 실무)", "cost": "수강료 60만원 (정가 19,602,000원, 국비지원)", "selection": "서류 지원(지원 동기) → 결과 발표(2영업일 내 문자) → 고용24 수강신청(선착순) → 최종 합류", "howToApply": "페이지 '선착순 지원하기'로 서류 지원 후 고용24 수강신청 (정원 100명)", "schedule": [{"label": "수강 기간 (약 5개월)", "date": "2026년 12월 28일 ~ 2027년 6월 10일"}], "eventStart": "2026-12-28", "eventEnd": "2027-06-10", "benefits": ["훈련장려금 월 최대 30만원 (개인별 상이)", "수료 후 최대 3개월 인턴십, 채용 전환 면접 기회", "ChatGPT Business 플랜 제공", "프로젝트 UT·AI 툴 비용 지원"], "images": ["https://framerusercontent.com/assets/BlgwzAp4BibJU5OjkIwA23MCk.png"], "sources": ["https://nbcamp.spartaclub.kr/pm-product"], "memo": "페이지 모집 개요에는 이전 기수 표기(교육 25.09.22~26.02.02, 마감 25.09.23)가 함께 남아 있어 상단 수강 기간 기준으로 정리. 종료일이 기존 설명(6.11)과 달리 6월 10일로 표기"},
        NBC_MARKETER: {"organizer": "팀스파르타(주) 내일배움캠프 (콘텐츠 마케터 실무 부트캠프)", "eligibility": "내일배움카드 발급 가능한 만 75세 미만 (최근 5년 내 KDT 참여 이력자·해외 거주자 불가)", "location": "100% 온라인 (월~금 09:00~21:00)", "curriculum": "마케팅 입문·광고 기획 → 콘텐츠·비주얼 전략 → 데이터 기반 마케팅·성과 분석 → 최종 프로젝트 → 취업 교육 주간 (약 21주)", "cost": "수강료 60만원 (정가 19,602,000원, 국비지원)", "selection": "서류 지원(지원 동기) → 결과 발표(2영업일 내 문자) → 고용24 수강신청(선착순) → 최종 합류", "howToApply": "페이지에서 서류 지원 후 고용24 수강신청 (정원 100명)", "benefits": ["훈련장려금 월 최대 30만원 (개인별 상이)", "수료 즉시 3개월 인턴십 연계", "고사양 기기 대여 (Mac·Windows 등)", "광고 집행비 지원", "Gemini·Midjourney 등 유료 AI 툴 제공", "880여 개 협력사 채용 연계"], "images": ["https://framerusercontent.com/assets/CfsTFFlprkhCF2pVq9BSTw80N8.png"], "sources": ["https://nbcamp.spartaclub.kr/digital_marketer"], "memo": "페이지 상단 수강 기간은 2026년 12월 28일 ~ 2027년 6월 10일, 모집 개요는 이전 기수(25.09.22~26.02.02)로 서로 다름. 기존 설명의 27.2.15~7.14 일정은 페이지에서 확인 안 됨"},
        CODEIT_SPRING: {"organizer": "코드잇 평생교육원 (코드잇 스프린트, 내일배움카드 과정)", "eligibility": "코드잇 부트캠프 2회 이상 불합격 시 재지원 제한", "location": "100% 실시간 온라인 (ZEP), 강남 캠퍼스 학습 공간 이용 가능", "curriculum": "Java 고급·알고리즘 → Spring Boot·REST API·JPA → TDD·Docker·AWS 배포·보안 → 캐시·비동기 대용량 트래픽, 초급·중급·고급 프로젝트", "cost": "수강료 22,687,500원, 내일배움카드 지원 후 본인 부담금 60만원", "selection": "간편 지원(지원 동기·협업 경험 각 50자 이상) → 합격 발표(빠르면 24시간 내)", "howToApply": "코드잇 스프린트 페이지 '간편 지원' (선착순 마감)", "schedule": [{"label": "모집 마감 (선착순)", "date": "2027년 1월 3일"}, {"label": "교육 기간 (월~금 09:00~19:00)", "date": "2026년 12월 29일 ~ 2027년 7월 27일"}], "eventStart": "2026-12-29", "eventEnd": "2027-07-27", "benefits": ["훈련장려금 최대 210만원 (월 30만원, 출석에 따라 상이)", "인턴십 100% 보장", "1:1 커리어 멘토링", "수강 기간 맥북 무상 지원", "수료 후 2개월 강남 캠퍼스 무료 이용 (이번 모집 한정)"], "images": ["https://codeit-assets.codeit.com/admin/production/65e80af5ea17f569453d32a9/image/1715158863335/sp-main-image.png"], "sources": ["https://sprint.codeit.kr/track/backend-spring"]},
        CODEIT_FULLSTACK: {"organizer": "코드잇 평생교육원 (코드잇 스프린트, 내일배움카드 과정)", "location": "100% 실시간 온라인 (ZEP), 강남 캠퍼스 학습 공간 이용 가능", "curriculum": "HTML/CSS·JavaScript → React·Next.js → Node.js·Express·PostgreSQL·Prisma → TypeScript·Jest·AWS·CI/CD, 초급·중급·고급 팀 프로젝트", "cost": "수강료 22,687,500원, 내일배움카드 지원 후 본인 부담금 60만원", "selection": "간편 지원(지원 동기·협업 경험 각 50자 이상) → 합격 발표(빠르면 24시간 내)", "howToApply": "코드잇 스프린트 페이지 '간편 지원' (선착순 마감)", "schedule": [{"label": "모집 마감 (선착순)", "date": "2027년 1월 3일"}, {"label": "교육 기간 (월~금 09:00~19:00)", "date": "2026년 12월 29일 ~ 2027년 7월 28일"}], "eventStart": "2026-12-29", "eventEnd": "2027-07-28", "benefits": ["훈련장려금 최대 210만원 (월 30만원, 출석에 따라 상이)", "인턴십 100% 보장", "1:1 커리어 멘토링", "수강 기간 맥북 무상 지원", "수료 후 2개월 강남 캠퍼스 무료 이용 (이번 모집 한정)"], "images": ["https://codeit-assets.codeit.com/admin/production/65e80af5ea17f569453d32a9/image/1715158863335/sp-main-image.png"], "sources": ["https://sprint.codeit.kr/track/fullstack"]},
        CODEIT_AI: {"organizer": "코드잇 평생교육원 (코드잇 스프린트, 내일배움카드 과정)", "eligibility": "해외 체류 중 수강 불가, 코드잇 부트캠프 2회 이상 불합격 시 재지원 제한", "location": "100% 실시간 온라인 (ZEP), 강남 캠퍼스 학습 공간 이용 가능", "curriculum": "Python·데이터 분석 → 머신러닝·딥러닝(PyTorch) → 컴퓨터 비전·자연어 처리 → RAG·에이전트(LangChain·LangGraph) → vLLM 추론 최적화·모델 배포", "cost": "수강료 22,687,500원, 내일배움카드 지원 후 본인 부담금 60만원", "selection": "간편 지원(문항 각 50자 이상) → 인적성 검사(약 50분) 또는 코딩 테스트 선택 → 결과 발표(빠르면 24~48시간 내)", "howToApply": "코드잇 스프린트 페이지 '간편 지원' (선착순 마감)", "schedule": [{"label": "모집 마감 (선착순)", "date": "2027년 1월 3일"}, {"label": "교육 기간 (월~금 09:00~19:00)", "date": "2026년 12월 29일 ~ 2027년 7월 27일"}], "eventStart": "2026-12-29", "eventEnd": "2027-07-27", "benefits": ["훈련장려금 최대 210만원 (월 30만원, 출석에 따라 상이)", "인턴십 100% 보장", "1:1 커리어 멘토링", "수강 기간 맥북 무상 지원", "수료 후 2개월 강남 캠퍼스 무료 이용 (이번 모집 한정)"], "images": ["https://codeit-assets.codeit.com/admin/production/65e80af5ea17f569453d32a9/image/1715158863335/sp-main-image.png"], "sources": ["https://sprint.codeit.kr/track/ai"]},
        CODEIT_PRODUCT_DESIGN: {"organizer": "코드잇 평생 교육원 주관 · (주)코드잇 운영", "eligibility": "별도 자격 요건 명시 없음 · 학업·직장 병행 어려움 · 수강 중 해외 체류 불가 · 코드잇 부트캠프 2회 이상 불합격 시 재지원 제한", "location": "100% 실시간 온라인(ZEP) · 오프라인 학습 공간 강남 캠퍼스(강남역 도보 2분)", "curriculum": "UX 기초 → UI 실습·프로토타이핑 → 모바일 서비스 설계 → 협업·비즈니스 기획 → 초·중·고급 팀 프로젝트 → 데이터 기반 개선 → 퍼블리싱 → 포트폴리오", "cost": "수강료 22,687,500원 중 수강료 지원 후 본인 부담금 60만원(내일배움카드 결제)", "selection": "지원 동기·협업 경험 문항(각 50자 이상) 제출 → 합격 발표(영업일 기준 약 1일, 빠르면 24시간 내)", "howToApply": "코드잇 스프린트 공식 페이지에서 온라인 간편 지원", "schedule": [{"label": "모집 마감(선착순)", "date": "2027년 1월 3일"}, {"label": "교육 기간", "date": "2026년 12월 29일 ~ 2027년 7월 26일 (약 30주)"}], "eventStart": "2026-12-29", "eventEnd": "2027-07-26", "benefits": ["훈련장려금 최대 210만원(출석률 80% 이상)", "수강 기간 맥북 무상 지원", "인턴십 100% 보장", "1:1 커리어 멘토링·이력서/포트폴리오 첨삭·모의 면접", "수료 후 2개월 강남 캠퍼스 무료 이용(이번 모집까지)", "스터디 도서·오프라인 학습 공간"], "images": ["https://sprint-images.codeit.kr/DETAIL_PAGE/20261008-042417-9d3fa8d9-3109-4f12-ab09-3ef63f441a1f.webp", "https://codeit-assets.codeit.com/admin/production/65e80af5ea17f569453d32a9/image/1715158863335/sp-main-image.png"], "sources": ["https://sprint.codeit.kr/track/product-design"], "memo": "수업 월~금 9시~19시(주 약 45시간)"},
        CODEIT_AI_APP: {"organizer": "코드잇 평생 교육원 주관 · (주)코드잇 운영", "eligibility": "국민내일배움카드 소지 및 훈련 참여 자격 충족 · 코드잇 부트캠프 2회 이상 불합격 시 재지원 제한", "location": "온라인 50%(실시간) + 오프라인 50% 강남 캠퍼스(텐엑스 강남, 강남역 12번 출구 도보 2분)", "curriculum": "생성형 AI·LLM API → Next.js 풀스택 → 대화형 AI·백엔드(PostgreSQL, Auth.js) → RAG → 멀티모달·AI 품질 평가 → 함수 호출·AI 에이전트(MCP) → 프로덕션 운영 · 초·중·고급 프로젝트", "cost": "수강료 전액 면제(정가 18,150,000원) · 자기부담금 없음", "selection": "간편 지원(지원서 작성) → 합격 발표(영업일 기준 약 1일) → 등록 · 개강 전 입과 테스트", "howToApply": "코드잇 스프린트 공식 페이지에서 온라인 간편 지원", "schedule": [{"label": "모집 마감(선착순)", "date": "2027년 1월 20일"}, {"label": "교육 기간", "date": "2027년 1월 27일 ~ 2027년 7월 28일"}], "eventStart": "2027-01-27", "eventEnd": "2027-07-28", "benefits": ["훈련장려금 최대 240만원(출석률 80% 이상)", "수강 기간 맥북 무상 지원", "인턴십 100% 보장(수료생)", "1:1 커리어 멘토링·4주 취업 프로그램", "비수도권 거주자 학습 공간 이용 지원금", "스터디 도서·오프라인 학습 공간"], "images": ["https://sprint-images.codeit.kr/DETAIL_PAGE/20261116-073504-911bed79-2904-4e53-bc35-86882ccdd575.webp", "https://sprint-images.codeit.kr/DETAIL_PAGE/20261110-060011-f6b1f9a5-aefe-4aae-b46a-7d13ebe3ac54.webp"], "sources": ["https://sprint.codeit.kr/admissions/793"], "memo": "월~금, 온라인 기간 9시~19시·오프라인 기간 10시~19시 · 공휴일에 따라 오프라인 시작 1주 늦어질 수 있음"},
        CODEIT_LLM: {"organizer": "코드잇 평생 교육원 주관 · (주)코드잇 운영", "eligibility": "국민내일배움카드 소지 및 훈련 참여 자격 충족 · 비전공자 가능(프리코스 제공) · 비수도권 지원 가능 · 2회 이상 불합격 시 재지원 제한", "location": "1~11주 실시간 온라인, 11~24주 오프라인 강남 캠퍼스(텐엑스 강남, 강남역 12번 출구 도보 2분)", "curriculum": "LLM 엔지니어링 입문 → RAG 파이프라인·고급 RAG·평가 → AI 에이전트 → LLM 내부 원리·파인튜닝 → 서빙·배포 → LLMOps · 기업 연계 프로젝트 3회(윕스·알고케어·딥서치)", "cost": "수강료 전액 면제(정가 18,150,000원) · 자기부담금 없음", "selection": "간편 지원(지원서 작성) → 합격 발표(영업일 기준 약 1일) → 등록 · 개강 전 입과 테스트", "howToApply": "코드잇 스프린트 공식 페이지에서 온라인 간편 지원", "schedule": [{"label": "모집 마감(선착순)", "date": "2027년 1월 21일"}, {"label": "교육 기간", "date": "2027년 1월 28일 ~ 2027년 7월 29일"}], "eventStart": "2027-01-28", "eventEnd": "2027-07-29", "benefits": ["훈련장려금 최대 240만원(출석률 80% 이상)", "수강 기간 맥북 무상 지원", "인턴십 100% 보장", "1:1 커리어 멘토링·취업 지원", "비수도권 학생 공간 이용 지원금", "스터디 도서·오프라인 학습 공간"], "images": ["https://sprint-images.codeit.kr/DETAIL_PAGE/20261118-050221-05d25f9e-6116-40c5-9adf-bfebc8438b0c.webp", "https://sprint-images.codeit.kr/DETAIL_PAGE/20261104-103141-f73d9e69-9760-496a-beb5-439e407391f1.webp"], "sources": ["https://sprint.codeit.kr/admissions/826"], "memo": "월~금, 온라인 기간 9시~19시·오프라인 기간 10시~19시"},
        CODEIT_DATA_SCIENTIST: {"organizer": "코드잇 평생 교육원 주관 · (주)코드잇 운영", "eligibility": "수강료 면제 조건: 국민내일배움카드 소지·훈련 참여 자격 충족 · 2회 이상 불합격 시 재지원 제한", "location": "1~11주 실시간 온라인, 11~24주 오프라인 강남 캠퍼스(텐엑스 강남, 강남역 12번 출구 도보 2분)", "curriculum": "SQL·Python 데이터 분석 → 통계(인과추론·A/B 테스트) → 머신러닝·시계열 → 이상 탐지 → 딥러닝(PyTorch) → 추천 시스템 → 텍스트 분석 · 프로젝트 4회(수요 예측, FDS, 추천, 특허 분류)", "cost": "수강료 전액 면제(정가 18,150,000원, 100% 국비) · 자기부담금 없음", "selection": "간편 지원(지원서 작성) → 합격 발표(영업일 기준 약 1일) → 등록 · 개강 전 입과 테스트", "howToApply": "코드잇 스프린트 공식 페이지에서 온라인 간편 지원", "schedule": [{"label": "모집 마감(선착순)", "date": "2027년 1월 27일"}, {"label": "교육 기간", "date": "2027년 2월 3일 ~ 2027년 7월 30일"}], "eventStart": "2027-02-03", "eventEnd": "2027-07-30", "benefits": ["훈련장려금 최대 240만원(출석률 80% 이상)", "수강 기간 맥북 무상 지원", "인턴십 100% 보장", "1:1 커리어 멘토링", "스터디 도서·오프라인 학습 공간"], "images": ["https://sprint-images.codeit.kr/DETAIL_PAGE/20261106-061614-59e1f406-8e4e-4399-b164-d498fd71f126.webp", "https://sprint-images.codeit.kr/DETAIL_PAGE/20261106-061618-65a04db2-904d-41cf-b0cc-c2a3cb1ef317.webp"], "sources": ["https://sprint.codeit.kr/admissions/859"], "memo": "공식 과정명: AI 데이터 과학자 부트캠프 · 월~금, 온라인 기간 9시~19시·오프라인 기간 10시~19시"},
        CODEIT_IT_FOUNDER: {"organizer": "코드잇 평생 교육원 주관 · (주)코드잇 운영", "eligibility": "과정 자격 요건 명시 없음 · 수강료 지원 예상 조건: 만 15~34세(군필 37세), 월 소득 153만원 이하 등(고용센터 심사) · 해외 체류 중 수강 불가", "location": "100% 실시간 온라인(ZEP) · 강남 캠퍼스(강남역 도보 2분) 학습 공간 이용 가능", "curriculum": "생성형 AI 활용 → 비즈니스 설계·수요 검증 → 사업 전략·PRD/MVP 기획 → UI/UX → 바이브코딩 MVP 개발·배포 → 데이터 분석(GA4·Amplitude) → 마케팅·그로스 → 최종 피칭", "cost": "수강료 21,235,500원 중 20,635,500원 지원 · 본인 부담금 60만원(내일배움카드 결제)", "selection": "지원 동기·협업 경험 문항(각 50자 이상) 제출 → 합격 발표(영업일 기준 1일, 빠르면 24시간 내)", "howToApply": "코드잇 스프린트 공식 페이지에서 온라인 간편 지원", "schedule": [{"label": "모집 마감(선착순)", "date": "2027년 2월 4일"}, {"label": "교육 기간", "date": "2027년 2월 11일 ~ 2027년 8월 26일 (약 6개월)"}, {"label": "창업 지원 프로그램", "date": "수료 후 6주"}], "eventStart": "2027-02-11", "eventEnd": "2027-08-26", "benefits": ["훈련장려금 최대 210만원(출석률 80% 이상)", "수강 기간 맥북 무상 지원", "반기별 창업 경진대회·초기 마케팅 비용 지원", "수료 후 6주 창업 지원 프로그램", "수료 후 2개월 강남 캠퍼스 무료 이용(이번 모집까지)", "인턴십 100% 보장(취업 지원 선택 수료생)"], "images": ["https://codeit-assets.codeit.com/admin/production/65e80af5ea17f569453d32a9/image/1715158863335/sp-main-image.png"], "sources": ["https://sprint.codeit.kr/track/it-founder"], "memo": "공식 과정명: 생성형 AI 활용 IT 스타트업 사업개발자 실무 부트캠프 · 월~금 9시~19시(주 약 45시간)"},
        ELICE_AI_AGENT: {"organizer": "엘리스그룹(주) 엘리스트랙 AI 캠퍼스 · 고용노동부 K-디지털 트레이닝(KDT)", "eligibility": "국민내일배움카드 발급 가능자 · 만 20~74세 · 전공·경력 무관 · 해외 거주자·최근 5년 내 KDT 수강 이력자 제외 · 오프라인 통학 가능", "location": "서울 8기 엘리스랩 삼성 교육장(선릉~삼성) · 부산 9기 BDIA 동구 캠퍼스(부산역 도보 5분) · 춘천 10기 강원대 서암관", "curriculum": "총 647시간 · 파이썬·데이터 분석 기초 → 머신러닝 → 생성형 AI·업무 자동화·AI 에이전트 → 산업 데이터 인사이트 → 통합 AI 업무 자동화 프로젝트(3차 발표)", "cost": "훈련비 11,743,050원 전액 국비 지원 · 자부담 0원", "selection": "지원서 제출 → 서류 합격·고용24 수강신청 → 프리 트랙(사전 학습) → 최종 합격·등록", "howToApply": "엘리스트랙 공식 페이지에서 지원서 제출 후 고용24 수강신청", "schedule": [{"label": "서류 접수 마감", "date": "2026년 12월 28일"}, {"label": "개강", "date": "2026년 12월 30일"}, {"label": "서울·춘천 온라인(실시간)", "date": "2026년 12월 30일 ~ 2027년 3월 5일"}, {"label": "서울·춘천 오프라인", "date": "2027년 3월 8일 ~ 2027년 5월 14일"}, {"label": "교육 기간(전 기수)", "date": "2026년 12월 30일 ~ 2027년 5월 14일"}], "eventStart": "2026-12-30", "eventEnd": "2027-05-14", "benefits": ["훈련장려금 서울 월 최대 40만원, 부산·춘천 월 최대 60만원", "노트북·웹캠 대여", "GPU·NPU 실습 환경·외부 AI API 비용 지원", "우수 수료생 SQLD·ADsP 응시료 10만원 지원", "자소서·포트폴리오 첨삭, 모의 면접, 우수 수료생 채용 연계"], "images": ["https://elicebackendstorage.blob.core.windows.net/file-api-public/8e7cf82b-bc73-48e9-ade5-718acbec20a8/hero_01_30d461784867.webp"], "sources": ["https://ai-campus.elice.page/home/ai-business-agent-track"], "memo": "고용24 등록명 'AI 코어 엔지니어 과정 I' · 기수별 정원 30명 · 부산 9기는 전 기간 오프라인 · 월~금 10:00~18:00"},
        AIFFEL_AI_AGENT: {"organizer": "(주)모두의연구소 아이펠(AIFFEL) · 고용노동부 국비지원", "eligibility": "내일배움카드 보유·발급 가능(한도 1원 이상) · 국내 거주·해외 체류 계획 없음 · 최근 5년 내 KDT 수강 이력 없음 · 수료 후 6개월 내 취업 희망 · 전공 무관", "location": "실시간 온라인 50% + 오프라인 50% · 오프라인 가산디지털단지역 도보 3분", "curriculum": "바이브 코딩 → AI 모델 이해 → 컨텍스트 엔지니어링(RAG·벡터 DB) → 하네스 엔지니어링 → 멀티 에이전트(LangGraph) → 프로덕션(Docker·CI/CD) → 에이전트 프로덕트 프로젝트", "cost": "수강료 15,246,000원 → 0원(100% 국비지원)", "selection": "지원서 제출 → 인터뷰 → 최종 합격 → 고용24 수강신청 (단계별 영업일 2일 내 연락)", "howToApply": "아이펠 공식 지원 페이지(apply.aiffel.io)에서 온라인 지원", "schedule": [{"label": "모집 마감(선착순)", "date": "2027년 2월 10일"}, {"label": "온라인", "date": "2027년 2월 11일 ~ 2027년 4월 23일"}, {"label": "오프라인", "date": "2027년 4월 26일 ~ 2027년 8월 13일"}, {"label": "교육 기간", "date": "2027년 2월 11일 ~ 2027년 8월 13일"}], "eventStart": "2027-02-11", "eventEnd": "2027-08-13", "benefits": ["훈련장려금 최대 240만원(6개월)", "팀 프로젝트 지원금 365달러(약 50만원)", "Claude Code·OpenAI API Key 등 AI 툴 제공", "현직자 1:1 커리어 멘토링 4회·이력서/포트폴리오 첨삭·모의면접", "수료 후 모두연 AI 네트워크·채용공고 추천"], "images": ["https://framerusercontent.com/assets/5dJFhTsNbElObs1MObhvFGz6Dc.png"], "sources": ["https://aiffel.io/ai-agent"], "memo": "AI 에이전트 5기 · 평일 10:00~18:00, 학교·직장 병행 불가 · 수업 녹화본 미제공"},
        AIFFEL_LLM: {"organizer": "(주)모두의연구소 아이펠(AIFFEL) · 고용노동부 국비지원", "eligibility": "내일배움카드 보유·발급 가능(한도 1원 이상) · 국내 거주 · 최근 5년 내 KDT 수강 이력 없음 · 수료 후 6개월 내 취업 희망 · 전공 무관", "location": "실시간 온라인 50% + 오프라인 50% · 오프라인 가산디지털단지역 도보 3분", "curriculum": "파이썬 기초 → ML·DL 기초 → LLM 기초·프라이빗 RAG → AI 에이전트·데이터 엔지니어링 → 추론 API 서빙 → 엔터프라이즈 보안·인프라 · 프로젝트 4회(기업 연계 AX 포함)", "cost": "수강료 15,246,000원 → 0원(100% 국비지원)", "selection": "지원서 제출 → 서면 인터뷰 → 최종 합격 → 고용24 수강신청", "howToApply": "아이펠 공식 지원 페이지(apply.aiffel.io)에서 온라인 지원", "schedule": [{"label": "모집 마감(선착순 20명)", "date": "2027년 3월 10일"}, {"label": "온라인", "date": "2027년 3월 11일 ~ 2027년 6월 8일"}, {"label": "오프라인", "date": "2027년 6월 9일 ~ 2027년 9월 3일"}, {"label": "교육 기간", "date": "2027년 3월 11일 ~ 2027년 9월 3일"}], "eventStart": "2027-03-11", "eventEnd": "2027-09-03", "benefits": ["훈련장려금 최대 240만원(6개월)", "기업 프로젝트 지원금 365달러(팀당 최대 약 50만원)", "GPU·클라우드 실습 환경", "기초 선행학습 VOD 무제한", "현직자 1:1 커피챗·서류/면접 코칭·취업 멘토링 4회"], "images": ["https://framerusercontent.com/assets/OIjs5WF1ICscFpuWWNE7MJOidhA.png"], "sources": ["https://aiffel.io/llm-engr"], "memo": "공식 페이지에 기수가 '3기'와 '2기'로 혼재 표기 · 평일 10:00~18:00, 학교·직장 병행 불가"},
        PROGRAMMERS_DEVCOURSE_BE: {"organizer": "프로그래머스 스쿨((주)그렙) · K-Digital Training", "eligibility": "국민내일배움카드 소지(수강신청 전 발급) · 고용보험 미가입 미취업자 · 9시~18시 실시간 강의 참여 가능(대학생은 휴학 후)", "location": "100% 온라인 실시간 · 최종 프로젝트 중 프로그래머스 서초 강의장 이용 가능", "curriculum": "Java 고급·협업 → Spring Boot·JPA·Security → Kotlin 마이그레이션 → AWS·CI/CD·Docker 클라우드 DevOps → 팀 프로젝트 3종·최종 프로젝트", "cost": "약 1,500만원 상당 국비 지원 · 자부담금 50만원(FAQ에는 수강료 약 10%, 최대 60만원으로 표기)", "selection": "서류 지원(객관식 문항) → 유선 인터뷰 → 최종 합류(인터뷰 후 영업일 3일 내 안내)", "howToApply": "프로그래머스에서 서류 지원 → 내일배움카드 발급 → 고용24(직업훈련 포털) 수강신청", "schedule": [{"label": "서류 지원 마감", "date": "2026년 11월 18일"}, {"label": "유선 인터뷰", "date": "개별 일정(메일 안내)"}, {"label": "교육 기간", "date": "2026년 11월 20일 ~ 2027년 4월 30일"}], "eventStart": "2026-11-20", "eventEnd": "2027-04-30", "benefits": ["훈련장려금 월 최대 30만원(배너 표기 최대 150만원)", "학습용 맥북 대여", "교육 기간 Claude Max급 AI 툴, 수료 후 6개월 Claude Pro급 지원", "1:1 코드 리뷰·현직 개발자 멘토링", "기업 연계 프로젝트 매칭·취업 컨설팅·1:1 모의 직무 면접"], "images": ["https://grepp-programmers.s3.amazonaws.com/production/file_resource/8749/course-be__PRGMS_main_.jpg", "https://grepp-cloudfront.s3.ap-northeast-2.amazonaws.com/programmers_imgs/publish/2026/09/22/be14plus/mv-bg-pc.webp"], "sources": ["https://school.programmers.co.kr/learn/courses/26360"], "memo": "[15기] 클라우드 기반 백엔드 엔지니어링 · 모집 마감(2026년 11월 18일)이 지나 이미 개강한 과정 — 다음 기수 공고 확인 필요"},
    },
    club: {
        DDD_1: {"schedule": [{"label": "신청", "date": "2026년 12월 28일 ~ 2027년 1월 10일"}], "sources": ["https://dddstudy.kr/conference"], "memo": "2026-12-28 Rudy가 보낸 일정. 활동 기간은 받지 못해 기존 값 유지"},
        PIROGRAMMING_WINTER: {"schedule": [{"label": "신청", "date": "2026년 11월 20일 00:00 ~ 11월 29일 23:59"}], "memo": "2026-12-28 Rudy가 보낸 일정"},
        BOAZ_H1: {"schedule": [{"label": "모집", "date": "2026년 11월 30일 ~ 12월 20일"}, {"label": "서류 합격자 발표", "date": "2026년 12월 24일"}, {"label": "면접", "date": "2026년 12월 26일 ~ 12월 27일"}, {"label": "최종 합격자 발표", "date": "2026년 12월 28일"}, {"label": "28기 신입회원 OT", "date": "2027년 1월 9일"}, {"label": "컨퍼런스", "date": "2027년 1월 23일"}], "memo": "2026-12-28 Rudy가 보낸 일정"},
        NEXTERS_WINTER: {"schedule": [{"label": "0주차 사전 네트워킹", "date": "2027년 1월 2일"}, {"label": "8주차 최종발표", "date": "2027년 3월 6일"}], "eventStart": "2027-01-02", "eventEnd": "2027-03-06", "memo": "2026-12-28 Rudy가 보낸 2027 활동 일정. 모집 기간은 받지 못해 기존 값 유지"},
        DND_SUMMER: {"schedule": [{"label": "접수", "date": "2026년 6월 1일 ~ 6월 14일"}, {"label": "활동 기간", "date": "2026년 7월 6일 ~ 8월 29일"}], "eventStart": "2026-07-06", "eventEnd": "2026-08-29", "memo": "2026-12-28 Rudy가 보낸 일정"},
        DND_WINTER: {"schedule": [{"label": "접수", "date": "2026년 11월 16일 ~ 12월 6일"}, {"label": "활동 기간", "date": "2027년 1월 4일 ~ 3월 6일"}], "eventStart": "2027-01-04", "eventEnd": "2027-03-06", "memo": "2026-12-28 Rudy가 보낸 일정"},
        CMC_2: {"schedule": [{"label": "서류 접수", "date": "2026년 10월 12일 ~ 10월 25일 23:59"}, {"label": "OT", "date": "2026년 11월 14일"}, {"label": "해커톤", "date": "2026년 11월 21일"}, {"label": "네트워킹 데이", "date": "2026년 11월 28일"}, {"label": "최종 팀매칭", "date": "2026년 12월 19일"}, {"label": "1차 모각작 / UT", "date": "2027년 1월 16일"}, {"label": "2차 모각작", "date": "2027년 1월 30일"}, {"label": "런칭데이", "date": "2027년 2월 13일"}, {"label": "데모데이", "date": "2027년 2월 20일"}], "eventStart": "2026-11-14", "eventEnd": "2027-02-20", "memo": "2026-12-28 Rudy가 보낸 일정(일정표 스크린샷)"},
        YAPP_2: {"schedule": [{"label": "서류 접수", "date": "2026년 10월 16일 15:00 ~ 10월 25일 23:59"}, {"label": "활동 기간", "date": "2026년 11월 ~ 2027년 3월 초"}], "memo": "2026-12-28 Rudy가 보낸 일정"},
        SIPE_1: {"schedule": [{"label": "서류 접수", "date": "2026년 11월 2일 ~ 11월 16일 23:59"}, {"label": "활동 기간", "date": "2027년 1월 16일 ~ 5월 8일"}], "eventStart": "2027-01-16", "eventEnd": "2027-05-08", "memo": "2026-12-28 Rudy가 보낸 일정"},
    },
};

// ── 해커톤·대회 / 부트캠프 상세 패널 ──
// 목록에서 항목을 누르면 오른쪽에서 상세 패널이 열리고 주소가 /hackathon/키 또는 /bootcamp/키 로 바뀝니다.
// 그 주소로 바로 들어오면(검색 등) 목록 위에 패널이 열린 채로 보입니다.
// 항목별 페이지(hackathon/*.html, bootcamp/*.html, club/*.html)는 scripts/build-detail-pages.js 가 script.js 데이터로 만듭니다.
// IT 동아리는 /club/키 (목록은 /). 개발 직군이 있는 동아리만 만들고, 마케팅·경영 동아리는 공식 홈페이지로 바로 갑니다.
// 키 → 주소: SWIFT_CHALLENGE → /hackathon/swift-challenge (데이터의 키를 바꾸면 주소도 바뀌니 키는 되도록 그대로 두세요)
// 사진(선택): 항목에 images: ["공식 이미지 주소", ...] 를 넣으면 패널에 차례로 보입니다. banner.image 가 있으면 함께 씁니다.
//   공식 페이지에 있는 공식 이미지 주소만 넣습니다 (링커리어 같은 모음 사이트 이미지 금지).
// 통계: 패널을 열면 detail_open, '홈페이지로 가기'를 누르면 link_click(section: 'detail_panel'), 캘린더 추가는 calendar_add(calendar: google|apple|outlook_web|outlook_app)
const DETAIL_PAGES = {
    hackathon: { base: '/hackathon', label: '해커톤·대회', listTitle: '2027 해커톤·프로그래밍 대회 추천·일정·상금·수상작 실시간 총정리 | TECA', unit: '대회', listAnchor: '해커톤·대회 일정 전체 보기' },
    bootcamp: { base: '/bootcamp', label: '부트캠프', listTitle: '부트캠프 추천 순위 2027 · 국비지원·무료 비교 | TECA', unit: '부트캠프', listAnchor: '부트캠프 추천·비교 전체 보기' },
    // IT 동아리 목록은 / 에 있어서 목록 주소(listPath)를 따로 둡니다. 개발 직군이 있는 동아리만 (마케팅·경영 동아리 제외)
    club: { base: '/club', listPath: '/', label: 'IT 동아리', listTitle: 'IT 연합동아리 모음 추천 순위 | TECA', unit: '동아리', listAnchor: 'IT 연합동아리 전체 보기' },
};

function getItemListPath(page) {
    return DETAIL_PAGES[page].listPath || DETAIL_PAGES[page].base;
}

// AI 해커톤(/hackathon/ai), 국비지원 부트캠프(/bootcamp/government-funded)처럼 조건을 건 채로 여는 고정 주소 페이지.
// scripts/build-topic-pages.js 가 페이지에 window.tecaListPreset = { page, id, fields, cost, freeOnly, listPath, listTitle } 를 넣습니다.
//   fields: 분야 필터, cost: 비용 필터(부트캠프), freeOnly: 내는 돈이 없는 부트캠프만 (필터 창에 없는 조건이라 늘 걸려 있음)
function getListPreset(page) {
    const preset = window.tecaListPreset;
    return preset && preset.page === page ? preset : null;
}

function matchesListPreset(club) {
    const preset = getListPreset(getPageName());
    return !preset || matchesPreset(club, preset);
}

function matchesPreset(club, preset) {
    if ((preset.fields || []).length) {
        const names = new Set(preset.fields.flatMap(category => FilterCategory[category] || []));
        if (!(club.fields || []).some(f => names.has(f.name))) return false;
    }
    if ((preset.cost || []).length && !(club.cost || []).some(c => preset.cost.includes(c))) return false;
    if (preset.freeOnly && !isFreeBootcamp(club)) return false;
    return true;
}

// 내는 돈이 없는 부트캠프: 교육비가 무료이거나, 국비지원으로 자부담이 0원이라고 적힌 곳.
// '최대 0원', '0원~', '최대 100% 지원'처럼 사람에 따라 돈을 낼 수 있는 곳은 뺍니다.
function isFreeBootcamp(club) {
    return (club.cost || []).includes(BootcampCost.FREE) || /^(무료|자부담 0원)(?!~)/.test(getBootcampInfo(club).costText || '');
}

let detailClubSource = null;
function getDetailSource(page) {
    if (page === 'club') {
        if (!detailClubSource) detailClubSource = Object.fromEntries(Object.entries(Club).filter(([, c]) => hasDevPosition(c)));
        return detailClubSource;
    }
    return page === 'hackathon' ? Hackathon : Bootcamp;
}

function getItemSlug(key) {
    return String(key).toLowerCase().replace(/_/g, '-');
}

function getItemPath(page, key) {
    return `${DETAIL_PAGES[page].base}/${getItemSlug(key)}`;
}

let detailKeyByItem = null;
// 데이터 객체 → { page, key }
function getItemRef(club) {
    if (!detailKeyByItem) {
        detailKeyByItem = new Map();
        Object.keys(DETAIL_PAGES).forEach(page => {
            Object.entries(getDetailSource(page)).forEach(([key, item]) => detailKeyByItem.set(item, { page, key }));
        });
    }
    return detailKeyByItem.get(club) || null;
}

function findItemKeyBySlug(page, slug) {
    return Object.keys(getDetailSource(page)).find(key => getItemSlug(key) === slug) || null;
}

// 목록·사이드바 링크: 상세 주소로 (패널이 가로채서 열고, 새 탭으로 열면 상세 페이지)
function getItemLinkAttrs(club) {
    const ref = getItemRef(club);
    if (ref) return `href="${getItemPath(ref.page, ref.key)}" data-item-key="${escapeAttr(ref.key)}" data-item-page="${ref.page}"`;
    return club.link ? `href="${club.link}" target="_blank" rel="noopener"` : '';
}

// 마감일 캘린더 파일(.ics, 애플·아웃룩 캘린더) 주소. 마감일이 날짜로 있는 항목만 scripts/build-detail-pages.js 가 만듭니다.
function getItemIcsPath(page, key) {
    return `${getItemPath(page, key)}.ics`;
}

// 마감 일정의 날짜 값. 마감 시각이 있으면(23:59 제외) 한국 시간 그 시각에 30분짜리 일정, 없으면 마감일 하루 종일 일정
// { allDay, start, end } — allDay 면 "YYYYMMDD", 아니면 UTC "YYYYMMDDTHHMMSSZ"
function getItemDeadlineRange(club) {
    const d = parseDate(club.recruitEnd || '');
    if (!d) return null;
    const pad = n => String(n).padStart(2, '0');
    const t = (club.recruitEnd.match(/(\d{1,2}):(\d{2})\s*$/) || []);
    if (t[0] && !(t[1] === '23' && t[2] === '59')) {
        const utc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), parseInt(t[1], 10) - 9, parseInt(t[2], 10));
        const f = ms => { const x = new Date(ms); return `${x.getUTCFullYear()}${pad(x.getUTCMonth() + 1)}${pad(x.getUTCDate())}T${pad(x.getUTCHours())}${pad(x.getUTCMinutes())}00Z`; };
        return { allDay: false, start: f(utc - 30 * 60000), end: f(utc) };
    }
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    const ymd = x => `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}`;
    return { allDay: true, start: ymd(d), end: ymd(next) };
}

// 구글 캘린더 '일정 추가' 주소
function getGoogleCalendarUrl(page, key) {
    const club = getDetailSource(page)[key];
    const range = getItemDeadlineRange(club);
    if (!range) return '';
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: getItemCalendarTitle(page, club),
        dates: `${range.start}/${range.end}`,
        details: getItemCalendarDetails(page, key),
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// Outlook.com(웹) '일정 추가' 주소
function getOutlookWebCalendarUrl(page, key) {
    const club = getDetailSource(page)[key];
    const range = getItemDeadlineRange(club);
    if (!range) return '';
    const iso = v => range.allDay
        ? `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`
        : `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}T${v.slice(9, 11)}:${v.slice(11, 13)}:00Z`;
    const params = new URLSearchParams({
        path: '/calendar/action/compose',
        rru: 'addevent',
        subject: getItemCalendarTitle(page, club),
        startdt: iso(range.start),
        enddt: iso(range.end),
        body: getItemCalendarDetails(page, key),
    });
    if (range.allDay) params.set('allday', 'true');
    return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

function getItemCalendarTitle(page, club) {
    return `[마감] ${club.name} ${page === 'hackathon' ? '접수' : '모집'} 마감`;
}

function getItemCalendarDetails(page, key) {
    const club = getDetailSource(page)[key];
    return [
        `${page === 'hackathon' ? '접수' : '모집'} 기간: ${getRecruitPeriodText(club)}`,
        `상세 정보: https://teca-official.co.kr${getItemPath(page, key)}`,
        club.link ? `공식 홈페이지: ${club.link}` : '',
    ].filter(Boolean).join('\n');
}

// "1월 17일 2027 18:00" → "2027년 1월 17일 (일) 18:00". 날짜가 아니면 원문 그대로
function formatFullDate(str) {
    const d = parseDate(str || '');
    if (!d) return str || '';
    const t = (str.match(/(\d{1,2}:\d{2})\s*$/) || [])[1];
    const time = t && t !== '23:59' ? ` ${t}` : '';
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS_KO[d.getDay()]})${time}`;
}

function getRecruitPeriodText(club) {
    const s = club.recruitStart, e = club.recruitEnd;
    const hasS = !!parseDate(s || ''), hasE = !!parseDate(e || '');
    if (!hasS && !hasE) return s === e ? (s || '') : [s, e].filter(Boolean).join(' · ');
    return `${formatFullDate(s)} ~ ${formatFullDate(e)}`;
}

function getItemDetails(club) {
    const ref = getItemRef(club);
    return (ref && ItemDetails[ref.page] && ItemDetails[ref.page][ref.key]) || {};
}

function getItemImages(club) {
    const list = [...(club.images || []), ...(getItemDetails(club).images || [])];
    if (club.banner && club.banner.image) list.push(club.banner.image);
    return [...new Set(list.filter(Boolean))];
}

function getItemStatusInfo(page, club, now) {
    return page === 'hackathon' ? getDdayInfo(club, now) : getBootcampDdayInfo(club, now);
}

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

// 같은 분야의 접수 중·예정 항목 (최대 4개)
function getRelatedItems(page, key, now) {
    const source = getDetailSource(page);
    const club = source[key];
    const names = new Set((club.fields || []).map(f => f.name));
    return Object.entries(source)
        .filter(([k, c]) => k !== key && (c.fields || []).some(f => names.has(f.name)))
        .map(([k, c]) => ({ key: k, club: c, info: getItemStatusInfo(page, c, now) }))
        .filter(x => x.info.status === 'open' || x.info.status === 'upcoming')
        .sort((a, b) => {
            const ra = a.info.status === 'open' ? 0 : 1, rb = b.info.status === 'open' ? 0 : 1;
            return (ra - rb) || ((a.info.days ?? 999) - (b.info.days ?? 999));
        })
        .slice(0, 4);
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
    const fields = (club.fields || []).length ? `<div class="flex flex-wrap gap-1">${getFieldTags(club)}</div>` : '';

    let rows = row(page === 'hackathon' ? '접수 기간' : '모집 기간', escapeHtml(getRecruitPeriodText(club)));
    if (page === 'hackathon') {
        rows += row('진행 방식', club.mode ? escapeHtml(club.mode) : '');
        const prizeBadges = (club.prize || []).map(p => getPrizeBadge(p)).join('');
        rows += row('상금·혜택', (club.prizeAmount || prizeBadges) ? `${club.prizeAmount ? `<span class="font-semibold tabular-nums">${escapeHtml(club.prizeAmount)}</span>` : ''}<div class="flex flex-wrap gap-1 ${club.prizeAmount ? 'mt-1' : ''}">${prizeBadges}</div>` : '');
        rows += row('대회 기간', activity);
    } else if (page === 'club') {
        rows += row('활동 기간', activity);
        rows += row('진행 방식', club.mode ? escapeHtml(club.mode) : '');
    } else {
        const bi = BootcampInfo[key] || {};
        rows += row('비용', (bi.costText || (club.cost || []).length) ? `${bi.costText ? `<span class="font-semibold">${escapeHtml(bi.costText)}</span>` : ''}<div class="flex flex-wrap gap-1 ${bi.costText ? 'mt-1' : ''}">${(club.cost || []).map(c => getCostBadge(c)).join('')}</div>` : '');
        rows += row('교육 기간', getBootcampEduPeriodText(club, now || new Date(0)) || activity);
        rows += row('교육 시간', bi.hours ? escapeHtml(bi.hours) : '');
        rows += row('진행 방식', getBootcampModeText(club) ? escapeHtml(getBootcampModeText(club)) : '');
        rows += row('혜택', (bi.tags || []).length ? `<div class="flex flex-wrap gap-1">${getBootcampTagsHtml(club)}</div>` : '');
    }
    rows += row('대상', eligibility ? `<div class="flex flex-wrap gap-1">${eligibility}</div>` : '');
    rows += row('분야', fields);
    const det = (ItemDetails[page] && ItemDetails[page][key]) || {};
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
            <div class="space-y-2">${images.map((src, i) => `<img src="${escapeAttr(src)}" alt="${escapeAttr(club.name)} 공식 이미지${images.length > 1 ? ` ${i + 1}` : ''}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()" class="w-full h-auto rounded border border-slate-200 dark:border-border-dark bg-slate-50 dark:bg-slate-900">`).join('')}</div>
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
        browseMonth ? { href: `/monthly/${page}-${String(browseMonth.getMonth() + 1).padStart(2, '0')}`, text: `${browseMonth.getMonth() + 1}월 ${page === 'hackathon' ? '해커톤·대회' : page === 'bootcamp' ? '부트캠프' : 'IT 동아리'} 모아보기` } : null,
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
        trackEvent('detail_open', { club_name: club.name, item_key: key, source, page: getPageName() });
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

// 상세 페이지 <title>: 이름 + 연도 + 마감일 + 상금(대회) / 비용(부트캠프). 데이터에 없는 값은 뺍니다.
// 검색 결과에서 잘리지 않도록 60자를 넘으면 뒤의 사이트 이름부터 줄입니다.
const DETAIL_TITLE_MAX = 60;

// 제목에 붙이는 연도: 대회·교육이 열리는 해 (정확한 시작일 → 활동 첫 달 → 마감일 순)
function getItemPageYear(club) {
    if (/20\d{2}/.test(club.name)) return '';
    const start = /^(\d{4})-\d{2}-\d{2}$/.exec(getItemDetails(club).eventStart || '');
    if (start) return start[1];
    const base = parseDate(club.recruitStart || '') || parseDate(club.recruitEnd || '');
    const first = (club.activity || []).find((m) => /^\d+월$/.test(m));
    if (base && first) {
        const m = parseInt(first, 10);
        return String(m >= base.getMonth() + 1 ? base.getFullYear() : base.getFullYear() + 1);
    }
    const end = parseDate(club.recruitEnd || '') || base;
    return end ? String(end.getFullYear()) : '';
}

function getItemPageTitle(page, club) {
    const end = parseDate(club.recruitEnd || '');
    const conf = DETAIL_PAGES[page];
    const year = getItemPageYear(club);
    // 사람들이 다른 이름으로도 찾는 항목은 searchName 을 검색 제목에만 씀 (화면 이름은 name 그대로)
    const name = club.searchName || club.name;
    const head = page === 'hackathon'
        ? `${name}${year ? ` ${year}` : ''}`
        : `${name}${year ? ` ${year}` : ''} 모집`;
    // 붙인 연도와 마감 연도가 다르면 마감일에 연도를 같이 적음 (예: 2027 대회, 2026년 12월 24일 마감)
    const endYear = end && year && String(end.getFullYear()) !== year ? `${end.getFullYear()}년 ` : '';
    const parts = [head, end ? `${endYear}${end.getMonth() + 1}월 ${end.getDate()}일 마감` : (page === 'hackathon' ? '접수 일정' : '모집 일정')];
    if (page === 'hackathon' && club.prizeAmount) parts.push(`총상금 ${club.prizeAmount}`);
    if (page === 'bootcamp' && (club.cost || []).length) parts.push(club.cost.join('·'));
    const body = parts.join(' · ');
    const suffix = [` | ${conf.label} 일정 TECA`, ' | TECA'].find((sfx) => body.length + sfx.length <= DETAIL_TITLE_MAX);
    return `${body}${suffix || ''}`;
}

// 상세 페이지 meta description: 기간·상금(비용)을 앞에, 소개는 뒤에. 155자를 넘으면 자릅니다.
function getItemPageDescription(page, club) {
    const s = parseDate(club.recruitStart || ''), e = parseDate(club.recruitEnd || '');
    const ymd = (d, withYear) => `${withYear ? `${d.getFullYear()}년 ` : ''}${d.getMonth() + 1}월 ${d.getDate()}일`;
    const period = s && e ? `${ymd(s, true)}~${ymd(e, e.getFullYear() !== s.getFullYear())}`
        : e ? `~${ymd(e, true)}` : getRecruitPeriodText(club);
    const extra = page === 'hackathon'
        ? (club.prizeAmount ? `총상금 ${club.prizeAmount}` : '')
        : page === 'club' ? (club.eligibility || []).join('·')
        : (club.cost || []).join('·');
    const head = `${club.name} ${page === 'hackathon' ? '접수' : '모집'} ${period}${extra ? `, ${extra}` : ''}.`;
    const tail = page === 'hackathon' && club.mode ? ` (${club.mode})` : '';
    let text = `${head} ${club.description || ''}${tail}`.replace(/\s+/g, ' ').trim();
    if (text.length > 155) text = text.slice(0, 152).replace(/\s+\S*$/, '') + '…';
    return text;
}

function getYearBadge(dateStr) {
    const match = dateStr.match(/(\d{4})$/);
    if (!match) return '';
    const year = match[1];
    const colorClass = year === '2026' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400';
    return `<span class="text-xs px-1.5 py-0.5 rounded font-semibold ${colorClass}">${year}</span>`;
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
// 부트캠프 추천 배너, 다가오는 동아리 일정)을 목록 세 번째 항목 아래로 옮깁니다. PC에서는 원래 자리로 돌아갑니다.
const MOBILE_SLOT_AFTER = 3;
const mobileSlotAnchors = new Map(); // 칸 → 원래 자리 표시

function restoreMobileSlots() {
    mobileSlotAnchors.forEach((anchor, slot) => anchor.after(slot));
}

function placeMobileSlots() {
    const list = document.getElementById('club-list-mobile');
    const slots = [...document.querySelectorAll('[data-mobile-slot]')];
    if (!list || slots.length === 0) return;
    slots.forEach(slot => {
        if (mobileSlotAnchors.has(slot)) return;
        const anchor = document.createComment('mobile-slot');
        slot.before(anchor);
        mobileSlotAnchors.set(slot, anchor);
    });
    restoreMobileSlots();
    if (!window.matchMedia('(max-width: 767px)').matches || !list.children.length) return;
    list.children[Math.min(MOBILE_SLOT_AFTER, list.children.length) - 1].after(...slots);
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

document.addEventListener('DOMContentLoaded', () => {
    // 추천 페이지·대회 등록 폼(미리보기에 함수만 씀)에서는 목록 초기화를 하지 않음
    if (window.isRecommendPage || window.isSubmitPage) return;
    // --- Filter Logic ---
    const activeFilters = {
        eligibility: new Set(),
        fields: new Set(),
        tiers: new Set(),
        months: new Set(),
        mode: new Set(),
        prizeSize: new Set(),
        bcMode: new Set(),
        bcTags: new Set(),
        bcRegion: new Set()
    };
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
        const all = Object.values(Bootcamp).filter(club => !(preset && preset.freeOnly) || isFreeBootcamp(club));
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

    // 해커톤·대회: 칩 필터 (항목은 그대로: 상금/혜택·진행 방식·총상금 규모·분야·모집 시기)
    function populateHackathonFilters() {
        const all = getAllClubs();
        const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
        const count = fn => all.filter(fn).length;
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
            const dataSource = window.isHackathonPage ? Hackathon : window.isBootcampPage ? Bootcamp : Club;
            const uniqueTiers = [...new Set(Object.values(dataSource).map(c => c.dots))].sort((a, b) => calculateScore(b) - calculateScore(a));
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
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

        let filteredClubs = getAllClubs().filter(club => {
            // 해커톤 접수 상태 탭
            if (window.isHackathonPage && hackathonStatus === 'saved') {
                if (!isSavedHackathon(club)) return false;
            } else if (window.isHackathonPage && hackathonStatus !== 'all' && getRecruitStatus(club) !== hackathonStatus) return false;
            if (window.isBootcampPage && hackathonStatus !== 'all' && getBootcampStatus(club) !== hackathonStatus) return false;
            if (listPreset && listPreset.freeOnly && !isFreeBootcamp(club)) return false;

            // 0. Search Filter
            if (searchTerm) {
                const searchableText = [
                    club.name,
                    club.description,
                    ...club.fields.map(f => f.name)
                ].join(' ').toLowerCase();
                if (!searchableText.includes(searchTerm)) return false;
            }

            if (activeFilters.eligibility.size > 0) {
                if (window.isHackathonPage) {
                    const hasPrizeMatch = club.prize.some(p => activeFilters.eligibility.has(p));
                    if (!hasPrizeMatch) return false;
                } else if (window.isBootcampPage) {
                    const hasCostMatch = club.cost.some(c => activeFilters.eligibility.has(c));
                    if (!hasCostMatch) return false;
                } else {
                    const clubEligibilities = new Set();
                    if (club.eligibility.includes(Eligibility.UNIVERSITY) || club.eligibility.includes(Eligibility.SINCHON)) {
                        clubEligibilities.add('대학생');
                    }
                    if (club.eligibility.includes(Eligibility.WORKER)) {
                        clubEligibilities.add('현직자');
                    }
                    const intersection = new Set([...clubEligibilities].filter(x => activeFilters.eligibility.has(x)));
                    if (intersection.size === 0) return false;
                }
            }

            if (activeFilters.fields.size > 0) {
                const clubFields = club.fields.map(f => f.name);
                // 선택된 카테고리들의 필드들을 합침
                const selectedFields = new Set();
                activeFilters.fields.forEach(category => {
                    if (FilterCategory[category]) {
                        FilterCategory[category].forEach(field => selectedFields.add(field));
                    }
                });
                // 동아리의 필드 중 하나라도 선택된 필드에 포함되면 통과
                const hasMatch = clubFields.some(field => selectedFields.has(field));
                if (!hasMatch) return false;
            }

            if (activeFilters.tiers.size > 0) {
                if (!activeFilters.tiers.has(club.dots)) return false;
            }

            // 부트캠프: 진행 방식(하나라도) · 혜택(모두 갖춘 곳) · 지역(하나라도)
            if (window.isBootcampPage) {
                const bi = getBootcampInfo(club);
                if (activeFilters.bcMode.size > 0 && !activeFilters.bcMode.has(bi.mode)) return false;
                if (activeFilters.bcTags.size > 0 && ![...activeFilters.bcTags].every(t => (bi.tags || []).includes(t))) return false;
                if (activeFilters.bcRegion.size > 0 && !getBootcampRegions(club).some(r => activeFilters.bcRegion.has(r))) return false;
            }

            // 진행 방식: 온·오프라인 혼합 대회는 둘 다에 포함
            if (activeFilters.mode.size > 0) {
                if (!club.mode) return false;
                const modes = club.mode === HackathonMode.HYBRID ? [HackathonMode.ONLINE, HackathonMode.OFFLINE] : [club.mode];
                if (!modes.some(m => activeFilters.mode.has(m))) return false;
            }

            // 총상금 규모: 선택한 조건 중 하나라도 맞으면 통과
            if (activeFilters.prizeSize.size > 0) {
                const manwon = prizeToManwon(club.prizeAmount);
                const ok = [...activeFilters.prizeSize].some(label => PRIZE_SIZE_FILTERS[label] && manwon >= PRIZE_SIZE_FILTERS[label]);
                if (!ok) return false;
            }

            if (activeFilters.months.size > 0 && (window.isHackathonPage || window.isBootcampPage)) {
                // 해커톤·부트캠프: 고른 달에 접수(모집)할 수 있는 것만. 이미 마감한 건 빼고, 접수 중·예정인 것의 기간이 걸친 달로 봅니다.
                // 상시 모집은 어느 달에나 지원할 수 있어서 포함, 날짜가 없는 곳(공고 확인·일정 미정)은 뺍니다.
                if (window.isBootcampPage && isAlwaysOpen(club)) return true;
                const status = window.isHackathonPage ? getRecruitStatus(club) : getBootcampStatus(club);
                if (status === 'closed' || status === 'tbd') return false;
                const start = parseDate(club.recruitStart || ''), end = parseDate(club.recruitEnd || '');
                const from = start || end, to = end || start;
                if (!from) return false;
                const spanned = new Set();
                for (let k = from.getFullYear() * 12 + from.getMonth(); k <= to.getFullYear() * 12 + to.getMonth() && spanned.size < 12; k++) spanned.add(`${(k % 12) + 1}월`);
                if (![...activeFilters.months].some(m => spanned.has(m))) return false;
            } else if (activeFilters.months.size > 0) {
                // recruitStart에서 월 추출 (예: "1월 20일 2025" -> 1)
                const monthMatch = club.recruitStart.match(/(\d+)월/);
                if (!monthMatch) return false;
                const recruitMonth = parseInt(monthMatch[1]);

                // 분기별 매핑
                const quarterMap = {
                    '1~3월': [1, 2, 3],
                    '4~6월': [4, 5, 6],
                    '7~9월': [7, 8, 9],
                    '10~12월': [10, 11, 12]
                };

                // 선택된 분기에 해당하는 월인지 확인
                let hasMatch = false;
                activeFilters.months.forEach(quarter => {
                    if (quarterMap[quarter] && quarterMap[quarter].includes(recruitMonth)) {
                        hasMatch = true;
                    }
                });
                if (!hasMatch) return false;
            }

            return true;
        });

        if (currentSortOrder === 'prize') {
            // 상금 높은 순. 금액이 같거나 없으면 기본 순서(접수중 우선)를 유지합니다.
            filteredClubs = filteredClubs
                .map((club, i) => ({ club, i, v: prizeToManwon(club.prizeAmount) }))
                .sort((a, b) => (b.v - a.v) || (a.i - b.i))
                .map(x => x.club);
        } else if (currentSortOrder === 'eduStart') {
            // 교육 시작 빠른 순 (오늘 이후 시작만 앞에, 날짜 없는 곳은 뒤)
            const today = new Date().toISOString().slice(0, 10);
            const key = c => { const d = getBootcampInfo(c).eduStart; return d && d >= today ? d : '9999'; };
            filteredClubs = filteredClubs
                .map((club, i) => ({ club, i, k: key(club) }))
                .sort((a, b) => a.k.localeCompare(b.k) || (a.i - b.i))
                .map(x => x.club);
        } else if (currentSortOrder !== 'default') {
            filteredClubs.sort((a, b) => {
                const scoreA = calculateScore(a.dots);
                const scoreB = calculateScore(b.dots);
                if (currentSortOrder === 'desc') return scoreB - scoreA;
                return scoreA - scoreB;
            });
        }

        renderTable(filteredClubs);
        renderMobileCards(filteredClubs);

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
            ? { eligibility: '상금/혜택', mode: '진행 방식', prizeSize: '총상금', fields: '분야', months: '모집 시기', tiers: '등급' }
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
                trackEvent('filter_apply', { filter_type: key, filter_value: value, action: 'remove', source: 'chip', page: getPageName() });
            });
        }
        row.classList.toggle('hidden', active.length === 0);
        row.innerHTML = active.map(({ key, value }) => `
            <button type="button" data-filter-key="${escapeAttr(key)}" data-remove-filter="${escapeAttr(value)}" aria-label="${escapeAttr(value)} 필터 해제" class="inline-flex items-center gap-1 pl-3 pr-2 py-1.5 rounded-full border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-[13px] text-slate-900 dark:text-slate-100 hover:border-slate-900 dark:hover:border-slate-100">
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

    // 메뉴의 해커톤·대회 탭 옆에 이번 주 추가된 대회 수 (누르면 해커톤 페이지 전체 목록으로, 새 대회는 NEW 표시)
    // 모든 페이지(홈·부트캠프·해커톤 포함) 메뉴에 표시
    addHackathonNewBadge();

    function addHackathonNewBadge() {
        const link = document.querySelector('nav[aria-label="카테고리"] a[href="/hackathon"]');
        const count = getNewHackathons().length;
        if (!link || count === 0) return;
        link.classList.add('inline-flex', 'items-center', 'gap-1.5');
        link.setAttribute('aria-label', `해커톤·대회, 이번 주에 추가된 대회 ${count}개`);
        link.insertAdjacentHTML('beforeend', `<span class="px-1.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300 text-[11px] font-bold leading-none tabular-nums">이번 주 +${count}</span>`);
        link.addEventListener('click', () => trackEvent('hackathon_new_badge_click', { new_count: count, page: getPageName() }));
    }

    // 관심 저장 별 버튼 (목록 표·모바일 카드)
    if (window.isHackathonPage) {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-save-key]');
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            const key = btn.dataset.saveKey;
            if (!Object.prototype.hasOwnProperty.call(Hackathon, key)) return;
            const keys = getSavedHackathonKeys();
            const saved = !keys.includes(key);
            const next = saved ? [...keys, key] : keys.filter(k => k !== key);
            if (!setSavedHackathonKeys(next)) return;
            updateSaveButtons(key, saved);
            updateSavedTab();
            if (hackathonStatus === 'saved') applyFilters();
            trackEvent('hackathon_save', { item_key: key, club_name: Hackathon[key].name, action: saved ? 'add' : 'remove', saved_count: next.length, page: getPageName() });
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

    // Initial render
    if (listPreset) {
        applyFilters();
    } else {
        renderTable();
        renderMobileCards();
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
        const sources = [Club, Bootcamp, Hackathon];
        for (const src of sources) {
            const found = Object.values(src).find(c => c.name === name);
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
