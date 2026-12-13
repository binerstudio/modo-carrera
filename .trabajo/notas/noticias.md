# Notas · área noticias (pantalla: noticias)

## Avance
- [x] 1. Mapa (abajo)
- [ ] 2. Implementar
- [ ] 3. Comparar h/v
- [ ] 4. Tamaños reales
- [ ] 6. Clics reales
- [ ] 8. Ficha del arnés
- [ ] 9. Claro
- [ ] 10. Pruebas de comportamiento

## 1. Mapa
- Dibujo hoy: `js/etapa-d/noticias.js` render() pinta `#news` (section.page creada en js/mc12-diseno.js:225) con `.ndPortal.ndFc`.
  Lo llaman: el gancho de go('news') (noticias.js:258) y MC12.renderNews = render (mc12-diseno.js:434 afterGo).
  Pestañas de categoría → MCNoticias.tab(t). Sub-pestañas Finanzas/Noticias/Ajustes las pinta el armazón (#enSub, fifa.js:136).
- Controles 13.0:
  - Avanzar (.ndAvz) → FX.avanzar() (o openMatch)
  - Correo (.ndMail) → go('board')
  - Categorías Portada/Mi club/Mercado/Competiciones/Mundo → MCNoticias.tab(k)
  - 4 tarjetas (.ndCard) y lista (.ndFila, notas 5..40) → MCNoticias.elegir(id) (pasa la nota al posteo)
  - Posteo (.ndPost) → MCNoticias.ver(id) (hoja .ndHoja con «Ver más» → v.go)
  - Siguiente (.ndSig) → MCNoticias.elegir(siguiente); puntos .fx-dots (solo indicador)
- Datos por bloque de la objetivo:
  - Fecha grande: hoy() (noticias.js:180, 3 días antes del próximo partido, como central). Sub: temporada · fecha c.round · club.
  - Categorías: TABS (noticias.js:174).
  - Notas 2×2: todas() + filtro por cat; foto por tipo (t de la nota); etiqueta = v.kick; titular v.tit; renglón = v.txt · hace(v).
  - Posteo: cuenta fija «Diario de la Carrera» (13.0), «@DiarioCarrera · kick», hace(v) (noticias.js:181), texto tit + txt,
    foto por tipo (o la del pack del club si la hay: MCPack.imagenClub, lo exige etapa-d.mjs:181), marcador con escudos si es
    resultado (g.k==='marcador'), si no los escudos de clubesDe(v); contadores num(...) de la 13.0 (noticias.js:190).
- Pruebas: etapa-d.mjs:181 `#news img[src^="blob:"]` ≥1 con pack (D); etapa-d.mjs:182 MCNoticias.grafico con blob; etapa-d:112
  `#clubNews .ndFila` (inicio(), no es mi pantalla pero usa grafico → grafico se queda). Nada en Playwright hace clic en #news.
  tests/noche/noticias.mjs (mía) leía .ndPost/.ndMast/.ndAvz: se pasa a los selectores nuevos.
- Enfoque B: render nuevo dentro de #news (raíz en-r). El portal viejo .ndFc deja de existir (no lo lee ninguna prueba de
  comportamiento): no queda DOM heredado oculto; se borra su CSS (bloque HEREDADO de noticias.css) y posteo().

## Bloques que quedaron afuera

## Pedidos a la base

## Decisiones

## Pendientes
