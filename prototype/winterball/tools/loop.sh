#!/bin/bash
# Test loop: loop.sh <first pass> <last pass> <variant...>   e.g. caffeinate -i ./loop.sh 6 8 closehard
# One game per variant and pass, archived in playtest/vary-<pass>-<variant>; finished ones are skipped. Needs node and a logged-in `claude`.
# Plays from a copy frozen at the start, so the repo can be edited meanwhile. Waits when the usage limit is reached.
# Stops before the next game when the file $WORK/STOPLOOP exists.
REPO=$(cd "$(dirname "$0")/../../.." && pwd); WORK=${WORK:-${TMPDIR:-/tmp}/winterball-loop}; V=37; F=$WORK/frozen-$$; A=$1; B=$2; shift 2; ALL=("$@"); N=${#ALL[@]}
mkdir -p "$F/prototype/winterball" "$F/design"; cp "$REPO"/prototype/winterball/{variants,engine-$V,sheets-$V,room-$V,tempers}.js "$F/prototype/winterball/"; cp "$REPO"/design/*-winter-ball-$V-public-rules.md "$F/design/"; CAST=$REPO/prototype/winterball/tools/cast.json
answers() { (cd "$(mktemp -d)" && echo 'Reply with the word ok.' | claude -p --model opus --setting-sources "" --tools "" 2>/dev/null | grep -qi '^ok'); }
healthy() { node -e 'const t=require("fs").readFileSync(process.argv[1],"utf8"),m=t.match(/\{"calls".*\}/);if(!m)process.exit(1);const j=JSON.parse(m[0]);console.log(process.argv[2],"late",j.late.length,"failed",j.failed,"of",j.calls,"blocked",j.blocked.length,"min",j.minutes);process.exit(j.late.length>2||j.failed>j.calls*0.15||j.blocked.length>30?1:0)' "$1" "$2"; }
for p in $(seq $A $B); do for i in $(seq 0 $((N-1))); do
  v=${ALL[$(((i+p-1)%N))]}; P=$REPO/playtest/vary-$p-$v; [ -e "$P" ] && continue; try=0
  while :; do
    [ -e "$WORK/STOPLOOP" ] && { echo stopped; exit 0; }
    w=0; until answers; do w=$((w+1)); [ $w -gt 40 ] && { echo "no answer for a long time, stopping"; exit 1; }; [ $w = 1 ] && echo "waiting $(date +%H:%M)"; sleep 600; done
    T=$WORK/vary-$p-$v; [ -e "$T" ] && mv "$T" "$WORK/aborted-$p-$v-$(date +%s)"; mkdir -p "$T"; cp "$CAST" "$T/"; r=$(node "$F/prototype/winterball/variants.js" $v "$T/copy") || exit 1
    node "$T/copy/prototype/winterball/room-$V.js" "$T/game" "$T/cast.json" $r > "$T/log.txt" 2>&1
    healthy "$T/log.txt" $p-$v && break; try=$((try+1)); echo "$p-$v not healthy"; [ $try -ge 3 ] && exit 1
  done
  cp -R "$T/game" "$P"; rmdir "$P/table" 2>/dev/null; cp "$T/cast.json" "$T/log.txt" "$T/copy/variant.json" "$P/"; for f in room engine sheets; do cp "$T/copy/prototype/winterball/$f-$V.js" "$P/$f-as-played.js"; done; cp "$T"/copy/design/*.md "$P/rules-as-played.md"
  grep -E '^- \*\*The .* rules?\.' "$T/log.txt"
done; done
echo "passes $A to $B finished"
