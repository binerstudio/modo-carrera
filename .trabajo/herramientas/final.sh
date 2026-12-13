#!/bin/bash
# pasada final única: pruebas largas en paralelo 3 y después, con la máquina libre, las sensibles al reloj
S=/tmp/claude-0/s/798034065334/scratchpad; D=/tmp/claude-0/s/798034065334/scratchpad/snap/final1
cd $D
bash $S/herramientas/suite.sh $D 8090 3 $S/suite2 v3juego v3marcador temporadas:3 ficha:400 rotacion mercado divisiones:3 "eventos:30 10" etapa6 integracion online-sin-cuenta rediseno zona-torneo cuenta ligas escritorio partido-igual etapa-a:5 etapa-b etapa-c etapa-d federacion ascensos logo actualizacion-sw:- online-nucleo:-
cd $D
sec() { local n=$1; shift; local t0=$(date +%s); timeout 1800 node tests/$n.mjs http://localhost:8090/index.html "$@" > $S/suite2/$n.log 2>&1; echo "$n rc=$? $(( $(date +%s)-t0 ))s" >> $S/suite2/resumen.txt; }
sec noche --resto-todos
sec movimiento
sec carga-movil 9000 5350
mkdir -p $S/srvroot && ln -sfn $D/_base $S/srvroot/app
(cd $S/srvroot && (setsid nohup python3 -m http.server 8091 >/dev/null 2>&1 &)); sleep 2
timeout 1500 node tests/actualizacion.mjs http://localhost:8091/app/index.html $S/srvroot/app $D/_base $D 12.2.2 > $S/suite2/actualizacion-base.log 2>&1; echo "actualizacion-base rc=$?" >> $S/suite2/resumen.txt
timeout 1500 node tests/actualizacion.mjs http://localhost:8091/app/index.html $S/srvroot/app $D/_actual $D actual > $S/suite2/actualizacion-actual.log 2>&1; echo "actualizacion-actual rc=$?" >> $S/suite2/resumen.txt
echo FIN2 >> $S/suite2/resumen.txt
