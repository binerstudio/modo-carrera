#!/bin/sh
# Copia al servidor (función liga-online) los motores del juego que usa para simular. Correr después de cambiarlos.
# La prueba tests/online-nucleo.mjs avisa si las copias quedaron distintas de los originales.
set -e
cd "$(dirname "$0")/.."
D=supabase/functions/liga-online/juego
cp js/motor/atributos.js js/motor/motor-v2.js js/motor/motor-v3.js js/competiciones/formatos.js "$D/"
echo "copiados a $D"
