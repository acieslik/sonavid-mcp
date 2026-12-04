#!/usr/bin/env bash
# Talk to the SonaVid MCP server with nothing but curl and jq.
#
#   export SONAVID_API_KEY=sv_live_...
#   ./mcp.sh tools                 # list the 18 tools
#   ./mcp.sh account               # plan, credits, queue
#   ./mcp.sh call get_job '{"jobId":"…"}'   # any tool, any arguments
set -euo pipefail

MCP_URL="${SONAVID_MCP_URL:-https://sonavid.com/mcp}"
NO_ARGS='{}'
: "${SONAVID_API_KEY:?Set SONAVID_API_KEY to an sv_live_ key from https://sonavid.com/app/profile}"

# One JSON-RPC request. The server is stateless: no initialize or session id needed.
rpc() {
  local method=$1 params=${2:-null} body status
  body=$(curl -sS -w '\n%{http_code}' -X POST "$MCP_URL" \
    -H @<(printf 'Authorization: Bearer %s\n' "$SONAVID_API_KEY") \
    -H "Content-Type: application/json" \
    -H "Accept: application/json, text/event-stream" \
    -d "$(jq -nc --arg m "$method" --argjson p "$params" \
      '{jsonrpc:"2.0",id:1,method:$m} + (if $p == null then {} else {params:$p} end)')")
  status=${body##*$'\n'}
  body=${body%$'\n'*}
  if [[ $status != 200 ]]; then
    if jq -e . >/dev/null 2>&1 <<<"$body"; then
      jq -r --arg s "$status" \
        '"\(.code // "HTTP_\($s)"): \((.error | strings) // .error.message // "request failed")"' \
        <<<"$body" >&2
    else
      echo "HTTP_$status: unexpected non-JSON response from $MCP_URL" >&2
    fi
    exit 1
  fi
  jq -e 'has("error") | not' >/dev/null <<<"$body" || {
    jq -r '.error.message' <<<"$body" >&2
    exit 1
  }
  printf '%s\n' "$body"
}

# A tools/call; prints the text answer, exits 1 on a tool error.
call() {
  local result
  result=$(rpc tools/call "$(jq -nc --arg n "$1" --argjson a "${2:-$NO_ARGS}" '{name:$n,arguments:$a}')")
  jq -r '.result.content[0].text' <<<"$result"
  jq -e '.result.isError != true' >/dev/null <<<"$result"
}

case "${1:-tools}" in
  tools) rpc tools/list | jq -r '.result.tools[] | "\(.name)\t\(.title // "")"' | column -t -s $'\t' ;;
  account) call get_account ;;
  call) call "${2:?tool name}" "${3:-$NO_ARGS}" ;;
  *) echo "usage: $0 [tools|account|call <tool> [json-args]]" >&2; exit 2 ;;
esac
