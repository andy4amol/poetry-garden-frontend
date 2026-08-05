#!/bin/bash
# verify-frontend.sh
# End-to-end frontend smoke test against the deployed Pages + Worker.
#
# Usage:
#   bash scripts/verify-frontend.sh [PAGES_URL] [API_URL]
#
# Defaults match the latest prod URLs (update after each redeploy).

set -o pipefail

PAGES_URL="${1:-https://6cc8708d.poetry-garden-9wq.pages.dev}"
API_URL="${2:-https://poetry-garden-api.luyanzhou2023.workers.dev}"

PASS=0
FAIL=0

report() {
  local label="$1"; shift
  local result="$1"; shift
  if [ "$result" = "1" ]; then
    echo "  PASS  $label"
    PASS=$((PASS + 1))
  else
    echo "  FAIL  $label"
    FAIL=$((FAIL + 1))
  fi
}

http_2xx() {
  local code="$1"
  [ "$code" -ge 200 ] && [ "$code" -lt 400 ] && echo 1 || echo 0
}

echo "============================================================"
echo " Frontend E2E verification"
echo " PAGES_URL=${PAGES_URL}"
echo " API_URL=${API_URL}"
echo "============================================================"
echo

echo "## Tier 1 — basic liveness"
HOME_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$PAGES_URL/")
report "home returns 2xx" "$(http_2xx "$HOME_CODE")"
report "api health 200"  "$(http_2xx "$(curl -s -o /dev/null -w '%{http_code}' "$API_URL/api/health")")"

echo
echo "## Tier 2 — SSR rendered real catalog data"
HOME_HTML=$(curl -s "$PAGES_URL/")
HOME_WORKS=$(curl -s "$API_URL/api/works?page=1&page_size=1" | python3 -c "import sys, json
try:
    print(json.load(sys.stdin)['data']['total'])
except Exception:
    print(0)" 2>/dev/null)
echo "  (worker reports total=$HOME_WORKS works on /api/works)"

report "home HTML contains 诗词 or CHINESE POETRY" \
  "$(echo "$HOME_HTML" | grep -qE '诗词|CHINESE' && echo 1 || echo 0)"
report "home HTML contains at least one real author/dynasty" \
  "$(echo "$HOME_HTML" | grep -qE '李白|杜甫|唐|宋|全唐诗' && echo 1 || echo 0)"
report "home HTML has '今日推荐' / featured section" \
  "$(echo "$HOME_HTML" | grep -qE '今日推荐|TODAY|featured' && echo 1 || echo 0)"

echo
echo "## Tier 2 — list + detail URLs compose"
LIST_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$PAGES_URL/poems")
DETAIL_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$PAGES_URL/poems/08c1efbb-6674-4a66-bfeb-1312d040aae6")
report "/poems returns 2xx"        "$(http_2xx "$LIST_CODE")"
report "/poems/<id> returns 2xx"   "$(http_2xx "$DETAIL_CODE")"

echo
echo "## Tier 3 — compact endpoint round-trip from production"
COMPACT_BODY=$(curl -s "$API_URL/api/compact/works?page=1&page_size=1")
COMPACT_OK=$(echo "$COMPACT_BODY" | python3 -c "import sys, json
try:
    d = json.load(sys.stdin)
    if d.get('success') and d.get('data', {}).get('total', 0) > 100000:
        print(1)
    else:
        print(0)
except Exception:
    print(0)" 2>/dev/null)
report "compact endpoint returns total>100000 (/api/compact/works)" "$COMPACT_OK"

echo
echo "## Tier 4 — edge cache headers (compact endpoint)"
CACHE_LINE=$(curl -sI -o /dev/null -D - "$API_URL/api/compact/works?page=1&page_size=3" | grep -i 'cache-control' | head -1)
echo "  $CACHE_LINE"
report "Cache-Control has s-maxage on /api/compact/works" \
  "$(echo "$CACHE_LINE" | grep -q 's-maxage' && echo 1 || echo 0)"

echo
echo "============================================================"
echo " PASS=$PASS  FAIL=$FAIL"
echo "============================================================"

[ "$FAIL" -eq 0 ] && exit 0 || exit 1
