/* ===== MODO CARRERA 12.19 · NEGOCIACIÓN CON PROBABILIDADES (carrera y online) =====
   Un club ya no acepta siempre que la oferta llega al valor de mercado. Cuánto "vale para él" el jugador depende de:
   - su importancia en el plantel (figura / titular / suplente),
   - los años de contrato que le quedan,
   - la edad,
   - la situación económica del club (con deudas vende más barato; rico, más caro),
   - si la venta es a un rival directo (pide más).
   Con eso sale un precio de referencia (valor × factores) y la oferta se compara con él: r = oferta / referencia.
   P(aceptar) = 1 / (1 + e^(−(r − 1) / 0,07))  → r 0,90: 19 % · r 1,00: 50 % · r 1,10: 81 % · r 1,25: 97 %.
   Si no acepta: con r ≥ 0,75 contraoferta (pide la referencia + 2 a 10 %) el 70 % de las veces; si no, rechaza.
   En la última ronda no hay contraoferta. El azar sale de una semilla (jugador, temporada, ronda y monto): repetir la
   misma oferta da la misma respuesta (no sirve insistir). La misma fórmula está en SQL para el online
   (privado.decidir_ia en supabase/migrations/20261203120000_online_mercado.sql). */
(function (root) {
'use strict';
const R2 = v => Math.round(v * 100) / 100;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
const azar = s => (hash(s) % 1000003) / 1000003;
const F_IMP = { clave: 1.30, figura: 1.30, titular: 1.12, suplente: 0.95 };
function fAnos(a) { a = +a || 3; return a <= 1 ? 0.85 : a === 2 ? 0.95 : a === 3 ? 1 : a === 4 ? 1.06 : 1.12 }
function fEdad(e) { e = +e || 26; return e <= 21 ? 1.10 : e <= 27 ? 1 : e <= 30 ? 0.96 : 0.88 }
function fEco(b) { b = +b; if (!isFinite(b)) return 1; return b < 0 ? 0.88 : b < 5 ? 0.96 : b > 60 ? 1.08 : 1 }
/* precio de referencia del vendedor */
function referencia(o) { return Math.max(0.05, +o.valor || 0) * (F_IMP[o.imp] || 1) * fAnos(o.anos) * fEdad(o.edad) * fEco(o.eco) * (o.rival ? 1.15 : 1) }
const pAceptar = r => r >= 1.4 ? 0.99 : 1 / (1 + Math.exp(-(r - 1) / 0.07));
/* o: {valor, oferta, imp, anos, edad, eco, rival, ronda, rondas, semilla} → {t:'acepta'|'contra'|'rechaza', pide?, p, ref} */
function decidir(o) {
  const ref = referencia(o), r = (+o.oferta || 0) / ref, p = pAceptar(r), u = azar('a|' + (o.semilla || '') + '|' + (+o.oferta).toFixed(2) + '|' + (o.ronda || 1));
  const ultima = (o.ronda || 1) >= (o.rondas || 3);
  if (u < p) return { t: 'acepta', p, ref: R2(ref) };
  const u2 = azar('c|' + (o.semilla || '') + '|' + (o.ronda || 1));
  if (!ultima && r >= 0.75 && u2 < 0.7) return { t: 'contra', pide: R2(Math.max(+o.oferta * 1.02, ref * (1.02 + 0.08 * azar('p|' + (o.semilla || '') + '|' + (o.ronda || 1))))), p, ref: R2(ref) };
  return { t: 'rechaza', final: ultima || r < 0.55, p, ref: R2(ref), motivo: r < 0.75 ? 'La oferta está lejos de lo que vale para el club' : 'El club prefiere no venderlo por ahora' };
}
/* importancia de un jugador en su plantel: figura (top 3 por GRL), titular (top 11), suplente */
function importancia(jug, plantel) { const L = (plantel || []).map(x => +x.grl || +x.rating || 0).sort((a, b) => b - a); const g = +jug.grl || +jug.rating || 0;
  const pos = L.filter(x => x > g).length; return pos < 3 ? 'figura' : pos < 11 ? 'titular' : 'suplente' }
root.MCNegocio = { decidir, referencia, pAceptar, importancia, fAnos, fEdad, fEco, F_IMP, azar, hash };
})(typeof window !== 'undefined' ? window : globalThis);
