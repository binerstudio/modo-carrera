/* Lector mínimo de CSS que conserva las posiciones del texto fuente.
   reglas(texto) → [{ sel, ini, fin, cuerpo, medios: ['@media …', …], tipo: 'regla' | 'at' }]
   - recorre comentarios y cadenas sin confundirse con sus llaves;
   - entra en @media / @supports / @layer / @container (sus reglas salen con `medios`);
   - @keyframes, @font-face, @property y otros at con bloque salen enteros como tipo 'at' (no se parten).
   ini..fin es el tramo exacto de la regla en el texto (del primer carácter del selector a la llave de cierre). */
export function reglas(t) {
  const out = [], n = t.length;
  const saltar = i => { // espacios y comentarios
    for (;;) {
      while (i < n && /\s/.test(t[i])) i++;
      if (t.startsWith('/*', i)) { const j = t.indexOf('*/', i + 2); i = j < 0 ? n : j + 2 } else return i;
    }
  };
  const hastaLlave = i => { // del inicio del preludio a su '{' (o ';'), respetando cadenas, comentarios y paréntesis
    let par = 0;
    for (; i < n; i++) {
      const c = t[i];
      if (c === '"' || c === "'") { const q = c; i++; while (i < n && t[i] !== q) { if (t[i] === '\\') i++; i++ } continue }
      if (c === '/' && t[i + 1] === '*') { const j = t.indexOf('*/', i + 2); i = j < 0 ? n : j + 1; continue }
      if (c === '(') par++; else if (c === ')') par--;
      else if (par <= 0 && (c === '{' || c === ';' || c === '}')) return i;
    }
    return n;
  };
  const cierre = i => { // i apunta a '{' → índice de su '}' pareja
    let prof = 0;
    for (; i < n; i++) {
      const c = t[i];
      if (c === '"' || c === "'") { const q = c; i++; while (i < n && t[i] !== q) { if (t[i] === '\\') i++; i++ } continue }
      if (c === '/' && t[i + 1] === '*') { const j = t.indexOf('*/', i + 2); i = j < 0 ? n : j + 1; continue }
      if (c === '{') prof++; else if (c === '}') { prof--; if (!prof) return i }
    }
    return n - 1;
  };
  const bloque = (i, fin, medios) => {
    for (;;) {
      i = saltar(i); if (i >= fin) return;
      if (t[i] === '}') { i++; continue }
      const j = hastaLlave(i);
      if (j >= fin || t[j] === ';') { i = j + 1; continue }           // @import …; o basura
      if (t[j] === '}') { i = j + 1; continue }
      const pre = t.slice(i, j).trim(), k = cierre(j);
      if (pre[0] === '@') {
        if (/^@(media|supports|layer|container|scope)\b/i.test(pre)) { out.push({ tipo: 'grupo', sel: pre, ini: i, fin: k + 1, abre: j, medios }); bloque(j + 1, k, [...medios, pre]) }
        else out.push({ tipo: 'at', sel: pre, ini: i, fin: k + 1, cuerpo: t.slice(j + 1, k), medios });
      } else out.push({ tipo: 'regla', sel: pre, ini: i, fin: k + 1, cuerpo: t.slice(j + 1, k), medios });
      i = k + 1;
    }
  };
  bloque(0, n, []);
  return out;
}
/* parte una lista de selectores por las comas de primer nivel */
export function partir(sel) {
  const out = []; let par = 0, cor = 0, ini = 0;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === '"' || c === "'") { const q = c; i++; while (i < sel.length && sel[i] !== q) { if (sel[i] === '\\') i++; i++ } continue }
    if (c === '(') par++; else if (c === ')') par--; else if (c === '[') cor++; else if (c === ']') cor--;
    else if (c === ',' && !par && !cor) { out.push(sel.slice(ini, i).trim()); ini = i + 1 }
  }
  out.push(sel.slice(ini).trim());
  return out.filter(Boolean);
}
/* clases e ids OBLIGATORIOS de un selector (fuera de :not(), :is(), :where(), :has() y de los corchetes) */
export function fichas(sel) {
  let s = '', par = 0, cor = 0;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === '"' || c === "'") { const q = c; i++; while (i < sel.length && sel[i] !== q) { if (sel[i] === '\\') i++; i++ } continue }
    if (c === '(') { par++; continue } if (c === ')') { par--; continue }
    if (c === '[') { cor++; continue } if (c === ']') { cor--; continue }
    if (!par && !cor) s += c;
  }
  const cl = [], id = [];
  s.replace(/([.#])(-?[_a-zA-Z -￿][-_a-zA-Z0-9 -￿]*)/g, (m, p, nom) => { (p === '.' ? cl : id).push(nom); return m });
  return { clases: cl, ids: id };
}
