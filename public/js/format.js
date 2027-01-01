// 날짜와 글자 다루기. 화면이나 데이터에 기대지 않는 함수만 둡니다.

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

function parseDate(str) {
    const parts = str.match(/(\d+)월 (\d+)일 (\d+)/);
    if (!parts) return null;
    return new Date(parts[3], parts[1] - 1, parts[2]);
}

function parseMonthDay(str) {
    const parts = str.match(/(\d+)월\s*(\d+)일/);
    if (!parts) return null;
    return { month: parseInt(parts[1]), day: parseInt(parts[2]) };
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

// "1월 4일 2027 10:00" → { date: "1.04 (월)", time: "10:00" }. 올해가 아닌 지난 날짜는 연도를 붙이고, 23:59는 시간을 뺍니다.
function getShortDateParts(str, now = new Date()) {
    const d = parseDate(str || '');
    if (!d) return { date: str || '', time: '' };
    const t = (str.match(/(\d{1,2}:\d{2})\s*$/) || [])[1];
    const isPast = d < startOfDay(now);
    const year = isPast && d.getFullYear() !== now.getFullYear() ? `${d.getFullYear()}.` : '';
    return {
        date: `${year}${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')} (${WEEKDAYS_KO[d.getDay()]})`,
        time: t && t !== '23:59' ? t : ''
    };
}

// 위 두 조각을 한 줄로: "1.04 (월) 10:00"
function formatShortDate(str, now = new Date()) {
    const { date, time } = getShortDateParts(str, now);
    return time ? `${date} ${time}` : date;
}

// "1월 17일 2027 18:00" → "2027년 1월 17일 (일) 18:00". 날짜가 아니면 원문 그대로
function formatFullDate(str) {
    const d = parseDate(str || '');
    if (!d) return str || '';
    const t = (str.match(/(\d{1,2}:\d{2})\s*$/) || [])[1];
    const time = t && t !== '23:59' ? ` ${t}` : '';
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS_KO[d.getDay()]})${time}`;
}

function getKstDayNumber(date = new Date()) {
    const kst = new Date(date.getTime() + 9 * 3600 * 1000);
    return Math.floor(Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()) / 86400000);
}

function escapeAttr(str) {
    return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
