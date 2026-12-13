H=/tmp/claude-0/s/798034065334/scratchpad/herramientas; C=/tmp/claude-0/s/798034065334/scratchpad/cap
for W in "1280 720" "390 844"; do set -- $W; echo "== $1"; node $H/cap.mjs $C/nt-m.png $1 $2 $H/nt-medir.js --json --url="http://localhost:8080/diseno/index.html?s=noticias&estatico" > $C/m.json; node $H/cap.mjs $C/nt-j.png $1 $2 $H/nt-medir.js --json > $C/j.json; python3 -c "
import json
def l(p):
  t=open(p).read(); return json.loads(t[t.index('{'):t.rindex('}')+1])
m=l('$C/m.json'); j=l('$C/j.json')
for k in m:
  a,b=m[k],j.get(k)
  if a!=b: print(k.ljust(6),a,'|',b)
"; done
