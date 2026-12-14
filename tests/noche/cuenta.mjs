/* 16. Cuenta — diseno/objetivo/cuenta-h.jpg, cuenta-v.jpg (sin sesión: Iniciar sesión / Crear cuenta)
   La capa #mcCta deja a la vista las barras del inicio (pestaña ONLINE marcada); la vista es js/cuenta/cuenta.js login(). */
export default {
  nombre: 'cuenta', necesita: 'nada',
  async pasos(page, ctx) { await page.evaluate(() => { go('home'); MCCuenta.abrir('cuenta') }); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { MCCuenta.cerrar() } catch (e) { const el = document.getElementById('mcCta'); if (el) el.remove() } }) },
  bloques: ['#mcCta .en-cuh', '#mcCta .en-fm2', '#mcCta .ctabs2', '#mcCta #cEm', '#mcCta #cPw', '#mcCta .crec', '#mcCta .cbtn', '#mcCta .en-soc'],
  async revisar(page, ctx) {
    const f = [], C = await page.evaluate(() => {
      const el = document.getElementById('mcCta'), ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(), q = s => el && el.querySelector(s), R = s => { const e = q(s); return e ? e.getBoundingClientRect().toJSON() : null };
      const ph = q('.en-cuh .en-ph'), t = document.querySelector('#miH .fx-tabs button.on');
      return { abierto: ve(el), correo: ve(q('#cEm')), clave: ve(q('#cPw')), modos: el ? [...el.querySelectorAll('.ctabs2 button')].filter(ve).map(b => b.textContent.trim()) : [], boton: ve(q('.cbtn')),
        foto: ph ? getComputedStyle(ph).backgroundImage : '', titulo: (q('.en-cuh h1') || {}).textContent || '', ventajas: el ? el.querySelectorAll('.en-cuh li').length : 0,
        prox: el ? [...el.querySelectorAll('.cprov em')].filter(ve).length : 0, pestana: t ? t.dataset.k : '', desliza: !!el && el.hasAttribute('data-desliza'),
        barra: (() => { const b = [...document.querySelectorAll('#miH .top,body>header')].find(ve); if (!b) return null; const c = getComputedStyle(b); return { color: c.backgroundColor, img: c.backgroundImage } })(), cuh: R('.en-cuh'), fm2: R('.en-fm2'), boton2: q('.cbtn') && getComputedStyle(q('.cbtn')).backgroundColor };
    });
    if (!C.abierto) f.push('cuenta: no se abrió #mcCta');
    if (!C.correo || !C.clave) f.push('cuenta: no se ven los campos de correo y contraseña');
    if (C.modos.length !== 2) f.push(`cuenta: Iniciar sesión / Crear cuenta son ${C.modos.join(' / ') || '(ninguno)'}`);
    if (!C.boton) f.push('cuenta: no se ve el botón principal');
    if (C.boton2 !== 'rgb(242, 194, 48)') f.push('cuenta: el botón principal no es amarillo');
    if (!/assets\/ui\/cuenta(-m)?\.webp/.test(C.foto)) f.push('cuenta: el bloque «Jugá online» no lleva la foto cuenta');
    if (!/ONLINE/.test(C.titulo) || C.ventajas !== 3) f.push('cuenta: falta el título o las 3 ventajas');
    if (C.prox !== 2) f.push('cuenta: Google y Apple no dicen «Próximamente»');
    if (C.pestana !== 'online') f.push(`cuenta: la pestaña marcada es ${C.pestana || '(ninguna)'}, no ONLINE`);
    /* quieta arriba de todo, la barra de arriba es transparente como en la objetivo (toma el velo recién cuando la capa desliza) */
    if (ctx.vertical && C.barra && !C.desliza && (C.barra.img !== 'none' || !/^rgba\(\d+, \d+, \d+, 0\)$|^transparent$/.test(C.barra.color))) f.push(`cuenta: en vertical, sin deslizar, la barra de arriba lleva velo (${C.barra.color} ${C.barra.img.slice(0, 60)})`);
    if (C.cuh && C.fm2) {
      if (ctx.vertical && !(C.fm2.top >= C.cuh.bottom - 1)) f.push('cuenta: en vertical el formulario no va debajo de la foto');
      if (!ctx.vertical && !(C.fm2.left >= C.cuh.right - 1 && Math.abs(C.fm2.top - C.cuh.top) < 2)) f.push('cuenta: en horizontal el formulario no va a la derecha de la foto');
    }
    /* Crear cuenta suma el usuario y vuelve */
    await page.click('#mcCta .ctabs2 button:has-text("Crear Cuenta")'); const usr = await page.evaluate(() => !!document.querySelector('#mcCta #cUsr'));
    await page.click('#mcCta .ctabs2 button:has-text("Iniciar Sesión")');
    if (!usr) f.push('cuenta: Crear cuenta no muestra el nombre de usuario');
    return f;
  }
};
