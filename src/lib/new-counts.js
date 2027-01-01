// 최근 7일 안에 추가된 대회·부트캠프 수. 위쪽 메뉴의 "이번 주 +N" 에 씁니다.
// 배포한 날 기준이고 매일 0시 무렵 다시 배포됩니다. 그사이에는 public/js/page.js 가 오늘 기준으로 숫자를 바꿉니다.
import { loadSite } from "./site.js";

const { getNewItems } = loadSite(["getNewItems"]);

export const NEW_COUNTS = { hackathon: getNewItems("hackathon").length, bootcamp: getNewItems("bootcamp").length };
