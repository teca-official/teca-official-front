#!/usr/bin/env bash
# Instagram Business Discovery용 토큰을 GitHub Secrets에 저장하는 1회성 스크립트
#
# 사용법: bash scripts/setup-ig-token.sh
#   - Graph API 탐색기에서 발급 후 '액세스 토큰 연장'한 장기 사용자 토큰을 붙여넣으면
#   - 만료 없는 페이지 토큰과 Instagram 사용자 ID를 구해
#   - GitHub Secrets(IG_ACCESS_TOKEN, IG_USER_ID)에 저장합니다.
# 토큰은 화면에 출력되지 않습니다.
set -euo pipefail

API="https://graph.facebook.com/v27.0"
REPO="teca-official/teca-official-front"
PAGE_NAME="${PAGE_NAME:-Justsketch0 API}"

read -rsp "장기 사용자 토큰 붙여넣기 (입력은 보이지 않음): " USER_TOKEN || [ -n "${USER_TOKEN:-}" ]
echo

accounts=$(curl -fsS -G "$API/me/accounts" --data-urlencode "fields=id,name,access_token,instagram_business_account" --data-urlencode "access_token=$USER_TOKEN")

PAGE_TOKEN=$(printf '%s' "$accounts" | PAGE_NAME="$PAGE_NAME" node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
  const pages=JSON.parse(s).data||[];
  const p=pages.find(x=>x.name===process.env.PAGE_NAME)||pages.find(x=>x.instagram_business_account);
  if(!p){console.error("페이지를 찾지 못했습니다: "+pages.map(x=>x.name).join(", "));process.exit(1);}
  process.stdout.write(p.access_token);
});')
IG_USER_ID=$(printf '%s' "$accounts" | PAGE_NAME="$PAGE_NAME" node -e '
let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{
  const pages=JSON.parse(s).data||[];
  const p=pages.find(x=>x.name===process.env.PAGE_NAME)||pages.find(x=>x.instagram_business_account);
  if(!p||!p.instagram_business_account){console.error("페이지에 연결된 Instagram 계정이 없습니다.");process.exit(1);}
  process.stdout.write(p.instagram_business_account.id);
});')

# 페이지 토큰 만료 여부 확인 (expires_at 0 = 만료 없음)
expires=$(curl -fsS -G "$API/debug_token" --data-urlencode "input_token=$PAGE_TOKEN" --data-urlencode "access_token=$PAGE_TOKEN" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const d=JSON.parse(s).data||{};process.stdout.write(String(d.expires_at??"?"))})')

# Business Discovery 동작 확인 (DDD 계정 최근 게시물 1개)
check=$(curl -sS -G "$API/$IG_USER_ID" --data-urlencode "fields=business_discovery.username(dynamic_ddd){username,media.limit(1){timestamp}}" --data-urlencode "access_token=$PAGE_TOKEN")
echo "Business Discovery 테스트: $(printf '%s' "$check" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log(j.error?("실패 - "+j.error.message):("성공 - @"+j.business_discovery.username))})')"

printf '%s' "$PAGE_TOKEN" | gh secret set IG_ACCESS_TOKEN --repo "$REPO"
printf '%s' "$IG_USER_ID" | gh secret set IG_USER_ID --repo "$REPO"

echo "저장 완료: IG_USER_ID=$IG_USER_ID, 페이지 토큰 만료(expires_at)=$expires (0이면 만료 없음)"
