/* el motor del juego espera 'window' (en Deno y en Node no existe): se usa el objeto global */
globalThis.window = globalThis.window || globalThis;
