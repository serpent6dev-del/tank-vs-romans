#!/bin/sh
# All battles and skills, twelve processes at a time. Usage: [PART=2] sh test/all.sh "0 0.4 0.9" [seed] [density] [slow] [ff | hard]
cd "$(dirname "$0")/.."
[ "$PART" = 2 ] && L="acre tripoli antioch safed mansura forbie nile camp hattin jerus" || L="zama pydna silarus alesia watling graupius sarmi emesa argent vesuvius"
for b in $L; do for k in ${1:-0 0.4 0.9}; do echo "$b $k ${2:-7} ${3:-1} ${4:-1} ${5:--}"; done; done | xargs -P 12 -L 1 timeout 60 node test/bot.js | sort -s -k1,3
