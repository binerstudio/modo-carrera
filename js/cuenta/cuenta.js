/* ===== MODO CARRERA 12.17 · PANTALLAS DE CUENTA (referencias 1 a 8) =====
   Se abren desde el ícono de persona del inicio (sin sesión: Iniciar sesión / Crear cuenta; con sesión: Mi cuenta) y
   el engranaje abre Ajustes. Conectado a la etapa 7 (js/online/nube.js → Supabase con la clave pública; RLS en todo).
   Sin cuenta y sin internet el juego sigue igual: Ajustes, Estadísticas y Logros funcionan con los datos del dispositivo.
   Todo el dibujo (fondos, luces de estadio, laureles, íconos y escudos de logros) es CSS y SVG: sin imágenes. */
(function () {
'use strict';
const N = () => window.MCNube, D = () => window.MCDatos;
const LS = window.localStorage;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const J = (k, d) => { try { const v = JSON.parse(LS.getItem(k)); return v == null ? d : v } catch (e) { return d } };
const W = (k, v) => { try { LS.setItem(k, JSON.stringify(v)); return true } catch (e) { return false } };
const badge = (c, s) => { try { return window.clubBadge ? clubBadge(c, s) : '' } catch (e) { return '' } };
const ses = () => { try { return N() && N().sesion() } catch (e) { return null } };
const fecha = (t, hora) => { if (!t) return '—'; const d = new Date(t); if (isNaN(d)) return '—'; const hoy = new Date(), ay = new Date(Date.now() - 864e5);
  const hh = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  if (hora && d.toDateString() === hoy.toDateString()) return 'Hoy, ' + hh; if (hora && d.toDateString() === ay.toDateString()) return 'Ayer, ' + hh;
  return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: hora ? undefined : 'numeric' }).replace('.', '').replace(/^(\d+) (\w)/, (m, a, b) => a + ' ' + b.toUpperCase()) + (hora ? ', ' + hh : '') };
const toast = t => { const d = document.createElement('div'); d.className = 'ctoast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2800) };   // en el body: no lo borra el redibujo
const version = () => { try { return (window.MCStore && MCStore.APP_VERSION) || window.APP_VERSION || '' } catch (e) { return '' } };

/* ---------- íconos (SVG de línea y dorados) ---------- */
const sv = (p, vb) => `<svg viewBox="${vb || '0 0 24 24'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ORO = id => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#f3c84b"/><stop offset="1" stop-color="#a8740c"/></linearGradient></defs>`;
const IC = {
  atras: sv('<path d="M15 4l-8 8 8 8"/>'), der: sv('<path d="M9 5l7 7-7 7"/>'), abajo: sv('<path d="M6 9l6 6 6-6"/>'),
  persona: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2" fill="currentColor"/><path d="M3.5 21c0-4.6 3.8-7.6 8.5-7.6s8.5 3 8.5 7.6z" fill="currentColor"/></svg>',
  personaMas: sv('<circle cx="10" cy="8" r="4"/><path d="M2.5 21c0-4.2 3.4-7 7.5-7 1.6 0 3 .4 4.2 1.1M18 14v6M15 17h6"/>'),
  mail: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>'), candado: sv('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>'),
  ojo: sv('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'), ojoNo: sv('<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>'),
  entrar: sv('<path d="M10 4H6a2 2 0 00-2 2v12a2 2 0 002 2h4M14 8l4 4-4 4M18 12H8"/>'), salir: sv('<path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4M10 8l-4 4 4 4M6 12h10"/>'),
  nube: sv('<path d="M7 18a5 5 0 01-.6-9.96A6 6 0 0118 9a4.5 4.5 0 01-.5 9z"/>'), nubeSube: sv('<path d="M7 18a5 5 0 01-.6-9.96A6 6 0 0118 9a4.5 4.5 0 01-.5 9H15"/><path d="M12 20v-8M9 15l3-3 3 3"/>'),
  nubeBaja: sv('<path d="M7 17a5 5 0 01-.6-9.96A6 6 0 0118 8a4.5 4.5 0 01-.5 9"/><path d="M12 11v9M9 17l3 3 3-3"/>'), nubeOk: sv('<path d="M7 18a5 5 0 01-.6-9.96A6 6 0 0118 9a4.5 4.5 0 01-.5 9z"/><path d="M9 13.5l2 2 4-4"/>'),
  gente: sv('<circle cx="12" cy="7.5" r="3"/><circle cx="5" cy="9" r="2.4"/><circle cx="19" cy="9" r="2.4"/><path d="M6.5 19c0-3.2 2.4-5.4 5.5-5.4s5.5 2.2 5.5 5.4M1.5 17.5c0-2.2 1.4-3.8 3.5-3.8M22.5 17.5c0-2.2-1.4-3.8-3.5-3.8"/>'),
  copa: sv('<path d="M7 3.5h10v5a5 5 0 01-10 0zM7 5.5H4c0 3 1.6 5 4 5.3M17 5.5h3c0 3-1.6 5-4 5.3M12 13.5v3.5M8 20.5h8M9.5 17h5v3.5h-5z"/>'),
  corona: sv('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'), barras: sv('<path d="M5 20v-6M10 20V9M15 20v-8M20 20V4"/>'), engr: sv('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8l1.6 2.3 2.7-.7.7 2.7 2.6 1.1-.9 2.6 1.6 2.3-2.3 1.6.3 2.8-2.8.2-1.2 2.5-2.5-1.3-2.5 1.3-1.2-2.5-2.8-.2.3-2.8-2.3-1.6 1.6-2.3-.9-2.6 2.6-1.1.7-2.7 2.7.7z"/>'),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'), lapiz: sv('<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/>'), escudo: sv('<path d="M12 3l8 3v6c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>'),
  joy: sv('<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4M15.5 11.5h.01M17.5 13.5h.01"/>'), monitor: sv('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'),
  sliders: sv('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.3"/><circle cx="9" cy="17" r="2.3"/><path d="M4 12h3M11 12h9"/><circle cx="9" cy="12" r="2.3"/>'),
  tactica: sv('<path d="M4 5l3 3M7 5L4 8M17 17l3 3M17 20l3-3"/><circle cx="6" cy="18" r="2.2"/><path d="M8 16.5c4-1 7-4.5 8.5-9.5M14 7.5l2.5-.5.5 2.5"/>'),
  pincel: sv('<path d="M20 4l-9 9M9 13c-2 0-4 1.5-4 4 0 1.5-1 2.5-2 3 3 1 7 0 8-3"/>'), paleta: sv('<path d="M12 3a9 9 0 100 18c1.4 0 1.8-1.2 1.2-2.3-.7-1.2.1-2.7 1.6-2.7H17a4 4 0 004-4c0-5-4-9-9-9z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
  sol: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'), aa: '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="1" y="18" font-size="15" font-weight="700" fill="currentColor" font-family="Arial">Aa</text></svg>',
  parlante: sv('<path d="M4 9h4l5-4v14l-5-4H4zM16.5 9a4 4 0 010 6M19 6.5a7.5 7.5 0 010 11"/>'), nota: sv('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  globo: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'), pin: sv('<path d="M12 21s-7-6.3-7-11.5a7 7 0 0114 0C19 14.7 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  doc: sv('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'), libro: sv('<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z"/><path d="M12 6v14"/>'),
  pregunta: sv('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17v.2"/>'), estrella: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" fill="currentColor"/></svg>',
  estrellaL: sv('<path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z"/>'), reloj: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), capas: sv('<path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>'),
  grilla: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5" fill="currentColor"/><rect x="13" y="3" width="8" height="8" rx="1.5" fill="currentColor"/><rect x="3" y="13" width="8" height="8" rx="1.5" fill="currentColor"/><rect x="13" y="13" width="8" height="8" rx="1.5" fill="currentColor"/></svg>',
  cal: sv('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 17h2M11 17h2"/>'), curva: sv('<path d="M3 17l5-5 4 3 8-8M15 7h5v5"/>'),
  medalla: sv('<circle cx="12" cy="15" r="5"/><path d="M8.5 3h7l-1.5 7.5M8.5 3L10 10.5"/><path d="M12 12.8l.8 1.6 1.7.3-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.3z" fill="currentColor"/>'),
  dobles: sv('<path d="M4 12h16M10 6l-6 6 6 6"/>'), puntos: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg>',
  disp: sv('<rect x="2.5" y="6" width="6" height="12" rx="1.2"/><rect x="10.5" y="4" width="11" height="9" rx="1"/><path d="M14 17h4M16 13v4"/>'), sinc: sv('<path d="M20 7a8 8 0 00-14-1.5M4 17a8 8 0 0014 1.5M20 3v4h-4M4 21v-4h4"/>'),
  mano: sv('<path d="M2 11l4-4 4 2 3-2 4 1 5 4-5 5-3-1-2 2-3-1-2 1-2-2-2 1-1-3z"/>'), rayo: sv('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'), check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), tacho: sv('<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14"/>'),
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 01-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4"/><path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0012 22z" fill="#34A853"/><path d="M6.4 14a6 6 0 010-3.9V7.4H3.1a10 10 0 000 9.1z" fill="#FBBC05"/><path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 003.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" fill="#EA4335"/></svg>',
  apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7a4.6 4.6 0 00-3.6-1.9c-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.3-.9a4.9 4.9 0 00-4.1 2.5c-1.8 3-.5 7.6 1.3 10.1.9 1.2 1.9 2.6 3.2 2.5 1.3 0 1.8-.8 3.3-.8s2 .8 3.3.8c1.4 0 2.3-1.2 3.1-2.5a10.6 10.6 0 001.4-2.9 4.4 4.4 0 01-3-4.1zM14 5.4a4.4 4.4 0 001-3.2 4.5 4.5 0 00-2.9 1.5 4.2 4.2 0 00-1 3.1A3.7 3.7 0 0014 5.4z" fill="#fff"/></svg>'
};
/* laureles dorados (izquierdo; el derecho es el mismo dado vuelta) */
const LAUREL = (id) => `<svg viewBox="0 0 30 60" aria-hidden="true">${ORO(id)}<path d="M24 58C10 50 4 34 9 6" fill="none" stroke="url(#${id})" stroke-width="2.2" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5].map(i => { const y = 52 - i * 8.6, x = 13 - i * .4 + (i > 3 ? 1.5 : 0); return `<ellipse cx="${x - 3.5}" cy="${y}" rx="3.4" ry="6.5" transform="rotate(${-38 + i * 6} ${x - 3.5} ${y})" fill="url(#${id})"/><ellipse cx="${x + 4.5}" cy="${y - 3}" rx="3" ry="6" transform="rotate(${42 - i * 5} ${x + 4.5} ${y - 3})" fill="url(#${id})"/>` }).join('')}</svg>`;
const laureles = (id, cont) => `<div class="clau"><span class="l">${LAUREL(id + 'L')}</span>${cont}<span class="l r">${LAUREL(id + 'R')}</span></div>`;
const CORONA = id => `<svg viewBox="0 0 40 26" aria-hidden="true">${ORO(id)}<path d="M3 9l8 7 9-13 9 13 8-7-3 15H6z" fill="url(#${id})"/><circle cx="20" cy="3" r="2.4" fill="url(#${id})"/><circle cx="3" cy="8.5" r="2" fill="url(#${id})"/><circle cx="37" cy="8.5" r="2" fill="url(#${id})"/></svg>`;
/* logo "MODO CARRERA" con corona y curva dorada */
const LOGO = () => `<div class="clogo" aria-label="Modo Carrera"><span class="cr">${CORONA('cLg')}</span><b>MODO</b><b>CARRERA</b><i class="sw"></i><small>MANAGER DE FÚTBOL</small></div>`;
/* escudos de logros (SVG): forma según categoría, dorado si está desbloqueado */
const ESC_COL = { carrera: ['#ffe9a3', '#e7b43c', '#8a5a06'], online: ['#cfe3ff', '#5b8fd8', '#183a78'], especiales: ['#ffd2b0', '#d9773a', '#6e2d0b'], trayectoria: ['#e9eef8', '#9aa7bc', '#3a4458'] };
const SIMB = {
  copa: '<path d="M22 18h20v9c0 7-4.5 12-10 12s-10-5-10-12zM22 21h-5c0 5 2.5 8 6 8.5M42 21h5c0 5-2.5 8-6 8.5M29 39h6v5h-6zM25 44h14v4H25z"/>',
  pelota: '<circle cx="32" cy="32" r="12"/><path d="M32 25l5 3.6-1.9 5.9h-6.2L27 28.6z" fill="#0b1527" stroke="none"/>', racha: '<path d="M18 44l8-10 7 5 12-15M38 24h7v7"/><path d="M18 44h28" />',
  escudo: '<path d="M32 18l12 4.5v9c0 8-5.5 12.5-12 15-6.5-2.5-12-7-12-15v-9z"/>', medalla: '<circle cx="32" cy="36" r="9"/><path d="M26 18h12l-3 10h-6z"/>', globo: '<circle cx="32" cy="32" r="12"/><path d="M20 32h24M32 20c5 4 5 20 0 24M32 20c-5 4-5 20 0 24"/>',
  flecha: '<path d="M32 46V20M22 30l10-10 10 10"/>', mano: '<path d="M16 32l6-6 6 3 5-3 6 2 9 6-8 8-5-2-3 3-5-2-3 2-3-3-3 1z"/>', persona: '<circle cx="32" cy="26" r="6"/><path d="M20 46c0-7 5.5-11 12-11s12 4 12 11z"/>',
  nube: '<path d="M24 42a8 8 0 01-1-15.9 10 10 0 0119.4 2.4A7 7 0 0141 42z"/>', gente: '<circle cx="32" cy="26" r="5"/><circle cx="21" cy="29" r="4"/><circle cx="43" cy="29" r="4"/><path d="M23 44c0-6 4-9 9-9s9 3 9 9M14 43c0-4 2.5-7 6-7M50 43c0-4-2.5-7-6-7"/>',
  cuadro: '<path d="M18 20h8v8h-8zM18 36h8v8h-8zM38 28h8v8h-8zM26 24h6v16h-6M32 32h6"/>', calendario: '<rect x="20" y="22" width="24" height="22" rx="3"/><path d="M20 29h24M26 18v6M38 18v6"/>',
  corona: '<path d="M18 26l7 6 7-11 7 11 7-6-3 16H21z"/><path d="M24 46h16"/>'
};
function escudoLogro(l, tam) {
  const on = !!l.fecha, c = ESC_COL[l.cat] || ESC_COL.carrera, id = 'eg' + l.id + (tam || '');
  const forma = l.cat === 'especiales' ? 'M32 4l24 14v28L32 60 8 46V18z' : l.cat === 'online' ? 'M32 4l25 9v17c0 15-10 24-25 30C17 54 7 45 7 30V13z' : 'M32 4l24 10v18c0 14-10 23-24 28C18 55 8 46 8 32V14z';
  return `<svg viewBox="0 0 64 64" class="esl${on ? '' : ' no'}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${on ? c[0] : '#5d6a80'}"/><stop offset=".5" stop-color="${on ? c[1] : '#3a4559'}"/><stop offset="1" stop-color="${on ? c[2] : '#1d2535'}"/></linearGradient></defs>
  <path d="${forma}" fill="url(#${id})"/><path d="${forma}" fill="none" stroke="${on ? '#fff7d6' : '#7c879b'}" stroke-opacity=".55" stroke-width="1.5" transform="translate(32 32) scale(.86) translate(-32 -32)"/>
  <g fill="none" stroke="${on ? '#1b1203' : '#9aa5b8'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${SIMB[l.ic] || SIMB.copa}</g></svg>`
}

/* ---------- estado de la pantalla ---------- */
let V = { p: 'login', pila: [], tab: 'entrar', hoja: null, ver: {} }, PROV = null;
let perfil = null, nube = null, cargando = '';
const host = () => document.getElementById('mcCta');
function abrir(p, o) {
  o = o || {}; let el = host(); if (!el) { el = document.createElement('div'); el.id = 'mcCta'; document.body.appendChild(el) }
  if (!p) p = ses() ? 'cuenta' : 'login';
  if (!ses() && ['cuenta', 'perfil', 'nube', 'privacidad'].includes(p)) p = 'login';
  V = { p, pila: [], tab: o.crear ? 'crear' : 'entrar', hoja: null, ver: {}, msg: o.msg || '', prov: PROV || V.prov, volver: o.volver || null };
  render(); el.scrollTop = 0; refrescar();
}
function cerrar() { const el = host(); if (el) el.remove(); try { if (window.MCInicio && document.querySelector('#home.active')) MCInicio.build() } catch (e) { } }
function ir(p, extra) { V.pila.push(V.p); V.p = p; V.hoja = null; V.msg = ''; Object.assign(V, extra || {}); render(); const el = host(); if (el) el.scrollTop = 0; refrescar() }
function atras() { if (V.hoja) { V.hoja = null; render(); return } if (V.pila.length) { V.p = V.pila.pop(); V.msg = ''; render(); const el = host(); if (el) el.scrollTop = 0; return } cerrar() }
/* datos del servidor (si hay sesión y conexión): perfil, nube, estadísticas online y logros */
async function refrescar() {
  const s = ses(); if (!s || !N()) return;
  try { perfil = await N().miPerfil(true) } catch (e) { }
  if (V.p === 'nube' || V.p === 'cuenta') { try { nube = await N().enLaNube(); V.errNube = '' } catch (e) { V.errNube = e.message; if (nube == null) nube = [] } }
  if (['cuenta', 'perfil', 'stats', 'logros'].includes(V.p)) { try { const o = await N().estadisticasOnline(); if (o) { D().guardarOnline(o); D().revisar() } } catch (e) { } }
  render();
}
async function alEntrar() {
  try { D().marcar('cuenta') } catch (e) { }
  try { const r = await N().logrosNube(); D().unir(r || []); const G = D().obtenidos(); await N().subirLogros(Object.keys(G).map(k => ({ logro: k, fecha: G[k] }))) } catch (e) { }
  try { const a = await N().ajustesNube(); if (a && a.ajustes && Object.keys(a.ajustes).length) { const loc = ajustes(); if (!loc._t || Date.parse(a.actualizado) > loc._t) { W(KA, Object.assign({}, a.ajustes, { _t: Date.parse(a.actualizado) })); aplicar() } } else guardarAjustes(ajustes()) } catch (e) { }
}
function render() {
  const el = host(); if (!el) return; const y = el.scrollTop;
  const P = { login, cuenta, perfil: pPerfil, nube: pNube, stats, logros, ajustes: pAjustes, acerca, privacidad, texto }[V.p] || login;
  el.className = 'cv-' + V.p;
  el.innerHTML = `<div class="cbg"><i class="luz l1"></i><i class="luz l2"></i><i class="fila f1"></i><i class="fila f2"></i>${['login', 'acerca'].includes(V.p) ? '<i class="cesped"></i>' : ''}</div><div class="cw">${P()}</div>${V.hoja ? hoja() : ''}${cargando ? `<div class="ccarga"><div><i></i>${esc(cargando)}</div></div>` : ''}`;
  if (V.mantener) el.scrollTop = y; V.mantener = false;
}
const volver = () => `<button class="cat" onclick="MCCuenta._atras()" aria-label="Atrás">${IC.atras}</button>`;
const tituloCorona = (t) => `<div class="ctop">${volver()}<div class="ccor"><span class="cr">${CORONA('cT' + t.length)}</span><h1>${esc(t)}</h1><small>MODO CARRERA</small></div></div>`;
const cabeza = (ic, t, sub, laurel) => `<div class="ctop">${volver()}${LOGO()}</div>${laurel !== false ? laureles('h' + V.p, `<h1 class="ch">${ic ? `<span class="hi">${ic}</span>` : ''}${esc(t)}</h1>`) : `<h1 class="ch">${esc(t)}</h1>`}${sub ? `<p class="csub">${esc(sub)}</p>` : ''}`;
const avatar = (p, ed) => { const url = p && p.avatar && N() ? N().urlAvatar(p.avatar) : ''; return `<div class="cav${ed ? ' ed' : ''}">${url ? `<img src="${esc(url)}" alt="Tu foto">` : `<span class="vac">${IC.persona}</span>`}${ed ? `<button class="lap" onclick="MCCuenta._foto()" aria-label="Cambiar foto">${IC.lapiz}</button>` : ''}</div>` };
const nombre = () => (perfil && perfil.usuario) || (ses() && ses().user && (ses().user.usuario || (ses().user.email || '').split('@')[0])) || 'Manager';
const idCorto = () => ((ses() && ses().user && ses().user.id) || '').replace(/-/g, '').slice(0, 8);
const fila = (ic, t, s, on, extra, cls) => `<button class="cfila${cls ? ' ' + cls : ''}" onclick="${on}"><span class="fi">${ic}</span><span class="ft"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${extra || ''}<span class="fd">${IC.der}</span></button>`;

/* ---------- 1) INICIAR SESIÓN / CREAR CUENTA ---------- */
function login() {
  const cr = V.tab === 'crear', P = V.prov || {};
  const ilus = `<svg viewBox="0 0 200 80" class="cdisp" aria-hidden="true">${ORO('cDi')}<rect x="58" y="4" width="84" height="56" rx="4" fill="#0b1426" stroke="url(#cDi)" stroke-width="2"/><path d="M48 62h104l-6 8H54z" fill="#c9d2e2"/>
   <rect x="18" y="20" width="32" height="54" rx="5" fill="#0b1426" stroke="url(#cDi)" stroke-width="2"/><rect x="150" y="18" width="32" height="56" rx="5" fill="#0b1426" stroke="url(#cDi)" stroke-width="2"/>
   <g fill="#fff"><circle cx="100" cy="24" r="5.5"/><circle cx="88" cy="28" r="4.2"/><circle cx="112" cy="28" r="4.2"/><path d="M89 42c0-6 5-9 11-9s11 3 11 9zM80 42c0-4 3-7 7-7M120 42c0-4-3-7-7-7"/>
   <circle cx="34" cy="42" r="3.2"/><path d="M28 51c0-3.5 2.6-5.5 6-5.5s6 2 6 5.5z"/><circle cx="166" cy="40" r="3.2"/><path d="M160 49c0-3.5 2.6-5.5 6-5.5s6 2 6 5.5z"/></g></svg>`;
  const prov = (k, l) => { const on = !!P[k]; return `<button class="cprov${on ? '' : ' pr'}" onclick="MCCuenta._oauth('${k}')">${IC[k]}<span>${l}</span>${on ? '' : '<em>Próximamente</em>'}</button>` };
  return `<div class="ctop">${volver()}${LOGO()}</div>${ilus}
  ${laureles('lg', '<h1 class="cjo"><span class="oro">JUEGA</span> ONLINE</h1>')}
  <p class="csub">Crea tu cuenta o inicia sesión para guardar tu progreso en la nube, competir en ligas online, torneos y jugar con amigos.</p>
  <div class="ctabs2"><button class="${cr ? '' : 'on'}" onclick="MCCuenta._tab('entrar')">${IC.persona}<span>Iniciar Sesión</span></button><button class="${cr ? 'on' : ''}" onclick="MCCuenta._tab('crear')">${IC.personaMas}<span>Crear Cuenta</span></button></div>
  ${cr ? `<label class="cin">${IC.persona}<input id="cUsr" placeholder="Nombre de usuario" autocomplete="username" maxlength="20" value="${esc(V.ver.usr || '')}" oninput="MCCuenta._v('usr',this.value)"></label>` : ''}
  <label class="cin">${IC.mail}<input id="cEm" type="email" placeholder="Correo electrónico" autocomplete="email" value="${esc(V.ver.em || '')}" oninput="MCCuenta._v('em',this.value)"></label>
  <label class="cin">${IC.candado}<input id="cPw" type="${V.ver.ojo ? 'text' : 'password'}" placeholder="Contraseña" autocomplete="${cr ? 'new-password' : 'current-password'}" value="${esc(V.ver.pw || '')}" oninput="MCCuenta._v('pw',this.value)"><button class="ojo" onclick="event.preventDefault();MCCuenta._ojo()" aria-label="${V.ver.ojo ? 'Ocultar' : 'Mostrar'} contraseña">${V.ver.ojo ? IC.ojo : IC.ojoNo}</button></label>
  ${cr ? '<p class="cnota">Usuario: 3 a 20 letras minúsculas, números o "_" (es único). Contraseña: 6 caracteres o más.</p>' : `<div class="crec"><label><input type="checkbox" id="cRec" ${V.ver.rec === false ? '' : 'checked'} onchange="MCCuenta._v('rec',this.checked)"><i>${IC.check}</i>Recordarme</label><button onclick="MCCuenta._olvido()">¿Olvidaste tu contraseña?</button></div>`}
  ${V.msg ? `<div class="cmsg${V.msgOk ? ' ok' : ''}" role="status">${esc(V.msg)}</div>` : ''}
  <button class="cbtn" onclick="MCCuenta._${cr ? 'crear' : 'entrar'}()">${cr ? IC.personaMas : IC.entrar}<span>${cr ? 'Crear Cuenta' : 'Iniciar Sesión'}</span></button>
  <div class="csep"><span>o continúa con</span></div>
  <div class="cprovs">${prov('google', 'Google')}${prov('apple', 'Apple')}</div>
  <div class="cben">${[[IC.nubeSube, 'Guardado<br>en la nube'], [IC.gente, 'Ligas y torneos<br>online'], [IC.copa, 'Juega<br>con amigos']].map(([i, t]) => `<div>${i}<span>${t}</span></div>`).join('<i></i>')}</div>
  ${!N() || !N().configurado() ? '<p class="cnota c">El online no está configurado en esta versión: el juego funciona igual sin cuenta.</p>' : ''}`;
}

/* ---------- 2) MI CUENTA ---------- */
function cuenta() {
  const lista = [['corona', 'Perfil', 'Edita tu nombre, foto y datos', "MCCuenta._ir('perfil')", 'des'], ['nubeSube', 'Guardado en la nube', 'Respalda y sincroniza tus partidas', "MCCuenta._ir('nube')"],
    ['barras', 'Estadísticas', 'Tu progreso y logros', "MCCuenta._ir('stats')"], ['copa', 'Logros', 'Desafíos y recompensas', "MCCuenta._ir('logros')"],
    ['engr', 'Ajustes', 'Idioma, sonido y preferencias', "MCCuenta._ir('ajustes')"], ['info', 'Acerca de', 'Versión, novedades y soporte', "MCCuenta._ir('acerca')"]];
  return `${tituloCorona('Mi Cuenta')}${avatar(perfil, true)}${laureles('mc', `<div class="cnom"><b>${esc(nombre())}</b><small>ID: ${esc(idCorto())}</small></div>`)}
  <div class="cfilas">${lista.map(([i, t, s, on, c]) => fila(IC[i], t, s, on, '', c)).join('')}</div>
  <button class="cbtn2" onclick="MCCuenta._hoja('salir')">${IC.salir}<span>Cerrar Sesión</span></button>`;
}

/* ---------- 3) MI PERFIL ---------- */
function pPerfil() {
  const s = ses() || {}, u = s.user || {}, O = D().online(), L = D().lista().filter(l => l.id !== 'leyenda');
  const rec = L.filter(l => l.fecha).sort((a, b) => b.fecha - a.fecha).concat(L.filter(l => !l.fecha)).slice(0, 4);
  const pais = (perfil && perfil.pais) || '', pa = PAISES.find(x => x[1] === pais);
  return `${tituloCorona('Mi Perfil')}${avatar(perfil, true)}${laureles('pf', `<div class="cnom"><b>${esc(nombre())}</b><small>ID: ${esc(idCorto())}</small></div>`)}
  <div class="ccard"><div class="cct"><span class="ci">${IC.persona}</span><b>Datos de la cuenta</b></div><div class="cdat">
   <button onclick="MCCuenta._hoja('email')">${IC.mail}<span>${esc(u.email || '—')}</span>${IC.lapiz}</button>
   <button onclick="MCCuenta._hoja('usuario')">${IC.persona}<span>${esc(nombre())}</span>${IC.lapiz}</button>
   <label class="cpais"><span class="fl">${pa ? bandera(pa[0]) : IC.globo}</span><span>${esc(pais || 'Elegí tu país')}</span>${IC.abajo}<select onchange="MCCuenta._pais(this.value)" aria-label="País">${['<option value="">— País —</option>'].concat(PAISES.map(([c, n]) => `<option value="${esc(n)}"${n === pais ? ' selected' : ''}>${bandera(c)} ${esc(n)}</option>`)).join('')}</select></label></div></div>
  <div class="ccard"><div class="cct"><span class="ci">${IC.barras}</span><b>Estadísticas Online</b></div><div class="c3">
   <div>${IC.joy}<b>${O.partidas}</b><span>Partidas Online</span></div><i></i><div>${IC.copa}<b>${O.victorias}</b><span>Victorias</span></div><i></i><button onclick="MCCuenta._amigos()">${IC.mano}<b>${O.amigos}</b><span>Amigos</span></button></div></div>
  <div class="ccard"><div class="cct"><span class="ci">${IC.copa}</span><b>Logros</b><button class="cvt" onclick="MCCuenta._ir('logros')">Ver todos ${IC.der}</button></div>
   <div class="cesc4">${rec.map(l => `<button onclick="MCCuenta._ir('logros')" title="${esc(l.nombre + (l.fecha ? ' · desbloqueado' : ' · bloqueado'))}">${escudoLogro(l, 'p')}</button>`).join('')}</div></div>`;
}

/* ---------- 4) GUARDADO EN LA NUBE ---------- */
function estadoFila(r) { const loc = N().local(r.carrera), k = N().clasificar(loc, r, N().metas()[r.carrera]);
  return k === 'igual' ? ['ok', IC.nubeOk, 'Sincronizada'] : k === 'subir' ? ['sube', IC.nubeSube, 'Hay cambios en este dispositivo'] : k === 'bajar' ? ['baja', IC.nubeBaja, loc ? 'Más nueva en la nube' : 'Solo en la nube'] : ['conf', IC.nube, 'Cambió en los dos lados'] }
function pNube() {
  const on = N().auto(), L = nube || [];
  const ilus = `<svg viewBox="0 0 120 80" class="cnube" aria-hidden="true">${ORO('cNb')}<path d="M32 66a20 20 0 01-2.4-39.8 25 25 0 0148.6 6A18 18 0 0188 66z" fill="none" stroke="url(#cNb)" stroke-width="7" stroke-linejoin="round"/><path d="M60 72V38M48 50l12-12 12 12" fill="none" stroke="url(#cNb)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `<div class="ctop">${volver()}${LOGO()}</div>${ilus}${laureles('nb', '<h1 class="ch">Guardado en la Nube</h1>')}<p class="csub">Sincronizá tus partidas y progresos para no perder nada y jugá en cualquier dispositivo.</p>
  <div class="ccard csync"><span class="ic${on ? ' on' : ''}">${IC.nubeOk}</span><div><b>${on ? 'Sincronización activa' : 'Sincronización apagada'}</b><small>${on ? 'Tu cuenta está conectada y tus partidas se guardan automáticamente.' : 'Tus partidas se suben solo cuando tocás "Subir partida".'}</small></div>
   <button class="csw${on ? ' on' : ''}" role="switch" aria-checked="${on}" aria-label="Sincronización automática" onclick="MCCuenta._auto()"><i></i></button></div>
  <div class="ccard"><div class="cct"><span class="ci">${IC.doc}</span><b>Partidas Guardadas en la Nube</b><span class="cnum">${L.length}</span></div>
   ${V.errNube ? `<div class="cmsg">${esc(V.errNube)}</div>` : ''}${nube == null ? '<div class="cvac">Cargando…</div>' : L.length ? L.map(r => { const [k, ic, t] = estadoFila(r);
     return `<div class="cpart">${badge(r.club, 40)}<span class="pt"><b>${esc(r.club || r.nombre || r.carrera)}</b><small>${esc(r.nombre && r.nombre !== r.club ? r.nombre + ' · ' : 'Modo Carrera · ')}Temporada ${r.temporada || '—'}</small></span><span class="pf">${fecha(r.actualizado, true)}</span><span class="pe ${k}" title="${t}" aria-label="${t}">${ic}</span><button class="pm" onclick="MCCuenta._menuNube('${esc(r.carrera)}')" aria-label="Opciones de ${esc(r.club)}">${IC.puntos}</button></div>` }).join('') : '<div class="cvac">Todavía no subiste ninguna partida.</div>'}</div>
  <button class="cbtn" onclick="MCCuenta._hoja('subir')">${IC.nubeSube}<span>Subir Partida a la Nube</span></button>
  <button class="cbtn2 az" onclick="MCCuenta._hoja('bajar')">${IC.nubeBaja}<span>Descargar Partida de la Nube</span></button>
  <div class="ccard cbenf"><div class="cct c"><span class="ci">${IC.escudo}</span><b class="oro">Beneficios</b></div><div class="c3">
   <div>${IC.nube}<span>No perdés<br>tus partidas</span></div><i></i><div>${IC.disp}<span>Jugá en<br>otros dispositivos</span></div><i></i><div>${IC.sinc}<span>Sincronización<br>automática</span></div></div></div>`;
}

/* ---------- 5) ESTADÍSTICAS ---------- */
function stats() {
  const E = D().estadisticas(), t = V.st || 'general', s = ses(), O = E.online;
  const tabs = [['general', 'General', IC.copa], ['carrera', 'Modo Carrera', IC.barras], ['online', 'Online', IC.joy], ['logros', 'Logros', IC.medalla]];
  const desde = (perfil && perfil.creado) || (s && s.user && s.user.creado) || (isFinite(E.carrera.desde) ? E.carrera.desde : null);
  const G = t === 'online' ? { pj: O.partidas, w: O.victorias, d: O.empates, l: O.derrotas } : t === 'carrera' ? { pj: E.carrera.pj, w: E.carrera.w, d: E.carrera.d, l: E.carrera.l } : E.general;
  const ef = G.pj ? Math.round(100 * (3 * G.w + G.d) / (3 * G.pj)) : 0;
  let h = `${cabeza(IC.barras, 'Estadísticas', 'Tu rendimiento como manager en MODO CARRERA')}
  <div class="ctab4">${tabs.map(([k, l, i]) => `<button class="${t === k ? 'on' : ''}" onclick="MCCuenta._st('${k}')">${i}<span>${l}</span></button>`).join('')}</div>
  <div class="cperf"><div class="pa">${avatar(s ? perfil : null)}<span class="crw">${CORONA('cSt')}</span><b>${esc(s ? nombre() : 'Sin cuenta')}</b><small>${s ? 'ID: ' + esc(idCorto()) : 'Datos de este dispositivo'}</small></div>
   <div class="pi"><p>${IC.cal}<span>Miembro desde</span><b>${desde ? fecha(desde) : '—'}</b></p><p>${IC.joy}<span>Partidas jugadas</span><b>${t === 'online' ? O.partidas : t === 'carrera' ? E.carrera.pj : E.general.pj}</b></p><p>${IC.copa}<span>${t === 'online' ? 'Competencias online' : 'Temporadas completadas'}</span><b>${t === 'online' ? O.competencias : E.carrera.temporadas}</b></p></div></div>`;
  if (t === 'logros') { const L = D().lista(), n = L.filter(l => l.fecha).length;
    return h + `<div class="c4t">${[['#3ddc84', IC.copa, n, 'Obtenidos'], ['#9fb0cc', IC.candado, L.length - n, 'Bloqueados'], ['#f3c84b', IC.barras, Math.round(100 * n / L.length) + '%', 'Progreso'], ['#79b6ff', IC.reloj, L.filter(l => l.fecha && Date.now() - l.fecha < 30 * 864e5).length, 'Este mes']].map(([c, i, v, l]) => `<div><span style="color:${c}">${i}</span><b>${v}</b><small>${l}</small></div>`).join('')}</div>
    <button class="cbtn" onclick="MCCuenta._ir('logros')">${IC.medalla}<span>Ver todos los logros</span></button>` }
  h += `<div class="c4t">${[['#3ddc84', IC.copa, G.w, 'Victorias'], ['#f3c84b', IC.mano, G.d, 'Empates'], ['#ff5a5a', '<i class="x">✕</i>', G.l, 'Derrotas'], ['#f3c84b', IC.barras, ef + '%', 'Efectividad']].map(([c, i, v, l]) => `<div><span style="color:${c}">${i}</span><b>${v}</b><small>${l}</small></div>`).join('')}</div>`;
  if (t === 'online') return h + `<div class="ccard"><div class="cct"><span class="ci">${IC.globo}</span><b>Online</b></div><div class="c3"><div>${IC.copa}<b>${O.titulos}</b><span>Títulos online</span></div><i></i><div>${IC.pelota || IC.joy}<b>${O.goles}</b><span>Goles</span></div><i></i><div>${IC.mano}<b>${O.amigos}</b><span>Amigos</span></div></div>
   ${s ? '' : '<p class="cnota c">Iniciá sesión para ver tus partidos online.</p>'}</div>`;
  const T = E.titulos, otros = t === 'carrera' ? 0 : T.otros, tot = T.ligas + T.copas + T.intl + otros;
  h += `<div class="ccard"><div class="cct"><span class="ci">${IC.copa}</span><b>Títulos Obtenidos</b><span class="ctot">Total: ${tot}</span></div><div class="c4">
   ${[[T.ligas, 'Ligas', 'copa'], [T.copas, 'Copas<br>Nacionales', 'copa'], [T.intl, 'Copas<br>Internacionales', 'globo'], [otros, 'Otros Torneos', 'escudo']].map(([v, l, i], k) => `${k ? '<i></i>' : ''}<div>${escudoLogro({ id: 't' + k, cat: ['carrera', 'trayectoria', 'online', 'especiales'][k], ic: i, fecha: v ? 1 : 0 }, 't')}<b>${v}</b><span>${l}</span></div>`).join('')}</div></div>`;
  const ev = E.carrera.evolucion.slice(-12);
  h += `<div class="ccard"><div class="cct"><span class="ci">${IC.curva}</span><b>Evolución de Rendimiento</b></div>${ev.length ? grafico(ev) : '<div class="cvac">Todavía no hay datos: jugá partidos en Modo Carrera.</div>'}</div>`;
  const C = E.carrera;
  h += `<div class="ccard"><div class="cct"><span class="ci">${IC.estrella}</span><b>Récords Personales</b></div><div class="c3 rec">
   <div>${IC.joy}<span>Mayor victoria</span><b>${C.mayor ? C.mayor.gf + ' - ' + C.mayor.gc : '—'}</b></div><i></i><div>${IC.curva}<span>Mayor racha</span><b>${C.racha ? C.racha + ' victoria' + (C.racha > 1 ? 's' : '') : '—'}</b></div><i></i><div>${IC.gente}<span>Mejor temporada</span><b>${C.mejor ? C.mejor.pts + ' puntos' : '—'}</b></div></div></div>`;
  return h;
}
function grafico(ev) {
  const W2 = 320, H2 = 130, x0 = 34, y0 = 10, w = W2 - x0 - 10, hh = H2 - y0 - 24, n = ev.length, X = i => x0 + (n === 1 ? w / 2 : i * w / (n - 1)), Y = v => y0 + hh * (1 - v / 100);
  const pts = ev.map((e, i) => `${X(i).toFixed(1)},${Y(e.ef).toFixed(1)}`).join(' '), u = ev[n - 1];
  return `<svg viewBox="0 0 ${W2} ${H2}" class="cgraf" role="img" aria-label="Efectividad por temporada">${ORO('cGr')}<defs><linearGradient id="cGa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c84b" stop-opacity=".45"/><stop offset="1" stop-color="#f3c84b" stop-opacity="0"/></linearGradient></defs>
  ${[0, 25, 50, 75, 100].map(v => `<text x="${x0 - 6}" y="${Y(v) + 3}" text-anchor="end">${v}%</text>`).join('')}<path d="M${x0} ${y0}V${y0 + hh}H${x0 + w}" stroke="#4a5872" fill="none"/>
  <polygon points="${X(0)},${y0 + hh} ${pts} ${X(n - 1)},${y0 + hh}" fill="url(#cGa)"/><polyline points="${pts}" fill="none" stroke="url(#cGr)" stroke-width="2.4"/>
  ${ev.map((e, i) => `<circle cx="${X(i)}" cy="${Y(e.ef)}" r="3" fill="#f3c84b"/><text x="${X(i)}" y="${H2 - 6}" text-anchor="middle">T${i + 1}</text>`).join('')}
  <g transform="translate(${Math.min(X(n - 1), W2 - 26)} ${Math.max(14, Y(u.ef) - 12)})"><rect x="-20" y="-12" width="40" height="17" rx="4" fill="#f3c84b"/><text y="1" text-anchor="middle" class="tg">${u.ef}%</text></g></svg>`
}

/* ---------- 6) LOGROS ---------- */
function logros() {
  const L = D().lista(), t = V.lt || 'todos', ley = L.find(l => l.id === 'leyenda'), base = L.filter(l => l.id !== 'leyenda');
  const vis = t === 'todos' ? base : base.filter(l => l.cat === t), n = base.filter(l => l.fecha).length, pc = Math.round(100 * n / base.length);
  const rec = base.filter(l => l.fecha).sort((a, b) => b.fecha - a.fecha).slice(0, 3);
  const tabs = [['todos', 'Todos', IC.grilla], ['carrera', 'Modo Carrera', IC.copa], ['online', 'Online', IC.joy], ['especiales', 'Especiales', IC.estrellaL]];
  const cats = (t === 'todos' ? ['carrera', 'online', 'especiales', 'trayectoria'] : [t]);
  let h = `${cabeza(IC.medalla, 'Logros', 'Completa desafíos, alcanza metas y demuestra tu habilidad como manager.')}
  <div class="ctab4">${tabs.map(([k, l, i]) => `<button class="${t === k ? 'on' : ''}" onclick="MCCuenta._lt('${k}')">${i}<span>${l}</span></button>`).join('')}</div>
  <div class="ccard cprog">${escudoLogro({ id: 'pg', cat: 'carrera', ic: 'copa', fecha: n ? 1 : 0 }, 'g')}<div><b>Progreso general</b><p><span>${n}</span> / ${base.length} logros</p><div class="cbar"><i style="width:${pc}%"></i></div></div><em>${pc}%</em></div>
  <div class="ccard"><div class="cct"><span class="ci">${IC.reloj}</span><b>Logros Recientes</b></div>${rec.length ? `<div class="crec3">${rec.map(l => `<div>${escudoLogro(l, 'r')}<i class="ok">${IC.check}</i><b>${esc(l.nombre)}</b><small>${esc(l.desc)}</small></div>`).join('<i></i>')}</div>` : '<div class="cvac">Todavía no desbloqueaste logros: ¡jugá un partido!</div>'}</div>
  <div class="ccard"><div class="cct"><span class="ci">${IC.capas}</span><b>Categorías</b></div>${cats.map(c => { const X = base.filter(l => l.cat === c), k = X.filter(l => l.fecha).length, p = X.length ? Math.round(100 * k / X.length) : 0, ab = V.cat === c;
    return `<button class="ccat${ab ? ' ab' : ''}" onclick="MCCuenta._cat('${c}')"><span class="fi">${{ carrera: IC.copa, online: IC.joy, especiales: IC.estrella, trayectoria: IC.cal }[c]}</span><span class="cb"><b>${D().CAT[c]}</b><span class="cbar"><i style="width:${p}%"></i></span></span><span class="cn"><b>${k} / ${X.length}</b><small>${p}%</small></span><span class="fd">${ab ? IC.abajo : IC.der}</span></button>
    ${ab ? `<div class="clist">${X.map(l => `<div class="cl${l.fecha ? '' : ' no'}">${escudoLogro(l, 'l')}<span><b>${esc(l.nombre)}</b><small>${esc(l.desc)}</small></span><em>${l.fecha ? fecha(l.fecha) : IC.candado}</em></div>`).join('')}</div>` : ''}` }).join('')}
   ${t !== 'todos' ? `<div class="clist">${vis.map(l => `<div class="cl${l.fecha ? '' : ' no'}">${escudoLogro(l, 'v')}<span><b>${esc(l.nombre)}</b><small>${esc(l.desc)}</small></span><em>${l.fecha ? fecha(l.fecha) : IC.candado}</em></div>`).join('')}</div>` : ''}</div>
  <div class="ccard cdest">${escudoLogro(ley, 'd')}<div><small>Logro Destacado</small><b>${esc(ley.nombre)}</b><p>${esc(ley.desc)}</p></div><span class="cdl">${ley.fecha ? IC.check : IC.candado}<em>${ley.fecha ? '100' : pc}%</em></span></div>`;
  return h;
}

/* ---------- 7) AJUSTES ---------- */
const KA = 'mc_ajustes_v1';
const AJ0 = { dificultad: 'Normal', velocidad: 2, estilo: 'completo', tema: 'dorado', modo: 'oscuro', texto: 'medio', musica: true, efectos: true, idioma: 'es', region: 'Argentina' };
const OPC = {
  dificultad: ['Dificultad', [['Normal', 'Normal', 'Como siempre'], ['Difícil', 'Difícil', 'Menos presupuesto y fichajes más caros'], ['Experto', 'Experto', 'Para los que buscan un desafío']]],
  velocidad: ['Velocidad de simulación', [[1, 'x1', 'Los partidos van más lentos'], [2, 'x2', 'Normal'], [4, 'x4', 'Lo más rápido']]],
  estilo: ['Estilo de simulación', [['completo', 'Realista', 'Partido completo en la cancha'], ['mejores', 'Mejores jugadas', 'Solo las jugadas que marcás'], ['simular', 'Solo resultado', 'Directo al resultado con estadísticas']]],
  modo: ['Modo', [['oscuro', 'Oscuro', ''], ['claro', 'Claro', 'Colores invertidos, fondo claro']]],
  texto: ['Tamaño de texto', [['chico', 'Chico', ''], ['medio', 'Medio', ''], ['grande', 'Grande', '']]],
  idioma: ['Idioma', [['es', 'Español', ''], ['en', 'English', ''], ['he', 'עברית', '']]]
};
const lbl = (k, v) => { const o = (OPC[k] || [0, []])[1].find(x => x[0] === v); return o ? o[1] : v };
function ajustes() { const a = Object.assign({}, AJ0, J(KA, {})); try { a.idioma = (window.currentLang && currentLang()) || a.idioma } catch (e) { } try { if (typeof career !== 'undefined' && career && career.difficulty) a.dificultad = career.difficulty } catch (e) { } return a }
function guardarAjustes(a) { a._t = Date.now(); W(KA, a); aplicar(); if (ses() && N()) N().guardarAjustesNube(Object.fromEntries(Object.entries(a).filter(([k]) => k !== '_t'))).catch(() => null) }
/* aplica todo de verdad */
function aplicar() {
  const a = ajustes(), h = document.documentElement;
  h.dataset.tema = a.tema; h.classList.toggle('mc-claro', a.modo === 'claro'); h.dataset.texto = a.texto;
  try { const v = J('mc_ver_partido', {}); if (v.modo !== a.estilo) { v.modo = a.estilo; W('mc_ver_partido', v) } } catch (e) { }
  try { if (typeof career !== 'undefined' && career && career.difficulty !== a.dificultad && J(KA, {}).dificultad) { career.difficulty = a.dificultad; if (window.save) save() } } catch (e) { }
  try { const s = document.getElementById('difficulty'); if (s && [...s.options].some(o => o.value === a.dificultad)) s.value = a.dificultad } catch (e) { }
}
/* velocidad: cada partido nuevo arranca con la elegida */
const oCM = window.createMatch; if (typeof oCM === 'function') window.createMatch = function () { const r = oCM.apply(this, arguments); try { const v = +ajustes().velocidad; if ([1, 2, 4].includes(v)) matchSpeed = v } catch (e) { } return r };
function pAjustes() {
  const a = ajustes(), s = ses(), sinc = s ? (N().auto() ? 'Sincronizado' : 'Manual') : 'Sin cuenta';
  const op = (ic, t, k) => fila(ic, t, '', `MCCuenta._opc('${k}')`, `<span class="fv">${esc(lbl(k, a[k]))}</span>`, 'fl');
  const tg = (ic, t, k) => `<div class="cfila fl"><span class="fi">${ic}</span><span class="ft"><b>${t}</b></span><button class="csw${a[k] ? ' on' : ''}" role="switch" aria-checked="${!!a[k]}" aria-label="${t}" onclick="MCCuenta._aj('${k}',${!a[k]})"><i></i></button></div>`;
  return `${cabeza(IC.engr, 'Ajustes', 'Personalizá tu experiencia de juego.')}
  <div class="ccard cgr"><div class="cct"><span class="ci">${IC.persona}</span><b>Cuenta</b></div>
   ${fila(IC.persona, 'Perfil', '', s ? "MCCuenta._ir('perfil')" : "MCCuenta._ir('login')", s ? '' : '<span class="fv">Iniciar sesión</span>', 'fl')}
   ${fila(IC.nubeBaja, 'Guardado en la nube', '', s ? "MCCuenta._ir('nube')" : "MCCuenta._ir('login')", `<span class="fv ${s && N().auto() ? 'ok' : ''}">${s && N().auto() ? IC.check : ''}${sinc}</span>`, 'fl')}
   ${fila(IC.escudo, 'Privacidad y seguridad', '', s ? "MCCuenta._ir('privacidad')" : "MCCuenta._texto('privacidad')", '', 'fl')}</div>
  <div class="ccard cgr"><div class="cct"><span class="ci">${IC.joy}</span><b>Juego</b></div>${op(IC.monitor, 'Dificultad', 'dificultad')}${op(IC.sliders, 'Velocidad de simulación', 'velocidad')}${op(IC.tactica, 'Estilo de simulación', 'estilo')}
   ${fila(IC.engr, 'Más opciones del juego', 'Moneda, duración, lesiones y gestión del club', 'MCCuenta._mas()', '', 'fl')}</div>
  <div class="ccard cgr"><div class="cct"><span class="ci">${IC.pincel}</span><b>Apariencia</b></div>
   <div class="cfila fl"><span class="fi">${IC.paleta}</span><span class="ft"><b>Tema</b></span><span class="ctem">${[['dorado', '#f3c84b'], ['grafito', '#2c3038'], ['blanco', '#eef1f6']].map(([k, c]) => `<button class="${a.tema === k ? 'on' : ''}" style="--c:${c}" onclick="MCCuenta._aj('tema','${k}')" aria-label="Tema ${k}">${a.tema === k ? IC.check : ''}</button>`).join('')}</span></div>
   ${op(IC.sol, 'Modo', 'modo')}${op(IC.aa, 'Tamaño de texto', 'texto')}</div>
  <div class="ccard cgr"><div class="cct"><span class="ci">${IC.parlante}</span><b>Sonido</b></div>${tg(IC.nota, 'Música de fondo', 'musica')}${tg(IC.parlante, 'Efectos de sonido', 'efectos')}<p class="cnota">El juego todavía no tiene sonidos: tu preferencia queda guardada para cuando los tenga.</p></div>
  <div class="ccard cgr"><div class="cct"><span class="ci">${IC.globo}</span><b>Idioma y región</b></div>${op('<span class="fl2">' + bandera({ es: 'ES', en: 'GB', he: 'IL' }[a.idioma] || 'ES') + '</span>', 'Idioma', 'idioma')}
   <label class="cfila fl cpais2"><span class="fi">${IC.pin}</span><span class="ft"><b>Región</b></span><span class="fv">${esc(a.region)}</span><span class="fd">${IC.der}</span><select onchange="MCCuenta._aj('region',this.value)" aria-label="Región">${PAISES.map(([c, n]) => `<option${n === a.region ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
  <div class="cbt2"><button class="cbtn2" onclick="MCCuenta._ir('acerca')">${IC.info}<span>Acerca de</span></button>${s ? `<button class="cbtn2 rojo" onclick="MCCuenta._hoja('salir')">${IC.entrar}<span>Cerrar sesión</span></button>` : `<button class="cbtn2" onclick="MCCuenta._ir('login')">${IC.entrar}<span>Iniciar sesión</span></button>`}</div>`;
}
function privacidad() {
  return `${tituloCorona('Privacidad y seguridad')}
  <div class="ccard"><div class="cct"><span class="ci">${IC.candado}</span><b>Cambiar contraseña</b></div>
   <label class="cin">${IC.candado}<input id="cPw1" type="password" placeholder="Contraseña nueva" autocomplete="new-password"></label><label class="cin">${IC.candado}<input id="cPw2" type="password" placeholder="Repetí la contraseña" autocomplete="new-password"></label>
   <button class="cbtn" onclick="MCCuenta._clave()">${IC.check}<span>Guardar contraseña</span></button></div>
  <div class="ccard"><div class="cct"><span class="ci">${IC.doc}</span><b>Tus datos</b></div>${fila(IC.escudo, 'Política de privacidad', 'Qué guardamos y para qué', "MCCuenta._texto('privacidad')", '', 'fl')}${fila(IC.doc, 'Términos y condiciones', '', "MCCuenta._texto('terminos')", '', 'fl')}</div>
  <div class="ccard crojo"><div class="cct"><span class="ci">${IC.tacho}</span><b>Borrar mi cuenta</b></div><p class="cnota">Se borran tu cuenta, tu perfil, tu foto, tus partidas en la nube, tus logros de la cuenta, tus amistades y tus ligas online. Las carreras guardadas en este dispositivo no se tocan.</p>
   <button class="cbtn2 rojo" onclick="MCCuenta._hoja('borrar')">${IC.tacho}<span>Borrar mi cuenta</span></button></div>${V.msg ? `<div class="cmsg${V.msgOk ? ' ok' : ''}" role="status">${esc(V.msg)}</div>` : ''}`;
}

/* ---------- 8) ACERCA DE ---------- */
const NOVEDADES = [
  ['12.17', 'Pantallas de cuenta: iniciar sesión y crear cuenta, Mi cuenta, perfil con foto y país, guardado en la nube, estadísticas y logros reales, ajustes y Acerca de.'],
  ['12.16', 'Zona de cada torneo personalizado: partidos con ▶ en el motor v3, tabla, calendario, equipos editables, eliminatorias, cuadro, resumen de cada partido y menú ⋮. Inicio sin fotos y a la escala de la referencia; el juego se actualiza solo.'],
  ['12.15', 'Rediseño del inicio y del asistente de torneos personalizados.'],
  ['12.14', 'Cuentas, guardado en la nube, amigos, ligas y torneos online (Supabase).']];
const TEXTOS = {
  novedades: ['Novedades de esta versión', () => NOVEDADES.map(([v, t]) => `<h3>Versión ${v}</h3><p>${esc(t)}</p>`).join('')],
  manual: ['Manual del juego', () => `<h3>Modo Carrera</h3><p>Elegí un club de cualquier liga del mundo y manejalo temporada a temporada: plantel, tácticas, fichajes, finanzas y competiciones. Cada partido se juega en la cancha con el motor v3 (22 jugadores y la pelota); el resto de la fecha se simula.</p>
   <h3>Partidos</h3><p>Antes de cada partido elegís cómo verlo: partido completo (con la duración que quieras), mejores jugadas o simular directo. Durante el partido podés hacer cambios y tocar la táctica.</p>
   <h3>Torneos personalizados</h3><p>Armá un torneo con clubes de cualquier liga (liga, grupos + eliminatorias, eliminatoria directa o liga + playoffs) y jugalo aparte de tu carrera. Cada partido se puede jugar con ▶ o simular la fecha.</p>
   <h3>Online</h3><p>Con una cuenta guardás tus partidas en la nube, sumás amigos y jugás ligas y torneos online por fechas. Sin cuenta el juego funciona igual.</p>
   <h3>Logros y estadísticas</h3><p>Salen de tus partidas reales. Los logros se desbloquean solos al jugar y se guardan en tu cuenta.</p>`],
  faq: ['Preguntas frecuentes', () => [['¿Necesito cuenta para jugar?', 'No. La cuenta es opcional: sirve para guardar en la nube, jugar online y sumar amigos.'], ['¿Funciona sin internet?', 'Sí. Todo el juego funciona sin conexión; lo online se sincroniza cuando vuelve internet.'],
    ['¿Cómo sigo mi carrera en otro dispositivo?', 'Entrá con la misma cuenta, abrí Guardado en la nube y tocá Descargar partida.'], ['¿Qué pasa si jugué en dos dispositivos?', 'El juego te pregunta cuál versión conservar; la otra queda como respaldo en el dispositivo.'],
    ['¿Cómo se actualiza el juego?', 'Solo: cuando hay una versión nueva se carga sola en el inicio o te avisa con un botón para actualizar.'], ['¿Cómo borro mi cuenta?', 'Ajustes → Privacidad y seguridad → Borrar mi cuenta.']].map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')],
  contacto: ['Contacto y soporte', () => `<p class="cbor">BORRADOR para revisar: falta completar el canal oficial de soporte de Biner Studio (correo o formulario).</p><p>Si algo no funciona, contanos qué pasó y en qué pantalla. Para ayudarte, copiá esta información y mandala junto con tu consulta:</p>
   <pre class="cpre">Versión ${esc(version())}\n${esc(navigator.userAgent)}</pre><button class="cbtn2" onclick="MCCuenta._copiarInfo()">${IC.doc}<span>Copiar información</span></button>`],
  terminos: ['Términos y condiciones', () => `<p class="cbor">BORRADOR para revisar por un profesional antes de publicarlo.</p>
   <h3>1. El juego</h3><p>MODO CARRERA es un juego de gestión de fútbol desarrollado por Biner Studio. Los nombres de clubes, ligas y jugadores se usan con fines de simulación; los planteles generados no corresponden a personas reales.</p>
   <h3>2. Cuenta</h3><p>La cuenta es opcional. Sos responsable de la seguridad de tu contraseña y de lo que se haga con tu cuenta. Tu nombre de usuario no puede ser ofensivo ni hacerse pasar por otra persona.</p>
   <h3>3. Juego online</h3><p>Los resultados de las ligas y torneos online los calcula el servidor. Está prohibido intentar alterar resultados, usar programas para hacer trampa o molestar a otros usuarios; podemos suspender cuentas que lo hagan.</p>
   <h3>4. Contenido</h3><p>Las fotos que subas deben ser tuyas o tener permiso para usarlas. No subas contenido ilegal u ofensivo.</p>
   <h3>5. Servicio</h3><p>El juego se ofrece tal como está. Podemos cambiar o discontinuar funciones online; las carreras guardadas en tu dispositivo siguen siendo tuyas.</p>
   <h3>6. Baja</h3><p>Podés borrar tu cuenta en cualquier momento desde Ajustes → Privacidad y seguridad.</p>`],
  privacidad: ['Política de privacidad', () => `<p class="cbor">BORRADOR para revisar por un profesional antes de publicarlo.</p>
   <h3>Qué guardamos</h3><p>Si creás una cuenta: tu correo, tu nombre de usuario, tu país y tu foto (si las cargás), tus partidas subidas a la nube, tus logros, tus ajustes, tus amistades y tus ligas online. Sin cuenta, todo queda solo en tu dispositivo.</p>
   <h3>Para qué</h3><p>Solo para que funcionen la cuenta, la nube y el juego online. No vendemos tus datos ni los usamos para publicidad.</p>
   <h3>Quién los ve</h3><p>Tus partidas, ajustes y logros solo los ves vos. Tu nombre de usuario, país y foto los pueden ver otros usuarios con cuenta (por ejemplo, al buscar amigos). Los datos se guardan en Supabase con reglas de acceso por usuario.</p>
   <h3>Tus derechos</h3><p>Podés cambiar tus datos en Mi perfil y borrar tu cuenta con todos sus datos desde Ajustes → Privacidad y seguridad.</p>`]
};
function acerca() {
  const MC = `<svg viewBox="0 0 90 90" aria-hidden="true">${ORO('cMc')}<rect x="2" y="2" width="86" height="86" rx="18" fill="#0b1426" stroke="#2c3d5f" stroke-width="2"/><g transform="translate(30 10) scale(.75)">${CORONA('cMc2').replace(/<svg[^>]*>|<\/svg>/g, '')}</g>
   <text x="45" y="62" text-anchor="middle" font-family="'Barlow Semi Condensed',Arial" font-style="italic" font-weight="900" font-size="34" fill="#fff">MC</text><path d="M14 70c18 8 44 6 62-10" fill="none" stroke="url(#cMc)" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  const it = [['estrella', 'Novedades de esta versión', 'novedades'], ['libro', 'Manual del juego', 'manual'], ['pregunta', 'Preguntas frecuentes (FAQ)', 'faq'], ['mail', 'Contacto y soporte', 'contacto'], ['doc', 'Términos y condiciones', 'terminos'], ['escudo', 'Política de privacidad', 'privacidad']];
  return `<div class="ctop">${volver()}${LOGO()}</div>${laureles('ac', `<span class="cinfo">${IC.info}</span>`)}<h1 class="ch">Acerca de</h1><p class="csub">Información del juego, versión y créditos.</p>
  <div class="ccard cap"><div class="ap">${MC}<div><b>MODO CARRERA</b><small>Manager de Fútbol</small><span class="cver">Versión ${esc(version() || '—')}</span></div></div>
   <p>Vive la experiencia completa de ser un manager de fútbol. Dirige tu club, gestiona fichajes, entrena tu plantilla, compite en ligas de todo el mundo y construye tu propia historia.</p></div>
  <div class="ccard clst">${it.map(([i, t, k]) => `<button class="cfila fl" onclick="MCCuenta._texto('${k}')"><span class="fi">${IC[i]}</span><span class="ft"><b>${t}</b></span><span class="fd">${IC.der}</span></button>`).join('')}</div>
  <div class="cdev"><small>Desarrollado por</small><b><span class="bs">B<i>.</i></span>Biner Studio</b><p>© ${new Date().getFullYear()} Biner Studio. Todos los derechos reservados.</p></div>`;
}
function texto() { const T = TEXTOS[V.doc] || TEXTOS.novedades; return `${tituloCorona(T[0])}<div class="ccard ctexto">${T[1]()}</div>` }

/* ---------- hojas (confirmaciones, edición, elegir) ---------- */
function hoja() {
  const k = V.hoja, B = (t, body) => `<div class="chj" onclick="if(event.target===this)MCCuenta._hoja(null)"><div class="b" role="dialog" aria-label="${esc(t)}"><h3>${esc(t)}</h3>${body}<button class="s" onclick="MCCuenta._hoja(null)">Cancelar</button></div></div>`;
  if (k === 'salir') return B('¿Cerrar sesión?', `<p>Tus carreras siguen guardadas en este dispositivo. Para volver a sincronizar, iniciá sesión de nuevo.</p><button class="ok" onclick="MCCuenta._salir()">Cerrar sesión</button>`);
  if (k === 'borrar') return B('¿Borrar tu cuenta?', `<p>Se borra todo lo de tu cuenta y no se puede deshacer. Escribí <b>BORRAR</b> para confirmar.</p><input id="cBor" autocomplete="off" placeholder="BORRAR"><button class="rojo" onclick="MCCuenta._borrarCuenta()">Borrar mi cuenta</button>`);
  if (k === 'email') return B('Cambiar correo', `<input id="cNEm" type="email" placeholder="Correo nuevo" value="${esc((ses() || {}).user ? ses().user.email : '')}"><p class="cnota">Te mandamos un mail al correo nuevo para confirmar el cambio.</p><button class="ok" onclick="MCCuenta._email()">Guardar</button>`);
  if (k === 'usuario') return B('Nombre de usuario', `<input id="cNUs" maxlength="20" value="${esc(nombre())}" autocomplete="off"><p class="cnota">3 a 20 letras minúsculas, números o "_". Tiene que ser único.</p><button class="ok" onclick="MCCuenta._usuario()">Guardar</button>`);
  if (k === 'opc') { const [t, L] = OPC[V.opc], a = ajustes(); return B(t, L.map(([v, l, d]) => `<button class="${a[V.opc] === v ? 'on' : ''}" onclick="MCCuenta._aj('${V.opc}',${typeof v === 'number' ? v : `'${v}'`});MCCuenta._hoja(null)"><b>${esc(l)}</b>${d ? `<small>${esc(d)}</small>` : ''}</button>`).join('')) }
  if (k === 'subir') { const C = D().carreras(); return B('Subir partida a la nube', C.length ? C.map(c => `<button onclick="MCCuenta._subir('${esc(c.id)}')"><b>${esc(c.saveName || c.club)}</b><small>${esc(c.club)} · Temporada ${c.season || '—'}</small></button>`).join('') : '<p>No tenés carreras guardadas en este dispositivo.</p>') }
  if (k === 'bajar') { const L = nube || []; return B('Descargar partida de la nube', L.length ? L.map(r => `<button onclick="MCCuenta._bajar('${esc(r.carrera)}')"><b>${esc(r.nombre || r.club)}</b><small>${esc(r.club)} · Temporada ${r.temporada || '—'} · ${fecha(r.actualizado, true)}</small></button>`).join('') : '<p>No hay partidas en la nube.</p>') }
  if (k === 'nubeMenu') { const r = (nube || []).find(x => x.carrera === V.sel) || {}; return B(r.nombre || r.club || 'Partida', `<button onclick="MCCuenta._bajar('${esc(V.sel)}')"><b>Descargar</b><small>Traerla a este dispositivo</small></button><button onclick="MCCuenta._hoja('renombrar')"><b>Renombrar</b></button><button class="rojo" onclick="MCCuenta._hoja('borrarNube')"><b>Borrar de la nube</b><small>La copia de este dispositivo no se toca</small></button>`) }
  if (k === 'renombrar') { const r = (nube || []).find(x => x.carrera === V.sel) || {}; return B('Renombrar partida', `<input id="cRen" maxlength="60" value="${esc(r.nombre || r.club || '')}"><button class="ok" onclick="MCCuenta._renombrar()">Guardar</button>`) }
  if (k === 'borrarNube') return B('¿Borrar de la nube?', `<p>Se borra la copia de la nube. Si la carrera está en este dispositivo, sigue ahí.</p><button class="rojo" onclick="MCCuenta._borrarNube()">Borrar</button>`);
  return '';
}

/* ---------- países (banderas con emojis) ---------- */
const PAISES = [['AR', 'Argentina'], ['BR', 'Brasil'], ['UY', 'Uruguay'], ['CL', 'Chile'], ['PY', 'Paraguay'], ['BO', 'Bolivia'], ['PE', 'Perú'], ['EC', 'Ecuador'], ['CO', 'Colombia'], ['VE', 'Venezuela'], ['MX', 'México'], ['US', 'Estados Unidos'], ['CA', 'Canadá'],
  ['CR', 'Costa Rica'], ['GT', 'Guatemala'], ['HN', 'Honduras'], ['SV', 'El Salvador'], ['PA', 'Panamá'], ['CU', 'Cuba'], ['DO', 'República Dominicana'], ['PR', 'Puerto Rico'], ['ES', 'España'], ['PT', 'Portugal'], ['IT', 'Italia'], ['FR', 'Francia'], ['DE', 'Alemania'],
  ['GB', 'Reino Unido'], ['IE', 'Irlanda'], ['NL', 'Países Bajos'], ['BE', 'Bélgica'], ['CH', 'Suiza'], ['AT', 'Austria'], ['PL', 'Polonia'], ['SE', 'Suecia'], ['NO', 'Noruega'], ['DK', 'Dinamarca'], ['FI', 'Finlandia'], ['GR', 'Grecia'], ['TR', 'Turquía'], ['HR', 'Croacia'],
  ['RS', 'Serbia'], ['RO', 'Rumania'], ['UA', 'Ucrania'], ['CZ', 'Chequia'], ['HU', 'Hungría'], ['IL', 'Israel'], ['MA', 'Marruecos'], ['EG', 'Egipto'], ['NG', 'Nigeria'], ['SN', 'Senegal'], ['ZA', 'Sudáfrica'], ['SA', 'Arabia Saudita'], ['AE', 'Emiratos Árabes'],
  ['QA', 'Catar'], ['JP', 'Japón'], ['KR', 'Corea del Sur'], ['CN', 'China'], ['IN', 'India'], ['AU', 'Australia'], ['NZ', 'Nueva Zelanda']];
const bandera = c => String(c || '').toUpperCase().replace(/[A-Z]/g, x => String.fromCodePoint(127397 + x.charCodeAt(0)));

/* ---------- foto ---------- */
function achicar(file) { return new Promise((res, rej) => { const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s; const c = cv.getContext('2d');
  const k = Math.max(s / im.width, s / im.height), w = im.width * k, h = im.height * k; c.drawImage(im, (s - w) / 2, (s - h) / 2, w, h);
  cv.toBlob(b => { if (b && b.type === 'image/webp') res({ b, t: 'image/webp' }); else cv.toBlob(b2 => b2 ? res({ b: b2, t: 'image/jpeg' }) : rej(new Error('No se pudo leer la imagen')), 'image/jpeg', .86) }, 'image/webp', .86) };
  im.onerror = () => rej(new Error('No se pudo leer esa imagen')); im.src = rd.result }; rd.onerror = () => rej(new Error('No se pudo leer el archivo')); rd.readAsDataURL(file) }) }

/* ---------- acciones ---------- */
const ocupado = async (t, f) => { cargando = t; render(); try { return await f() } finally { cargando = ''; render() } };
const msg = (t, ok) => { V.msg = t; V.msgOk = !!ok; V.mantener = true; render() };
window.MCCuenta = {
  abrir, cerrar, aplicar, ajustes, PAISES, _estado: () => V, _textos: TEXTOS,
  _atras: atras, _ir: (p) => ir(p), _tab: t => { V.tab = t; V.msg = ''; render() }, _v: (k, v) => { V.ver[k] = v; if (k === 'rec') { try { LS.setItem('mc_nube_recordar', v ? '1' : '0') } catch (e) { } } },
  _ojo: () => { V.ver.ojo = !V.ver.ojo; V.mantener = true; render(); const i = document.getElementById('cPw'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length) } },
  async _entrar() { const em = (V.ver.em || '').trim(), pw = V.ver.pw || ''; if (!em || !pw) return msg('Escribí tu correo y tu contraseña.');
    try { await ocupado('Entrando…', () => N().entrar(em, pw, V.ver.rec !== false)); try { await N().asegurarPerfil() } catch (e) { } await alEntrar(); if (V.volver) { const f = V.volver; cerrar(); toast('✅ Entraste a tu cuenta'); try { f() } catch (e) { } return } V.ver = {}; V.pila = []; V.p = 'cuenta'; V.msg = ''; render(); refrescar(); toast('✅ Entraste a tu cuenta') } catch (e) { msg(e.message) } },
  async _crear() { const u = (V.ver.usr || '').trim().toLowerCase(), em = (V.ver.em || '').trim(), pw = V.ver.pw || '';
    if (!u || !em || !pw) return msg('Completá usuario, correo y contraseña.'); if (pw.length < 6) return msg('La contraseña tiene que tener al menos 6 caracteres.');
    try { const r = await ocupado('Creando tu cuenta…', () => N().registrar(em, pw, u));
      if (ses()) { await alEntrar(); if (V.volver) { const f = V.volver; cerrar(); try { f() } catch (e) { } return } V.ver = {}; V.p = 'cuenta'; V.msg = ''; render(); refrescar(); toast('✅ Cuenta creada') }
      else { V.tab = 'entrar'; V.ver.pw = ''; msg('✅ Cuenta creada. Te mandamos un mail a ' + em + ' para confirmarla: después iniciá sesión acá.', true) } } catch (e) { msg(e.message) } },
  async _olvido() { const em = (V.ver.em || (document.getElementById('cEm') || {}).value || '').trim(); if (!em) return msg('Escribí tu correo arriba y tocá de nuevo "¿Olvidaste tu contraseña?".');
    try { await ocupado('Enviando…', () => N().recuperar(em)); msg('📧 Si hay una cuenta con ' + em + ', te llegó un mail para elegir una contraseña nueva.', true) } catch (e) { msg(e.message) } },
  async _oauth(p) { const P = await N().proveedores().catch(() => ({})); V.prov = PROV = P; if (!P[p]) { toast((p === 'google' ? 'Google' : 'Apple') + ': próximamente'); render(); return } N().oauth(p) },
  _hoja(k) { V.hoja = k; V.mantener = true; render(); setTimeout(() => { const i = document.querySelector('#mcCta .chj input'); if (i) i.focus() }, 50) },
  async _salir() { V.hoja = null; await ocupado('Cerrando sesión…', () => N().salir()); perfil = null; nube = null; V.pila = []; V.p = 'login'; V.msg = ''; render(); toast('Cerraste sesión') },
  _foto() { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'cFoto'; inp.style.display = 'none';
    inp.onchange = async () => { const f = inp.files && inp.files[0]; inp.remove(); if (!f) return; try { const { b, t } = await achicar(f); perfil = await ocupado('Subiendo tu foto…', () => N().subirAvatar(b, t)); render(); toast('📷 Foto actualizada') } catch (e) { toast(e.message) } };
    document.body.appendChild(inp); inp.click() },
  async _pais(v) { try { perfil = await N().actualizarPerfil({ pais: v || null }); toast('País guardado'); render() } catch (e) { toast(e.message) } },
  async _email() { const v = (document.getElementById('cNEm') || {}).value || ''; if (!/^\S+@\S+\.\S+$/.test(v)) return toast('Ese correo no es válido.'); V.hoja = null;
    try { await ocupado('Enviando…', () => N().cambiarEmail(v.trim())); toast('📧 Te mandamos un mail a ' + v + ' para confirmar el cambio') } catch (e) { toast(e.message) } },
  async _usuario() { const v = ((document.getElementById('cNUs') || {}).value || '').trim().toLowerCase(); if (!/^[a-z0-9_]{3,20}$/.test(v)) return toast('El nombre de usuario va de 3 a 20 letras minúsculas, números o "_".');
    if (v === nombre()) { V.hoja = null; render(); return } try { if (!(await N().usuarioLibre(v))) return toast('Ese nombre de usuario ya está en uso.'); V.hoja = null; perfil = await ocupado('Guardando…', () => N().actualizarPerfil({ usuario: v })); render(); toast('Nombre de usuario guardado') } catch (e) { toast(e.message) } },
  _amigos() { if (window.MCOnline) { MCOnline.abrir('amigos') } else toast('Amigos no está disponible') },
  _auto() { N().setAuto(!N().auto()); V.mantener = true; render(); toast(N().auto() ? 'Sincronización automática activada' : 'Sincronización automática apagada') },
  _menuNube(id) { V.sel = id; this._hoja('nubeMenu') },
  async _subir(id) { V.hoja = null; try { const r = await ocupado('Subiendo…', () => N().subir(id)); if (r.conflicto || r.masNueva) { N().preguntar(id, r); return } D().marcar('nube'); toast(r.igual ? '☁️ Ya estaba sincronizada' : `☁️ Partida subida (${r.comprimidoKB} KB)`); nube = await N().enLaNube(); render() } catch (e) { toast(e.message) } },
  async _bajar(id) { V.hoja = null; try { const loc = N().local(id), r0 = (nube || []).find(x => x.carrera === id), k = N().clasificar(loc, r0, N().metas()[id]);
      if (loc && (k === 'conflicto' || k === 'subir')) { N().preguntar(id, { conflicto: true, local: {}, nube: r0 }); return }
      await ocupado('Descargando…', () => N().bajar(id)); toast('☁️ Partida descargada: está en Partidas guardadas'); nube = await N().enLaNube(); render() } catch (e) { toast(e.message) } },
  async _renombrar() { const v = ((document.getElementById('cRen') || {}).value || '').trim(); if (!v) return; const id = V.sel; V.hoja = null;
    try { await ocupado('Guardando…', () => N().renombrarNube(id, v)); const loc = N().local(id); if (loc) { loc.c.saveName = v; try { LS.setItem('mc_career_v7_' + id, JSON.stringify(loc.c)) } catch (e) { } if (typeof career !== 'undefined' && career && career.id === id) career.saveName = v } nube = await N().enLaNube(); render(); toast('Nombre guardado') } catch (e) { toast(e.message) } },
  async _borrarNube() { const id = V.sel; V.hoja = null; try { await ocupado('Borrando…', () => N().borrarNube(id)); nube = await N().enLaNube(); render(); toast('Se borró de la nube') } catch (e) { toast(e.message) } },
  _st: k => { V.st = k; V.mantener = true; render() }, _lt: k => { V.lt = k; V.cat = null; V.mantener = true; render() }, _cat: c => { V.cat = V.cat === c ? null : c; V.mantener = true; render() },
  _opc: k => { V.opc = k; MCCuenta._hoja('opc') },
  _aj(k, v) { const a = ajustes(); a[k] = v; guardarAjustes(a); if (k === 'idioma') { try { if (window.setLanguage && currentLang() !== v) setLanguage(v) } catch (e) { } } if (k === 'dificultad') { try { if (typeof career !== 'undefined' && career) { career.difficulty = v; if (window.save) save() } } catch (e) { } } V.mantener = true; render(); toast('Guardado') },
  _mas() { cerrar(); try { go('more') } catch (e) { } },
  _texto(k) { ir('texto', { doc: k }) },
  async _clave() { const a = (document.getElementById('cPw1') || {}).value || '', b = (document.getElementById('cPw2') || {}).value || ''; if (a.length < 6) return msg('La contraseña tiene que tener al menos 6 caracteres.'); if (a !== b) return msg('Las dos contraseñas no coinciden.');
    try { await ocupado('Guardando…', () => N().nuevaClave(a)); msg('🔑 Contraseña cambiada.', true) } catch (e) { msg(e.message) } },
  async _borrarCuenta() { if (((document.getElementById('cBor') || {}).value || '').trim().toUpperCase() !== 'BORRAR') return toast('Escribí BORRAR para confirmar.'); V.hoja = null;
    try { await ocupado('Borrando tu cuenta…', () => N().borrarCuenta()); perfil = null; nube = null; V.pila = []; V.p = 'login'; render(); toast('Tu cuenta se borró') } catch (e) { toast(e.message) } },
  async _copiarInfo() { try { await navigator.clipboard.writeText('MODO CARRERA ' + version() + '\n' + navigator.userAgent); toast('Copiado') } catch (e) { toast('No se pudo copiar') } }
};
/* logros: con sesión, los nuevos se suben a la cuenta */
try { D().alNuevo(ids => { if (ses() && N()) N().subirLogros(ids.map(id => ({ logro: id, fecha: D().obtenidos()[id] || Date.now() }))).catch(() => null) }) } catch (e) { }
/* subir a la nube (también la automática) cuenta para el logro */
try { const oS = N().subir; N().subir = async function () { const r = await oS.apply(this, arguments); if (r && r.subida) try { D().marcar('nube') } catch (e) { } return r } } catch (e) { }
/* proveedores (Google/Apple) y ajustes al abrir */
aplicar();
/* Google/Apple: lo que diga config.js; el servidor se consulta recién al tocar el botón (sin cuenta, el juego no hace pedidos a internet) */
try { const C = (N() && N().config) || {}; V.prov = PROV = { google: !!C.google, apple: !!C.apple } } catch (e) { }
try { N().alCambiar(() => { if (host()) render() }) } catch (e) { }
})();
