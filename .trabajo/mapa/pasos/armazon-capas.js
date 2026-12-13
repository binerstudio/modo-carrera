await crear(); await jugar(2); go('dashboard'); limpiar(); await esperar(200);
const info = (sel) => { const e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { sel, parent: e.parentElement.tagName + (e.parentElement.id ? '#' + e.parentElement.id : ''), pos: c.position, z: c.zIndex, inset: [c.top, c.right, c.bottom, c.left].join(' '), ov: c.overflowY, bg: (c.backgroundImage !== 'none' ? c.backgroundImage.slice(0, 110) : c.backgroundColor), box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], disp: c.display, anim: c.animationName, bf: c.backdropFilter } };
const out = {};
const tryOpen = async (name, open, sel, close) => { try { await open(); await esperar(700); out[name] = info(sel) || 'NO APARECE ' + sel; out[name + '_body'] = document.body.className; out[name+'_helpVisible'] = (() => { const h = document.getElementById('fxHelp'); const r = h.getBoundingClientRect(); const el = document.elementFromPoint(60, r.top + 20); return el ? (el.closest('#fxHelp') ? 'fxHelp encima' : 'tapada por ' + (el.closest('[id]') || {}).id) : null })(); } catch (e) { out[name] = 'ERR ' + e.message } try { await close() } catch (e) { } await esperar(200) };
await tryOpen('modal', () => openModal('<h2>Prueba</h2><p>x</p>'), '#modal', () => closeModal());
out.sheet = info('#sheet');
await tryOpen('mcCta', () => MCCuenta.abrir('cuenta'), '#mcCta', () => MCCuenta.cerrar());
await tryOpen('mcCtaAjustes', () => MCCuenta.abrir('ajustes'), '#mcCta', () => MCCuenta.cerrar());
await tryOpen('mcTor', () => MCTorneos.abrir(), '#mcTor', () => MCTorneos.cerrar());
await tryOpen('mcLig', () => MCLigas.abrir('principal'), '#mcLig', () => MCLigas.cerrar());
await tryOpen('mcOn', () => MCOnline.abrir(), '#mcOn', () => MCOnline.cerrar());
await tryOpen('titulos', () => MCTitulos.abrir(), '.ebPan', () => MCTitulos.cerrar());
await tryOpen('temporadas', () => MCTemporadas.abrir(), '.ebPan', () => MCTemporadas.cerrar());
await tryOpen('clubMenu', () => { document.querySelector('body>header .x-club').click() }, '#ebClubMenu', () => { document.body.click() });
await tryOpen('gemas', () => { document.getElementById('mdGem').click() }, '.mdPan,.ebPan,#mdTienda,[id^=md]', () => { try { MCGemas.cerrar() } catch (e) { } });
xToast('Aviso de prueba'); await esperar(100); out.xToast = info('.x-toast');
try { MCCuenta && window.cToast && cToast('x') } catch (e) { }
out.globals = ['MCCuenta', 'MCTorneos', 'MCLigas', 'MCOnline', 'MCTitulos', 'MCTemporadas', 'MCGemas', 'MCFed', 'MCFederacion', 'MCInicio', 'MCPartido', 'MCTema', 'MCAjustes', 'MCMarca', 'MCPack', 'MC12', 'FX', 'FXP', 'MCNoticias', 'MCPrensa', 'MCCel', 'MCCantera', 'MCOtras', 'MCSorteoVer', 'MCDatos', 'MCNube'].filter(k => window[k]);
return out;
