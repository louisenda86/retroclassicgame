# every trip through every room of every tape: tools/walkall.sh <who> <outdir> [cores]
seq 0 9 | while read k; do for i in 0 1 2 3; do echo "$k $1 all part$i"; done; done | xargs -P ${3:-3} -L 1 sh -c 'timeout 300 node tools/walk.mjs $0 $1 $2 $3 > '$2'/w$0_$3.txt 2>&1'
