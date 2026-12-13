/* geometría y estilo de la barra de arriba y las pestañas del inicio (para comparar antes / después) */
go('home'); MCInicio.modo('carrera'); MCInicio.tab('inicio'); await esperar(300);
const S = ['#miH', '#miH .w', '#miH .top', '#miH .logo', '#miH .logo svg', '#miH .st', '#miH .st .gm', '#miH .st .gm svg', '#miH .st .nv', '#miH .st .nv b', '#miH .st .nv span', '#miH .st .nt', '#miH .st .nt svg', '#miH .st .usr', '#miH .st .usr svg', '#miH .st .cfg', '#miH .st .esc', '#miH .hd2', '#miH .fx-tabs', '#miH .fx-tabs button', '#miH .fx-tabs button.on', '#miH .fx-tabs button svg'];
const o = {};
for (const s of S) { const e = document.querySelector(s); if (!e) { o[s] = null; continue } const r = e.getBoundingClientRect(), c = getComputedStyle(e);
  o[s] = [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10).join(',') + ' | ' + [c.display, c.position, c.font, c.color, c.backgroundColor, c.borderTopWidth + ' ' + c.borderTopColor, c.borderRadius, c.padding, c.letterSpacing, c.cursor].join(' | ') }
return o;
