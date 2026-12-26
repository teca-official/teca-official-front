/* /Users/iseungjun/Desktop/teca-official/script.js */

// Enums for better data management
const Eligibility = {
    UNIVERSITY: "대학생",
    WORKER: "현직자",
    SINCHON: "신촌지역대학생"
};

const Field = {
    PM: { name: "PM", class: "tag-pm" },
    DESIGN: { name: "Design", class: "tag-design" },
    IOS: { name: "iOS", class: "tag-ios" },
    ANDROID: { name: "Android", class: "tag-android" },
    WEB: { name: "WEB", class: "tag-frontend" },
    SPRING: { name: "SpringBoot", class: "tag-backend" },
    NODE: { name: "Node.js", class: "tag-backend" },
    BACKEND: { name: "Backend", class: "tag-backend" },
    REACT_NATIVE: { name: "ReactNative", class: "tag-dev" },
    UX: { name: "UX", class: "tag-design" },
    DJANGO: { name: "Django", class: "tag-backend" },
    NONE: { name: "무관", class: "tag-neutral" },
    MARKETING: { name: "Marketing", class: "tag-marketing" },
    DEVELOPER: { name: "Developer", class: "tag-dev" },
    CLOUD: { name: "클라우드", class: "tag-dev" },
    VENDOR_NEUTRAL: { name: "무관", class: "tag-neutral" },
    DATA_ANALYSIS: { name: "데이터 분석", class: "tag-ai" },
    DATA_VIZ: { name: "데이터 시각화", class: "tag-ai" },
    DATA_ENGINEERING: { name: "데이터 엔지니어링", class: "tag-ai" },
    ML: { name: "머신러닝", class: "tag-ai" },
    DL: { name: "딥러닝", class: "tag-ai" },
    AI: { name: "AI", class: "tag-ai" },
    LLM: { name: "LLM", class: "tag-ai" },
    APP: { name: "앱", class: "tag-dev" },
    FLUTTER: { name: "Flutter", class: "tag-dev" },
    MANAGEMENT: { name: "경영", class: "tag-management" }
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
    bootcamp: [Category.WEB, Category.BACKEND, Category.MOBILE, Category.AI, Category.CLOUD, Category.DESIGN, Category.MARKETING],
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
    // 2026-01-25
    DDD_1: { name: "DDD (1학기)", link: "https://www.instagram.com/dynamic_ddd", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "1월 25일 2026", recruitEnd: "2월 7일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "Develop, Design, Discover의 약자로, 디자이너와 개발자가 만나 새로운 가치를 발견하고 함께 성장하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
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
    CEOS_2: { name: "CEOS (2학기)", link: "https://ceos-sinchon.com/", dots: "🌕🌕", icon: "🦄", themeColor: "slate-500", recruitStart: "8월 13일 2026", recruitEnd: "8월 23일 2026 22:00", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.SINCHON], description: "신촌지역 4개 대학(서강대, 연세대, 이화여대, 홍익대) 학생들이 모여 창업 및 IT 서비스를 개발하는 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.SPRING] },
    // 2026-08-22
    JECT: { name: "JECT (젝트)", link: "https://ject.kr/", dots: "🌕🌗", icon: "🧪", themeColor: "slate-500", recruitStart: "8월 22일 2026", recruitEnd: "9월 6일 2026 23:30", activity: ["9월", "10월", "11월", "12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "다양한 포지션 멤버들과 협업할 수 있는 IT 사이드 프로젝트 동아리. 실제 사용자 기반 서비스를 개발·운영하는 4개월 팀 프로젝트", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.BACKEND, Field.APP] },
    // 2025-09-06
    SOPT_2: { name: "SOPT (2학기)", link: "https://www.sopt.org/", dots: "🌕🌕🌗", icon: "📣", themeColor: "slate-500", recruitStart: "8월 29일 2026", recruitEnd: "9월 4일 2026 18:00", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "국내 최대 규모 대학생 연합 IT 벤처 창업 동아리로 13년간 2400명이 수료하고 210개 서비스를 만든 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING, Field.FLUTTER] },
    // 2025-09-08
    SIPE_2: { name: "sipe (2학기)", link: "https://sipe.team/", dots: "🌕🌗", icon: "☘️", themeColor: "slate-500", recruitStart: "9월 8일 2025", recruitEnd: "9월 22일 2025", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.WORKER], description: "Side Project Enthusiasts의 약자로, 사이드 프로젝트에 대한 열정을 가진 사람들이 모여 함께 성장하는 동아리", fields: [Field.NONE] },
    // 2025-10-19
    YAPP_2: { name: "YAPP (2학기)", link: "https://www.yapp.co.kr/", dots: "🌕🌕🌕", icon: "📱", themeColor: "slate-500", recruitStart: "10월 16일 2026", recruitEnd: "10월 25일 2026 23:59", activity: ["9월", "10월", "11월", "12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "Your Application Partner의 약자로, 기획자, 디자이너, 개발자가 함께 서비스를 만들고 운영하며 성장하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
    // 2025-10-28
    CMC_2: { name: "CMC (2학기)", link: "https://cmc.neordinary.com/", dots: "🌕🌕🌗", icon: "🚀", themeColor: "slate-500", recruitStart: "10월 28일 2025", recruitEnd: "11월 5일 2025", activity: ["9월", "10월", "11월", "12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "MakeUs Challenge의 약자로, 기획, 디자인, 개발 직군이 모여 실제 서비스를 런칭하고 운영하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING, Field.REACT_NATIVE] },
    // 2025-10-30
    DDD_2: { name: "DDD (2학기)", link: "https://www.instagram.com/dynamic_ddd", dots: "🌕🌕", icon: "💡", themeColor: "slate-500", recruitStart: "10월 30일 2025", recruitEnd: "11월 12일 2025", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "Develop, Design, Discover의 약자로, 디자이너와 개발자가 만나 새로운 가치를 발견하고 함께 성장하는 동아리", fields: [Field.PM, Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.SPRING] },
    // 2025-11-11
    NEXTERS_WINTER: { name: "넥스터즈 (겨울방학)", link: "https://nexters.co.kr/", dots: "🌕🌕🌕", icon: "🌊", themeColor: "slate-500", recruitStart: "11월 16일 2026", recruitEnd: "11월 22일 2026", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "디자이너와 개발자가 모여 8주 동안 서비스를 만들고 런칭하는 것을 목표로 하는 동아리", fields: [Field.DESIGN, Field.ANDROID, Field.IOS, Field.WEB, Field.BACKEND] },
    // 2025-11-17
    DND_WINTER: { name: "DnD (겨울방학)", link: "https://dnd.ac/", dots: "🌕🌕", icon: "🎲", themeColor: "slate-500", recruitStart: "11월 16일 2026", recruitEnd: "12월 7일 2026", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "'프로젝트에 즐거움을, 모두에게 기회를'이라는 슬로건으로 8주간 기획자와 디자이너가 함께 협업하는 동아리", fields: [Field.PM, Field.DESIGN, Field.UX, Field.WEB, Field.IOS, Field.ANDROID, Field.SPRING] },
    // 2025-11-29
    PIROGRAMMING_WINTER: { name: "피로그래밍 (겨울방학)", link: "https://pirogramming.com/", dots: "🌕", icon: "☕", themeColor: "slate-500", recruitStart: "11월 20일 2026", recruitEnd: "12월 1일 2026", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY], description: "Python 웹 프로그래밍을 함께 공부하고 실제 서비스를 개발하며 성장하는 동아리", fields: [Field.WEB, Field.DJANGO] },
    // 2025-12-08
    BOAZ_H1: { name: "보아즈 (상반기)", link: "https://www.bigdataboaz.com/", dots: "🌕🌕", icon: "📈", themeColor: "slate-500", recruitStart: "11월 30일 2026", recruitEnd: "12월 20일 2026", activity: ["1월", "2월", "3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "국내 최초 빅데이터 동아리로, 6개월간 장기 프로젝트와 컨퍼런스 발표를 진행", fields: [Field.DATA_ANALYSIS, Field.DATA_VIZ, Field.DATA_ENGINEERING] },
    // 2025-12-17
    TOBIGS_H1: { name: "투빅스 (상반기)", link: "https://www.datamarket.ai.kr/recruiting", dots: "🌕🌕", icon: "📊", themeColor: "slate-500", recruitStart: "11월 30일 2026", recruitEnd: "12월 27일 2026 23:59", activity: ["1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], description: "데이터 분석 및 AI 분야에 대한 학술적 깊이를 추구하며 함께 성장하는 데이터 분석 연합 동아리", fields: [Field.ML, Field.DL] },
    // 2025-12-22
    TEAM_WHITE: { name: "팀 화이트 (1학기)", link: "https://www.instagram.com/teamwhite_official/", dots: "🌕🌕", icon: "🏳️", themeColor: "slate-500", recruitStart: "12월 22일 2025", recruitEnd: "1월 4일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], description: "브랜드의 본질을 배우고 알리는 브랜드 전문가 양성 기관 (선교육 후선발)", fields: [Field.MARKETING] },
    // 2026-01-03
    SIPE_1: { name: "sipe (1학기)", link: "https://sipe.team/", dots: "🌕🌗", icon: "☘️", themeColor: "slate-500", recruitStart: "1월 3일 2026", recruitEnd: "1월 5일 2026", activity: ["2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.WORKER], description: "Side Project Enthusiasts의 약자로, 사이드 프로젝트에 대한 열정을 가진 사람들이 모여 함께 성장하는 동아리", fields: [Field.NONE] },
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
    CEOS_1: { name: "CEOS (1학기)", link: "https://ceos-sinchon.com/", dots: "🌕🌕", icon: "🦄", themeColor: "slate-500", recruitStart: "2월 13일 2026", recruitEnd: "2월 24일 2026", activity: ["3월", "4월", "5월", "6월"], eligibility: [Eligibility.SINCHON], description: "신촌지역 4개 대학(서강대, 연세대, 이화여대, 홍익대) 학생들이 모여 창업 및 IT 서비스를 개발하는 연합 동아리", fields: [Field.PM, Field.DESIGN, Field.WEB, Field.SPRING] },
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
    TEAM_WHITE_2: { name: "팀 화이트 (2학기)", link: "https://www.instagram.com/teamwhite_official/", dots: "🌕🌕", icon: "🏳️", themeColor: "slate-500", recruitStart: "5월 23일 2026", recruitEnd: "6월 8일 2026", activity: ["9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], description: "브랜드의 본질을 배우고 알리는 브랜드 전문가 양성 기관 (하반기 활동)", fields: [Field.MARKETING] },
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
    SSAFY_1: { name: "SSAFY (상반기)", link: "https://www.ssafy.com/", dots: "🌕🌕🌕", icon: "💙", themeColor: "slate-500", recruitStart: "4월 27일 2026", recruitEnd: "5월 11일 2026", activity: ["7월", "8월", "9월", "10월", "11월", "12월", "1월", "2월", "3월", "4월", "5월", "6월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "삼성에서 운영하는 12개월 집중 SW 교육. 수료 후 삼성 계열사 입사 기회 제공", fields: [Field.WEB, Field.BACKEND, Field.ANDROID] },
    SSAFY_2: { name: "SSAFY (하반기)", link: "https://www.ssafy.com/", dots: "🌕🌕🌕", icon: "💙", themeColor: "slate-500", recruitStart: "10월 26일 2026", recruitEnd: "11월 9일 2026", activity: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.FREE], description: "삼성에서 운영하는 1년 집중 SW·AI 교육 17기. AI 응용·피지컬 AI 트랙, 월 100만원 교육지원금, 2027년 1월 입과", fields: [Field.AI, Field.WEB, Field.BACKEND] },
    WOOWACOURSE: { name: "우아한테크코스", link: "https://www.woowacourse.io/", dots: "🌕🌕🌕", icon: "🍊", themeColor: "slate-500", recruitStart: "추후 공지", recruitEnd: "추후 공지", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.FREE], description: "우아한형제들에서 운영하는 실무형 개발자 교육 프로그램. 다음 교육은 AI 시대에 맞춰 개편 중이며 선발 일정은 추후 공지 (26.11.25 공지)", fields: [Field.WEB, Field.BACKEND, Field.ANDROID] },
    KAKAO_TECH_FULLSTACK: { name: "카카오 테크 부트캠프 (풀스택)", link: "https://kakaotechbootcamp.com/", dots: "🌕🌕🌕", icon: "💛", themeColor: "slate-500", recruitStart: "2월 26일 2026", recruitEnd: "3월 22일 2026", activity: ["5월", "6월", "7월", "8월", "9월", "10월", "11월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "Java, React, SpringBoot, MySQL을 활용한 풀스택 개발자 양성 과정입니다. 교육 일정: 26.5.12 - 26.11.17", fields: [Field.WEB, Field.BACKEND] },
    KAKAO_TECH_AI: { name: "카카오 테크 부트캠프 (AI 실무)", link: "https://kakaotechbootcamp.com/", dots: "🌕🌕🌕", icon: "💛", themeColor: "slate-500", recruitStart: "2월 26일 2026", recruitEnd: "3월 22일 2026", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "AI 이론과 LLM 기반 서비스 개발을 배우고, 서비스 구현·기술 통합 역량을 키우는 실무 개발자 과정입니다. (DeepLearning, NLP, FastAPI, Transformer)", fields: [Field.AI, Field.DL] },
    KAKAO_TECH_CLOUD: { name: "카카오 테크 부트캠프 (클라우드 네이티브)", link: "https://kakaotechbootcamp.com/", dots: "🌕🌕🌕", icon: "💛", themeColor: "slate-500", recruitStart: "2월 26일 2026", recruitEnd: "3월 22일 2026", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.GOV_FUNDED], description: "클라우드 네이티브 환경에서 백엔드 개발과 서비스 운영 전 과정을 경험하며 실전 역량을 키우는 과정입니다. (Java, SpringBoot, Docker, Kubernetes)", fields: [Field.CLOUD, Field.BACKEND] },
    APPLE_ACADEMY: { name: "Apple Developer Academy", link: "https://developeracademy.postech.ac.kr/", dots: "🌕🌕🌕", icon: "🍎", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "12월 9일 2026", activity: ["3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], cost: [BootcampCost.FREE], description: "Apple과 POSTECH이 운영하는 9개월 iOS 개발 교육 (2027 기수). 장비 무상대여 + 월 110만원 장학금", fields: [Field.IOS, Field.DESIGN] },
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
    LGCNS_AM_INSPIRE: { name: "LG CNS AM Inspire Camp", link: "https://lgcnscamp.kr/", dots: "🌕🌕", icon: "❤️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "LG CNS가 운영하는 약 6개월 AI·클라우드·IT 서비스 운영 실무 K-디지털 트레이닝 과정", fields: [Field.AI, Field.CLOUD] },
    LGU_URECA: { name: "LG U+ 유레카", link: "https://lgupluskdt.recruiter.co.kr/career/home", dots: "🌕🌕", icon: "❤️", themeColor: "slate-500", recruitStart: "공고 확인", recruitEnd: "공고 확인", activity: ["미정"], eligibility: [Eligibility.UNIVERSITY], cost: [BootcampCost.GOV_FUNDED], description: "LG유플러스 현업 개발자가 참여하는 약 7개월 SW 교육. 프론트엔드·백엔드 과정, 수료 시 신입 채용 우대", fields: [Field.WEB, Field.BACKEND] },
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
    SWIFT_CHALLENGE: { name: "Apple Swift Student Challenge", link: "https://developer.apple.com/swift-student-challenge/", dots: "🌕🌕🌕", icon: "🍎", themeColor: "slate-500", recruitStart: "2월 8일 2027", recruitEnd: "2월 28일 2027", activity: ["2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.CERTIFICATE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "Apple 주관 Swift Student Challenge. App Playground 제출, 350명 수상, 상위 50명 WWDC 초청", fields: [Field.IOS] },
    SCPC: { name: "Samsung SCPC", link: "https://research.samsung.com/scpc", dots: "🌕🌕🌕", icon: "💙", themeColor: "slate-500", recruitStart: "6월 11일 2026", recruitEnd: "7월 5일 2026", activity: ["6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "약 1억원", description: "삼성전자 주관 프로그래밍 경진대회. AI/알고리즘 트랙 분리, 총상금 약 1억원, 삼성 채용 우대", fields: [Field.AI, Field.BACKEND] },
    SKT_FELLOWSHIP: { name: "SKT AI Fellowship", link: "https://devocean.sk.com/community/aiFellowshipRecruitment.do", dots: "🌕🌕", icon: "🟣", themeColor: "slate-500", recruitStart: "4월 15일 2026", recruitEnd: "5월 15일 2026", activity: ["4월", "5월", "6월", "7월", "8월", "9월", "10월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.RESEARCH], prizeAmount: "", description: "SKT 주관 AI 연구 지원 프로그램. 팀당 연구지원금 600만원 + 멘토링 제공", fields: [Field.AI] },
    SHAKE: { name: "shake!", link: "https://shake.codes/", dots: "🌕🌕", icon: "🤝", themeColor: "slate-500", recruitStart: "5월 23일 2026", recruitEnd: "11월 15일 2026", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "경인지역 7개 대학 연합 알고리즘 대회. 학교별 선발전 후 본선 2027년 1월 9일(아주대)", fields: [Field.BACKEND] },
    ASCII_THON: { name: "ASCII-THON", link: "https://www.asciithon.dev/", dots: "🌕", icon: "💻", themeColor: "slate-500", recruitStart: "1월 7일 2026", recruitEnd: "1월 23일 2026", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "아주대 주관 수도권 대학 연합 해커톤. 무박 2일(1/30~31) 진행", fields: [Field.WEB, Field.BACKEND, Field.APP] },
    GOORMTHON_SPRING: { name: "9oormthon in JEJU (spring)", link: "https://9oormthon.goorm.io/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "1월 24일 2025", recruitEnd: "2월 5일 2025", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "카카오 주관 제주도 3박 4일 해커톤. 프론트엔드, 백엔드, 디자인, 기획 분야 참가 가능", fields: [Field.WEB, Field.BACKEND, Field.DESIGN, Field.PM] },
    GOORMTHON_SUMMER: { name: "9oormthon in JEJU (summer)", link: "https://9oormthon.goorm.io/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "6월 9일 2025", recruitEnd: "6월 22일 2025", activity: ["6월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "카카오 주관 제주도 3박 4일 해커톤. 프론트엔드, 백엔드, 디자인, 기획 분야 참가 가능", fields: [Field.WEB, Field.BACKEND, Field.DESIGN, Field.PM] },
    GOORMTHON_FALL: { name: "9oormthon in JEJU (fall)", link: "https://9oormthon.goorm.io/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "8월 26일 2025", recruitEnd: "9월 8일 2025", activity: ["8월", "9월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "카카오 주관 제주도 3박 4일 해커톤. 프론트엔드, 백엔드, 디자인, 기획 분야 참가 가능", fields: [Field.WEB, Field.BACKEND, Field.DESIGN, Field.PM] },
    GOORMTHON_WINTER: { name: "9oormthon in JEJU (winter)", link: "https://9oormthon.goorm.io/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "11월 4일 2025", recruitEnd: "11월 17일 2025", activity: ["11월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "카카오 주관 제주도 3박 4일 해커톤. 프론트엔드, 백엔드, 디자인, 기획 분야 참가 가능", fields: [Field.WEB, Field.BACKEND, Field.DESIGN, Field.PM] },
    ZERO100_BUILDERTHON: { name: "Zero100 글로벌 바이브코딩 빌더톤 in 서울", link: "https://luma.com/pb000fua", dots: "🌕", icon: "👩‍💻", themeColor: "slate-500", recruitStart: "3월 7일 2026", recruitEnd: "3월 19일 2026", activity: ["3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "Women in Vibe Coding 주관 오프라인(서울) 바이브코딩 빌더톤", fields: [Field.AI, Field.WEB] },
    DDALKKAKTON: { name: "딸깍톤", link: "https://ttalkkakthon.vibecodingclub.kr/", dots: "🌕", icon: "🎉", themeColor: "slate-500", recruitStart: "3월 14일 2026", recruitEnd: "3월 20일 2026", activity: ["3월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "바이브 코딩 클럽 주관 해커톤. 만우절에 진심인 개발자들의 축제, 숭실대 오프라인 진행", fields: [Field.AI] },
    AGENT_HACKATHON: { name: "비즈니스 리더를 위한 Agent Hackathon", link: "https://events.teams.microsoft.com/event/b1532464-68b5-4997-825d-bc3430d621a3@97f42f55-f1db-4804-b1eb-08db083efd4f", dots: "🌕", icon: "🤖", themeColor: "slate-500", recruitStart: "3월 19일 2026", recruitEnd: "3월 26일 2026", activity: ["3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "메가존클라우드 주관 온라인 AI 에이전트 해커톤", fields: [Field.AI] },
    RALPHTHON: { name: "Ralphthon @SF", link: "https://luma.com/kxoq82yq", dots: "🌕", icon: "🌉", themeColor: "slate-500", recruitStart: "3월 14일 2026", recruitEnd: "3월 29일 2026", activity: ["3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "Team Attention 주관, OpenAI 후원 샌프란시스코 오프라인 해커톤", fields: [Field.AI] },
    VIBE_CODING_CONTEST: { name: "바이브코딩 공모전", link: "http://koreaitac.com/2025/landing/vibe_coding.asp", dots: "🌕", icon: "🎵", themeColor: "slate-500", recruitStart: "3월 16일 2026", recruitEnd: "4월 3일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "코리아 IT 아카데미 주관 온라인 바이브코딩 공모전", fields: [Field.AI, Field.WEB] },
    SNOWFLAKE_HACKATHON: { name: "SNOWFLAKE Hackathon 2026", link: "https://www.snowflake.com/snowflake-hackathon-2026-korea/", dots: "🌕", icon: "❄️", themeColor: "slate-500", recruitStart: "3월 17일 2026", recruitEnd: "4월 5일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "Snowflake 주관 오프라인 AI 해커톤", fields: [Field.AI] },
    LABOR_DATA_AI_CONTEST: { name: "제5회 고용노동 공공데이터·AI 활용 공모전", link: "https://www.2026datacontest.co.kr/", dots: "🌕", icon: "📊", themeColor: "slate-500", recruitStart: "3월 16일 2026", recruitEnd: "5월 14일 2026", activity: ["3월", "4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", description: "고용노동부 주관 공공데이터·AI 활용 공모전", fields: [Field.AI, Field.DATA_ANALYSIS] },
    HRD_AI_CHALLENGE: { name: "HRD 미래산업인재혁신박람회 AI 아이디어 챌린지", link: "https://xn--hrd-5b7m58oe6hhrj.kr/ideachallenge", dots: "🌕", icon: "💡", themeColor: "slate-500", recruitStart: "3월 30일 2026", recruitEnd: "4월 26일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "고용노동부 주관 온라인 AI 아이디어 챌린지", fields: [Field.AI] },
    CMUX_AIM_HACKATHON: { name: "CMUX x AIM 해커톤", link: "https://luma.com/zun4wf73", dots: "🌕", icon: "🎯", themeColor: "slate-500", recruitStart: "4월 14일 2026", recruitEnd: "4월 26일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "Manaflow / AI Nexus 주관 오프라인(서울 강남) AI 해커톤", fields: [Field.AI] },
    CLAUDE_CODE_HACKATHON: { name: "Built with Opus 4.7: a Claude Code hackathon", link: "https://cerebralvalley.ai/e/built-with-4-7-hackathon", dots: "🌕", icon: "🤖", themeColor: "slate-500", recruitStart: "4월 18일 2026", recruitEnd: "4월 26일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "Cerebral Valley & Anthropic 주관 온라인 Claude Code 해커톤", fields: [Field.AI] },
    AI_EDUTHON: { name: "전국민 AI 경진대회 - AI 에듀톤", link: "https://aichallenge4all.or.kr/competitions/ai-education", dots: "🌕", icon: "🇰🇷", themeColor: "slate-500", recruitStart: "3월 28일 2026", recruitEnd: "4월 30일 2026", activity: ["4월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "과학기술정보통신부 주관 온라인 전국민 AI 경진대회 (4월 중 마감)", fields: [Field.AI] },
    TOUR_DATA_CONTEST: { name: "2026 관광데이터 활용 공모전", link: "https://api.visitkorea.or.kr/#/cntSearchDetail?no=1", dots: "🌕", icon: "🗺️", themeColor: "slate-500", recruitStart: "3월 30일 2026", recruitEnd: "5월 6일 2026", activity: ["4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "한국관광공사 주관 온라인 관광데이터 활용 공모전", fields: [Field.DATA_ANALYSIS] },
    ICT_WOMEN_LEADER: { name: "2026 차세대 ICT여성리더 육성 협업 프로젝트", link: "http://www.kibwa.org/board/board_view?code=notice&no=1194", dots: "🌕", icon: "👩", themeColor: "slate-500", recruitStart: "4월 8일 2026", recruitEnd: "5월 6일 2026", activity: ["4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", description: "과학기술정보통신부 주관 차세대 ICT여성리더 협업 프로젝트 지원사업", fields: [Field.DEVELOPER] },
    BUILD_WITH_AI_DAEJEON: { name: "Build with AI Hackathon 2026 in Daejeon", link: "https://ticketa.co/event/rshxbzui", dots: "🌕", icon: "🛠️", themeColor: "slate-500", recruitStart: "4월 11일 2026", recruitEnd: "5월 8일 2026", activity: ["4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "GDG Daejeon 주관 오프라인(대전 유성구) AI 해커톤", fields: [Field.AI] },
    NEXON_MECATHON: { name: "넥슨 패스트 트랙 해커톤 '2026 메커톤'", link: "https://maplestoryworlds.career.greetinghr.com/ko/home", dots: "🌕🌕", icon: "🎮", themeColor: "slate-500", recruitStart: "4월 24일 2026", recruitEnd: "5월 11일 2026", activity: ["4월", "5월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "넥슨코리아 주관 오프라인(판교) 패스트 트랙 해커톤", fields: [Field.DEVELOPER] },
    PIWUDA_PROJECT: { name: "제16회 글로벌 피우다프로젝트", link: "https://ictcocpiuda.imweb.me/", dots: "🌕", icon: "🌸", themeColor: "slate-500", recruitStart: "4월 1일 2026", recruitEnd: "5월 17일 2026", activity: ["4월", "5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", description: "ICT콤플렉스 피우다프로젝트 주관 한국·일본 노인돌봄 ICT솔루션 개발 대회", fields: [Field.DEVELOPER] },
    GOV_AI_INNOVATION: { name: "2026 공공기관 AI 혁신 챌린지", link: "https://aichallenge4all.or.kr/competitions/public-ai", dots: "🌕🌕", icon: "🏛️", themeColor: "slate-500", recruitStart: "5월 11일 2026", recruitEnd: "8월 31일 2026", activity: ["5월", "6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "과기정통부·재정경제부 주최, 한국지능정보사회진흥원(NIA) 주관 온라인 공공 분야 AI 실증 경진대회", fields: [Field.AI] },
    BLOCKCHAIN_AI_HACKATHON: { name: "2026 블록체인 & AI 해커톤", link: "https://opendid.org/hackathon/2026/", dots: "🌕", icon: "⛓️", themeColor: "slate-500", recruitStart: "5월 1일 2026", recruitEnd: "5월 31일 2026", activity: ["5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "3,000만원", mode: HackathonMode.OFFLINE, description: "행정안전부 후원, 한국디지털인증협회 주관 오프라인 AI·블록체인 해커톤. 모바일 주민등록증 활용 서비스 개발, 총상금 3,000만원", fields: [Field.AI, Field.BACKEND] },
    CODEGATE_AI_STARTUP: { name: "2026 코드게이트 AI 스타트업 해커톤", link: "https://codegate.org", dots: "🌕", icon: "🔐", themeColor: "slate-500", recruitStart: "5월 20일 2026", recruitEnd: "7월 8일 2026", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "2,500만원", mode: HackathonMode.OFFLINE, description: "코드게이트 x 한컴 주관 오프라인(서울) AI 스타트업 해커톤. AI 기반 MVP 제작 무박 2일(7/21~22), 총상금 2,500만원", fields: [Field.AI] },
    NAMUHX_HACKATHON: { name: "2nd 나무엑스 Hackathon", link: "https://event-us.kr/skintellixhackathon/event/125194", dots: "🌕", icon: "🤖", themeColor: "slate-500", recruitStart: "6월 4일 2026", recruitEnd: "6월 17일 2026", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "500만원", mode: HackathonMode.OFFLINE, description: "SK인텔릭스 주관 오프라인(워커힐 호텔) AI 해커톤. 나무엑스 AI 로봇 활용 시나리오 제안, 총상금 500만원", fields: [Field.AI] },
    DACON_WEB_MINIGAME: { name: "DACON 웹 미니게임 해커톤", link: "https://daker.ai/public/hackathons/monthly-hackathon-web-minigame-challenge", dots: "🌕", icon: "🎮", themeColor: "slate-500", recruitStart: "5월 4일 2026", recruitEnd: "5월 26일 2026", activity: ["5월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "DACON 주관 온라인 웹 미니게임 해커톤", fields: [Field.WEB] },
    NL_DATA_CONTEST: { name: "2026 도서관 데이터 활용 공모전", link: "https://www.data4library.kr/noticeV?cn=239", dots: "🌕", icon: "📚", themeColor: "slate-500", recruitStart: "6월 1일 2026", recruitEnd: "8월 7일 2026", activity: ["6월", "7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.CERTIFICATE], prizeAmount: "약 540만원", description: "국립중앙도서관 주관 도서관 데이터 활용 공모전. 최대 8팀 시상, 총 약 540만원, 상장 수여. 지원 이메일: libdata@korea.kr", fields: [Field.DATA_ANALYSIS] },
    JST_DODREAM: { name: "2026 JST공유대학 두드림 챌린지", link: "https://ainnov.co.kr/jst", dots: "🌕", icon: "🎓", themeColor: "slate-500", recruitStart: "7월 1일 2026", recruitEnd: "7월 11일 2026", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "360만원", description: "JST공유대학 두드림(Do-Dream) 챌린지 해커톤 경진대회. 시상규모 360만원", fields: [Field.DEVELOPER] },
    MIRAE_ASSET_AI: { name: "미래에셋증권 제10회 AI페스티벌", link: "https://miraeassetfesta.com/", dots: "🌕🌕🌕", icon: "💰", themeColor: "slate-500", recruitStart: "7월 6일 2026", recruitEnd: "7월 20일 2026", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "5,500만원", description: "미래에셋증권 주관 AI 페스티벌. 총 시상규모 5,500만원", fields: [Field.AI] },
    YOGIYO_HACKATHON: { name: "요기요 해커톤", link: "https://wesangcareer.ninehire.site/yogiyo_hackathon", dots: "🌕🌕", icon: "🍽️", themeColor: "slate-500", recruitStart: "6월 22일 2026", recruitEnd: "7월 12일 2026", activity: ["7월", "8월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "", description: "요기요 주관 해커톤. 최우수상 200만원, 우수상 100만원, 장려상 50만원. 최우수팀 인턴 2개월 기회, 수상팀 서류/과제 전형 면제", fields: [Field.DEVELOPER] },
    BDAI_SUPERBAI_HACKATHON: { name: "제1회 B.D.A.I × Superb AI 해커톤", link: "https://bdai-superbai-hackathon-landingpage.figma.site", dots: "🌕", icon: "🧠", themeColor: "slate-500", recruitStart: "7월 4일 2026", recruitEnd: "7월 7일 2026", activity: ["7월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "100만원", description: "B.D.A.I × Superb AI 주관 실무형 AI 해커톤. 총상금 100만원, 1등 팀 인턴십 우대, 현직자 멘토링", fields: [Field.AI] },
    BDAI_SUPERBAI_VISION_2027: { name: "제2회 Superb AI × BDAI Vision AI Hackathon", link: "https://bdai.co.kr/lectures/contest/18/", dots: "🌕", icon: "👁️", themeColor: "slate-500", recruitStart: "11월 16일 2026", recruitEnd: "12월 24일 2026 18:00", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "100만원", mode: HackathonMode.HYBRID, description: "Superb AI × BDAI 주최 Vision AI 해커톤. 제조·산업안전·물류·모빌리티 트랙 중 택1, 대학(원)생·취준생 대상, 정원 도달로 12/24 조기 마감. 산출물 제출 2/14, 최종 발표 2/27 오프라인, 1~3등 Superb AI 인재풀 등록", fields: [Field.AI] },
    ASK_2027: { name: "AI Co-Scientist Challenge Korea 2027 (ASK 2027, Track 1·2)", link: "https://aifactory.space/en/competitions/9332", dots: "🌕🌕", icon: "🔬", themeColor: "slate-500", recruitStart: "12월 11일 2026", recruitEnd: "1월 7일 2027 18:00", activity: ["2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "2,000만원 + $1,000", mode: HackathonMode.ONLINE, description: "과학기술정보통신부 주최, NST·KIST 주관 온라인 AI 연구동료 경진대회. Track 1·2 같은 기간 접수, 두 트랙 합산 총상금 2,000만원 + $1,000", fields: [Field.AI], banner: { image: "https://cdn.aifactory.space/images/20261211052025_5Aws2aypp1JD6PPmieauMW.png", fit: "contain" } },
    KIWOOM_AI_TRADING: { name: "제1회 키움증권 AI 트레이딩 에이전트 해커톤", link: "https://openapi.kiwoom.com/m/hackathon/hackathonIntro?dummyVal=0", dots: "🌕🌕", icon: "📈", themeColor: "slate-500", recruitStart: "12월 17일 2026", recruitEnd: "1월 22일 2027", activity: ["2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "1,000만원", description: "키움증권 주관 AI 트레이딩 에이전트 해커톤. 본선 24시간(2/13~14), 총상금 1,000만원, 우수자 체험형 인턴 기회", fields: [Field.AI] },
    DEEPX_NPU_CHALLENGE: { name: "DEEPX NPU Physical AI Challenge 2027", link: "https://challenge.deepx.ai/2027/", dots: "🌕🌕", icon: "🧠", themeColor: "slate-500", recruitStart: "12월 28일 2026", recruitEnd: "1월 8일 2027 18:00", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "4,000만원", mode: HackathonMode.HYBRID, description: "딥엑스·한국AI반도체팹리스산업협회·서울대 AI반도체대학원사업단 주최 NPU 피지컬 AI 챌린지. 본선 50팀 개발키트 지원, 총상금 4,000만원", fields: [Field.AI], banner: { image: "https://challenge.deepx.ai/media/key-visual.jpg" } },
    AICD_GLOBAL_HACKATHON: { name: "AICD Global Hackathon 2027: App + Agent (한국 예선)", link: "https://aicommunitydays.ai/hackathon/south-korea", dots: "🌕", icon: "🌐", themeColor: "slate-500", recruitStart: "12월 1일 2026", recruitEnd: "1월 5일 2027", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.CERTIFICATE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "AI Community Days 주최 온라인 글로벌 해커톤. 앱과 AI 에이전트를 만들어 영어로 데모, 한국 데모데이 2/8~2/21, 무료 참가", fields: [Field.AI, Field.APP], banner: { image: "https://aicommunitydays.ai/images/aicd-share.jpg" } },
    NEXT_PRODUCT_MAKERTHON: { name: "NEXT PRODUCT : 피지컬 AI 메이커톤", link: "https://event-us.kr/m/141765/66839", dots: "🌕", icon: "🦾", themeColor: "slate-500", recruitStart: "12월 22일 2026", recruitEnd: "1월 10일 2027", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "성균관대 앵커사업단 주관 오프라인 피지컬 AI 메이커톤. 성균관대·동국대·서울과기대·숙명여대·홍익대 재학생 4인 1팀", fields: [Field.AI, Field.DEVELOPER] },
    SEOUL_TOUR_PROMPTHON: { name: "2026 서울관광 프롬프톤", link: "https://prompt2026.sto.or.kr/", dots: "🌕", icon: "🗼", themeColor: "slate-500", recruitStart: "11월 9일 2026", recruitEnd: "11월 29일 2026", activity: ["12월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,400만원", mode: HackathonMode.OFFLINE, description: "서울관광재단 주최 생성형 AI·바이브 코딩 서울관광 서비스 해커톤. 서울관광플라자 24시간(12/11~12), 프로젝트 인수 총 1,400만원", fields: [Field.AI] },
    DACON_HUMAN_IN_THE_LOOP: { name: "데이콘 월간 해커톤: HUMAN IN THE LOOP", link: "https://teaser.daker.ai/dacon-human-in-the-loop", dots: "🌕", icon: "🔁", themeColor: "slate-500", recruitStart: "12월 2일 2026", recruitEnd: "1월 4일 2027 10:00", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "100만원", mode: HackathonMode.HYBRID, description: "데이콘 주관 1인 바이브코딩 해커톤. AI로 대회 플랫폼 서비스 개선안을 기획·구현, 최종 발표 1/29 오프라인, 총상금 100만원", fields: [Field.AI, Field.WEB, Field.PM], banner: { image: "https://teaser.daker.ai/dacon-human-in-the-loop/share-image?v=u3hm4h", fit: "contain" } },
    TWILIO_VOICE_AI: { name: "Twilio Voice AI Hackathon", link: "https://twilio.devpost.com/", dots: "🌕🌕", icon: "📞", themeColor: "slate-500", recruitStart: "12월 2일 2026", recruitEnd: "1월 26일 2027 10:00", activity: ["12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "$30,000", mode: HackathonMode.ONLINE, description: "Twilio 주최 온라인 글로벌 음성 AI 해커톤(Devpost, 영어). 한국 시각 1/26 10:00 마감, 총상금 3만 달러", fields: [Field.AI, Field.BACKEND] },
    GENRANK_CONTEST_2027: { name: "GenRank.com 개발·영상 공모전 2027", link: "https://www.genrank.com/ko-kr/contest", dots: "🌕", icon: "🏅", themeColor: "slate-500", recruitStart: "12월 21일 2026", recruitEnd: "1월 11일 2027 23:59", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "1,000만원", mode: HackathonMode.ONLINE, description: "어크로스(GenRank.com) 주최 온라인 개발·영상 공모전. 만 14세 이상 국내 거주자 참가, 총상금 1,000만원", fields: [Field.AI, Field.DEVELOPER] },
    COM2US_COMON_3: { name: "제3회 컴투스 글로벌 게임개발 공모전 '컴:온'", link: "https://contest.com2us.com/", dots: "🌕🌕", icon: "🎮", themeColor: "slate-500", recruitStart: "12월 23일 2026", recruitEnd: "2월 25일 2027 23:59", activity: ["12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "4,000만원", mode: HackathonMode.ONLINE, description: "컴투스·컴투스홀딩스·게임문화재단 주최 게임개발 공모전. 만 14세 이상 개인 또는 10인 이내 팀, 대상 2,000만원, 총상금 4,000만원", fields: [Field.DEVELOPER] },
    HACKON_WINTER_AI: { name: "HACK:ON 겨울 AI 해커톤", link: "https://hackon.kr/e/629ff289", dots: "🌕", icon: "⛄", themeColor: "slate-500", recruitStart: "12월 6일 2026", recruitEnd: "1월 4일 2027 23:59", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "HACK:ON 주관 오프라인(디캠프 마포) 하루 AI 해커톤(1/9). 주제 자유, 상품·ElevenLabs 크레딧. 접수 기간은 Dev-Event 기준", fields: [Field.AI, Field.WEB], banner: { image: "https://hackon.kr/og.png?v=1112", position: "left center" } },
    GGJ27_HACKON_ONLINE: { name: "GGJ27 HACK:ON Online (글로벌 게임잼 2027)", link: "https://hackon.kr/e/a197e855", dots: "🌕", icon: "🕹️", themeColor: "slate-500", recruitStart: "12월 1일 2026", recruitEnd: "1월 29일 2027 19:00", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.CERTIFICATE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "글로벌 게임잼 공식 온라인 장소. 1/29 19:00~1/31 17:00 게임 제작, 참가비 없음, 1~4인. 접수 시작일은 글로벌 게임잼 등록 시작일 기준", fields: [Field.DEVELOPER] },
    SPEED_DEMON_2: { name: "Speed Demon II: Golden Gate Grand Prix", link: "https://speeddemon.dev/2027/kr/", dots: "🌕", icon: "🏎️", themeColor: "slate-500", recruitStart: "12월 14일 2026", recruitEnd: "1월 29일 2027 23:59", activity: ["12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.ONLINE, description: "Hackathon Raptors 주최 온라인 해커톤. 느린 언어로 짠 코드를 최적화하는 대회, 한국 시각 1/29 23:59 마감", fields: [Field.BACKEND, Field.DEVELOPER] },
    CAU_AI_STARTUP_HACKATHON: { name: "CAU AI 창업 해커톤", link: "https://forms.gle/1FFpjPvKxya1V4q1A", dots: "🌕", icon: "🦉", themeColor: "slate-500", recruitStart: "12월 22일 2026", recruitEnd: "1월 3일 2027", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.CERTIFICATE], prizeAmount: "", description: "(주)스타트런·중앙대 캠퍼스타운 AI 창업 해커톤. AI 전공 대학(원)생·예비 창업자·AI 기업 재직자 대상, 대상·최우수상·우수상 상장", fields: [Field.AI, Field.PM] },
    CHEONAN_AI_IDEA_CONTEST: { name: "2026 천안시 AI 기본사회를 위한 아이디어 경진대회", link: "https://walla.my/v/tl4z1eDix3EfJ11qyOrR", dots: "🌕", icon: "💡", themeColor: "slate-500", recruitStart: "12월 8일 2026", recruitEnd: "1월 2일 2027 23:59", activity: ["1월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "300만원", description: "한국기술교육대 앵커사업단 주최·주관 AI 아이디어 경진대회. 전국 대학(원)생 2~4인 팀, 총상금 300만원 상당", fields: [Field.AI, Field.PM] },
    NEBIUS_AI_BUILDER: { name: "Nebius AI Builder Hackathon", link: "https://nebiusaibuilderhackathon.devpost.com/", dots: "🌕🌕", icon: "☁️", themeColor: "slate-500", recruitStart: "12월 18일 2026", recruitEnd: "3월 12일 2027 05:00", activity: ["1월", "2월", "3월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "$50,000", mode: HackathonMode.ONLINE, description: "Nebius 주최 온라인 글로벌 AI 해커톤(Devpost, 영어). 한국 참가 가능, 한국 시각 3/12 05:00 마감, 총상금 5만 달러", fields: [Field.AI, Field.CLOUD] },
    OPEN_AGENTIC_WEB: { name: "Open Agentic Web Challenge", link: "https://cognizant-agenticweb.devpost.com/", dots: "🌕", icon: "🕸️", themeColor: "slate-500", recruitStart: "11월 11일 2026", recruitEnd: "1월 12일 2027 01:00", activity: ["12월", "1월"], eligibility: [Eligibility.UNIVERSITY, Eligibility.WORKER], prize: [HackathonPrize.PRIZE], prizeAmount: "$10,000", mode: HackathonMode.ONLINE, description: "Cognizant 주최 온라인 AI 에이전트 챌린지(Devpost, 영어). MIT NANDA·Mozilla·AWS 기술 참여, 한국 시각 1/12 01:00 마감, 총상금 1만 달러", fields: [Field.AI, Field.WEB] },
    MOBIS_ROBOTICS_CHALLENGE_2027: { name: "2027 MOBIS Robotics Challenge (현대모비스 로보틱스 경진대회)", link: "https://mobis-robotics-challenge.com/", dots: "🌕🌕🌕", icon: "🦾", themeColor: "slate-500", recruitStart: "11월 9일 2026", recruitEnd: "12월 4일 2026 17:00", activity: ["1월", "2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE, HackathonPrize.RECRUITMENT], prizeAmount: "4,500만원", mode: HackathonMode.HYBRID, description: "현대모비스 주최 로보틱스 경진대회. 국내 대학(원) 재학생 3인 팀 권장, 1월 온라인 교육 후 2월 집중 교육·본선, 1~3위 특별 전형, 총상금 4,500만원", fields: [Field.AI, Field.DEVELOPER] },
    GG_AUTONOMOUS_DRIVING_2027: { name: "2027 경기도 대학생 자율주행 경진대회", link: "https://ggzerocity.or.kr/?p=38&page=1&viewMode=view&reqIdx=202609211320453864", dots: "🌕", icon: "🚗", themeColor: "slate-500", recruitStart: "9월 21일 2026", recruitEnd: "10월 5일 2026 17:00", activity: ["10월", "11월", "12월", "1월", "2월"], eligibility: [Eligibility.UNIVERSITY], prize: [HackathonPrize.PRIZE], prizeAmount: "", mode: HackathonMode.OFFLINE, description: "경기도 주최, 차세대융합기술연구원·성균관대 주관 자율주행 경진대회. 경기도 소재 대학 학부생 1~5인 팀 20팀, 2/23 차세대융합기술연구원(수원)에서 대회", fields: [Field.AI, Field.DEVELOPER] },
};

// ── 리뷰 데이터 ──
const REVIEW_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSfms2odn-YeFNjFg2clwSWZeoxA3C_UwGYs5hnkEh4pybxjAA/viewform?usp=sharing&ouid=117181654823215253990";

const ReviewData = {};

function getReviews(clubName) {
    return ReviewData[clubName] || [];
}

// Firebase Analytics helper
function trackEvent(name, params) {
    if (typeof window._firebaseLogEvent === 'function') {
        window._firebaseLogEvent(name, params);
    }
}

function getEligibilityBadge(type) {
    if (type === Eligibility.UNIVERSITY) return `<span class="px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-300 text-xs w-fit">대학생</span>`;
    if (type === Eligibility.WORKER) return `<span class="px-2 py-0.5 rounded bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-300 text-xs w-fit">현직자</span>`;
    if (type === Eligibility.SINCHON) return `<span class="px-2 py-0.5 rounded bg-pink-100 dark:bg-pink-900/40 text-pink-600 dark:text-pink-300 text-xs w-fit">신촌지역대학생</span>`;
    return "";
}

function getCostBadge(cost) {
    if (cost === BootcampCost.FREE) return `<span class="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300 text-xs w-fit">무료</span>`;
    if (cost === BootcampCost.GOV_FUNDED) return `<span class="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 text-xs w-fit">국비지원</span>`;
    if (cost === BootcampCost.PAID) return `<span class="px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-300 text-xs w-fit">유료</span>`;
    return "";
}

function getPrizeBadge(prize) {
    if (prize === HackathonPrize.PRIZE) return `<span class="px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300 text-xs w-fit">상금</span>`;
    if (prize === HackathonPrize.RECRUITMENT) return `<span class="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 text-xs w-fit">채용우대</span>`;
    if (prize === HackathonPrize.RESEARCH) return `<span class="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 text-xs w-fit">연구지원</span>`;
    if (prize === HackathonPrize.CERTIFICATE) return `<span class="px-2 py-0.5 rounded bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-300 text-xs w-fit">수료증</span>`;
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

function renderHackathonTable(clubs) {
    const tbody = document.getElementById('club-list');
    if (!tbody) return;
    if (clubs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center py-12 text-slate-500">조건에 맞는 대회가 없습니다.</td></tr>`;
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
            <td class="px-3 py-3.5 align-top"><div>${name}</div><p class="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400 line-clamp-1">${getModeTag(club)}${club.description}</p></td>
            <td class="px-3 py-3.5 align-top text-sm tabular-nums whitespace-nowrap">${formatShortDate(club.recruitEnd, now)}</td>
            <td class="px-3 py-3.5 align-top text-sm text-right"><div class="flex flex-col items-end">${getHackathonPrizeHtml(club)}</div></td>
            <td class="px-3 py-3.5 align-top"><div class="flex flex-wrap gap-1">${getFieldTags(club)}</div></td>
        </tr>`;
    }).join('');
    decoratePastWinners(tbody, 'desktop');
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
        const Tag = 'a';
        const hrefAttr = getItemLinkAttrs(club);
        const prize = club.prizeAmount ? `<span class="font-semibold tabular-nums">${club.prizeAmount}</span>` : '';
        return `
        <${Tag} ${hrefAttr} class="flex gap-3 py-4 border-b border-slate-200 dark:border-slate-800 ${info.status === 'closed' ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            <span class="w-14 shrink-0 font-semibold tabular-nums text-sm pt-0.5 ${getDdayClass(info)}">${info.label}</span>
            <span class="min-w-0 flex-1">
                <span class="block font-semibold leading-snug">${club.name}</span>
                <span class="block mt-0.5 text-[13px] text-slate-500 dark:text-slate-400 line-clamp-1">${club.description}</span>
                <span class="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[13px]">
                    <span class="tabular-nums text-slate-600 dark:text-slate-300">마감 ${formatShortDate(club.recruitEnd, now)}</span>
                    ${club.mode ? `<span class="text-slate-600 dark:text-slate-300">${club.mode}</span>` : ''}
                    ${prize}
                    ${club.prize.map(p => getPrizeBadge(p)).join('')}
                    ${getFieldTags(club)}
                </span>
            </span>
        </${Tag}>`;
    }).join('');
    decoratePastWinners(container, 'mobile');
}

function renderHackathonSidebar() {
    const now = new Date();
    const all = Object.values(Hackathon);
    const withInfo = all.map(club => ({ club, info: getDdayInfo(club, now) }));
    const open = withInfo.filter(x => x.info.status === 'open');
    const upcoming = withInfo.filter(x => x.info.status === 'upcoming');

    const summary = document.getElementById('hackathon-summary');
    if (summary) summary.textContent = `접수 중 ${open.length} · 접수 예정 ${upcoming.length} · ${now.getMonth() + 1}월 ${now.getDate()}일 기준`;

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

function getBootcampCostHtml(club) {
    return `<div class="flex flex-wrap justify-end gap-1">${(club.cost || []).map(c => getCostBadge(c)).join('')}</div>`;
}

function renderBootcampTable(clubs) {
    const tbody = document.getElementById('club-list');
    if (!tbody) return;
    if (clubs.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center py-12 text-slate-500">조건에 맞는 부트캠프가 없습니다.</td></tr>`;
        return;
    }
    const now = new Date();
    tbody.innerHTML = clubs.map(club => {
        const info = getBootcampDdayInfo(club, now);
        const closed = info.status === 'closed';
        const name = `<a ${getItemLinkAttrs(club)} class="font-semibold text-[15px] leading-snug hover:underline underline-offset-4 after:absolute after:inset-0">${club.name}</a>`;
        return `
        <tr class="relative group hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors ${closed ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            <td class="px-3 py-3.5 align-top"><span class="font-semibold tabular-nums whitespace-nowrap ${getBootcampDdayClass(info)}">${info.label}</span></td>
            <td class="px-3 py-3.5 align-top"><div>${name}</div><p class="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400 line-clamp-1">${getBootcampActivityTag(club)}${club.description}</p></td>
            <td class="px-3 py-3.5 align-top text-sm tabular-nums whitespace-nowrap">${getBootcampEndText(club, now)}</td>
            <td class="px-3 py-3.5 align-top text-sm text-right">${getBootcampCostHtml(club)}</td>
            <td class="px-3 py-3.5 align-top"><div class="flex flex-wrap gap-1">${getFieldTags(club)}</div></td>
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
        const Tag = 'a';
        const hrefAttr = getItemLinkAttrs(club);
        const endText = getBootcampEndText(club, now);
        const hasEndDate = !!parseDate(club.recruitEnd || '');
        return `
        <${Tag} ${hrefAttr} class="flex gap-3 py-4 border-b border-slate-200 dark:border-slate-800 ${info.status === 'closed' ? 'opacity-60' : ''}" data-club-name="${escapeAttr(club.name)}">
            <span class="w-14 shrink-0 font-semibold tabular-nums text-sm pt-0.5 ${getBootcampDdayClass(info)}">${info.label}</span>
            <span class="min-w-0 flex-1">
                <span class="block font-semibold leading-snug">${club.name}</span>
                <span class="block mt-0.5 text-[13px] text-slate-500 dark:text-slate-400 line-clamp-1">${club.description}</span>
                <span class="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-[13px]">
                    ${hasEndDate ? `<span class="tabular-nums text-slate-600 dark:text-slate-300">마감 ${endText}</span>` : ''}
                    ${(club.cost || []).map(c => getCostBadge(c)).join('')}
                    ${getFieldTags(club)}
                </span>
            </span>
        </${Tag}>`;
    }).join('');
}

function renderBootcampSidebar() {
    const now = new Date();
    const withInfo = Object.values(Bootcamp).map(club => ({ club, info: getBootcampDdayInfo(club, now) }));
    const open = withInfo.filter(x => x.info.status === 'open');
    const upcoming = withInfo.filter(x => x.info.status === 'upcoming');

    const summary = document.getElementById('bootcamp-summary');
    if (summary) summary.textContent = `모집 중 ${open.length} · 모집 예정 ${upcoming.length} · ${now.getMonth() + 1}월 ${now.getDate()}일 기준`;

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
        week.innerHTML = note + soon.slice(0, 6).map(x => linkItem(x.club, x.info.label, getDdayClass(x.info))).join('');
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
    container.innerHTML = `<div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">${banners.map((b, i) => {
        const id = `${page}:${b.key}`;
        const ad = b.sponsored ? `<span class="absolute top-1.5 left-1.5 px-1 py-px rounded-sm bg-white/90 text-[10px] font-bold text-slate-700 tracking-wide">AD</span>` : '';
        return `
        <a href="${b.club.link}" target="_blank" rel="noopener${b.sponsored ? ' sponsored' : ''}" class="group relative block aspect-square overflow-hidden rounded bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-800" data-banner-id="${escapeAttr(id)}" data-banner-name="${escapeAttr(b.club.name)}" data-banner-slot="${i + 1}">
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

// 해커톤 표/카드가 그려진 뒤 "지난 수상작" 목록을 붙입니다.
function decoratePastWinners(container, view) {
    if (!container) return;
    if (view === 'desktop') {
        container.querySelectorAll('tr[data-club-name]').forEach(row => {
            const html = getPastWinnersHtml(row.dataset.clubName, 'mt-1.5');
            if (html && row.cells[1]) row.cells[1].insertAdjacentHTML('beforeend', html);
        });
    } else {
        container.querySelectorAll('[data-club-name]').forEach(card => {
            const html = getPastWinnersHtml(card.dataset.clubName, 'pl-[68px] pb-3 border-b border-slate-200 dark:border-slate-800');
            if (!html) return;
            card.classList.remove('border-b', 'py-4');
            card.classList.add('pt-4', 'pb-2');
            card.insertAdjacentHTML('afterend', html);
        });
    }
    bindPastWinnerClicks(container, view);
}

// ── 해커톤·대회 / 부트캠프 상세 패널 ──
// 목록에서 항목을 누르면 오른쪽에서 상세 패널이 열리고 주소가 /hackathon/키 또는 /bootcamp/키 로 바뀝니다.
// 그 주소로 바로 들어오면(검색 등) 목록 위에 패널이 열린 채로 보입니다.
// 항목별 페이지(hackathon/*.html, bootcamp/*.html)는 scripts/build-detail-pages.js 가 script.js 데이터로 만듭니다.
// 키 → 주소: SWIFT_CHALLENGE → /hackathon/swift-challenge (데이터의 키를 바꾸면 주소도 바뀌니 키는 되도록 그대로 두세요)
// 사진(선택): 항목에 images: ["공식 이미지 주소", ...] 를 넣으면 패널에 차례로 보입니다. banner.image 가 있으면 함께 씁니다.
//   공식 페이지에 있는 공식 이미지 주소만 넣습니다 (링커리어 같은 모음 사이트 이미지 금지).
// 통계: 패널을 열면 detail_open, '홈페이지로 가기'를 누르면 link_click(section: 'detail_panel'), 캘린더 추가는 calendar_add(calendar: google|apple|outlook_web|outlook_app)
const DETAIL_PAGES = {
    hackathon: { base: '/hackathon', label: '해커톤·대회', listTitle: '2027 해커톤·대회 일정 모음 | TECA', unit: '대회' },
    bootcamp: { base: '/bootcamp', label: '부트캠프', listTitle: '2026 부트캠프 추천 순위 비교 | TECA', unit: '부트캠프' },
};

function getDetailSource(page) {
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

function getItemImages(club) {
    const list = [...(club.images || [])];
    if (club.banner && club.banner.image) list.push(club.banner.image);
    return [...new Set(list.filter(Boolean))];
}

function getItemStatusInfo(page, club, now) {
    return page === 'hackathon' ? getDdayInfo(club, now) : getBootcampDdayInfo(club, now);
}

const DETAIL_STATUS_TEXT = {
    hackathon: { open: '접수 중', upcoming: '접수 예정', closed: '접수 마감', tbd: '일정 미정' },
    bootcamp: { open: '모집 중', upcoming: '모집 예정', closed: '모집 마감', tbd: '일정 미정' },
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
    const statusClass = info ? (page === 'hackathon' ? getDdayClass(info) : getBootcampDdayClass(info)) : '';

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
    } else {
        rows += row('비용', (club.cost || []).length ? `<div class="flex flex-wrap gap-1">${club.cost.map(c => getCostBadge(c)).join('')}</div>` : '');
        rows += row('교육 기간', activity);
    }
    rows += row('대상', eligibility ? `<div class="flex flex-wrap gap-1">${eligibility}</div>` : '');
    rows += row('분야', fields);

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

    let relatedHtml = '';
    if (now) {
        const related = getRelatedItems(page, key, now);
        if (related.length) {
            relatedHtml = `
        <section class="mt-6">
            <h3 class="text-[13px] font-semibold text-slate-500 dark:text-slate-400 mb-1">비슷한 ${conf.unit}</h3>
            <ul class="text-sm divide-y divide-slate-100 dark:divide-border-dark">${related.map(x => `
                <li><a ${getItemLinkAttrs(x.club)} data-detail-source="related" class="flex gap-3 justify-between py-2 hover:underline underline-offset-4"><span class="min-w-0">${escapeHtml(x.club.name)}</span><span class="shrink-0 tabular-nums font-semibold ${page === 'hackathon' ? getDdayClass(x.info) : getBootcampDdayClass(x.info)}">${x.info.label}</span></a></li>`).join('')}
            </ul>
        </section>`;
        }
    }

    const statusLine = info ? `<p class="flex items-center gap-2 text-[13px] font-semibold ${statusClass}"><span>${statusText}</span>${dday ? `<span class="tabular-nums">${dday}</span>` : ''}</p>` : '';

    const body = `
        <div class="px-5 sm:px-6 py-5">
            <div id="item-panel-status" class="min-h-[20px]">${statusLine}</div>
            <h1 id="item-panel-title" class="mt-1 text-xl font-bold leading-snug text-slate-900 dark:text-slate-100">${escapeHtml(club.name)}</h1>
            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">${escapeHtml(club.description || '')}</p>
            <dl class="mt-4 border-t border-slate-200 dark:border-border-dark">${rows}</dl>
            ${calendarHtml}
            ${imagesHtml}
            ${winnersHtml}
            ${relatedHtml}
            <p class="mt-6 text-xs leading-relaxed text-slate-400 dark:text-slate-500">일정과 조건은 바뀔 수 있어요. 지원 전에 공식 홈페이지 공지를 꼭 확인하세요.</p>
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
        <a href="${conf.base}" id="item-panel-back" class="text-[13px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">${conf.label} 목록</a>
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
    const listTitle = conf.listTitle;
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
        setUrl('replaceState', null, conf.base);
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

// 상세 페이지 <title>: 이름 + 마감일
function getItemPageTitle(page, club) {
    const end = parseDate(club.recruitEnd || '');
    const conf = DETAIL_PAGES[page];
    const deadline = end ? ` ${end.getFullYear()}년 ${end.getMonth() + 1}월 ${end.getDate()}일 마감` : (page === 'hackathon' ? ' 접수 일정' : ' 모집 일정');
    return `${club.name}${deadline} | ${conf.label} 일정 TECA`;
}

// 상세 페이지 meta description
function getItemPageDescription(page, club) {
    const s = parseDate(club.recruitStart || ''), e = parseDate(club.recruitEnd || '');
    const ymd = (d, withYear) => `${withYear ? `${d.getFullYear()}년 ` : ''}${d.getMonth() + 1}월 ${d.getDate()}일`;
    const period = s && e ? `${ymd(s, true)}~${ymd(e, e.getFullYear() !== s.getFullYear())}`
        : e ? `~${ymd(e, true)}` : getRecruitPeriodText(club);
    const head = `${club.name} ${page === 'hackathon' ? '접수' : '모집'} ${period}.`;
    const extra = page === 'hackathon'
        ? [club.prizeAmount ? `총상금 ${club.prizeAmount}` : '', club.mode || ''].filter(Boolean).join(' · ')
        : (club.cost || []).join('·');
    let text = `${head} ${club.description || ''}${extra ? ` (${extra})` : ''}`.replace(/\s+/g, ' ').trim();
    if (text.length > 160) text = text.slice(0, 157).replace(/\s+\S*$/, '') + '…';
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
        const nameContent = club.link ? `<a href="${club.link}" target="_blank" class="hover:underline decoration-2 underline-offset-4">${club.name}</a>` : club.name;
        const row = `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors group ${hasPanel ? 'cursor-pointer' : ''}" data-club-name="${club.name.replace(/"/g, '&quot;')}">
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

function renderMobileCards(clubs = getAllClubs()) {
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
        const Tag = club.link ? 'a' : 'div';
        const hrefAttr = club.link ? `href="${club.link}" target="_blank"` : '';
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
    if (window.isRecommendPage) return;
    // --- Filter Logic ---
    const activeFilters = {
        eligibility: new Set(),
        fields: new Set(),
        tiers: new Set(),
        months: new Set(),
        mode: new Set(),
        prizeSize: new Set()
    };
    let currentSortOrder = 'default';
    let hackathonStatus = 'all';

    function populateFilters() {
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
        const quarters = ['1~3월', '4~6월', '7~9월', '10~12월'];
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
            if (window.isHackathonPage && hackathonStatus !== 'all' && getRecruitStatus(club) !== hackathonStatus) return false;
            if (window.isBootcampPage && hackathonStatus !== 'all' && getBootcampStatus(club) !== hackathonStatus) return false;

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

            if (activeFilters.months.size > 0) {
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
    }

    const filterButton = document.getElementById('filter-button');
    const filterDropdown = document.getElementById('filter-dropdown');
    const resetFiltersButton = document.getElementById('reset-filters');
    const sortButton = document.getElementById('sort-button');
    const sortDropdown = document.getElementById('sort-dropdown');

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
            applyFilters();
            trackEvent('filter_apply', { filter_type: 'status', filter_value: hackathonStatus, action: 'add', page: getPageName() });
        });
    });

    // Initial render
    renderTable();
    renderMobileCards();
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
    }

    // Analytics: page_view
    const pageName = getPageName();
    const pageLabels = { it: 'IT 동아리', marketing: '마케팅/경영', bootcamp: '부트캠프', hackathon: '해커톤/대회' };
    trackEvent('page_view', {
        page: pageName,
        page_title: pageLabels[pageName] || pageName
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
                                    <span class="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 text-xs font-medium">${r.cohort}</span>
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
    if (window.isRecommendPage) return;

    const logo = document.querySelector('header img[alt="Logo"]');
    if (!logo) return;

    logo.style.cursor = 'pointer';

    logo.addEventListener('click', function () {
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
