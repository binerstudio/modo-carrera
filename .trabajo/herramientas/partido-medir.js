const maq = location.pathname.includes('diseno');
if (!maq) { await crear(); await jugar(3); limpiar(); openMatch(); await esperar(400); if (window.__ALI) FXP.vista('ali'); await esperar(300); }
const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
const P = maq ? document : document.getElementById('fxPrev'), q = s => P.querySelector(maq ? s : s.replace(/\.(?=[a-z])/g, '.en-')), qa = s => [...P.querySelectorAll(maq ? s : s.replace(/\.(?=[a-z])/g, '.en-'))];
const S = ['.band', '.band b', '.band .x', '.ptabs', '.ptabs .on', '.pv', '.fig', '.fig .im', '.fig .nm', '.mid', '.mid .cr', '.mid .cr img', '.mid h3', '.mid p', '.rb', '.rb .go', '.rb .go span', '.dock', '.dock .go', '.dock .go span', '.dock .i', '.lus', '.lu', '.luh', '.lur', '.cmp', '.stt', '.inf4', '.inf4 .kpi', '.help'];
const o = {}; for (const s of S) o[s] = R(q(s));
o.lurs = qa('.lu')[0] ? [...qa('.lu')[0].querySelectorAll(maq ? '.lur' : '.en-lur')].slice(0, 3).map(R) : null;
const cs = (s, ps) => { const e = q(s); if (!e) return null; const c = getComputedStyle(e); return ps.map(p => c[p]).join(' | ') };
o.st = { luhb: cs('.luh b', ['font', 'letterSpacing']), luhs: cs('.luh small', ['font', 'letterSpacing']), lur: cs('.lur', ['font', 'height', 'letterSpacing']), dockA: cs('.dock a,.dock button', ['font', 'height', 'justifyContent', 'letterSpacing']), h3: cs('.mid h3', ['font', 'letterSpacing']), nm: cs('.fig .nm', ['font', 'letterSpacing', 'padding']) };
o.doc = [document.documentElement.scrollHeight, innerHeight];
return o;
