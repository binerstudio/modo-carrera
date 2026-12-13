#!/bin/bash
# Corre una lista de pruebas contra una copia congelada del árbol servida en otro puerto.
# uso: suite.sh <dir-copia> <puerto> <paralelo> <carpeta-salida> prueba[:args] ...
DIR="$1"; PUERTO="$2"; PAR="$3"; SAL="$4"; shift 4
mkdir -p "$SAL"; : > "$SAL/resumen.txt"
cd "$DIR" || exit 2
if ! curl -s -o /dev/null "http://localhost:$PUERTO/index.html"; then (setsid nohup python3 -m http.server "$PUERTO" >/dev/null 2>&1 &); sleep 1.5; fi
una() {
  local esp="$1" nom="${1%%:*}" args=""
  [[ "$esp" == *:* ]] && args="${esp#*:}"
  local url="http://localhost:$PUERTO/index.html" t0=$(date +%s)
  if [[ "$args" == "-" ]]; then timeout 2400 node "tests/$nom.mjs" > "$SAL/$nom.log" 2>&1
  else timeout 2400 node "tests/$nom.mjs" "$url" $args > "$SAL/$nom.log" 2>&1; fi
  local rc=$? t1=$(date +%s)
  echo "$nom rc=$rc $((t1-t0))s" >> "$SAL/resumen.txt"
}
export -f una; export SAL PUERTO
printf '%s\n' "$@" | xargs -P "$PAR" -I{} bash -c 'una "$@"' _ {}
echo FIN >> "$SAL/resumen.txt"
