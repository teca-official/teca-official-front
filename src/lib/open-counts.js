// 지금 모집 중인 대회·부트캠프·동아리 수. 위쪽 메뉴의 "모집 중 N" 에 씁니다. 목록 위의 "접수 중 N"·"모집 중 N" 과 같은 기준입니다.
// 배포한 때 기준이고 매일 0시 무렵 다시 배포됩니다. 그사이에는 public/js/page.js 가 지금 기준으로 숫자를 바꿉니다.
import { loadSite } from "./site.js";

const { getOpenItems } = loadSite(["getOpenItems"]);

export const OPEN_COUNTS = { hackathon: getOpenItems("hackathon").length, bootcamp: getOpenItems("bootcamp").length, club: getOpenItems("club").length };
