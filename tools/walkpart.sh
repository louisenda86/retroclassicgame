# every room of one tape, in four parts at once: tools/walkpart.sh <tape> <who>
for i in 0 1 2 3; do timeout 110 node tools/walk.mjs $1 ${2:-0} all part$i > ./wp$1_$i.txt & done; wait; cat ./wp$1_[0-3].txt
