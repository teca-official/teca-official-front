// 저장소 맨 위의 script.js(데이터)를 /script.js 로 내보냅니다. 데이터 파일은 등록 폼과 일정 갱신이 고치므로 옮기지 않습니다.
import { readDataSource } from "../lib/site.js";

export const GET = () => new Response(readDataSource(), { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
