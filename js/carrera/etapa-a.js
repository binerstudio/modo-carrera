/* ===== MODO CARRERA · ETAPA A del rediseño de la carrera: errores graves y equilibrio =====
   1) Valor de mercado con fórmula (GRL, potencial, edad, posición y años de contrato) que se recalcula al cambiar el
      GRL y al terminar cada temporada (MCValor).
   2) Entrenamiento: 3 entrenamientos y 3 recuperaciones por fecha, con especiales por video o gemas (MCEntreno).
   3) Sorteos: calendario de liga al azar en cada carrera y temporada, y sorteos con bombos y reglas para las copas
      (MCSorteo) con una animación corta.
   4) Escudo genérico prolijo (colores e iniciales del club) cuando no hay escudo real (MCEscudo).
   5) Camisetas del club del usuario en el campo táctico (MCCamisetaSVG).
   7) Presupuesto inicial según el GRL y la importancia del club y de su liga (MCPresupuesto).
   8) Partido: no se puede salir mientras se juega; panel de Tácticas/Cambios sin salir; sin barras de navegación.
   Las carreras guardadas se migran al abrirse (career.etapaA). Nada de esto toca el motor de partidos. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const C = () => {
    try {
      return typeof career !== "undefined" ? career : null;
    } catch (e) {
      return null;
    }
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const toast = (t) => {
    try {
      if (window.xToast) xToast(t);
    } catch (e) {}
  };
  function hash(s) {
    let h = 2166136261;
    s = String(s);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, R) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const grlDe = (club) => {
    try {
      return window.mcTeamGRL ? mcTeamGRL(club) : 70;
    } catch (e) {
      return 70;
    }
  };
  const paisDe = (club) => {
    try {
      return (window.mcCountryOf && mcCountryOf(club)) || "";
    } catch (e) {
      return "";
    }
  };
  const luz = (h) => {
    h = String(h || "#888888").replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    const v = parseInt(h, 16);
    return (((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255;
  };

  /* =========================================================
     1) VALOR DE MERCADO
     Fórmula (millones): base(GRL) × edad × potencial × posición × contrato × ancla.
     - base(GRL): curva que pasa por las medianas reales de la base de datos (GRL 60 ≈ 0,09 M, 70 ≈ 0,8 M, 80 ≈ 14 M, 90 ≈ 105 M).
     - edad: los jóvenes valen más; desde los 28 baja cada año.
     - potencial: a los jóvenes se les suma lo que todavía pueden crecer (pesa menos con los años).
     - posición: arquero 0,75 · defensor 0,9 · mediocampista 1 · delantero 1,15.
     - contrato: con 1 año o menos vale bastante menos (puede irse libre); con 4-5 años, algo más.
     - ancla: cada jugador conserva la relación entre su valor real y la fórmula (acotada entre 0,5 y 2), así una figura
       sigue valiendo más que otro del mismo GRL, pero los cambios (GRL, edad, contrato) los marca la fórmula.
     ========================================================= */
  const CURVA = [
    [35, 0.003],
    [40, 0.005],
    [45, 0.009],
    [50, 0.02],
    [55, 0.04],
    [60, 0.09],
    [65, 0.22],
    [70, 0.8],
    [75, 3.5],
    [80, 14],
    [85, 42],
    [90, 105],
    [95, 190],
    [99, 260],
  ];
  function base(r) {
    r = clamp(+r || 50, 35, 99);
    for (let i = 1; i < CURVA.length; i++) {
      const [r1, v1] = CURVA[i];
      if (r <= r1) {
        const [r0, v0] = CURVA[i - 1],
          t = (r - r0) / (r1 - r0);
        return Math.exp(Math.log(v0) + (Math.log(v1) - Math.log(v0)) * t);
      }
    }
    return CURVA[CURVA.length - 1][1];
  }
  function factorEdad(a) {
    a = +a || 25;
    if (a <= 19) return 1.35;
    if (a <= 21) return 1.3;
    if (a <= 23) return 1.18;
    if (a <= 25) return 1.08;
    if (a <= 27) return 1;
    if (a <= 29) return 0.88;
    if (a === 30) return 0.74;
    if (a === 31) return 0.62;
    if (a === 32) return 0.5;
    if (a === 33) return 0.4;
    if (a === 34) return 0.3;
    return a === 35 ? 0.22 : 0.15;
  }
  function factorPotencial(r, pot, a) {
    const gap = Math.max(0, (+pot || +r) - (+r || 0));
    if (!gap) return 1;
    const w = a <= 19 ? 0.6 : a <= 21 ? 0.5 : a <= 23 ? 0.35 : a <= 25 ? 0.15 : 0;
    return w ? base(r + gap * w) / base(r) : 1;
  }
  const POS_F = { POR: 0.75, DEF: 0.9, MED: 1, DEL: 1.15 };
  const factorContrato = (y) => {
    y = +y;
    if (!(y >= 0)) return 1;
    return y <= 0 ? 0.6 : y === 1 ? 0.75 : y === 2 ? 0.9 : y === 3 ? 1 : y === 4 ? 1.05 : 1.08;
  };
  function formula(p) {
    const r = +p.rating || 50,
      a = +p.age || 25;
    return base(r) * factorEdad(a) * factorPotencial(r, p.potential, a) * (POS_F[p.pos] || 1) * factorContrato(p.contract == null ? 3 : p.contract);
  }
  function redondear(v) {
    if (v >= 20) return Math.round(v * 2) / 2;
    if (v >= 1) return Math.round(v * 10) / 10;
    if (v >= 0.1) return Math.round(v * 100) / 100;
    return Math.max(0.005, Math.round(v * 1000) / 1000);
  }
  const firma = (p) => [p.rating, p.age, p.potential, p.pos, Math.min(5, Math.max(0, +p.contract || 0))].join("|");
  /* fija el ancla si el jugador todavía no la tiene (con su estado actual: no cambia su valor) */
  function anclar(p) {
    if (p.vAnc != null && p.vFir != null) return false;
    const f = formula(p);
    p.vAnc = +clamp(p.value > 0 && f > 0 ? p.value / f : 1, 0.5, 2).toFixed(4);
    p.vFir = firma(p);
    return true;
  }
  function valorDe(p) {
    const anc = p.vAnc != null ? p.vAnc : 1;
    return redondear(formula(p) * anc);
  }
  /* recalcula a quien cambió de GRL, edad, potencial, posición o contrato desde la última vez */
  function sincronizar(c, forzar) {
    if (!c || !Array.isArray(c.players)) return 0;
    let n = 0;
    c.players.forEach((p) => {
      if (!p || typeof p !== "object") return;
      if (anclar(p) && !forzar) return;
      const f = firma(p);
      if (forzar || f !== p.vFir) {
        const antes = p.value;
        p.value = valorDe(p);
        p.vFir = f;
        if (p.value !== antes) n++;
      }
    });
    return n;
  }
  /* jugadores del resto del mundo (base global): el valor real del año 0 se mantiene y, con los años, lo mueve la fórmula */
  function valorMundo(o) {
    const b = o._b || o;
    const ini = { rating: b.rating, age: b.age, potential: o.potential, pos: o.pos, contract: 3 };
    const anc = clamp(b.value > 0 ? b.value / formula(ini) : 1, 0.5, 2);
    return redondear(formula({ rating: o.rating, age: o.age, potential: o.potential, pos: o.pos, contract: 3 }) * anc);
  }
  window.MCValor = { formula, base, factorEdad, factorPotencial, factorContrato, valorDe, anclar, sincronizar, mundo: valorMundo, redondear };

  /* =========================================================
     2) ENTRENAMIENTO
     ========================================================= */
  const POR_FECHA = 3,
    COSTO_ENT = 50,   /* Etapa D: precios de las gemas (entrenamiento especial 50, recuperación especial 30) */
    COSTO_REC = 30;
  const GEMAS_INI = { Normal: 20, Difícil: 15, Experto: 10 };
  const claveFecha = (c) => c.season + "-" + (c.round || 0);
  function estadoEnt(c) {
    let e = c.entreno;
    const k = claveFecha(c);
    if (!e || typeof e !== "object") e = c.entreno = { k, ent: [], rec: [], esp: [], ve: 0, vr: 0, log: [] };
    if (e.k !== k) {
      e.k = k;
      e.ent = [];
      e.rec = [];
      e.esp = [];
      e.ve = 0;
      e.vr = 0;
    }
    e.log = Array.isArray(e.log) ? e.log : [];
    if (c.gemas == null) c.gemas = GEMAS_INI[c.difficulty] != null ? GEMAS_INI[c.difficulty] : 20;
    return e;
  }
  /* gemas: +1 por cada victoria de liga (se cuentan al guardar) */
  function sumarGemas(c) {
    const g = c.gemasW || (c.gemasW = { s: c.season, w: +c.w || 0 });
    if (g.s !== c.season) {
      g.s = c.season;
      g.w = +c.w || 0;
      return;
    }
    const w = +c.w || 0;
    if (w > g.w) {
      if (window.MCGemas) MCGemas.victoria(w - g.w);   /* Etapa D: la billetera (dispositivo o cuenta) */
      else c.gemas = (+c.gemas || 0) + (w - g.w);
      g.w = w;
    } else if (w < g.w) g.w = w;
  }
  const RITMO = (a) => (a <= 20 ? 0.3 : a <= 23 ? 0.22 : a <= 26 ? 0.15 : a <= 29 ? 0.09 : a <= 32 ? 0.05 : 0.03);
  const ATR = { POR: ["defending", "strength"], DEF: ["defending", "strength"], MED: ["passing", "stamina"], DEL: ["shooting", "pace"] };
  function mejoraDe(c, p) {
    const gap = (+p.potential || p.rating) - p.rating;
    if (gap <= 0) return 0;
    const inst = 1 + 0.08 * (((c.facilities && c.facilities.trainingPitches) || 1) - 1) + 0.05 * (((c.staff && c.staff.coach) || 1) - 1);
    return +(RITMO(+p.age || 25) * clamp(gap / 5, 0.2, 1) * clamp(inst, 1, 1.5)).toFixed(3);
  }
  function subirAtributo(p) {
    const k = (ATR[p.pos] || ATR.MED)[hash(p.name + p.rating) % 2];
    p[k] = Math.min(99, (+p[k] || 60) + 1);
  }
  const techo = (p) => Math.min(+p.potential || +p.rating, 99);
  function entrenar(i) {
    const c = C();
    if (!c) return { ok: false, msg: "No hay carrera abierta." };
    const p = c.players[i],
      e = estadoEnt(c);
    if (!p) return { ok: false, msg: "No se encontró el jugador." };
    if (e.ent.length >= POR_FECHA) return { ok: false, msg: `Ya usaste los ${POR_FECHA} entrenamientos de esta fecha.` };
    if (e.ent.includes(p.id)) return { ok: false, msg: `${p.name} ya entrenó en esta fecha.` };
    if (p.injury) return { ok: false, msg: `${p.name} está lesionado: no puede entrenar.` };
    if (p.rating >= techo(p)) return { ok: false, msg: `${p.name} ya llegó a su potencial (${techo(p)}).` };
    MCValor.anclar(p);
    const inc = mejoraDe(c, p);
    p.entP = +((+p.entP || 0) + inc).toFixed(3);
    let sube = false;
    if (p.entP >= 1) {
      p.entP = +(p.entP - 1).toFixed(3);
      p.rating = Math.min(techo(p), p.rating + 1);
      subirAtributo(p);
      sube = true;
    }
    if (p.rating >= techo(p)) p.entP = 0;
    p.fitness = Math.max(40, (+p.fitness || 80) - 5);
    e.ent.push(p.id);
    const msg = sube ? `⬆ ${p.name} subió a ${p.rating} de GRL.` : `${p.name} entrenó: ${Math.round(p.entP * 100)}% hacia el próximo punto de GRL.`;
    e.log.unshift(msg);
    e.log.length = Math.min(e.log.length, 8);
    MCValor.sincronizar(c);
    guardar();
    return { ok: true, sube, inc, msg };
  }
  function recuperar(i) {
    const c = C();
    if (!c) return { ok: false, msg: "No hay carrera abierta." };
    const p = c.players[i],
      e = estadoEnt(c);
    if (!p) return { ok: false, msg: "No se encontró el jugador." };
    if (e.rec.length >= POR_FECHA) return { ok: false, msg: `Ya usaste las ${POR_FECHA} recuperaciones de esta fecha.` };
    if (e.rec.includes(p.id)) return { ok: false, msg: `${p.name} ya hizo recuperación en esta fecha.` };
    if ((+p.fitness || 0) >= 100) return { ok: false, msg: `${p.name} ya tiene la energía al 100%.` };
    const antes = +p.fitness || 0;
    p.fitness = Math.min(100, antes + 20);
    e.rec.push(p.id);
    const msg = `${p.name} recuperó energía: ${antes}% → ${p.fitness}%${p.injury ? " (la lesión sigue: para acortarla usá la recuperación especial)" : ""}.`;
    e.log.unshift(msg);
    e.log.length = Math.min(e.log.length, 8);
    guardar();
    return { ok: true, msg };
  }
  /* especial: medio = 'video' (1 por fecha para entrenar y 1 para recuperar) o 'gemas' */
  function pagar(c, e, tipo, medio) {
    if (medio === "video") {
      const k = tipo === "ent" ? "ve" : "vr";
      if (e[k] >= 1) return "Ya viste el video de esta fecha. Probá con gemas o esperá a la próxima fecha.";
      e[k]++;
      return null;
    }
    /* Etapa D: 'probar' revisa sin cobrar; 'pagado' ya se cobró en la billetera (con cuenta, en el servidor) */
    if (medio === "probar") return "__probar__";
    if (medio === "pagado") return null;
    if (window.MCGemas) return MCGemas.cobrarSync(tipo === "ent" ? "entreno_especial" : "recuperacion_especial");
    const costo = tipo === "ent" ? COSTO_ENT : COSTO_REC;
    if ((+c.gemas || 0) < costo) return `Te faltan gemas (necesitás ${costo} 💎 y tenés ${+c.gemas || 0}).`;
    c.gemas -= costo;
    return null;
  }
  function entrenarEspecial(i, medio) {
    const c = C();
    if (!c) return { ok: false, msg: "No hay carrera abierta." };
    const p = c.players[i],
      e = estadoEnt(c);
    if (!p) return { ok: false, msg: "No se encontró el jugador." };
    if (p.injury) return { ok: false, msg: `${p.name} está lesionado: no puede entrenar.` };
    if (e.esp.includes("e" + p.id)) return { ok: false, msg: `${p.name} ya hizo un entrenamiento especial en esta fecha.` };
    if (p.rating >= techo(p)) return { ok: false, msg: `${p.name} ya llegó a su potencial (${techo(p)}): el especial no lo puede pasar.` };
    const err = pagar(c, e, "ent", medio);
    if (err) return { ok: false, msg: err };
    MCValor.anclar(p);
    p.rating = Math.min(techo(p), p.rating + 1);
    subirAtributo(p);
    if (p.rating >= techo(p)) p.entP = 0;
    e.esp.push("e" + p.id);
    const msg = `★ Entrenamiento especial: ${p.name} sube a ${p.rating} de GRL.`;
    e.log.unshift(msg);
    e.log.length = Math.min(e.log.length, 8);
    MCValor.sincronizar(c);
    guardar();
    return { ok: true, msg };
  }
  function recuperarEspecial(i, medio) {
    const c = C();
    if (!c) return { ok: false, msg: "No hay carrera abierta." };
    const p = c.players[i],
      e = estadoEnt(c);
    if (!p) return { ok: false, msg: "No se encontró el jugador." };
    if (e.esp.includes("r" + p.id)) return { ok: false, msg: `${p.name} ya hizo una recuperación especial en esta fecha.` };
    let msg;
    if (p.injury) {
      const w = +p.injWeeks || 1;
      if (w <= 1) return { ok: false, msg: `A ${p.name} le falta un solo partido: la lesión no se puede acortar más.` };
      const err = pagar(c, e, "rec", medio);
      if (err) return { ok: false, msg: err };
      p.injWeeks = Math.max(1, Math.floor(w / 2));
      msg = `★ Recuperación especial: la lesión de ${p.name} baja de ${w} a ${p.injWeeks} ${p.injWeeks === 1 ? "partido" : "partidos"}.`;
    } else {
      if ((+p.fitness || 0) >= 100) return { ok: false, msg: `${p.name} ya tiene la energía al 100%.` };
      const err = pagar(c, e, "rec", medio);
      if (err) return { ok: false, msg: err };
      p.fitness = 100;
      msg = `★ Recuperación especial: ${p.name} vuelve al 100% de energía.`;
    }
    e.esp.push("r" + p.id);
    e.log.unshift(msg);
    e.log.length = Math.min(e.log.length, 8);
    guardar();
    return { ok: true, msg };
  }
  function guardar() {
    try {
      if (window.save) save();
    } catch (e) {}
  }
  /* video de recompensa: si algún día se conecta un proveedor de anuncios (window.MCAnuncios.recompensa), se usa ese.
     Mientras tanto es un video de muestra de unos segundos (no hay anuncios reales en el juego). */
  function verVideo(listo) {
    if (window.MCAnuncios && typeof MCAnuncios.recompensa === "function") {
      try {
        return MCAnuncios.recompensa(listo);
      } catch (e) {}
    }
    const ms = window.MC_VIDEO_MS != null ? +window.MC_VIDEO_MS : 5000;
    const box = document.createElement("div");
    box.className = "ea-video";
    box.innerHTML = `<div class="ea-vbox"><b>Video de recompensa</b><p>Mirá el video hasta el final para recibir la recompensa.</p><div class="ea-vbar"><i></i></div><small>Video de muestra: el juego todavía no tiene anuncios.</small><button type="button" class="ea-vcan">Cancelar</button></div>`;
    document.body.appendChild(box);
    const bar = box.querySelector(".ea-vbar i");
    const t0 = Date.now();
    let fin = false;
    const tick = () => {
      if (fin) return;
      const k = Math.min(1, (Date.now() - t0) / Math.max(1, ms));
      bar.style.width = k * 100 + "%";
      if (k >= 1) {
        fin = true;
        box.remove();
        listo(true);
      } else requestAnimationFrame(tick);
    };
    box.querySelector(".ea-vcan").onclick = () => {
      fin = true;
      box.remove();
      listo(false);
    };
    requestAnimationFrame(tick);
  }

  /* ----- pantalla ----- */
  let TAB = "ent",
    FOCO = null;
  function asegurarPagina() {
    if ($("training")) return;
    const s = document.createElement("section");
    s.id = "training";
    s.className = "page";
    s.innerHTML = '<div id="mcEnt" class="m12x"></div>';
    const main = document.querySelector("main") || document.body;
    main.insertBefore(s, $("more") || null);
  }
  const POSN = { POR: "Arquero", DEF: "Defensor", MED: "Mediocampista", DEL: "Delantero" };
  function filaJugador(c, p, i, e) {
    const M = window.MC12 || {};
    const avatar = M.av ? M.av(p) : "";
    const nombre = esc(M.nm ? M.nm(p.name) : p.name);
    if (TAB === "ent") {
      const tope = p.rating >= techo(p),
        hecho = e.ent.includes(p.id),
        espHecho = e.esp.includes("e" + p.id),
        prog = Math.round((+p.entP || 0) * 100),
        inc = mejoraDe(c, p);
      const estado = p.injury ? '<em class="les">Lesionado</em>' : tope ? '<em class="top">En su potencial</em>' : hecho ? '<em class="ok">Entrenó</em>' : "";
      return `<div class="ea-pl${FOCO === p.id ? " foco" : ""}" id="eaP${p.id}">${avatar}<div class="ea-pi"><b>${nombre}</b><small><span class="pp ${p.pos}">${p.pos}</span>${p.age} años · GRL <strong>${p.rating}</strong> / POT <strong>${p.potential || p.rating}</strong>${estado}</small>
 <div class="ea-prog" title="Progreso hacia el próximo punto de GRL"><i style="width:${tope ? 100 : prog}%"></i></div><small class="ea-pt">${tope ? "Ya no mejora entrenando" : `${prog}% al próximo punto · +${Math.round(inc * 100)}% por sesión`}</small></div>
 <div class="ea-bt"><button class="ea-b" ${tope || hecho || p.injury || e.ent.length >= POR_FECHA ? "disabled" : ""} onclick="MCEntreno._ent(${i})">Entrenar</button><button class="ea-b esp" ${tope || espHecho || p.injury ? "disabled" : ""} onclick="MCEntreno._esp('ent',${i})">★ Especial</button></div></div>`;
    }
    const fit = +p.fitness || 0,
      hecho = e.rec.includes(p.id),
      espHecho = e.esp.includes("r" + p.id);
    const estado = p.injury
      ? `<em class="les">Lesionado · ${+p.injWeeks || 1} ${(+p.injWeeks || 1) === 1 ? "partido" : "partidos"}</em>`
      : hecho
        ? '<em class="ok">Recuperó</em>'
        : "";
    return `<div class="ea-pl${FOCO === p.id ? " foco" : ""}" id="eaP${p.id}">${avatar}<div class="ea-pi"><b>${nombre}</b><small><span class="pp ${p.pos}">${p.pos}</span>${esc(POSN[p.pos] || "")}${estado}</small>
 <div class="ea-prog en ${fit < 60 ? "lo" : fit < 80 ? "md" : ""}"><i style="width:${fit}%"></i></div><small class="ea-pt">Energía ${fit}%</small></div>
 <div class="ea-bt"><button class="ea-b" ${fit >= 100 || hecho || e.rec.length >= POR_FECHA ? "disabled" : ""} onclick="MCEntreno._rec(${i})">Recuperar</button><button class="ea-b esp" ${espHecho || (!p.injury && fit >= 100) || (p.injury && (+p.injWeeks || 1) <= 1) ? "disabled" : ""} onclick="MCEntreno._esp('rec',${i})">★ Especial</button></div></div>`;
  }
  function render() {
    asegurarPagina();
    const c = C(),
      box = $("mcEnt");
    if (!c || !box) return;
    const e = estadoEnt(c);
    sumarGemas(c);
    const M = window.MC12 || {};
    const head = M.hdr && M.TOP ? M.hdr(c, M.TOP, "ent") : "";
    const orden = c.players
      .map((p, i) => ({ p, i }))
      .sort((a, b) =>
        TAB === "ent"
          ? (a.p.rating >= techo(a.p)) - (b.p.rating >= techo(b.p)) || (+a.p.age || 0) - (+b.p.age || 0) || b.p.rating - a.p.rating
          : !!b.p.injury - !!a.p.injury || (+a.p.fitness || 0) - (+b.p.fitness || 0),
      );
    const usados = TAB === "ent" ? e.ent.length : e.rec.length;
    const video = TAB === "ent" ? e.ve : e.vr;
    box.innerHTML = `<div class="w">${head}
 <div class="ea-top"><div class="ea-ti"><div><h2>Entrenamiento</h2><p>Fecha ${(c.round || 0) + 1} · temporada ${c.season}/${String(c.season + 1).slice(-2)}</p></div></div>
  <div class="ea-cnt"><div class="${e.ent.length >= POR_FECHA ? "fin" : ""}"><small>Entrenamientos</small><b id="eaCntEnt">${POR_FECHA - e.ent.length}/${POR_FECHA}</b></div><div class="${e.rec.length >= POR_FECHA ? "fin" : ""}"><small>Recuperaciones</small><b id="eaCntRec">${POR_FECHA - e.rec.length}/${POR_FECHA}</b></div><div class="gem"><small>Gemas</small><b id="eaGemas">${+c.gemas || 0}</b></div></div>
  <p class="ea-nota">Se renuevan cada fecha. +1 gema por victoria de liga.</p></div>
 <div class="ea-tabs"><button class="${TAB === "ent" ? "on" : ""}" onclick="MCEntreno._tab('ent')">Entrenar</button><button class="${TAB === "rec" ? "on" : ""}" onclick="MCEntreno._tab('rec')">Recuperar</button></div>
 <div class="ea-info">${
   TAB === "ent"
     ? `<b>Entrenar</b> (${usados}/${POR_FECHA}): mejora gradual hasta el potencial. <b>Especial</b>: +1 GRL (video ${video ? "usado" : "disponible"} o ${COSTO_ENT} gemas).`
     : `<b>Recuperar</b> (${usados}/${POR_FECHA}): +20% de energía. <b>Especial</b>: energía al 100% o lesión a la mitad (video ${video ? "usado" : "disponible"} o ${COSTO_REC} gemas).`
 }</div>
 ${e.log.length ? `<div class="ea-log">${e.log.slice(0, 3).map((x) => `<p>${esc(x)}</p>`).join("")}</div>` : ""}
 <div class="ea-list">${orden.map((x) => filaJugador(c, x.p, x.i, e)).join("")}</div></div>`;
    try {
      if (M.icons) M.icons(box);
    } catch (er) {}
    if (FOCO != null) {
      const el = $("eaP" + FOCO);
      if (el) el.scrollIntoView({ block: "center" });
      FOCO = null;
    }
  }
  function resultado(r) {
    toast(r.msg);
    render();
  }
  function especial(tipo, i) {
    const c = C();
    if (!c) return;
    const e = estadoEnt(c),
      p = c.players[i];
    if (!p) return;
    const costo = tipo === "ent" ? COSTO_ENT : COSTO_REC,
      usado = tipo === "ent" ? e.ve : e.vr;
    const que =
      tipo === "ent"
        ? `+1 de GRL para ${esc(p.name)} (${p.rating} → ${Math.min(techo(p), p.rating + 1)}).`
        : p.injury
          ? `Acorta la lesión de ${esc(p.name)} de ${+p.injWeeks || 1} a ${Math.max(1, Math.floor((+p.injWeeks || 1) / 2))} partidos.`
          : `${esc(p.name)} vuelve al 100% de energía.`;
    try {
      openModal(
        `<div class="eyebrow">★ ${tipo === "ent" ? "ENTRENAMIENTO" : "RECUPERACIÓN"} ESPECIAL</div><h2>${esc(p.name)}</h2><p>${que}</p>
 <button class="btn" style="width:100%" ${usado ? "disabled" : ""} onclick="MCEntreno._pagar('${tipo}',${i},'video')">▶ VER VIDEO ${usado ? "(ya usado en esta fecha)" : "(1 por fecha)"}</button>
 <button class="btn secondary" style="width:100%;margin-top:7px" ${(+c.gemas || 0) < costo ? "disabled" : ""} onclick="MCEntreno._pagar('${tipo}',${i},'gemas')">USAR ${costo} 💎 (tenés ${+c.gemas || 0})</button>
 <button class="btn ghost" style="width:100%;margin-top:7px" onclick="closeModal()">CANCELAR</button>`,
      );
    } catch (er) {}
  }
  function pagarEspecial(tipo, i, medio) {
    try {
      closeModal();
    } catch (e) {}
    const hacer = () => resultado(tipo === "ent" ? entrenarEspecial(i, medio) : recuperarEspecial(i, medio));
    if (medio === "video") {
      const c = C(),
        e = c && estadoEnt(c);
      if (e && (tipo === "ent" ? e.ve : e.vr) >= 1) return resultado({ ok: false, msg: "Ya viste el video de esta fecha." });
      verVideo((ok) => (ok ? hacer() : toast("Video cancelado: no se aplicó nada.")));
    } else hacer();
  }
  function abrir(i) {
    const c = C();
    if (c && i != null && c.players[i]) FOCO = c.players[i].id;
    go("training");
  }
  window.MCEntreno = {
    POR_FECHA,
    COSTO_ENT,
    COSTO_REC,
    estado: (c) => estadoEnt(c || C()),
    entrenar,
    recuperar,
    entrenarEspecial,
    recuperarEspecial,
    mejoraDe,
    verVideo,
    render,
    abrir,
    _tab: (t) => {
      TAB = t;
      render();
    },
    _ent: (i) => resultado(entrenar(i)),
    _rec: (i) => resultado(recuperar(i)),
    _esp: especial,
    _pagar: pagarEspecial,
  };
  /* los botones viejos (fichas anteriores) ya no entrenan ni recuperan sin límite: llevan al apartado de entrenamiento */
  window.trainPlayer = (i) => abrir(i);
  window.recoverPlayer = (i) => {
    TAB = "rec";
    abrir(i);
  };

  /* =========================================================
     7) PRESUPUESTO INICIAL
     base según el GRL del plantel × peso de la liga × importancia del club × dificultad
     ========================================================= */
  const LIGA_F = {
    Inglaterra: 1.25,
    España: 1,
    Alemania: 0.95,
    Italia: 0.9,
    Francia: 0.8,
    "Arabia Saudita": 1.05,
    Portugal: 0.62,
    "Países Bajos": 0.62,
    Turquía: 0.62,
    Bélgica: 0.5,
    Escocia: 0.45,
    Brasil: 0.55,
    México: 0.55,
    "Estados Unidos": 0.55,
    Argentina: 0.55,
    Qatar: 0.6,
    "Emiratos Árabes Unidos": 0.55,
    Japón: 0.45,
    China: 0.45,
    Rusia: 0.5,
    Grecia: 0.45,
    Austria: 0.45,
    Suiza: 0.45,
    Dinamarca: 0.42,
    Ucrania: 0.42,
  };
  const CONF_F = { UEFA: 0.4, CONMEBOL: 0.32, CONCACAF: 0.3, AFC: 0.32, CAF: 0.25, OFC: 0.22 };
  function factorLiga(pais) {
    const p = String(pais || "").split(" · ")[0];
    let f = LIGA_F[p];
    if (f == null) {
      let conf = "";
      try {
        conf = window.MC10 && MC10.confOf ? MC10.confOf(p) : "";
      } catch (e) {}
      f = CONF_F[conf] || 0.3;
    }
    /* divisiones de ascenso: menos dinero que la primera del mismo país */
    if (/ · /.test(String(pais || ""))) f *= /Segunda|Championship|Serie B|2\. Bundesliga|Ligue 2|B Nacional|Primera Nacional|Série B/i.test(pais) ? 0.55 : 0.35;
    return f;
  }
  function presupuesto(club, pais, dificultad) {
    const g = grlDe(club);
    const b = 120 * Math.pow(1.18, g - 86.5);
    let tier = 3;
    try {
      if (typeof CLUB_TIER !== "undefined" && CLUB_TIER[club]) tier = CLUB_TIER[club];
    } catch (e) {}
    const imp = 0.85 + 0.06 * clamp(tier, 1, 5);
    const dif = dificultad === "Experto" ? 0.5 : dificultad === "Difícil" ? 0.75 : 1;
    const v = b * factorLiga(pais || paisDe(club)) * imp * dif;
    return v >= 10 ? Math.round(v) : Math.max(0.5, Math.round(v * 10) / 10);
  }
  window.MCPresupuesto = { calcular: presupuesto, factorLiga };
  window.mcPresupuestoInicial = (club, pais, dif) => presupuesto(club, pais, dif);

  /* =========================================================
     3) SORTEOS
     ========================================================= */
  /* calendario de liga: el orden de los rivales sale al azar (semilla: carrera + temporada); el método del círculo mantiene
     local y visitante alternados */
  window.mcMezclarLiga = function (teams, c) {
    const R = rng(hash((c && c.id ? c.id : "x") + "|" + (c ? c.season : 0) + "|liga"));
    return shuffle(teams, R);
  };
  window.mcInicioLiga = function (c) {
    return rng(hash((c && c.id ? c.id : "x") + "|" + (c ? c.season : 0) + "|inicio"))() < 0.5 ? 0 : 1;
  };
  const porFuerza = (t) => t.slice().sort((a, b) => grlDe(b) - grlDe(a) || String(a).localeCompare(String(b)));
  /* grupos: 4 bombos por fuerza (bombo 1 = cabezas de serie). Dos clubes del mismo país no comparten grupo (si se puede). */
  function sorteoGrupos(teams, ng, R) {
    const orden = porFuerza(teams).slice(0, ng * 4);
    const bombos = [0, 1, 2, 3].map((k) => orden.slice(k * ng, (k + 1) * ng));
    const pais = new Map(orden.map((t) => [t, paisDe(t) || "?" + t]));
    let mejor = null;
    for (let intento = 0; intento < 60 && !mejor; intento++) {
      const grupos = [...Array(ng)].map(() => []),
        pasos = [];
      let ok = true;
      for (let b = 0; b < 4 && ok; b++) {
        const bolillas = shuffle(bombos[b], R);
        /* asignación con vuelta atrás: cada bolilla va al primer grupo libre sin otro club de su país */
        const libres = (t, usados) => grupos.map((g, gi) => gi).filter((gi) => !usados.has(gi) && !grupos[gi].some((x) => pais.get(x) === pais.get(t)));
        const asign = new Array(bolillas.length);
        const usados = new Set();
        const dfs = (k) => {
          if (k === bolillas.length) return true;
          for (const gi of libres(bolillas[k], usados)) {
            usados.add(gi);
            asign[k] = gi;
            if (dfs(k + 1)) return true;
            usados.delete(gi);
          }
          return false;
        };
        if (!dfs(0)) {
          /* sin solución respetando países: se permite repetir país (pasa con muchos clubes de un mismo país) */
          if (intento < 50) {
            ok = false;
            break;
          }
          const lib = grupos.map((g, gi) => gi).filter((gi) => grupos[gi].length === b);
          bolillas.forEach((t, k) => (asign[k] = lib[k]));
        }
        bolillas.forEach((t, k) => {
          grupos[asign[k]].push(t);
          pasos.push([t, asign[k], b]);
        });
      }
      if (ok) mejor = { groups: grupos, bombos, pasos };
    }
    return mejor;
  }
  /* fase liga (tipo Champions): 4 bombos; cada club juega con 2 de cada bombo (uno de local y otro de visitante), nunca con
     uno de su país y con no más de 2 del mismo país. Después se arma el calendario de las fechas. */
  function sorteoSuizo(teams, mds, R) {
    const n = teams.length;
    if (n % 4 || n < 12 || mds !== 8) return null;
    const k = n / 4;
    const orden = porFuerza(teams);
    const bombos = [0, 1, 2, 3].map((b) => orden.slice(b * k, (b + 1) * k));
    const pais = new Map(orden.map((t) => [t, paisDe(t) || "?" + t]));
    const mismo = (a, b) => pais.get(a) === pais.get(b);
    /* emparejamiento perfecto al azar entre dos listas (con vuelta atrás), evitando pares prohibidos */
    /* rivales por país de cada club en el sorteo en curso (máximo 2 del mismo país) */
    let cnt = new Map();
    const clave = (x, y) => x + "|" + pais.get(y);
    const lleno = (a, b) => (cnt.get(clave(a, b)) || 0) >= 2 || (cnt.get(clave(b, a)) || 0) >= 2;
    const sumar = (a, b, d) => {
      cnt.set(clave(a, b), (cnt.get(clave(a, b)) || 0) + d);
      cnt.set(clave(b, a), (cnt.get(clave(b, a)) || 0) + d);
    };
    function emparejar(A, B, prohibido) {
      const B2 = shuffle(B, R),
        usado = new Set(),
        res = new Map();
      const A2 = shuffle(A, R);
      let pasos = 0;
      const dfs = (i) => {
        if (i === A2.length) return true;
        if (++pasos > 20000) return false;
        const a = A2[i];
        for (const b of B2) {
          if (usado.has(b) || prohibido(a, b, res) || lleno(a, b)) continue;
          usado.add(b);
          res.set(a, b);
          sumar(a, b, 1);
          if (dfs(i + 1)) return true;
          sumar(a, b, -1);
          usado.delete(b);
          res.delete(a);
        }
        return false;
      };
      return dfs(0) ? res : null;
    }
    for (let intento = 0; intento < 80; intento++) {
      const partidos = []; // [local, visitante]
      cnt = new Map();
      let ok = true;
      for (let i = 0; i < 4 && ok; i++) {
        /* dentro del bombo: permutación sin puntos fijos ni ciclos de 2 (cada club 1 local y 1 visitante) */
        const P = bombos[i];
        const pi = emparejar(P, P, (a, b, res) => a === b || mismo(a, b) || res.get(b) === a);
        if (!pi) {
          ok = false;
          break;
        }
        P.forEach((a) => partidos.push([a, pi.get(a)]));
        for (let j = i + 1; j < 4 && ok; j++) {
          const Q = bombos[j];
          const sg = emparejar(P, Q, (a, b) => mismo(a, b));
          if (!sg) {
            ok = false;
            break;
          }
          const tau = emparejar(P, Q, (a, b) => mismo(a, b) || sg.get(a) === b);
          if (!tau) {
            ok = false;
            break;
          }
          P.forEach((a) => {
            partidos.push([a, sg.get(a)]); // a local
            partidos.push([tau.get(a), a]); // a visitante
          });
        }
      }
      if (!ok) continue;
      /* no más de 2 rivales del mismo país */
      const rivPais = new Map();
      let exceso = false;
      partidos.forEach(([h, a]) => {
        [
          [h, a],
          [a, h],
        ].forEach(([x, y]) => {
          const key = x + "|" + pais.get(y),
            v = (rivPais.get(key) || 0) + 1;
          rivPais.set(key, v);
          if (v > 2) exceso = true;
        });
      });
      if (exceso && intento < 60) continue;
      const fechas = calendario(partidos, teams, mds, R);
      if (!fechas) continue;
      const fx = [];
      fechas.forEach((d, md) => d.forEach(([h, a]) => fx.push({ g: 0, md, h, a, gh: null, ga: null })));
      return { fx, bombos };
    }
    return null;
  }
  /* reparte los partidos en fechas: en cada fecha juegan todos una vez (emparejamientos perfectos con vuelta atrás) */
  function calendario(partidos, teams, mds, R) {
    for (let intento = 0; intento < 40; intento++) {
      let resto = shuffle(partidos, R);
      const fechas = [];
      let ok = true;
      for (let md = 0; md < mds && ok; md++) {
        const deg = new Map(teams.map((t) => [t, []]));
        resto.forEach((m, i) => {
          deg.get(m[0]).push(i);
          deg.get(m[1]).push(i);
        });
        const usado = new Set(),
          elegidos = [];
        let pasos = 0;
        const dfs = () => {
          if (++pasos > 30000) return false;
          let mejorT = null,
            opc = null;
          for (const t of teams) {
            if (usado.has(t)) continue;
            const o = deg.get(t).filter((i) => !usado.has(resto[i][0]) && !usado.has(resto[i][1]));
            if (!opc || o.length < opc.length) {
              mejorT = t;
              opc = o;
              if (!o.length) break;
            }
          }
          if (mejorT == null) return true;
          for (const i of shuffle(opc, R)) {
            const [h, a] = resto[i];
            usado.add(h);
            usado.add(a);
            elegidos.push(i);
            if (dfs()) return true;
            elegidos.pop();
            usado.delete(h);
            usado.delete(a);
          }
          return false;
        };
        if (!dfs()) {
          ok = false;
          break;
        }
        const set = new Set(elegidos);
        fechas.push(elegidos.map((i) => resto[i]));
        resto = resto.filter((_, i) => !set.has(i));
      }
      if (ok && !resto.length) return fechas;
    }
    return null;
  }
  /* cruces después de la fase de grupos: primero contra segundo de OTRO grupo y de otro país (si se puede);
     el primero define de local (va como "a" en la segunda posición de la llave) */
  function sorteoCruces(primeros, segundos, R) {
    const n = primeros.length;
    const grupoDe = new Map();
    primeros.forEach((t, i) => grupoDe.set(t, i));
    segundos.forEach((t, i) => grupoDe.set(t, i));
    for (let intento = 0; intento < 200; intento++) {
      const S = shuffle(segundos, R),
        usado = new Set(),
        res = [];
      let ok = true;
      for (const p of shuffle(primeros, R)) {
        const estricto = intento < 150;
        const o = S.find((s) => !usado.has(s) && grupoDe.get(s) !== grupoDe.get(p) && (!estricto || paisDe(s) !== paisDe(p)));
        if (!o) {
          ok = false;
          break;
        }
        usado.add(o);
        res.push([p, o]);
      }
      if (ok && res.length === n) return res;
    }
    return primeros.map((p, i) => [p, segundos[(i + 1) % n]]);
  }
  /* copa nacional: los más fuertes son cabezas de serie (no se cruzan entre sí en la primera ronda) y el más chico es local.
     Devuelve el orden de equipos que usa el armado de la llave (de a pares: local, visitante). */
  function sorteoCopa(ord, R) {
    const t = porFuerza(ord);
    let P = 1;
    while (P * 2 <= t.length) P *= 2;
    if (P === t.length) {
      const cab = shuffle(t.slice(0, P / 2), R),
        resto = shuffle(t.slice(P / 2), R),
        out = [];
      cab.forEach((c, i) => out.push(resto[i], c));
      return { orden: out, bombos: [t.slice(0, P / 2), t.slice(P / 2)] };
    }
    /* con ronda previa: juegan la previa los más chicos (entre ellos, sorteados) y los demás esperan */
    const extra = t.length - P,
      directos = t.slice(0, t.length - extra * 2),
      previa = shuffle(t.slice(t.length - extra * 2), R);
    /* la llave de la ronda previa cruza la bolilla i con la del otro extremo: el más chico de cada cruce va primero (local) */
    const m = previa.length,
      pre = new Array(m);
    for (let i = 0; i < m / 2; i++) {
      const [x, y] = [previa[2 * i], previa[2 * i + 1]].sort((a, b) => grlDe(a) - grlDe(b));
      pre[i] = x;
      pre[m - 1 - i] = y;
    }
    const out = directos.concat(pre);
    return { orden: out, bombos: [directos, t.slice(t.length - extra * 2)], previa: true };
  }
  window.MCSorteo = { grupos: sorteoGrupos, suizo: sorteoSuizo, cruces: sorteoCruces, copa: sorteoCopa, calendario, porFuerza, rng, hash };

  /* ----- animación del sorteo (al empezar cada temporada, para las copas del usuario) ----- */
  let SORTEO_ABIERTO = false;
  function compsConSorteo(c) {
    let w = null;
    try {
      w = window.mcEnsureComps ? mcEnsureComps() : null;
    } catch (e) {}
    const list = (w && w.list) || [];
    return list.filter((k) => k.sorteo && k.teams && k.teams.includes(c.club));
  }
  function revisarSorteo() {
    const c = C();
    if (!c || SORTEO_ABIERTO || (window.MCPartido && MCPartido.activo && MCPartido.activo())) return;
    if (!document.querySelector("#dashboard.active")) return;
    if (c.sorteoVisto === c.season) return;
    const comps = compsConSorteo(c);
    c.sorteoVisto = c.season;
    if (!comps.length) return;
    mostrarSorteo(comps, 0);
  }
  function mostrarSorteo(comps, k) {
    const c = C();
    const comp = comps[k];
    if (!comp || !c) {
      cerrarSorteo();
      return;
    }
    SORTEO_ABIERTO = true;
    const S = comp.sorteo;
    const badge = (n, s) => {
      try {
        return clubBadge(n, s);
      } catch (e) {
        return "";
      }
    };
    let ov = $("eaSorteo");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "eaSorteo";
      document.body.appendChild(ov);
    }
    const bombosH = (S.bombos || [])
      .map(
        (b, i) =>
          `<div class="eb"><h5>${S.tipo === "copa" ? (i === 0 ? "Cabezas de serie" : "Bombo 2") : "Bombo " + (i + 1)}</h5>${b.map((t) => `<span class="bol" data-t="${esc(t)}" title="${esc(t)}">${badge(t, 22)}</span>`).join("")}</div>`,
      )
      .join("");
    let destino = "";
    const pasos = [];
    if (S.tipo === "grupos") {
      destino = `<div class="eg">${comp.stages[0].groups.map((g, gi) => `<div class="egr"><h6>Grupo ${String.fromCharCode(65 + gi)}</h6>${g.map(() => '<div class="slot"></div>').join("")}</div>`).join("")}</div>`;
      (S.pasos || []).forEach(([t, gi, b]) => pasos.push({ t, sel: `.egr:nth-child(${gi + 1}) .slot:nth-child(${b + 2})` }));
    } else {
      /* fase liga o copa: se muestran los rivales del usuario */
      const st = comp.stages[0];
      let riv = [];
      if (st.type === "grp") riv = st.fx.filter((f) => f.h === c.club || f.a === c.club).map((f) => [f.h === c.club ? f.a : f.h, f.h === c.club ? "L" : "V", f.md]);
      else {
        const tie = (st.ties || []).find((t) => t.a === c.club || t.b === c.club);
        if (tie) riv = [[tie.a === c.club ? tie.b : tie.a, tie.a === c.club ? "L" : "V", 0]];
      }
      riv.sort((a, b) => a[2] - b[2]);
      destino = `<h4 class="er">${riv.length > 1 ? "Tus 8 rivales" : st.type === "ko" && !riv.length ? "Tu club espera en la próxima ronda" : "Tu rival"}</h4><div class="eriv">${riv.map((r, i) => `<div class="rv" data-i="${i}"><span class="slot"></span><small>${S.tipo === "suizo" ? "Fecha " + (r[2] + 1) + " · " : ""}${r[1] === "L" ? "Local" : "Visitante"}</small></div>`).join("")}</div>`;
      riv.forEach((r, i) => pasos.push({ t: r[0], sel: `.rv[data-i="${i}"] .slot`, nombre: true }));
    }
    ov.innerHTML = `<div class="es-box" role="dialog" aria-label="Sorteo de ${esc(comp.name)}"><div class="es-h"><span>🎱</span><div><small>SORTEO · ${esc(String(c.season))}/${String(c.season + 1).slice(-2)}</small><b>${esc(comp.name)}</b></div></div>
 <div class="es-bombos">${bombosH}</div><div class="es-dest">${destino}</div>
 <p class="es-reg">${esc(S.reglas || "")}</p>
 <div class="es-bt"><button type="button" class="es-skip">Saltar animación</button><button type="button" class="es-next" disabled>${k + 1 < comps.length ? "Siguiente sorteo →" : "Continuar"}</button></div></div>`;
    ov.classList.add("on");
    const fin = () => {
      pasos.forEach((p) => poner(p));
      ov.querySelector(".es-next").disabled = false;
      ov.querySelector(".es-skip").style.visibility = "hidden";
    };
    function poner(p) {
      const el = ov.querySelector(p.sel);
      if (!el || el.dataset.ok) return;
      el.dataset.ok = 1;
      el.innerHTML = badge(p.t, 26) + (p.nombre ? `<b>${esc(p.t)}</b>` : "");
      el.title = p.t;
      el.classList.add("in");
      ov.querySelectorAll(".bol").forEach((b) => {
        if (b.dataset.t === p.t) b.classList.add("out");
      });
    }
    const ms = window.MC_SORTEO_MS != null ? +window.MC_SORTEO_MS : Math.max(60, Math.min(400, 4200 / Math.max(1, pasos.length)));
    let i = 0,
      timer = null;
    const paso = () => {
      if (!ov.classList.contains("on")) return;
      if (i >= pasos.length) return fin();
      poner(pasos[i++]);
      timer = setTimeout(paso, ms);
    };
    timer = setTimeout(paso, ms ? 350 : 0);
    ov.querySelector(".es-skip").onclick = () => {
      clearTimeout(timer);
      i = pasos.length;
      fin();
    };
    ov.querySelector(".es-next").onclick = () => {
      clearTimeout(timer);
      if (k + 1 < comps.length) mostrarSorteo(comps, k + 1);
      else cerrarSorteo();
    };
  }
  function cerrarSorteo() {
    SORTEO_ABIERTO = false;
    const ov = $("eaSorteo");
    if (ov) ov.classList.remove("on");
    guardar();
  }
  window.MCSorteoVer = { revisar: revisarSorteo, mostrar: (id) => {
      const c = C();
      if (!c) return;
      let comps = compsConSorteo(c).filter((k) => !id || k.id === id);
      if (!comps.length && id) {
        try {
          comps = ((mcEnsureComps() || {}).list || []).filter((k) => k.id === id && k.sorteo);
        } catch (e) {}
      }
      if (comps.length) mostrarSorteo(comps, 0);
    }, cerrar: cerrarSorteo, abierto: () => SORTEO_ABIERTO };

  /* =========================================================
     4) ESCUDO GENÉRICO: escudo con los colores del club y sus iniciales (cuando no hay escudo real)
     ========================================================= */
  const PAL = ["#c8102e", "#0033a0", "#006a3d", "#f2b705", "#111111", "#6cabdd", "#7a1e33", "#f37021", "#5c2d91", "#00a3e0", "#0b6623", "#1b2a4a"];
  function coloresDe(n) {
    try {
      const T = window.MCCamisetas && MCCamisetas.tabla && MCCamisetas.tabla[n];
      if (T) return [T[1], T[2] && T[2] !== T[1] ? T[2] : luz(T[1]) > 0.5 ? "#1b2a4a" : "#ffffff"];
    } catch (e) {}
    try {
      const R = window.MCDiv || window.MCDivisiones;
      const x = R && R.club && R.club.get && R.club.get(n);
      if (x && x.col) {
        const k = String(x.col).split("/");
        return ["#" + k[0], "#" + (k[2] && k[2] !== k[0] ? k[2] : k[1] || "ffffff")];
      }
    } catch (e) {}
    try {
      if (window.MCCamisetas) {
        const g = MCCamisetas.generico(n);
        return [g.c1, g.c2];
      }
    } catch (e) {}
    const h = hash(n);
    const a = PAL[h % PAL.length];
    let b = PAL[(h >>> 7) % PAL.length];
    if (a === b) b = luz(a) > 0.5 ? "#1b2a4a" : "#ffffff";
    return [a, b];
  }
  const NOISE = /^(FC|CF|CD|SD|UD|AC|AS|SC|US|SS|FK|SV|VfL|VfB|TSV|CA|CS|SE|EC|AD|RC|RCD|AFC|KF|NK|HNK|PFC|FCI|JK|IF|BK|IK|SK|KV|KAA|KRC|KVC|de|del|la|las|los|el|of|the|y|e|da|do|di|dos|des|du)$/i;
  function iniciales(n) {
    const w = String(n || "")
      .replace(/\(.*?\)/g, " ")
      .replace(/[’'.]/g, "")
      .split(/[\s\-]+/)
      .filter(Boolean);
    const sig = w.filter((x) => !NOISE.test(x) && !/^\d+$/.test(x));
    const usar = sig.length ? sig : w;
    if (usar.length === 1) return usar[0].slice(0, 3).toUpperCase();
    return usar
      .map((x) => x[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();
  }
  const CACHE_ESC = new Map();
  function escudoGenerico(n) {
    n = String(n || "");
    if (CACHE_ESC.has(n)) return CACHE_ESC.get(n);
    let [a, b] = coloresDe(n);
    if (Math.abs(luz(a) - luz(b)) < 0.18) b = luz(a) > 0.5 ? "#14213d" : "#ffffff";
    const h = hash("esc" + n),
      dis = h % 4,
      ini = iniciales(n),
      tc = luz(a) > 0.62 ? "#14213d" : "#ffffff",
      fs = ini.length > 2 ? 15 : 19;
    const forma = "M32 4 L57 11 V31 C57 46 46 55.5 32 60 C18 55.5 7 46 7 31 V11 Z";
    const deco =
      dis === 0
        ? `<path d="M7 11 L57 11 V19 H7 Z" fill="${b}"/>`
        : dis === 1
          ? `<path d="M26 4 H38 V60 C36 59 34 59.5 32 60 C30 59.5 28 59 26 58 Z" fill="${b}" opacity=".9"/>`
          : dis === 2
            ? `<path d="M7 40 L57 18 V27 L9 47 Z" fill="${b}" opacity=".9"/>`
            : `<path d="M32 4 L57 11 V31 C57 46 46 55.5 32 60 Z" fill="${b}" opacity=".9"/>`;
    const textoFondo = dis === 3 || dis === 1 ? `<rect x="14" y="${36 - fs + 2}" width="36" height="${fs + 4}" rx="4" fill="${a}" opacity=".92"/>` : "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><clipPath id="c"><path d="${forma}"/></clipPath></defs><path d="${forma}" fill="${a}"/><g clip-path="url(#c)">${deco}</g>${textoFondo}<path d="${forma}" fill="none" stroke="${luz(b) > 0.5 && luz(a) > 0.5 ? "#14213d" : b}" stroke-width="3.2"/><path d="M32 7.5 L53.5 13.6 V31 C53.5 44 44 52 32 56.2 C20 52 10.5 44 10.5 31 V13.6 Z" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="1"/><text x="32" y="38" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="${fs}" text-anchor="middle" fill="${tc}" stroke="${tc === "#ffffff" ? "#00000055" : "#ffffff66"}" stroke-width=".6" letter-spacing=".5">${ini.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></svg>`;
    const uri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    CACHE_ESC.set(n, uri);
    return uri;
  }
  window.MCEscudo = { generico: escudoGenerico, iniciales, colores: coloresDe };
  /* el respaldo final de los escudos (antes un cuadrado con letras) pasa a ser el escudo genérico */
  (function () {
    const o = window.clubBadge;
    if (typeof o !== "function" || o._ea) return;
    const w = function (name, size) {
      let h = String(o.apply(this, arguments));
      if (h.includes("club-badge-fallback")) {
        const s = size || 34;
        h = h.replace(
          /<span class="club-badge-fallback"[^>]*>[^<]*<\/span>/,
          `<img class="club-badge club-badge-gen" src="${escudoGenerico(String(name || ""))}" alt="" width="${s}" height="${s}" style="display:none;width:${s}px;height:${s}px">`,
        );
      }
      return h;
    };
    w._ea = 1;
    window.clubBadge = w;
  })();
  /* escudo genérico de las divisiones (registro de clubes de ascenso) */
  try {
    const R = window.MCDiv || window.MCDivisiones;
    if (R && R.escudoGenerico) R.escudoGenerico = escudoGenerico;
  } catch (e) {}

  /* =========================================================
     5) CAMISETA DEL CLUB (campo táctico)
     ========================================================= */
  let KID = 0;
  function camisetaSVG(k, num) {
    k = k || { d: "liso", c1: "#f4f4f4", c2: "#d3212f" };
    const id = "eak" + ++KID,
      c1 = k.c1 || "#f4f4f4",
      c2 = k.c2 || "#222222",
      cu = k.cu || c2;
    const cuerpo = "M14 2L2 8l5 10 6-3v23h18V15l6 3 5-10L30 2c-1 4-4 6-8 6s-7-2-8-6z";
    let deco = "";
    switch (k.d) {
      case "rayas":
        deco = [13, 19, 25, 31].map((x) => `<rect x="${x}" y="0" width="3" height="40" fill="${c2}"/>`).join("");
        break;
      case "aros":
        deco = [10, 18, 26, 34].map((y) => `<rect x="0" y="${y}" width="44" height="4" fill="${c2}"/>`).join("");
        break;
      case "banda":
        deco = `<path d="M31 3l-17 34h5L35 5z" fill="${c2}"/>`;
        break;
      case "franja":
        deco = `<rect x="0" y="15" width="44" height="7" fill="${c2}"/>`;
        break;
      case "franjaV":
        deco = `<rect x="18.5" y="0" width="7" height="40" fill="${c2}"/>`;
        break;
      case "mitad":
        deco = `<rect x="22" y="0" width="22" height="40" fill="${c2}"/>`;
        break;
      case "mangas":
        deco = `<path d="M14 2L2 8l5 10 6-3z" fill="${k.ma || c2}"/><path d="M30 2l12 6-5 10-6-3z" fill="${k.ma || c2}"/>`;
        break;
      case "v":
        deco = `<path d="M14 2l8 12 8-12h-3l-5 7-5-7z" fill="${c2}"/>`;
        break;
      case "cruz":
        deco = `<rect x="19" y="0" width="6" height="40" fill="${c2}"/><rect x="0" y="16" width="44" height="6" fill="${c2}"/>`;
        break;
    }
    /* el número va sobre el color que más ocupa el frente */
    const fondoNum = ["mitad", "franjaV", "cruz"].includes(k.d) ? c2 : c1;
    const tc = luz(fondoNum) > 0.55 ? "#111111" : "#ffffff";
    return `<svg viewBox="0 0 44 40" class="ea-cam"><defs><clipPath id="${id}"><path d="${cuerpo}"/></clipPath></defs><path d="${cuerpo}" fill="${c1}"/><g clip-path="url(#${id})">${deco}</g><path d="M17 2.6c1 3 2.6 4.4 5 4.4s4-1.4 5-4.4" fill="none" stroke="${cu}" stroke-width="1.6"/><path d="${cuerpo}" fill="none" stroke="${luz(c1) > 0.8 ? "#b9b9b9" : "rgba(0,0,0,.45)"}" stroke-width="1.3"/><text x="22" y="29" text-anchor="middle" font-size="15" font-weight="900" fill="${tc}" stroke="${tc === "#ffffff" ? "rgba(0,0,0,.55)" : "#ffffff"}" stroke-width=".7" font-family="Arial">${esc(num)}</text></svg>`;
  }
  function kitsDe(club) {
    try {
      if (window.MCCamisetas) {
        const t = MCCamisetas.titular(club);
        return { campo: t, arquero: MCCamisetas.arquero(club, [t.c1, t.c2]) };
      }
    } catch (e) {}
    return { campo: { d: "liso", c1: "#f4f4f4", c2: "#1b2a4a" }, arquero: { d: "liso", c1: "#2fd06a", c2: "#111111" } };
  }
  window.MCCamisetaSVG = (club, num, arquero) => {
    const K = kitsDe(club);
    return camisetaSVG(arquero ? K.arquero : K.campo, num);
  };
  window.MCCamisetaKit = camisetaSVG;


  /* =========================================================
     6) ZONAS DE LA TABLA DE LIGA (clasificación internacional, ascenso y descenso)
     ========================================================= */
  const ZONA_TXT = { ucl: "Champions League", uel: "Europa League", uecl: "Conference League", lib: "Copa Libertadores", sud: "Copa Sudamericana", po: "Clasificación / ascenso", rel: "Descenso" };
  function cuposInt(pais) {
    const CQ = window.MCFormatos && MCFormatos.CLASIFICACION;
    if (!CQ || /·/.test(pais)) return [];
    if (CQ.CONMEBOL.lib[pais] != null) return [["lib", CQ.CONMEBOL.lib[pais]], ["sud", CQ.CONMEBOL.sud[pais] || 0]];
    let rk = [];
    try {
      rk = (window.mcCountryRank ? mcCountryRank("UEFA") : []).filter((x) => x !== "Rusia");
    } catch (e) {}
    const i = rk.indexOf(pais);
    if (i < 0) return [];
    return [["ucl", CQ.UEFA.ucl[i] || (i >= 14 ? 1 : 0)], ["uel", i < 5 ? 2 : i < 15 ? 1 : 0], ["uecl", 1]];
  }
  /* devuelve, para la tabla t (ordenada), un mapa club → zona; L es la liga de la carrera */
  window.mcZonasLiga = function (c, t) {
    const out = {};
    if (!c || !c.league || !Array.isArray(t)) return out;
    const L = c.league,
      n = t.length,
      f = L.fmt || {};
    /* divisiones de ascenso: su país lleva " · " (por ejemplo "España · Segunda") */
    const div = / · /.test(String(c.country || ""));
    let k = 0;
    if (!div) {
      /* la clasificación internacional sale de la tabla de la temporada (en ligas con Apertura y Clausura, de la anual) */
      cuposInt(c.country).forEach(([z, q]) => {
        for (let j = 0; j < q && k < n; j++) out[t[k++].name] = z;
      });
    }
    t.forEach((r, i) => {
      let z = null;
      try {
        if (window.mcDivZone) z = mcDivZone(L, i, n);
      } catch (e) {}
      if (z == null) z = f.rel && i >= n - f.rel ? "rel" : f.po && i < f.po && !out[r.name] ? "po" : "";
      if (z === "rel" || (z && !out[r.name])) out[r.name] = z;
    });
    return out;
  };
  window.mcZonaTexto = (z, c) => {
    let div = false;
    try {
      div = c && window.mcDivNota && mcDivNota(c.country) != null;
    } catch (e) {}
    if (div) return z === "po" ? "Ascenso o playoff de ascenso" : z === "rel" ? "Descenso o playoff de permanencia" : ZONA_TXT[z] || "";
    return ZONA_TXT[z] || "";
  };


  /* tablas de las copas con fase liga o fase de grupos (Champions, Libertadores y demás) + cuadro por jugarse */
  const RONDAS_KO = { 32: "Dieciseisavos", 16: "Octavos de final", 8: "Cuartos de final", 4: "Semifinales", 2: "Final" };
  function filaTabla(r, i, club, zona, corte) {
    const b = (() => {
      try {
        return clubBadge(r.name, 22);
      } catch (e) {
        return "";
      }
    })();
    return `<tr class="${r.name === club ? "you" : ""}${zona ? " z-" + zona : ""}${corte ? " ea-cut" : ""}"><td class="ps ${zona || ""}">${i + 1}</td><td class="cl"><span>${b}<b>${esc(r.name)}</b></span></td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td class="x">${r.gf}</td><td class="x">${r.gc}</td><td>${r.dg > 0 ? "+" : ""}${r.dg}</td><td class="pt">${r.pts}</td></tr>`;
  }
  const CAB = '<tr><th>#</th><th class="cl">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th class="x">GF</th><th class="x">GC</th><th>DG</th><th>Pts</th></tr>';
  window.mcCopaTablas = function (k, club, hayKO) {
    if (!k || !k.stages) return "";
    const grp = k.stages.filter((s) => s.type === "grp");
    let html = "";
    grp.forEach((st) => {
      if (!window.mcGrpTable) return;
      if (st.swiss) {
        const t = mcGrpTable(st, 0),
          n = t.length;
        const top = k.fmt === "swiss" ? 8 : 8,
          po = k.fmt === "swiss" ? 24 : 8;
        const zona = (i) => (i < top ? "oct" : i < po ? "po" : "out");
        const jug = st.fx.filter((f) => f.gh != null).length / Math.max(1, n / 2);
        html += `<div class="pn tb ea-ct"><div class="th2"><b>${esc(st.name || "Fase liga")}</b><small>Fecha ${Math.min(st.mds, Math.round(jug))} de ${st.mds}</small></div><div class="tw"><table>${CAB}${t
          .map((r, i) => filaTabla(r, i, club, zona(i), i === top - 1 || (po > top && i === po - 1)))
          .join("")}</table></div>
 <div class="ea-ref"><span><i class="oct"></i>${k.fmt === "swiss" ? "1º a 8º: directo a octavos" : "1º a 8º: clasifican a cuartos"}</span>${po > top ? '<span><i class="po"></i>9º a 24º: playoffs de eliminación</span>' : ""}<span><i class="out"></i>Eliminados</span></div></div>`;
      } else {
        const q = st.adv || 2,
          ng = st.groups.length,
          sig = RONDAS_KO[ng * q] || "la siguiente ronda";
        html += `<div class="ea-grs">${st.groups
          .map((g, gi) => {
            const t = mcGrpTable(st, gi);
            return `<div class="pn tb ea-ct${g.includes(club) ? " mio" : ""}"><div class="th2"><b>Grupo ${String.fromCharCode(65 + gi)}</b></div><div class="tw"><table>${CAB}${t.map((r, i) => filaTabla(r, i, club, i < q ? "oct" : "out")).join("")}</table></div></div>`;
          })
          .join("")}</div><div class="ea-ref"><span><i class="oct"></i>Los ${q} primeros de cada grupo pasan a ${esc(sig.toLowerCase())}</span><span><i class="out"></i>Eliminados</span></div>`;
      }
    });
    if (!hayKO && grp.length) {
      /* cuadro por jugarse */
      const st = grp[0];
      let n = st.swiss ? (k.fmt === "swiss" ? 16 : 8) : st.groups.length * (st.adv || 2);
      const rondas = [];
      if (st.swiss && k.fmt === "swiss") rondas.push(["Playoffs de eliminación", 8]);
      for (; n >= 2; n /= 2) rondas.push([RONDAS_KO[n] || "Ronda de " + n, n / 2]);
      html += `<div class="pn ea-cuadro"><h4>Cuadro de eliminación (se completa al terminar la ${st.swiss ? "fase liga" : "fase de grupos"})</h4><div class="ea-cr">${rondas
        .map(([nm, c]) => `<div class="ea-col"><h5>${esc(nm)}</h5>${Array(Math.min(c, 8)).fill('<div class="ea-tie"><span>Por definir</span><span>Por definir</span></div>').join("")}${c > 8 ? `<small>+${c - 8} cruces</small>` : ""}</div>`)
        .join("")}<div class="ea-col ea-cup"><h5>Campeón</h5><div class="ea-tie"><span>🏆</span></div></div></div></div>`;
    }
    if (k.sorteo && html) html += `<button type="button" class="gh ea-vsort" onclick="MCSorteoVer.mostrar('${esc(k.id)}')">🎱 Ver el sorteo</button>`;
    return html ? `<div class="ea-copa">${html}</div>` : "";
  };

  /* =========================================================
     8) PARTIDO: no se sale hasta que termina; panel de Tácticas/Cambios; sin barras de navegación
     ========================================================= */
  function enJuego() {
    try {
      if (typeof match === "undefined" || !match) return false;
      /* el partido de un torneo o de la liga online (js/partido2d/partido-aparte.js) tiene su propia salida */
      if (window.MCPartido && MCPartido.activo && MCPartido.activo()) return false;
      if (!document.querySelector("#match.active")) return false;
      return !match.done && !match.finished && match.phase !== "pre";
    } catch (e) {
      return false;
    }
  }
  window.mcPartidoEnJuego = enJuego;
  function marcar() {
    const on = enJuego();
    document.body.classList.toggle("mc-en-partido", on);
    const bar = $("eaMatchBar");
    if (on && !bar) {
      const b = document.createElement("div");
      b.id = "eaMatchBar";
      b.innerHTML = `<button type="button" class="ea-mt" onclick="MCPartidoPanel.abrir()">Tácticas y cambios</button><button type="button" class="ea-ms" onclick="MCPartidoPanel.simular()">Simular hasta el final »</button>`;
      document.body.appendChild(b);
    } else if (!on && bar) bar.remove();
    if (!on) panelCerrar();
  }
  setInterval(marcar, 400);
  /* navegación: mientras el partido está en juego no se puede ir a otra pantalla */
  (function () {
    const og = window.go;
    if (typeof og !== "function") return;
    const w = function (id) {
      if (id !== "match" && enJuego()) {
        toast("El partido está en juego: terminalo o usá «Simular hasta el final».");
        if (id === "tactics") panelAbrir();
        return;
      }
      if (id === "training") asegurarPagina();
      /* el sorteo animado es del Resumen: si se va a otra pantalla, se cierra (queda visto) */
      if (SORTEO_ABIERTO && id !== "dashboard") cerrarSorteo();
      const r = og.apply(this, arguments);
      try {
        if (id === "training") render();
        if (id === "dashboard") setTimeout(revisarSorteo, 60);
      } catch (e) {
        console.warn("[Etapa A] go", e);
      }
      setTimeout(marcar, 0);
      return r;
    };
    Object.keys(og).forEach((k) => (w[k] = og[k]));
    window.go = w;
  })();
  window.addEventListener("beforeunload", (ev) => {
    if (enJuego()) {
      ev.preventDefault();
      ev.returnValue = "";
    }
  });
  /* panel de tácticas y cambios dentro del partido */
  const FORMS = ["4-3-3", "4-2-3-1", "4-4-2", "4-1-4-1", "3-5-2", "3-4-3", "5-3-2"];
  const ESTILOS = ["Equilibrado", "Ofensivo", "Defensivo", "Posesión", "Contraataque", "Presión alta"];
  const MENT = [
    [20, "Muy defensiva"],
    [35, "Defensiva"],
    [50, "Equilibrada"],
    [65, "Ofensiva"],
    [80, "Muy ofensiva"],
  ];
  const INSTR = [
    ["pressing", 80, "Presión alta"],
    ["rhythm", 25, "Salida jugada"],
    ["width", 80, "Juego por bandas"],
    ["depth", 25, "Bloque bajo"],
    ["depth", 80, "Línea adelantada"],
    ["rhythm", 80, "Juego rápido"],
  ];
  function panelHTML() {
    const c = C();
    if (!c) return "";
    const m = typeof match !== "undefined" ? match : null;
    ["mentality", "width", "depth", "pressing", "rhythm"].forEach((k) => {
      if (c[k] == null) c[k] = 50;
    });
    const ment = MENT.reduce((a, b) => (Math.abs(b[0] - c.mentality) < Math.abs(a[0] - c.mentality) ? b : a));
    return `<div class="ea-pn" role="dialog" aria-label="Tácticas y cambios"><div class="ea-ph"><b>Tácticas y cambios</b><span>EN JUEGO</span><button type="button" onclick="MCPartidoPanel.cerrar()" aria-label="Cerrar">✕</button></div>
 <p class="ea-pnn">El partido sigue en pausa mientras decidís. Lo que cambies entra en la cancha al instante.</p>
 <div class="ea-row"><label>Formación</label><select onchange="MCPartidoPanel.set('formation',this.value)">${FORMS.map((f) => `<option${f === c.formation ? " selected" : ""}>${f}</option>`).join("")}</select></div>
 <div class="ea-row"><label>Estilo</label><select onchange="MCPartidoPanel.set('style',this.value)">${ESTILOS.map((f) => `<option${f === c.style ? " selected" : ""}>${f}</option>`).join("")}</select></div>
 <div class="ea-row"><label>Mentalidad</label><select onchange="MCPartidoPanel.set('mentality',+this.value)">${MENT.map((x) => `<option value="${x[0]}"${x === ment ? " selected" : ""}>${x[1]}</option>`).join("")}</select></div>
 <div class="ea-ins">${INSTR.map(([k, v, t]) => {
   const on = v > 50 ? c[k] >= v : c[k] <= v;
   return `<button type="button" class="${on ? "on" : ""}" onclick="MCPartidoPanel.ins('${k}',${v})">${esc(t)}</button>`;
 }).join("")}</div>
 <div class="ea-subs"><span>Cambios: <b>${m ? m.subsOwn || 0 : 0}/5</b></span><button type="button" class="ea-sb" onclick="MCPartidoPanel.cambios()">⇄ Hacer cambios</button></div>
 <button type="button" class="ea-ok" onclick="MCPartidoPanel.cerrar()">Volver al partido</button></div>`;
  }
  let PAUSA_PROPIA = false;
  function panelAbrir() {
    if (!C()) return;
    let ov = $("eaPanel");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "eaPanel";
      document.body.appendChild(ov);
    }
    ov.innerHTML = panelHTML();
    ov.classList.add("on");
    try {
      if (typeof matchPaused !== "undefined" && !matchPaused && window.toggleMatchPause && match && !match.done) {
        toggleMatchPause();
        PAUSA_PROPIA = true;
      }
    } catch (e) {}
  }
  function panelCerrar() {
    const ov = $("eaPanel");
    if (!ov || !ov.classList.contains("on")) return;
    ov.classList.remove("on");
    try {
      if (PAUSA_PROPIA && typeof matchPaused !== "undefined" && matchPaused && window.toggleMatchPause && match && !match.done) toggleMatchPause();
    } catch (e) {}
    PAUSA_PROPIA = false;
    guardar();
  }
  window.MCPartidoPanel = {
    abrir: panelAbrir,
    cerrar: panelCerrar,
    abierto: () => !!($("eaPanel") && $("eaPanel").classList.contains("on")),
    set(k, v) {
      const c = C();
      if (!c) return;
      if (k === "formation" && window.setFormation) {
        try {
          setFormation(v);
        } catch (e) {
          c.formation = v;
        }
      } else if (k === "style" && window.xStyle) {
        try {
          xStyle(v);
        } catch (e) {
          c.style = v;
        }
      } else c[k] = v;
      const ov = $("eaPanel");
      if (ov) ov.innerHTML = panelHTML();
    },
    ins(k, v) {
      const c = C();
      if (!c) return;
      const on = v > 50 ? c[k] >= v : c[k] <= v;
      c[k] = on ? 50 : v;
      const ov = $("eaPanel");
      if (ov) ov.innerHTML = panelHTML();
    },
    cambios() {
      try {
        if (window.openMatchSubs) openMatchSubs();
      } catch (e) {}
    },
    simular() {
      panelCerrar();
      try {
        if (window.mcSimEnd) mcSimEnd();
      } catch (e) {
        console.warn(e);
      }
      setTimeout(marcar, 0);
    },
  };

  /* =========================================================
     ENGANCHES: carrera nueva, guardado, fin de temporada, migración
     ========================================================= */
  function migrar(c) {
    if (!c || typeof c !== "object") return c;
    if ((c.etapaA || 0) < 1) {
      /* valor de mercado: cada jugador queda anclado a su valor actual (no cambia al migrar); desde ahí lo mueve la fórmula */
      (c.players || []).forEach((p) => {
        if (p && typeof p === "object") anclar(p);
      });
      if (c.gemas == null) c.gemas = GEMAS_INI[c.difficulty] != null ? GEMAS_INI[c.difficulty] : 20;
      c.gemasW = { s: c.season, w: +c.w || 0 };
      /* la carrera ya tenía su temporada en curso: el sorteo animado se ve recién en la próxima */
      c.sorteoVisto = c.season;
      c.etapaA = 1;
    }
    return c;
  }
  window.MCEtapaA = { migrar, version: 1 };
  (function () {
    const o = window.mcMigrateCareer;
    window.mcMigrateCareer = function (c) {
      const r = o ? o.apply(this, arguments) : c;
      try {
        migrar(c);
      } catch (e) {
        console.error("Etapa A · migración", e);
      }
      return r;
    };
  })();
  /* guardado: antes de guardar se recalculan los valores que cambiaron y se suman las gemas ganadas */
  (function () {
    const o = window.save;
    if (typeof o !== "function") return;
    const w = function () {
      try {
        const c = C();
        if (c) {
          migrar(c);
          sincronizar(c);
          sumarGemas(c);
        }
      } catch (e) {
        console.warn("[Etapa A] save", e);
      }
      return o.apply(this, arguments);
    };
    Object.keys(o).forEach((k) => (w[k] = o[k]));
    window.save = w;
  })();
  /* fin de temporada: el viejo cálculo multiplicaba el valor; ahora lo recalcula la fórmula con la edad, el GRL y el contrato nuevos */
  (function () {
    const o = window.mcSeasonEnd;
    if (typeof o !== "function") return;
    window.mcSeasonEnd = function (c) {
      try {
        if (c) (c.players || []).forEach(anclar);
      } catch (e) {}
      const r = o.apply(this, arguments);
      try {
        if (c) sincronizar(c);
      } catch (e) {
        console.warn("[Etapa A] fin de temporada", e);
      }
      return r;
    };
  })();
  /* carrera nueva: presupuesto inicial según el club y su liga; el sorteo animado se muestra en el resumen */
  (function () {
    const o = window.createCareer;
    if (typeof o !== "function") return;
    window.createCareer = function () {
      const r = o.apply(this, arguments);
      try {
        const c = C();
        if (c && !(window.MCPartido && MCPartido.activo && MCPartido.activo())) {
          c.budget = presupuesto(c.club, c.country, c.difficulty);
          c.presupuestoInicial = c.budget;
          c.etapaA = 0;
          migrar(c);
          c.sorteoVisto = null;
          (c.inbox || []).unshift(`💰 La directiva te asigna un presupuesto inicial de ${window.mcMoney ? mcMoney(c.budget) : "$" + c.budget + "M"} para fichajes.`);
          guardar();
          /* la pantalla ya se dibujó con el presupuesto anterior: se vuelve a dibujar */
          const act = document.querySelector(".page.active");
          if (act && act.id) go(act.id);
          setTimeout(revisarSorteo, 80);
        }
      } catch (e) {
        console.error("[Etapa A] carrera nueva", e);
      }
      return r;
    };
  })();
  /* carreras ya abiertas al cargar la página */
  try {
    const c = C();
    if (c) migrar(c);
  } catch (e) {}
})();
