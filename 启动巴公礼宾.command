#!/bin/bash
cd "$(dirname "$0")" || exit
guest=http://127.0.0.1:18352/
desk=http://127.0.0.1:18362/
if curl -fsS --max-time 1 "${guest}api/config" 2>/dev/null | grep -q '"version": "1.3"' &&
   curl -fsS --max-time 1 "$desk" 2>/dev/null | grep -q '巴公礼宾'; then
  open "$desk" "$guest"
elif curl -fsS --max-time 1 http://127.0.0.1:18332/api/config 2>/dev/null | grep -q '"topics"' &&
   curl -fsS --max-time 1 http://127.0.0.1:18342/ 2>/dev/null | grep -q '巴公礼宾'; then
  python3 -B server.py --join-local-desk --open
else
  python3 -B server.py --open
fi
