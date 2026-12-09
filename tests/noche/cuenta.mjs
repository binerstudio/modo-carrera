/* 16. Cuenta — diseno/objetivo/cuenta-h.jpg, cuenta-v.jpg (sin sesión: Iniciar sesión / Crear cuenta) */
export default {
  nombre: 'cuenta', necesita: 'nada',
  async pasos(page, ctx) { await page.evaluate(() => { go('home'); MCCuenta.abrir('cuenta') }); await ctx.esperar(350) },
  async salir(page) { await page.evaluate(() => { try { MCCuenta.cerrar() } catch (e) { const el = document.getElementById('mcCta'); if (el) el.remove() } }) },
  bloques: ['#mcCta #cEm', '#mcCta .cbtn'],
  async revisar(page) {
    const f = [], C = await page.evaluate(() => { const el = document.getElementById('mcCta'), ve = e => !!e && e.getBoundingClientRect().width > 0 && e.checkVisibility(); return { abierto: ve(el), correo: ve(el && el.querySelector('#cEm')), clave: ve(el && el.querySelector('#cPw')), modos: el ? [...el.querySelectorAll('.ctabs2 button')].filter(ve).map(b => b.textContent.trim()) : [], boton: ve(el && el.querySelector('.cbtn')) } });
    if (!C.abierto) f.push('cuenta: no se abrió #mcCta');
    if (!C.correo || !C.clave) f.push('cuenta: no se ven los campos de correo y contraseña');
    if (C.modos.length !== 2) f.push(`cuenta: Iniciar sesión / Crear cuenta son ${C.modos.join(' / ') || '(ninguno)'}`);
    if (!C.boton) f.push('cuenta: no se ve el botón principal');
    return f;
  }
};
