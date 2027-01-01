// 공식 이미지를 먼저 보여 주고, 오류가 나거나 제때 안 뜨면 우리 사이트에 저장해 둔 사본(public/item-images/)으로 바꿉니다.
// 사본 목록은 stored-images.js 이고 scripts/store-images.js 가 만듭니다. 사본이 없는 이미지는 못 불러오면 전처럼 빠집니다.

const IMAGE_WAIT_MS = 3000; // 화면에 들어온 뒤 이만큼 기다려도 다 안 뜨면 사본으로
const IMAGE_FALLBACK_STORAGE_KEY = 'teca:image-fallback'; // { 공식 주소: 사본으로 바꾼 시각 }
const IMAGE_FALLBACK_DAYS = 7; // 이 기간에는 다시 들어왔을 때 기다리지 않고 사본을 바로 보여 줍니다

function readImageFallbacks() {
    try {
        const saved = JSON.parse(localStorage.getItem(IMAGE_FALLBACK_STORAGE_KEY)) || {};
        const since = Date.now() - IMAGE_FALLBACK_DAYS * 24 * 60 * 60 * 1000;
        return Object.fromEntries(Object.entries(saved).filter(([, at]) => at > since));
    } catch (e) { return {}; } // 미리 만드는 화면이거나 저장이 막힌 브라우저
}

function rememberImageFallback(url) {
    try { localStorage.setItem(IMAGE_FALLBACK_STORAGE_KEY, JSON.stringify({ ...readImageFallbacks(), [url]: Date.now() })); } catch (e) { /* 다음에도 기다렸다가 바꿈 */ }
}

// 공식 이미지를 넣는 <img> 의 주소와 대체 방법. withSize: 사진이 뜨기 전에도 자리를 잡아 두게 크기를 같이 적음
function getOfficialImageAttrs(url, { withSize = false } = {}) {
    const stored = getStoredImage(url);
    const common = 'loading="lazy" decoding="async" referrerpolicy="no-referrer"';
    if (!stored) return `src="${escapeAttr(url)}" ${common} onerror="this.remove()"`;
    const size = withSize ? ` width="${stored.width}" height="${stored.height}"` : '';
    if (readImageFallbacks()[url]) return `src="${stored.src}"${size} ${common} onerror="this.remove()"`;
    return `src="${escapeAttr(url)}"${size} ${common} data-stored-src="${stored.src}" onerror="window.showStoredImage && showStoredImage(this)"`;
}

const isImageLoaded = img => img.complete && img.naturalWidth > 0;
const isImageBroken = img => img.complete && img.naturalWidth === 0;

// 사본을 다 받은 뒤에 한 번만 바꿉니다. 주소를 바꾸면 공식 이미지는 더 받지 않으므로 나중에 떠도 깜빡이지 않습니다
function showStoredImage(img) {
    const src = img.dataset.storedSrc;
    if (!src) return;
    delete img.dataset.storedSrc;
    const official = img.getAttribute('src');
    if (isImageBroken(img)) img.style.visibility = 'hidden'; // 사본이 올 때까지 깨진 표시를 가림
    const copy = new Image();
    copy.onload = () => {
        if (isImageLoaded(img)) return; // 사본을 받는 사이에 공식 이미지가 떴으면 그대로 둠
        img.onerror = () => img.remove();
        img.loading = 'eager';
        img.src = src;
        img.style.visibility = '';
        rememberImageFallback(official);
    };
    copy.onerror = () => {
        if (isImageBroken(img)) img.remove();
        else img.onerror = () => img.remove();
    };
    copy.src = src;
}

// 새로 그린 칸의 이미지를 지켜봅니다. lazy 이미지는 화면에 가까워져야 받기 시작하므로, 화면에 들어온 때부터 시간을 잽니다
function watchOfficialImages(root) {
    const startTimer = img => setTimeout(() => { if (img.isConnected && !isImageLoaded(img)) showStoredImage(img); }, IMAGE_WAIT_MS);
    const images = root.querySelectorAll('img[data-stored-src]');
    if (!('IntersectionObserver' in window)) { images.forEach(startTimer); return; }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        startTimer(entry.target);
    }));
    images.forEach(img => observer.observe(img));
}
