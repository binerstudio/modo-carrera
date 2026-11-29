# MODO CARRERA 12.11.0 · Etapa de datos: el mundo

Rama: `datos-mundo` (creada desde `datos-ligas`, porque la etapa anterior todavía no está en `main`). No se pasó nada a `main`.
Vista previa: **https://datos-mundo.carreramod0.pages.dev** (la publica sola GitHub Actions → Cloudflare Pages en cada push a la rama).

**Resumen de la etapa (las 4 partes terminadas):** 78 ligas nuevas y 1.122 clubes reales con planteles generados: 15 primeras divisiones que no estaban (Estonia, Macedonia del Norte, Moldavia, Bonaire, San Martín, Sint Maarten, Corea del Sur, Jordania, Siria, Líbano, Afganistán, Sri Lanka, Yemen, Senegal y Túnez) y 63 divisiones de segundas de países que no tenían (contando por separado los grupos de una misma liga). Además: logos de 130 primeras que ya estaban y escudos reales de 1.429 clubes de primera que no tenían. Pruebas finales (con todo cargado): 137 divisiones, 2 temporadas sin intervención, carga en el celular, peso de la partida y actualización desde la 12.2.2, todo en verde (detalle en la Parte 4).

## Parte 1 · UEFA (Europa) — explicación corta

Sumé **3 primeras divisiones que no estaban** (Estonia, Macedonia del Norte y Moldavia) y **36 segundas divisiones** de países que tenían primera pero no segunda: **39 ligas y 553 clubes reales**, todos con ascensos y descensos conectados con la primera del juego, planteles **generados** (25 por club, marcados "generado") y escudo real (471) o genérico con colores e iniciales (82). Se puede empezar una carrera con cualquiera de esos clubes.

**Rendimiento:** las primeras nuevas se cargan al abrir (son pocas y tienen que entrar en las copas europeas: el juego ya les da cupo en Champions, Europa League y Conference según el ranking de países). Las **segundas divisiones se bajan por demanda**: un archivo por confederación (`data/mundo/uefa.js`, 60 KB) que se pide recién 4 segundos después de que la página ya se ve, o en el momento si tu carrera es de uno de esos países. Antes de cerrar una temporada el juego se asegura de tenerlas (si faltaran, espera a bajarlas y recién ahí resuelve ascensos y descensos), así que los resultados son siempre los mismos.

### Temporada
Pediste 2025/26 o 2026: usé la **temporada en curso, 2026/27** (o **2026** en las ligas de año calendario), que es la que encaja con las primeras divisiones del juego. Cuando la fuente no tenía la lista vigente usé la última disponible y lo anoto: Armenia (2025/26), Azerbaiyán (2025/26), Eslovenia (2025/26), Montenegro (2025/26), Bielorrusia y Kazajistán (2026 en el título de la página pero con datos de 2025 en algunos clubes), Chipre, Kosovo, Letonia y Lituania (lista "actual" del artículo de la liga).

### Qué quedó afuera
- **Liechtenstein**: no tiene liga propia (sus clubes juegan en Suiza).
- **Segundas sin división profesional o sin lista verificable**, se dejan afuera: Andorra, Islas Feroe, Gibraltar (no tiene segunda), Luxemburgo, Malta y San Marino (amateur o sin segunda nacional), Gales (la segunda está partida en dos ligas regionales amateur), Islandia (no encontré la lista 2026 en la fuente) y la Primera Liga de la República Srpska (Bosnia: la fuente no tiene la lista 2026/27; está cargada solo la segunda de la Federación y en el juego asciende 1 y baja 1).
- **6 clubes que ya estaban en la primera de ese país en el juego** no se repitieron en la segunda: Dnepr Mogilev, Belshina Bobruisk y Baranovichi (Bielorrusia), Nafta 1903 (Eslovenia), Cork City (Irlanda) y Caspiy (Kazajistán).

### Formatos (simplificados, anotado)
Con tantas ligas no armé cada playoff a mano como en la etapa anterior: **la cantidad que baja de cada primera es la que ya tenía el juego** (o la de la tabla de la fuente para las primeras nuevas), **suben los mismos de la segunda** (directos según las zonas de la tabla de la fuente y, si faltan, por un playoff entre los siguientes), y las segundas juegan una tabla a 2, 3 o 4 ruedas según la cantidad de equipos. Los formatos reales (grupos de campeonato y descenso, promociones con la primera, etc.) están en la fuente de cada liga. **Las segundas no descienden** (la tercera no está cargada). Los equipos filiales o juveniles ("II", "B", "-2", "U21") **no pueden ascender**.

### Pruebas (corridas a mano; el CI pesado no se tocó)

| Prueba | Resultado |
|---|---|
| **Divisiones** (`tests/divisiones.mjs`, espera que se bajen las ligas por demanda) · A) los 1.389 clubes de todas las etapas: 25 generados, posiciones, edades, marca "generado", escudo y base del mercado de cada país; una carrera nueva en cada una de las **98 divisiones** | **OK** · 34.702 generados, 1.276 escudos reales + 113 genéricos, 98/98 carreras |
| B) **2 temporadas sin intervención** (Birmingham en Inglaterra y Quilmes en Argentina) | **OK** · cada cierre: entre 288 y 296 ascensos y descensos en las 98 divisiones, tamaños correctos, ningún club repetido ni perdido, bajan los últimos y suben los primeros habilitados. Cierre de temporada: 1,5 a 2,2 s |
| C) escenarios | **OK** · el último de Estonia baja a la Esiliiga · el campeón de la I liga polaca sube a la Ekstraklasa · siguen en verde los de las etapas anteriores |
| **Carga en el celular** (iPhone, CPU 4× más lenta) | sin carrera: igual que main (2,7-3,6 s); +162 KB al abrir (primeras nuevas, índice y código; las segundas no se bajan al abrir). Con una carrera abierta: main 7,7-8,5 s · rama 9,0-9,7 s (Arsenal) |
| **Peso de la partida** (River, 2 temporadas) | 503 / 762 KB (main: 478 / 709 KB). Lo que guardan las divisiones: 6 a 12 KB |
| **Actualización desde la 12.2.2** y desde la 12.6.0 | **OK** · 0 campos distintos, copia "Antes de actualizar a la versión 12.11.0" |
| Temporadas sin intervención con River | **OK** |

### Fuentes
- Lista de clubes, ciudad y estadio: página de la temporada en Wikipedia en inglés (o el artículo de la liga cuando no hay página de temporada), anotada abajo en cada liga; consultadas el 29/11/2026.
- Escudo y colores: ficha de cada club en Wikipedia (la imagen se baja de Wikimedia y se achica a 64 px). Logos: ficha de cada liga (27 de 41). **Logos de las primeras divisiones que ya estaban en el juego**: 130 de 189, bajados de la ficha de cada liga en Wikipedia (data/logos-ligas.js); las demás no tienen logo en su ficha. **Escudos de los clubes de primera que ya estaban en el juego**: 1.429 escudos reales nuevos (assets/escudos/top, WebP 64 px, unos 6 MB en total pero cada uno se baja solo cuando aparece en pantalla; lista en data/escudos-top.js). Se sacaron de la ficha de cada club en la Wikipedia en inglés: el artículo se buscó en las listas «List of top-division football clubs in … countries». Los 30 clubes argentinos que ya tenían escudo propio no se tocaron. Los que no se pudieron emparejar con un artículo, o no tienen imagen en su ficha, siguen como antes (escudo en línea o iniciales).
- Cupos de descenso de las primeras: los que ya tenía el juego (data/mundo.js).

### Ligas y clubes de la Parte 1

| Liga | País | Nivel | Clubes | Escudos reales | Fuente de la lista |
|---|---|---|---|---|---|
| Kategoria e Parë | Albania | 2ª | 12 | 12 | https://en.wikipedia.org/wiki/2026–27_Kategoria_e_Parë |
| Armenian First League | Armenia | 2ª | 13 | 10 | https://en.wikipedia.org/wiki/2025–26_Armenian_First_League |
| 2. Liga | Austria | 2ª | 16 | 16 | https://en.wikipedia.org/wiki/2026–27_Austrian_Football_Second_League |
| Birinci Divizion | Azerbaiyán | 2ª | 10 | 5 | https://en.wikipedia.org/wiki/2025–26_Azerbaijan_First_League |
| Pershaya Liga | Bielorrusia | 2ª | 15 | 13 | https://en.wikipedia.org/wiki/2026_Belarusian_First_League |
| Prva liga FBiH | Bosnia y Herzegovina | 2ª | 16 | 13 | https://en.wikipedia.org/wiki/2026–27_First_League_of_the_Federation_of_Bosnia_and_Herzegovina |
| Vtora Liga | Bulgaria | 2ª | 18 | 13 | https://en.wikipedia.org/wiki/2026–27_Second_Professional_Football_League_(Bulgaria) |
| Chance Národní liga | Chequia | 2ª | 16 | 16 | https://en.wikipedia.org/wiki/2026–27_Czech_National_Football_League |
| Segunda División de Chipre | Chipre | 2ª | 15 | 13 | https://en.wikipedia.org/wiki/Cypriot_Second_Division |
| Prva NL | Croacia | 2ª | 16 | 14 | https://en.wikipedia.org/wiki/2026–27_First_Football_League_(Croatia) |
| 1. Division | Dinamarca | 2ª | 12 | 12 | https://en.wikipedia.org/wiki/2026–27_Danish_1st_Division |
| 2. Liga | Eslovaquia | 2ª | 16 | 14 | https://en.wikipedia.org/wiki/2026–27_2._Liga_(Slovakia) |
| 2. SNL | Eslovenia | 2ª | 15 | 15 | https://en.wikipedia.org/wiki/2025–26_Slovenian_Second_League |
| Meistriliiga | Estonia | 1ª | 10 | 10 | https://en.wikipedia.org/wiki/2026_Meistriliiga |
| Esiliiga | Estonia | 2ª | 10 | 10 | https://en.wikipedia.org/wiki/2026_Esiliiga |
| Ykkösliiga | Finlandia | 2ª | 10 | 8 | https://en.wikipedia.org/wiki/2026_Ykkösliiga |
| Erovnuli Liga 2 | Georgia | 2ª | 10 | 5 | https://en.wikipedia.org/wiki/2026_Erovnuli_Liga_2 |
| Super League 2 | Grecia | 2ª | 16 | 16 | https://en.wikipedia.org/wiki/2026–27_Super_League_Greece_2 |
| NB II | Hungría | 2ª | 16 | 15 | https://en.wikipedia.org/wiki/2026–27_Nemzeti_Bajnokság_II |
| League of Ireland First Division | Irlanda | 2ª | 9 | 9 | https://en.wikipedia.org/wiki/2026_League_of_Ireland_First_Division |
| NIFL Championship | Irlanda del Norte | 2ª | 16 | 13 | https://en.wikipedia.org/wiki/2026–27_NIFL_Championship |
| Liga Leumit | Israel | 2ª | 16 | 10 | https://en.wikipedia.org/wiki/2026–27_Liga_Leumit |
| Birinshi Liga | Kazajistán | 2ª | 13 | 4 | https://en.wikipedia.org/wiki/2026_Kazakhstan_First_Division |
| Liga e Parë | Kosovo | 2ª | 18 | 16 | https://en.wikipedia.org/wiki/First_Football_League_of_Kosovo |
| 1. līga | Letonia | 2ª | 14 | 9 | https://en.wikipedia.org/wiki/Latvian_First_League |
| Pirma lyga | Lituania | 2ª | 18 | 4 | https://en.wikipedia.org/wiki/I_Lyga |
| Prva Makedonska Liga | Macedonia del Norte | 1ª | 10 | 10 | https://en.wikipedia.org/wiki/2026–27_Macedonian_First_Football_League |
| Vtora Makedonska Liga | Macedonia del Norte | 2ª | 14 | 13 | https://en.wikipedia.org/wiki/2026–27_Macedonian_Second_Football_League |
| Super Liga | Moldavia | 1ª | 8 | 6 | https://en.wikipedia.org/wiki/2026–27_Moldovan_Liga |
| Liga 1 | Moldavia | 2ª | 13 | 8 | https://en.wikipedia.org/wiki/2026–27_Moldovan_Liga_1 |
| Druga crnogorska liga | Montenegro | 2ª | 10 | 10 | https://en.wikipedia.org/wiki/2025–26_Montenegrin_Second_League |
| OBOS-ligaen | Noruega | 2ª | 16 | 16 | https://en.wikipedia.org/wiki/2026_Norwegian_First_Division |
| I liga | Polonia | 2ª | 18 | 18 | https://en.wikipedia.org/wiki/2026–27_I_liga |
| Liga II | Rumanía | 2ª | 22 | 20 | https://en.wikipedia.org/wiki/2026–27_Liga_II |
| Pervaya Liga | Rusia | 2ª | 18 | 18 | https://en.wikipedia.org/wiki/2026–27_Russian_First_League |
| Prva liga Srbije | Serbia | 2ª | 16 | 16 | https://en.wikipedia.org/wiki/2026–27_Serbian_First_League |
| Superettan | Suecia | 2ª | 16 | 16 | https://en.wikipedia.org/wiki/2026_Superettan |
| Challenge League | Suiza | 2ª | 10 | 10 | https://en.wikipedia.org/wiki/2026–27_Swiss_Challenge_League |
| Persha Liha | Ucrania | 2ª | 16 | 15 | https://en.wikipedia.org/wiki/2026–27_Ukrainian_First_League |

**Total: 39 ligas, 553 clubes.**

#### Albania · Kategoria e Parë (12 clubes)

Kategoria e Parë: 12 equipos, 3 ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Besa (Kavajë) · Besëlidhja (Lezhë) · Burreli (Burrel) · Bylis (Ballsh) · Flamurtari (Vlorë) · Iliria (Fushë-Krujë) · Kastrioti (Krujë) · Korabi (Peshkopi) · Kukësi (Kukës) · Oriku (Orikum) · Pogradeci (Pogradec) · Sopoti (Librazhd)

Fichas de los clubes (escudo, estadio, colores): FK_Kukësi, Flamurtari_FC, KF_Besa_Kavajë, KF_Besëlidhja_Lezhë, KF_Burreli, KF_Bylis, KF_Iliria, KF_Korabi_Peshkopi, KF_Oriku, KF_Pogradeci, KF_Sopoti, KS_Kastrioti (en.wikipedia.org/wiki/…)

#### Armenia · Armenian First League (13 clubes)

Armenian First League: 13 equipos, 3 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Lista de clubes 2025/26 (la fuente no tiene la 2026/27).

Ararat-Armenia-2 (Yerevan) · Andranik (Yerevan (Shengavit)) · Ararat-Yerevan-2 (Yerevan) · Bentonit (Yerevan) · BKMA Yerevan-2 (Yerevan) · Lernayin Artsakh (Goris) · Mika (Yerevan) · Nikarm (Vanadzor) · Noah-2 (Yerevan) · Pyunik Academy (Yerevan) · Shirak-2 (Gyumri) · Syunik (Kapan) · Urartu-2 (Yerevan)

Fichas de los clubes (escudo, estadio, colores): BKMA_Yerevan, FC_Andranik, FC_Ararat-Armenia, FC_Ararat_Yerevan, FC_Bentonit_Ijevan, FC_Mika, FC_Nikarm, FC_Noah, FC_Pyunik, FC_Shirak, FC_Syunik, FC_Urartu, Lernayin_Artsakh_FC (en.wikipedia.org/wiki/…)

#### Austria · 2. Liga (16 clubes)

2. Liga: 16 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

FC Blau-Weiß Linz (Linz) · First Vienna FC 1894 (Vienna) · Admira Wacker (Maria Enzersdorf) · Austria Wien II/Young Violets · ASK Voitsberg (Voitsberg) · FC Wacker Innsbruck (Innsbruck) · FC Liefering (Salzburg) · Schwarz-Weiß Bregenz (Bregenz) · SV Austria Salzburg (Salzburg) · SKN St. Pölten (Sankt Pölten) · SKU Ertl Glas Amstetten (Amstetten) · FAC WIEN (Vienna) · Sturm Graz II (Graz) · KSV 1919 (Kapfenberg) · SK Rapid II (Vienna) · FC HOGO Hertha Wels (Wels)

Fichas de los clubes (escudo, estadio, colores): ASK_Voitsberg, Admira_Wacker, FC_Blau-Weiß_Linz, FC_Hertha_Wels, FC_Liefering, FC_Wacker_Innsbruck_(2002), FK_Austria_Wien#Austria_Wien_II/Young_Violets, First_Vienna_FC, Floridsdorfer_AC, Kapfenberger_SV, SKN_St._Pölten, SKU_Amstetten, SK_Rapid_Wien, SK_Sturm_Graz, SV_Austria_Salzburg, Schwarz-Weiß_Bregenz (en.wikipedia.org/wiki/…)

#### Azerbaiyán · Birinci Divizion (10 clubes)

Birinci Divizion: 10 equipos, 3 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Shafa (Baku) · Mingəçevir (Mingachevir) · Sabail (Baku) · Baku Sporting FK · Shahdag Qusar FK · MOİK (Baku) · Zaqatala (Zaqatala) · Cəbrayıl (Jabrayil) · Shimal (Siyazan) · Difai Ağsu (Agsu)

Fichas de los clubes (escudo, estadio, colores): Baku_Sporting_FK, Difai_Ağsu, Energetik_FK, Jabrayil_FK, MOIK_Baku, Sabail_FK, Shafa_Baku_FK, Shahdag_Qusar_FK, Shimal_FK, Zagatala_PFK (en.wikipedia.org/wiki/…)

#### Bielorrusia · Pershaya Liga (15 clubes)

Pershaya Liga: 15 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Lista de clubes 2025 (la fuente no tiene la 2026).

Niva Dolbizno · Volna Pinsk (Pinsk) · Lida (Lida) · Dinamo-2 Minsk (Minsk) · BATE-2 Borisov (Borisov) · Bumprom Gomel (Gomel) · Orsha (Orsha) · Ostrovets (Ostrovets) · Lokomotiv Gomel (Gomel) · ABFF U-19 (Minsk) · Slonim-2017 (Slonim) · Minsk-2 (Minsk) · Unixlabs Minsk (Minsk) · Gomel-2 (Gomel) · Osipovichi (Osipovichi)

Fichas de los clubes (escudo, estadio, colores): FC_ABFF_U-19, FC_BATE-2_Borisov, FC_Bumprom_Gomel, FC_Dinamo-2_Minsk, FC_Gomel, FC_Lida, FC_Lokomotiv_Gomel, FC_Minsk-2, FC_Niva_Dolbizno, FC_Orsha, FC_Osipovichi, FC_Ostrovets, FC_Slonim-2017, FC_Unixlabs_Minsk, FC_Volna_Pinsk (en.wikipedia.org/wiki/…)

#### Bosnia y Herzegovina · Prva liga FBiH (16 clubes)

Prva liga FBiH: 16 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). La otra segunda de Bosnia (Primera Liga de la República Srpska) no está cargada: no hay lista 2026/27 en la fuente; en el juego asciende solo la de la Federación.

Bratstvo (Gračanica) · Budućnost (Banovići) · Čapljina (Čapljina) · GOŠK (Gabela) · Igman (Konjic) · Jedinstvo (Bihać) · Posušje (Posušje) · Radnik (Hadžići) · Rudar (Kakanj) · Sloboda (Tuzla) · Stupčanica (Olovo) · HNK Tomislav Tomislavgrad · TOŠK (Tešanj) · Travnik (Travnik) · Vitez (Vitez) · Zvijezda (Gradačac)

Fichas de los clubes (escudo, estadio, colores): FK_Budućnost_Banovići, FK_Igman_Konjic, FK_Radnik_Hadžići, FK_Rudar_Kakanj, FK_Sloboda_Tuzla, HNK_Tomislav_Tomislavgrad, HNK_Čapljina, HŠK_Posušje, NK_Bratstvo_Gračanica, NK_GOŠK_Gabela, NK_Jedinstvo_Bihać, NK_Stupčanica_Olovo, NK_TOŠK_Tešanj, NK_Travnik, NK_Vitez, NK_Zvijezda_Gradačac (en.wikipedia.org/wiki/…)

#### Bulgaria · Vtora Liga (18 clubes)

Vtora Liga: 18 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

CSKA II (Sofia) · Vihren (Sandanski) · Fratria (Varna) · Chernomorets (Burgas) · Yantra (Gabrovo) · Hebar (Pazardzhik) · Ludogorets II (Razgrad) · Spartak (Pleven) · Lokomotiv (Gorna Oryahovitsa) · Etar (Veliko Tarnovo) · Beroe (Stara Zagora) · Rilski Sportist (Samokov) · Montana (Montana) · Nesebar (Nesebar) · Marek (Dupnitsa) · Sportist (Svoge) · Dobrudzha (Dobrich) · Pirin (Blagoevgrad)

Fichas de los clubes (escudo, estadio, colores): FC_Chernomorets_1919_Burgas, FC_Dobrudzha_Dobrich, FC_Fratria, FC_Hebar_Pazardzhik, FC_Lokomotiv_Gorna_Oryahovitsa, FC_Marek_Dupnitsa, FC_Montana, FC_Rilski_Sportist_Samokov, FC_Sportist_Svoge, FC_Yantra_Gabrovo, OFC_Nesebar, OFC_Pirin_Blagoevgrad, OFC_Spartak_Pleven, OFC_Vihren_Sandanski, PFC_Beroe_Stara_Zagora, PFC_CSKA_Sofia_II, PFC_Ludogorets_Razgrad_II, SFC_Etar_Veliko_Tarnovo (en.wikipedia.org/wiki/…)

#### Chequia · Chance Národní liga (16 clubes)

Chance Národní liga: 16 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

FC Vysočina Jihlava (Jihlava) · MFK Karviná (Karviná) · FK Dukla Prague (Prague) · FK Příbram (Příbram) · FC Silon Táborsko (Tábor) · FC Sellier & Bellot Vlašim (Vlašim) · FK Viagem Ústí nad Labem (Ústí nad Labem) · FK Arsenal Česká Lípa (Česká Lípa) · FC Baník Ostrava B (Ostrava) · SFC Opava (Opava) · FK Viktoria Žižkov (Prague) · SK Slavia Prague B (Prague) · SK Kladno (Kladno) · 1. SK Prostějov (Prostějov) · FK Třinec (Třinec) · SK Hanácká Slavia Kroměříž (Kroměříž)

Fichas de los clubes (escudo, estadio, colores): 1._SK_Prostějov, FC_Baník_Ostrava, FC_Sellier_&_Bellot_Vlašim, FC_Silon_Táborsko, FC_Vysočina_Jihlava, FK_Arsenal_Česká_Lípa, FK_Dukla_Prague, FK_Příbram, FK_Třinec, FK_Viagem_Ústí_nad_Labem, FK_Viktoria_Žižkov, MFK_Karviná, SFC_Opava, SK_Hanácká_Slavia_Kroměříž, SK_Kladno, SK_Slavia_Prague_B (en.wikipedia.org/wiki/…)

#### Chipre · Segunda División de Chipre (15 clubes)

Segunda División de Chipre: 15 equipos, dos ruedas. En el juego suben 3 directo y bajan 3 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Akritas Chlorakas · Anagennisi Deryneia · APEA Akrotiriou · ASIL Lysi · Ayia Napa · Chalkanoras Idaliou · Digenis Akritas Morphou · Doxa Katokopias · Enosis Neon Paralimni · Ermis Aradippou · Ethnikos Achnas · Iraklis Gerolakkou · MEAP Nisou · PAEEK · Spartakos Kitiou

Fichas de los clubes (escudo, estadio, colores): APEA_Akrotiriou, ASIL_Lysi, Akritas_Chlorakas, Anagennisi_Deryneia_FC, Ayia_Napa_FC, Chalkanoras_Idaliou, Digenis_Akritas_Morphou_FC, Doxa_Katokopias_FC, Enosis_Neon_Paralimni_FC, Ermis_Aradippou_FC, Ethnikos_Achnas, Iraklis_Gerolakkou, MEAP_Nisou, PAEEK, Spartakos_Kitiou (en.wikipedia.org/wiki/…)

#### Croacia · Prva NL (16 clubes)

Prva NL: 16 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Mladost (Ždralovi) · Jadran LP (Ploče) · Croatia Zmijavci (Zmijavci) · Vukovar (Vukovar) · Kustošija (Zagreb) · Cibalia (Vinkovci) · Sesvete (Sesvete) · Segesta (Sisak) · Dinamo II (Zagreb) · Orijent (Rijeka) · BSK Bijelo Brdo (Bijelo Brdo) · Hrvace (Hrvace) · Opatija (Opatija) · Dubrava (Zagreb) · Dugopolje (Dugopolje) · Karlovac 1919 (Karlovac)

Fichas de los clubes (escudo, estadio, colores): Dinamo_Zagreb_II, HNK_Cibalia, HNK_Orijent, HNK_Segesta, HNK_Vukovar_1991, NK_BSK_Bijelo_Brdo, NK_Croatia_Zmijavci, NK_Dubrava, NK_Dugopolje, NK_Hrvace, NK_Jadran_Luka_Ploče, NK_Karlovac_1919, NK_Kustošija, NK_Mladost_Ždralovi, NK_Opatija, NK_Sesvete (en.wikipedia.org/wiki/…)

#### Dinamarca · 1. Division (12 clubes)

1. Division: 12 equipos, 3 ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Hvidovre IF (Hvidovre) · Vejle (Vejle) · Fredericia (Fredericia) · Akademisk Boldklub (Gladsaxe) · Aarhus Fremad (Aarhus) · AaB (Aalborg) · Esbjerg fB (Esbjerg) · Hobro IK (Hobro) · Kolding IF (Kolding) · Hillerød Fodbold (Hillerød) · HB Køge (Herfølge/Køge) · Vendsyssel FF (Hjørring)

Fichas de los clubes (escudo, estadio, colores): AaB_Fodbold, Aarhus_Fremad, Akademisk_Boldklub, Esbjerg_fB, FC_Fredericia, HB_Køge, Hillerød_Fodbold, Hobro_IK, Hvidovre_IF, Kolding_IF, Vejle_Boldklub, Vendsyssel_FF (en.wikipedia.org/wiki/…)

#### Eslovaquia · 2. Liga (16 clubes)

2. Liga: 16 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

FC ŠTK 1914 Šamorín (Šamorín) · FC Petržalka (Bratislava (Petržalka)) · Považská Bystrica (Považská Bystrica) · Tatran Prešov (Prešov) · FK Inter Bratislava (Bratislava (Nové Mesto)) · FC Slovan Galanta (Galanta) · FK Pohronie (Žiar nad Hronom) · Liptovský Mikuláš (Liptovský Mikuláš) · MŠK Žilina B · Slovan Bratislava U21 (Bratislava (Nové Mesto)) · OFK Baník Lehota pod Vtáčnikom (Lehota pod Vtáčnikom) · OFK Malženice (Malženice) · FC ViOn Zlaté Moravce (Zlaté Moravce) · FK Humenné (Humenné) · MFK Zvolen (Zvolen) · MFK Bytča (Bytča)

Fichas de los clubes (escudo, estadio, colores): FC_Petržalka, FC_Slovan_Galanta, FC_Tatran_Prešov, FC_ViOn_Zlaté_Moravce, FC_ŠTK_1914_Šamorín, FK_Humenné, FK_Inter_Bratislava, FK_Pohronie, MFK_Bytča, MFK_Tatran_Liptovský_Mikuláš, MFK_Zvolen, MŠK_Považská_Bystrica_(football), MŠK_Žilina_B, OFK_Baník_Lehota_pod_Vtáčnikom, OFK_Malženice, ŠK_Slovan_Bratislava_B (en.wikipedia.org/wiki/…)

#### Eslovenia · 2. SNL (15 clubes)

2. SNL: 15 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Brinje Grosuplje (Grosuplje) · Triglav Kranj (Kranj) · Beltinci (Beltinci) · Tabor Sežana (Sežana) · Bistrica (Slovenska Bistrica) · Dravinja (Slovenske Konjice) · Rudar Velenje (Velenje) · Bilje (Bilje) · Jadran Dekani (Dekani) · Slovan (Ljubljana) · Krka (Novo Mesto) · Ilirija 1911 (Ljubljana) · Krško Posavje (Krško) · Gorica (Nova Gorica) · Jesenice (Jesenice)

Fichas de los clubes (escudo, estadio, colores): ND_Beltinci, ND_Bilje, ND_Dravinja, ND_Gorica, ND_Ilirija_1911, ND_Slovan, NK_Bistrica, NK_Brinje_Grosuplje, NK_Dekani, NK_Jesenice, NK_Krka, NK_Krško_Posavje, NK_Rudar_Velenje, NK_Tabor_Sežana, NK_Triglav_Kranj (en.wikipedia.org/wiki/…)

#### Estonia · Meistriliiga (10 clubes)

Meistriliiga: 10 equipos, 4 ruedas.

FCI Levadia (Tallinn) · Paide Linnameeskond (Paide) · FC Flora · Nõmme Kalju (Tallinn) · Tammeka (Tartu) · Harju (Laagri) · Vaprus (Pärnu) · Nõmme United (Männiku Stadium) · Kuressaare (Kuressaare) · Narva Trans (Narva)

Fichas de los clubes (escudo, estadio, colores): FCI_Levadia_Tallinn, FC_Flora, FC_Kuressaare, FC_Nõmme_United, Harju_JK_Laagri, JK_Narva_Trans, Nõmme_Kalju_FC, Paide_Linnameeskond, Pärnu_JK_Vaprus, Tartu_JK_Tammeka (en.wikipedia.org/wiki/…)

#### Estonia · Esiliiga (10 clubes)

Esiliiga: 10 equipos, 4 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Welco (Tartu) · Viimsi (Haabneeme) · FCI Levadia U21 (Tallinn) · Elva (Otepää) · Flora U21 (Lilleküla Training Ground I) · Tallinna Kalev (Sportland Arena) · Nõmme United U21 (Männiku Stadium) · Tallinn (Lasnamäe Sports Complex Stadium) · Nõmme Kalju U21 (Tallinn) · Maardu Linnameeskond (Maardu)

Fichas de los clubes (escudo, estadio, colores): FCI_Levadia_U21, FC_Elva, FC_Flora_U21, FC_Nõmme_United_U21, FC_Tallinn, JK_Tallinna_Kalev, Maardu_Linnameeskond, Nõmme_Kalju_FC_U21, Tartu_JK_Welco, Viimsi_JK (en.wikipedia.org/wiki/…)

#### Finlandia · Ykkösliiga (10 clubes)

Ykkösliiga: 10 equipos, 3 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

KTP (Kotka) · PK-35 (Helsinki) · Haka (Valkeakoski) · JIPPO (Joensuu) · JäPS (Järvenpää) · EIF (Raseborg) · MP (Mikkeli) · Klubi 04 (Helsinki) · KäPa (Helsinki) · SJK Akatemia (Seinäjoki)

Fichas de los clubes (escudo, estadio, colores): Ekenäs_IF, FC_Haka, JIPPO, Järvenpään_Palloseura, Klubi_04, Kotkan_Työväen_Palloilijat, Käpylän_Pallo, Mikkelin_Palloilijat, PK-35_(men), SJK_Akatemia (en.wikipedia.org/wiki/…)

#### Georgia · Erovnuli Liga 2 (10 clubes)

Erovnuli Liga 2: 10 equipos, 4 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Aragvi (Tbilisi) · Gareji (Sagarejo) · Gori (Gori) · Kolkheti 1913 (Poti) · Merani (Martvili) · Odishi 1919 (Zugdidi) · Samtredia (Samtredia) · Shturmi (Sartichala) · Sioni (Bolnisi) · Telavi (Telavi)

Fichas de los clubes (escudo, estadio, colores): FC_Aragvi_Dusheti, FC_Gareji_Sagarejo, FC_Gori, FC_Kolkheti-1913_Poti, FC_Merani_Martvili, FC_Odishi_1919, FC_Samtredia, FC_Sioni_Bolnisi, FC_Telavi, SFC_Shturmi (en.wikipedia.org/wiki/…)

#### Grecia · Super League 2 (16 clubes)

Super League 2: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Marko (Markopoulo) · AEL (Larissa) · Niki Volos (Volos) · Athens Kallithea (Kallithea) · Panionios (Nea Smyrni) · Panserraikos (Serres) · Hellas Syros (Ermoupoli) · Asteras Tripolis B (Tripoli) · Panthrakikos (Komotini) · Anagennisi Karditsa (Karditsa) · PAOK B (Kalamaria) · Nestos Chrysoupoli (Chrysoupoli) · Apollon Kalamaria (Kalamaria) · PAS Pyrgos (Pyrgos) · Olympiacos B (Piraeus) · Zakynthos (Zakynthos)

Fichas de los clubes (escudo, estadio, colores): A.P.S._Zakynthos, Anagennisi_Karditsa_F.C., Apollon_Kalamarias_F.C., Asteras_Tripolis_F.C., Athens_Kallithea_F.C., Athlitiki_Enosi_Larissa_F.C., Hellas_Syros_F.C., Marko_1927_F.C., Nestos_Chrysoupoli_F.C., Niki_Volos_F.C., Olympiacos_F.C._B, PAOK_B, PAS_Pyrgos_1968, Panionios_F.C., Panserraikos_F.C., Panthrakikos_F.C. (en.wikipedia.org/wiki/…)

#### Hungría · NB II (16 clubes)

NB II: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Aqvital FC Csákvár (Csákvár) · BVSC-Zugló (Budapest (Zugló)) · Diósgyőri VTK (Miskolc) · FC Ajka (Ajka) · Gyirmót FC Győr (Győr (Gyirmót)) · HR-Rent Kozármisleny (Kozármisleny) · Karcagi SE (Karcag) · Kecskeméti TE (Kecskemét) · Kolorcity Kazincbarcikai SC (Kazincbarcika) · Mezőkövesd Zsóry FC (Mezőkövesd) · Nagykanizsa FC (Nagykanizsa) · Soroksár SC (Budapest ( Soroksár )) · Szeged-Csanád Grosics Akadémia (Szeged) · Szentlőrinc SE (Szentlőrinc) · Tiszakécskei LC (Tiszakécske) · Videoton FC Fehérvár (Székesfehérvár)

Fichas de los clubes (escudo, estadio, colores): Aqvital_FC_Csákvár, Budapesti_VSC, Diósgyőri_VTK, FC_Ajka, Gyirmót_FC_Győr, Karcagi_SE, Kazincbarcikai_SC, Kecskeméti_TE, Kozármisleny_SE, Mezőkövesdi_SE, Nagykanizsa_FC, Soroksár_SC, Szeged-Csanád_Grosics_Akadémia, Szentlőrinci_SE, Tiszakécske_FC, Videoton_FC_Fehérvár (en.wikipedia.org/wiki/…)

#### Irlanda · League of Ireland First Division (9 clubes)

League of Ireland First Division: 9 equipos, 4 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Athlone Town (Athlone) · Bray Wanderers (Bray) · Cobh Ramblers (Cobh) · Finn Harps (Ballybofey) · Kerry (Tralee) · Longford Town (Longford) · Treaty United (Limerick) · UCD (Dublin) · Wexford (Crossabeg)

Fichas de los clubes (escudo, estadio, colores): Athlone_Town_A.F.C., Bray_Wanderers_F.C., Cobh_Ramblers_F.C., Finn_Harps_F.C., Kerry_F.C._(Ireland), Longford_Town_F.C., Treaty_United_F.C., University_College_Dublin_A.F.C., Wexford_F.C. (en.wikipedia.org/wiki/…)

#### Irlanda del Norte · NIFL Championship (16 clubes)

NIFL Championship: 16 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Glenavon (Lurgan) · Annagh United (Portadown) · Newington (Belfast) · Newry City (Newry) · Queen's University (Belfast) · Institute (Derry) · Warrenpoint Town (Warrenpoint) · Harland & Wolff Welders (Belfast) · Ballinamallard United (Ballinamallard) · Loughgall (Loughgall) · Dundela (Belfast) · Ards (Bangor) · Rathfriland Rangers (Rathfriland) · Moyola Park (Castledawson) · Strabane Athletic (Limavady) · Armagh City (Armagh)

Fichas de los clubes (escudo, estadio, colores): Annagh_United_F.C., Ards_F.C., Armagh_City_F.C., Ballinamallard_United_F.C., Dundela_F.C., Glenavon_F.C., Harland_&_Wolff_Welders_F.C., Institute_F.C., Loughgall_F.C., Moyola_Park_F.C., Newington_F.C., Newry_City_A.F.C., Queen's_University_Belfast_A.F.C., Rathfriland_Rangers_F.C., Strabane_Athletic_F.C., Warrenpoint_Town_F.C. (en.wikipedia.org/wiki/…)

#### Israel · Liga Leumit (16 clubes)

Liga Leumit: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

F.C. Ashdod (Ashdod) · Bnei Yehuda Tel Aviv (Tel Aviv) · Hapoel Kfar Shalem (Tel Aviv) · Hapoel Ra'anana (Ra'anana) · Hapoel Afula (Afula) · F.C. Kiryat Yam (Kiryat Yam) · Hapoel Rishon LeZion (Rishon LeZion) · Maccabi Bnei Reineh (Nazareth) · Hapoel Kfar Saba (Kfar Saba) · Maccabi Kiryat Gat (Kiryat Gat) · Maccabi Akhi Nazareth (Nazareth) · F.C. Kafr Qasim (Kafr Qasim) · Ironi Modi'in (Modi'in-Maccabim-Re'ut) · Maccabi Herzliya (Herzliya) · Maccabi Jaffa F.C. · Hapoel Acre (Acre)

Fichas de los clubes (escudo, estadio, colores): Bnei_Yehuda_Tel_Aviv_F.C., F.C._Ashdod, F.C._Kafr_Qasim, F.C._Kiryat_Yam, Hapoel_Acre_F.C., Hapoel_Afula_F.C., Hapoel_Kfar_Saba_F.C., Hapoel_Kfar_Shalem_F.C., Hapoel_Ra'anana_A.F.C., Hapoel_Rishon_LeZion_F.C., Ironi_Modi'in_F.C., Maccabi_Akhi_Nazareth_F.C., Maccabi_Bnei_Reineh_F.C., Maccabi_Herzliya_F.C., Maccabi_Jaffa_F.C., Maccabi_Kiryat_Gat_F.C. (en.wikipedia.org/wiki/…)

#### Kazajistán · Birinshi Liga (13 clubes)

Birinshi Liga: 13 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Lista de clubes 2025 (la fuente no tiene la 2026).

Aktobe-2 (Aktobe) · Akas (Almaty) · Altai (Oskemen) · Irtysh (Pavlodar) · Ekibastuz (Ekibastuz) · Jetisay (Zhetisay) · Kairat-Zhastar (Almaty) · Khan Tengri (Almaty) · Oñtüstik Akademia (Shymkent) · Shakhter (Karaganda) · SD Family (Astana) · Taraz (Taraz) · Turkestan (Shymkent)

Fichas de los clubes (escudo, estadio, colores): Ekibastuz_FK, FC_Akas, FC_Aktobe, FC_Altai, FC_Irtysh_Pavlodar, FC_Jetisay, FC_Kairat-Zhastar, FC_Khan_Tengri, FC_Oñtüstik_Akademia, FC_Shakhter_Karagandy, FC_Taraz, FC_Turkestan, SD_Family (en.wikipedia.org/wiki/…)

#### Kosovo · Liga e Parë (18 clubes)

Liga e Parë: 18 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

2 Korriku · Besa Peja · Dinamo Ferizaj · Ferizaj · Istogu · Kika · Lepenci · Liria · Mitrovica · Prishtina e Re · Ramiz Sadiku · Rilindja 1974 · Suhareka · Tefik Çanga · Trepça · Trepça '89 · Vëllaznimi · Vjosa

Fichas de los clubes (escudo, estadio, colores): FC_Besa_Peja, FC_Dinamo_Ferizaj, FC_Ferizaj, FC_Mitrovica, FC_Suhareka, KF_2_Korriku, KF_Istogu, KF_Kika, KF_Lepenci, KF_Liria, KF_Prishtina_e_Re, KF_Ramiz_Sadiku, KF_Rilindja_1974, KF_Tefik_Çanga, KF_Trepça, KF_Trepça_'89, KF_Vjosa, KF_Vëllaznimi (en.wikipedia.org/wiki/…)

#### Letonia · 1. līga (14 clubes)

1. līga: 14 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Rēzekne · Mārupes SC · FK Metta · JDFS Alberts · Leevon PPK · FK Smiltene/BJSS · Skanstes SK · AFA Olaine · JFK Ventspils · Riga FC-2 · FK RFS-2 · Valmiera FC · FK Tukums 2000-2 · Riga Mariners

Fichas de los clubes (escudo, estadio, colores): AFA_Olaine, FK_Metta, FK_RFS, FK_Smiltene/BJSS, FK_Tukums_2000, JDFS_Alberts, JFK_Ventspils, Leevon_PPK, Mārupes_SC, Riga_FC, Riga_Mariners, Rēzeknes_FA/BJSS, Skanstes_SK, Valmiera_FC (en.wikipedia.org/wiki/…)

#### Lituania · Pirma lyga (18 clubes)

Pirma lyga: 18 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

FK Atmosfera · FK Babrungas · BFA Vilnius · FC Neptūnas · FK Minija · FK Garliava · Be1 NFA · FK Nevėžis · DFK Dainava · FK Jonava · FK Ekranas · FK Tauras · Žalgiris B · Panevėžys B · FA Šiauliai B · Transinvest B · Kauno Žalgiris B · Hegelmann B

Fichas de los clubes (escudo, estadio, colores): Baltijos_Futbolo_Akademija, Be1_NFA, DFK_Dainava, FA_Šiauliai_B, FC_Neptūnas, FK_Atmosfera_(2012), FK_Babrungas, FK_Ekranas_(2020), FK_Garliava, FK_Jonava, FK_Minija, FK_Nevėžis, FK_Tauras, Hegelmann_B, Kauno_Žalgiris_B, Panevėžys_B, Transinvest_B, Žalgiris_B (en.wikipedia.org/wiki/…)

#### Macedonia del Norte · Prva Makedonska Liga (10 clubes)

Prva Makedonska Liga: 10 equipos, 4 ruedas.

KF Arsimi · KF Bashkimi 1947 · FK Bregalnica Štip · KF Shkëndija · KF Shkëndija Haraçinë · FK Sileks · FK Skopje · FC Struga · Tikvesh (Struga) · FK Vardar

Fichas de los clubes (escudo, estadio, colores): FC_Struga, FK_Bregalnica_Štip, FK_Sileks, FK_Skopje, FK_Vardar, GFK_Tikvesh, KF_Arsimi, KF_Bashkimi_1947, KF_Shkëndija, KF_Shkëndija_Haraçinë (en.wikipedia.org/wiki/…)

#### Macedonia del Norte · Vtora Makedonska Liga (14 clubes)

Vtora Makedonska Liga: 14 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Belasica (Strumica) · AP Brera (Strumica) · Detonit Plachkovica (Radovish) · Euromilk (Skopje) · Kamjani (Kamenjane) · Kozhuf (Gevgelija) · Makedonija G.P. (Skopje) · Novaci (Novaci) · Ohrid (Ohrid) · Osogovo (Kochani) · Pelister (Bitola) · Rabotnichki (Skopje) · Shkupi (Skopje) · Teteks (Tetovo)

Fichas de los clubes (escudo, estadio, colores): FC_AP_Brera_Strumica, FK_Belasica, FK_Detonit_Plačkovica, FK_Gorno_Lisiče, FK_Kožuf, FK_Makedonija_G.P., FK_Novaci, FK_Ohrid, FK_Osogovo, FK_Pelister, FK_Rabotnički, FK_Teteks, KF_Kamjani, KF_Shkupi (en.wikipedia.org/wiki/…)

#### Moldavia · Super Liga (8 clubes)

Super Liga: 8 equipos, 4 ruedas.

FC Bălți · FC Dacia Buiucani · FC Milsami Orhei · FC Petrocub Hîncești · FC Politehnica UTM Chișinău · FC Real Sireți · Sheriff (Zimbru) · FC Zimbru Chișinău

Fichas de los clubes (escudo, estadio, colores): FC_Bălți, FC_Dacia_Buiucani, FC_Milsami_Orhei, FC_Petrocub_Hîncești, FC_Politehnica_UTM_Chișinău, FC_Real_Sireți, FC_Sheriff_Tiraspol, FC_Zimbru_Chișinău (en.wikipedia.org/wiki/…)

#### Moldavia · Liga 1 (13 clubes)

Liga 1: 13 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). El formato real tiene grupos; en el juego es una sola tabla.

Fălești (Fălești) · Iskra (Rîbnița) (Rîbnița) · Național (Ialoveni) · Oguz (Comrat) · Spartanii Sportul (Selemet) · Stăuceni (Stăuceni) · FCM Ungheni (Ungheni) · Univer (Comrat) · Victoria (Ialoveni) · Vulturii Cutezători (Sîngerei) · Zimbru-2 (Chișinău) · Real Sireți (Sireți) · Bălți (Bălți)

Fichas de los clubes (escudo, estadio, colores): CF_Univer_Comrat, CSF_Spartanii_Sportul, FCM_Ungheni, FC_Bălți, FC_Fălești, FC_Iskra_Rîbnița, FC_Național_Ialoveni, FC_Oguz_Comrat, FC_Real_Sireți, FC_Stăuceni, FC_Victoria_Ialoveni, FC_Vulturii_Cutezători, FC_Zimbru-2_Chișinău (en.wikipedia.org/wiki/…)

#### Montenegro · Druga crnogorska liga (10 clubes)

Druga crnogorska liga: 10 equipos, 4 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Otrant-Olympic (Ulcinj) · Grbalj (Radanovići) · Iskra (Danilovgrad) · Berane (Berane) · Kom (Podgorica) · FK Lovćen Cetinje · Podgorica (Podgorica) · Rudar (Pljevlja) (Pljevlja) · FK Igalo 1929 · Internacional (Podgorica) (Podgorica)

Fichas de los clubes (escudo, estadio, colores): FK_Berane, FK_Igalo_1929, FK_Internacional, FK_Iskra_Danilovgrad, FK_Kom, FK_Lovćen_Cetinje, FK_Otrant-Olympic, FK_Podgorica, FK_Rudar_Pljevlja, OFK_Grbalj (en.wikipedia.org/wiki/…)

#### Noruega · OBOS-ligaen (16 clubes)

OBOS-ligaen: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Strømsgodset (Drammen) · Haugesund (Haugesund) · Kongsvinger (Kongsvinger) · Stabæk (Bærum) · Odd (Skien) · Bryne (Bryne) · Ranheim (Trondheim) · Egersund (Egersund) · Strømmen (Lillestrøm) · Hødd (Ulsteinvik) · Lyn (Oslo) · Sandnes Ulf (Sandnes) · Moss (Moss) · Sogndal (Sogndalsfjøra) · Åsane (Bergen) · Raufoss Fotball

Fichas de los clubes (escudo, estadio, colores): Bryne_FK, Egersunds_IK, FK_Haugesund, IL_Hødd, Kongsvinger_IL_Toppfotball, Lyn_Fotball, Moss_FK, Odds_BK, Ranheim_Fotball, Raufoss_Fotball, Sandnes_Ulf, Sogndal_Fotball, Stabæk_Fotball, Strømmen_IF, Strømsgodset_Toppfotball, Åsane_Fotball (en.wikipedia.org/wiki/…)

#### Polonia · I liga (18 clubes)

I liga: 18 equipos, dos ruedas. En el juego suben 2 directo y 1 por playoff y bajan 3 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Polonia Warsaw (Warsaw) · ŁKS Łódź (Łódź) · Lechia Gdańsk (Gdańsk) · Polonia Bytom (Bytom) · Bruk-Bet Termalica Nieciecza (Nieciecza) · Ruch Chorzów (Chorzów) · Warta Poznań (Poznań) · Miedź Legnica (Legnica) · Pogoń Grodzisk Mazowiecki (Grodzisk Mazowiecki Pruszków) · Arka Gdynia (Gdynia) · Stal Rzeszów (Rzeszów) · Pogoń Siedlce (Siedlce) · Stal Mielec (Mielec) · Puszcza Niepołomice (Niepołomice) · Podbeskidzie Bielsko-Biała (Bielsko-Biała) · Chrobry Głogów (Głogów) · Unia Skierniewice (Skierniewice) · Odra Opole (Opole)

Fichas de los clubes (escudo, estadio, colores): Arka_Gdynia, Bruk-Bet_Termalica_Nieciecza, Chrobry_Głogów, Lechia_Gdańsk, MKP_Pogoń_Siedlce, Miedź_Legnica, Odra_Opole, Podbeskidzie_Bielsko-Biała, Pogoń_Grodzisk_Mazowiecki, Polonia_Bytom, Polonia_Warsaw, Puszcza_Niepołomice, Ruch_Chorzów, Stal_Mielec, Stal_Rzeszów_(football), Unia_Skierniewice, Warta_Poznań, ŁKS_Łódź (en.wikipedia.org/wiki/…)

#### Rumanía · Liga II (22 clubes)

Liga II: 22 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

Politehnica Timișoara (Timișoara) · AFC Chindia Târgoviște · SC Popești-Leordeni (Popești-Leordeni) · CSM Slatina (Slatina) · Concordia Chiajna (Chiajna) · CSM Reșița (Reșița) · AFC Metalul Buzău · FC Bacău (Ruși-Ciutea) · FC Bihor Oradea (Oradea) · Cetatea Suceava (Suceava) · Metaloglobus București (Bucharest) · SCM Râmnicu Vâlcea (Râmnicu Vâlcea) · CS Afumați (Afumați) · CS Gloria Bistrița (football) · Unirea Slobozia (Slobozia) · Steaua București (București) · ASA Târgu Mureș (Târgu Mureș) · CSM Olimpia Satu Mare (football) · CS Dinamo București (București) · CSC 1599 Șelimbăr (Șelimbăr) · CSL Ștefăneștii de Jos · CSC Dumbrăvița (Dumbrăvița)

Fichas de los clubes (escudo, estadio, colores): ACS_FC_Bacău, AFC_Chindia_Târgoviște, AFC_Metalul_Buzău, AFC_Unirea_Slobozia, ASA_Târgu_Mureș_(1962), CSA_Steaua_București_(football), CSC_1599_Șelimbăr, CSC_Dumbrăvița, CSL_Ștefăneștii_de_Jos, CSM_Cetatea_Suceava, CSM_Olimpia_Satu_Mare_(football), CSM_Reșița, CSM_Slatina_(football), CS_Afumați, CS_Concordia_Chiajna, CS_Dinamo_București_(football), CS_Gloria_Bistrița_(football), FC_Bihor_Oradea_(2022), FC_Metaloglobus_București, SCM_Râmnicu_Vâlcea, SC_Popești-Leordeni, SSU_Politehnica_Timișoara (en.wikipedia.org/wiki/…)

#### Rusia · Pervaya Liga (18 clubes)

Pervaya Liga: 18 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

FC Nizhny Novgorod · FC Torpedo Moscow · FC Ural Yekaterinburg · PFC Sochi · FC Veles Moscow · FC Spartak Kostroma · FC Shinnik Yaroslavl · FC Chelyabinsk · FC Volga Ulyanovsk · FC Ufa · FC Rotor Volgograd · FC Arsenal Tula · FC SKA-Khabarovsk · FC KAMAZ Naberezhnye Chelny · FC Leningradets Leningrad Oblast · FC Yenisey Krasnoyarsk · FC Neftekhimik Nizhnekamsk · FC Tekstilshchik Ivanovo

Fichas de los clubes (escudo, estadio, colores): FC_Arsenal_Tula, FC_Chelyabinsk, FC_KAMAZ_Naberezhnye_Chelny, FC_Leningradets_Leningrad_Oblast, FC_Neftekhimik_Nizhnekamsk, FC_Nizhny_Novgorod, FC_Rotor_Volgograd, FC_SKA-Khabarovsk, FC_Shinnik_Yaroslavl, FC_Spartak_Kostroma, FC_Tekstilshchik_Ivanovo, FC_Torpedo_Moscow, FC_Ufa, FC_Ural_Yekaterinburg, FC_Veles_Moscow, FC_Volga_Ulyanovsk, FC_Yenisey_Krasnoyarsk, PFC_Sochi (en.wikipedia.org/wiki/…)

#### Serbia · Prva liga Srbije (16 clubes)

Prva liga Srbije: 16 equipos, dos ruedas. En el juego suben 4 directo y bajan 4 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

TSC (Bačka Topola) · Borac 1926 (Čačak) · Javor-Matis (Ivanjica) · OFK Vršac (Vršac) · Napredak (Kruševac) · Smederevo 1924 (Smederevo) · Dubočica (Leskovac) · Proleter 023 (Zrenjanin) · Voždovac (Belgrade) · Loznica (Loznica) · Metalac (Gornji Milanovac) · Spartak ŽK (Subotica) · Jedinstvo (Ub) (Ub) · RFK Grafičar (Belgrade) · Teleoptik (Belgrade) · Bor 1919 (Bor)

Fichas de los clubes (escudo, estadio, colores): FK_Bor_1919, FK_Borac_1926, FK_Javor_Ivanjica, FK_Jedinstvo_Ub, FK_Loznica, FK_Metalac_Gornji_Milanovac, FK_Napredak_Kruševac, FK_Proleter_023, FK_Smederevo_1924, FK_Spartak_Subotica, FK_TSC, FK_Teleoptik, FK_Voždovac, GFK_Dubočica, OFK_Vršac, RFK_Grafičar_Beograd (en.wikipedia.org/wiki/…)

#### Suecia · Superettan (16 clubes)

Superettan: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

IFK Norrköping (Norrköping) · Falkenbergs FF (Falkenberg) · Varbergs BoIS (Varberg) · Östersunds FK (Östersund) · Landskrona BoIS (Landskrona) · IK Oddevold (Uddevalla) · Östers IF (Växjö) · Sandvikens IF (Sandviken) · Nordic United (Södertälje) · IFK Värnamo (Värnamo) · Helsingborgs IF (Helsingborg) · Ljungskile SK (Ljungskile) · Örebro SK (Örebro) · Norrby IF (Borås) · IK Brage (Borlänge) · GIF Sundsvall (Sundsvall)

Fichas de los clubes (escudo, estadio, colores): Falkenbergs_FF, GIF_Sundsvall, Helsingborgs_IF, IFK_Norrköping, IFK_Värnamo, IK_Brage, IK_Oddevold, Landskrona_BoIS, Ljungskile_SK, Nordic_United_FC, Norrby_IF, Sandvikens_IF, Varbergs_BoIS, Örebro_SK, Östers_IF, Östersunds_FK (en.wikipedia.org/wiki/…)

#### Suiza · Challenge League (10 clubes)

Challenge League: 10 equipos, 4 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

FC Stade Lausanne-Ouchy (Lausanne) · FC Winterthur (Winterthur) · Yverdon-Sport (Yverdon) · Neuchâtel Xamax (Neuchâtel) · SC Kriens (Kriens) · FC Aarau (Aarau) · FC Wil · Étoile Carouge FC (Carouge) · FC Rapperswil-Jona (Rapperswil-Jona) · FC Stade Nyonnais (Nyon)

Fichas de los clubes (escudo, estadio, colores): FC_Aarau, FC_Rapperswil-Jona, FC_Stade_Lausanne-Ouchy, FC_Stade_Nyonnais, FC_Wil, FC_Winterthur, Neuchâtel_Xamax_FCS, SC_Kriens, Yverdon-Sport_FC, Étoile_Carouge_FC (en.wikipedia.org/wiki/…)

#### Ucrania · Persha Liha (16 clubes)

Persha Liha: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada).

FC Oleksandriya (Oleksandriya) · Viktoriya Sumy (Heronymivka, Cherkasy oblast) · Ahrobiznes Volochysk (Volochysk, Khmelnytskyi Oblast) · Feniks-Mariupol (Lviv) · Kulykiv-Bilka (Kulykiv, Lviv Oblast) · Poltava (Poltava) · Metalist Kharkiv (Uzhhorod) · Lokomotyv Kyiv · Nyva Ternopil · Prykarpattia-Blaho (Ivano-Frankivsk) · Inhulets Petrove (Petrove, Kirovohrad Oblast) · UCSA Tarasivka · Kolos-2 Kovalivka (Obukhiv, Kyiv Oblast) · Polissya-2 Zhytomyr (Hlybochytsia, Zhytomyr Oblast) · Probiy Horodenka (Horodenka, Ivano-Frankivsk Oblast) · Chernihiv (Chernihiv)

Fichas de los clubes (escudo, estadio, colores): FC_Ahrobiznes_Volochysk, FC_Chernihiv, FC_Inhulets_Petrove, FC_Kolos-2_Kovalivka, FC_Kulykiv-Bilka, FC_Lokomotyv_Kyiv, FC_Metalist_Kharkiv, FC_Nyva_Ternopil, FC_Oleksandriya, FC_Polissya-2_Zhytomyr, FC_Probiy_Horodenka, FC_Prykarpattia_Ivano-Frankivsk_(1998), FC_UCSA_Tarasivka, FC_Viktoriya_Sumy, FSC_Mariupol, SC_Poltava (en.wikipedia.org/wiki/…)


## Parte 2 · CONMEBOL y CONCACAF — explicación corta

Sumé **9 segundas divisiones** (Ecuador, Paraguay, Perú, Venezuela, Estados Unidos, El Salvador, Guatemala, Nicaragua y Panamá) y **3 primeras divisiones que no estaban** (Bonaire, San Martín y Sint Maarten): **12 ligas y 192 clubes reales**, con planteles **generados** (25 por club, marcados "generado") y escudo real o genérico. Las segundas se bajan por demanda (`data/mundo/america.js`, 19 KB) igual que las de UEFA; las primeras nuevas, al abrir.

**Ascensos y descensos** (los cupos salen de cada fuente, anotados en cada liga):
- Ecuador y Paraguay: suben 2 y bajan 2. Perú: sube el 1º y el ganador de un repechaje (2º-5º); bajan 2 de la Liga 1. Venezuela: sube 1 y baja 1. Guatemala: dos series de ascenso (1º-4º y 2º-3º); bajan 2. Nicaragua: sube el 1º, el 2º juega el repechaje con el penúltimo de la Liga Primera y baja el último.
- **Sin ascensos ni descensos**: Estados Unidos (la USL Championship no tiene ascenso con la MLS, es un sistema cerrado), El Salvador (en mayo de 2026 la FESFUT fusionó la segunda y la tercera y la fuente no precisa los cupos) y Panamá (la fuente no precisa los cupos con la Liga Panameña). Están cargadas y se puede jugar una carrera ahí.
- Los formatos reales de torneos cortos, grupos y finales se simplificaron a una tabla (anotado en cada liga).

### Qué quedó afuera
- **Primeras**: Martinica (la fuente no tiene la lista de clubes vigente), Guadalupe y Guayana Francesa (sin lista de clubes en la fuente) y Montserrat (su liga está inactiva).
- **Segundas sin lista vigente en la fuente**: Bolivia (Copa Simón Bolívar), Costa Rica, Honduras (la última lista publicada es de 2024/25) y Haití (la última es de 2019).
- **Segundas no profesionales o inexistentes**: Canadá (no hay segunda nacional profesional; League1 Canada es regional), Jamaica, Trinidad y Tobago, Cuba, República Dominicana, Puerto Rico y el resto del Caribe.
- **2 clubes de Panamá que ya están en la primera del juego** no se repitieron en la segunda (San Francisco FC y Veraguas United).
- **Escudos**: las segundas de Centroamérica y Venezuela tienen pocos escudos reales porque muchos clubes no tienen artículo o imagen en Wikipedia (El Salvador 2 de 24, Panamá 2 de 22, Guatemala 3 de 20, Venezuela 3 de 17): el resto va con escudo genérico.

### Pruebas de la Parte 2 (corridas a mano)

| Prueba | Resultado |
|---|---|
| Divisiones · A) los 1.581 clubes de todas las etapas y una carrera en cada una de las **110 divisiones** | **OK** · 39.502 generados, 1.375 escudos reales + 206 genéricos, 110/110 carreras |
| B) **2 temporadas sin intervención** (Inglaterra y Argentina) | **OK** · cada cierre: 312 a 318 ascensos y descensos en las 110 divisiones, sin clubes repetidos ni perdidos; cierre de temporada 1,3 a 1,9 s |
| C) escenarios | **OK** · nuevo: un club de la Liga 2 de Perú gana todo y sube a la Liga 1; siguen en verde los anteriores (Estonia, Polonia, Inglaterra, España, Alemania, Argentina, Brasil) |
| Carga en el celular | sin carrera: igual que main (2,9-3,3 s); +170 KB al abrir. Con una carrera abierta: main 8,8-10,2 s · rama 9,3-9,8 s (Arsenal) |
| Peso de la partida (River, 2 temporadas) | 515 / 760 KB (main 478 / 709 KB) |
| Actualización desde la 12.2.2 y desde la 12.6.0 | **OK** (0 campos distintos, copia "Antes de actualizar a la versión 12.11.0") |

### Ligas y clubes de la Parte 2

| Liga | País | Nivel | Clubes | Escudos reales | Fuente de la lista |
|---|---|---|---|---|---|
| Bonaire League | Bonaire | 1ª | 11 | 4 | https://en.wikipedia.org/wiki/Bonaire_League |
| Serie B | Ecuador | 2ª | 12 | 8 | https://es.wikipedia.org/wiki/Serie_B_de_Ecuador_2026 |
| Segunda División | El Salvador | 2ª | 24 | 2 | https://es.wikipedia.org/wiki/Segunda_División_de_El_Salvador |
| USL Championship | Estados Unidos | 2ª | 25 | 25 | https://en.wikipedia.org/wiki/2026_USL_Championship_season |
| Primera División | Guatemala | 2ª | 20 | 3 | https://es.wikipedia.org/wiki/Primera_División_de_Guatemala |
| Liga de Ascenso | Nicaragua | 2ª | 14 | 8 | https://es.wikipedia.org/wiki/Liga_de_Ascenso_de_Nicaragua |
| Liga Prom | Panamá | 2ª | 22 | 2 | https://es.wikipedia.org/wiki/Liga_Prom |
| División Intermedia | Paraguay | 2ª | 16 | 13 | https://en.wikipedia.org/wiki/2026_APF_División_Intermedia |
| Liga 2 | Perú | 2ª | 18 | 17 | https://en.wikipedia.org/wiki/2026_Liga_2_(Peru) |
| Senior League | San Martín | 1ª | 8 | 6 | https://en.wikipedia.org/wiki/Saint-Martin_Senior_League |
| Premier League | Sint Maarten | 1ª | 5 | 1 | https://en.wikipedia.org/wiki/Sint_Maarten_Premier_League |
| Segunda División | Venezuela | 2ª | 17 | 3 | https://es.wikipedia.org/wiki/Segunda_División_de_Venezuela_2026 |

**Total: 12 ligas, 192 clubes.**

#### Bonaire · Bonaire League (11 clubes)

Bonaire League: 11 equipos, 3 ruedas.

Arriba Perú · Atlétiko Flamingo · Atlétiko Tera Corá · Independiente Bonaire · SV Real Rincon · SV Estrellas · SV Juventus · SV Uruguay · SV Vespo · SV Vitesse · SV Young Boys

Fichas de los clubes (escudo, estadio, colores): Arriba_Perú, Atlétiko_Tera_Corá, Independiente_Bonaire, SV_Atlétiko_Flamingo, SV_Estrellas, SV_Juventus, SV_Real_Rincon, SV_Uruguay, SV_Vitesse, SV_Young_Boys, Vespo (en.wikipedia.org/wiki/…)

#### Ecuador · Serie B (12 clubes)

Serie B: 12 equipos, 3 ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Suben 2 y bajan 2 de la LigaPro Serie A.

22 de Julio F. C. (Esmeraldas) · 9 de Octubre (La Troncal) · Atlético F. C. · Cuenca Juniors (Cuenca) · Cumbayá Fútbol Club (Cayambe) · El Nacional · Gualaceo S. C. (Gualaceo) · Independiente Juniors (Sangolquí) · Liga de Portoviejo (Portoviejo) · San Antonio F.C (Ibarra) · Sociedad Deportivo Santo Domingo (Santo Domingo) · Vinotinto del Ecuador

Fichas de los clubes (escudo, estadio, colores): es.wikipedia.org/wiki/22_de_Julio_Fútbol_Club, es.wikipedia.org/wiki/9_de_Octubre_Fútbol_Club, es.wikipedia.org/wiki/Atlético_Fútbol_Club_(Guayaquil), es.wikipedia.org/wiki/Club_Deportivo_Cuenca_Juniors, es.wikipedia.org/wiki/Club_Deportivo_El_Nacional, es.wikipedia.org/wiki/Club_Deportivo_Independiente_Juniors, es.wikipedia.org/wiki/Cumbayá_Fútbol_Club, es.wikipedia.org/wiki/Gualaceo_Sporting_Club, es.wikipedia.org/wiki/Liga_Deportiva_Universitaria_de_Portoviejo, es.wikipedia.org/wiki/San_Antonio_Fútbol_Club, es.wikipedia.org/wiki/Sociedad_Deportivo_Santo_Domingo, es.wikipedia.org/wiki/Vinotinto_del_Ecuador_Fútbol_Club (en.wikipedia.org/wiki/…)

#### El Salvador · Segunda División (24 clubes)

Segunda División: 24 equipos, 1 ruedas. En el juego suben 0 directo y bajan 0 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Sin ascensos en el juego: en mayo de 2026 la FESFUT fusionó la segunda y la tercera y la fuente no precisa los cupos.

Once Lobos (Santa Ana) · 11 Municipal (Ahuachapán) · Izalco (Sonsonate) · Nacional (Sonsonate) (Sonsonate) · Vendaval (San Salvador) · ADET (Sonsonate) · FORFUT (Cabañas) · El Roble (Cabañas) · Academia BP (La Libertad) · Pumas (San Salvador) · Fuerte Aguilares (San Salvador) · Marte Soyapango (San Salvador) · El Vencedor (Usulután) · Orión (Usulután) · Sal Y Mar (La Unión) · Independiente F.C. (San Vicente) · Olímpico Litoral (La Unión) · Audaz (San Vicente) · San Rafael Obrajuelo (San Salvador) · CD Neo Pipil (La Paz) · San Marcos (Usulután) (Usulután) · Dragón (San Miguel) · SESA (San Vicente) · Tenancingo (Cuscatlán)

Fichas de los clubes (escudo, estadio, colores): es.wikipedia.org/wiki/A.D._San_Rafael_Obrajuelo, es.wikipedia.org/wiki/ADET_-_Aruba_FC, es.wikipedia.org/wiki/Academia_BP, es.wikipedia.org/wiki/Asociacion_Deportiva_Tenancingo, es.wikipedia.org/wiki/Asociación_Deportiva_FORFUT, es.wikipedia.org/wiki/Asociación_Deportiva_Izalco, es.wikipedia.org/wiki/Asociación_Deportiva_SESA, es.wikipedia.org/wiki/C.D._Olímpico_Litoral, es.wikipedia.org/wiki/C.D._San_Marcos_de_Jiquilisco, es.wikipedia.org/wiki/CD_Neo_Pipil, es.wikipedia.org/wiki/Club_Deportivo_11_Municipal, es.wikipedia.org/wiki/Club_Deportivo_Audaz, es.wikipedia.org/wiki/Club_Deportivo_Dragón, es.wikipedia.org/wiki/Club_Deportivo_El_Roble, es.wikipedia.org/wiki/Club_Deportivo_El_Vencedor, es.wikipedia.org/wiki/Club_Deportivo_Fuerte_Aguilares, es.wikipedia.org/wiki/Club_Deportivo_Marte_Soyapango, es.wikipedia.org/wiki/Club_Deportivo_Once_Lobos, es.wikipedia.org/wiki/Club_Deportivo_Universidad_de_El_Salvador, es.wikipedia.org/wiki/Club_Social_Independiente, es.wikipedia.org/wiki/Club_Social_y_Deportivo_Vendaval, es.wikipedia.org/wiki/Nacional_FC_(El_Salvador), es.wikipedia.org/wiki/Orión_Fútbol_Club_(El_Salvador), es.wikipedia.org/wiki/Sal_Y_Mar_C.D. (en.wikipedia.org/wiki/…)

#### Estados Unidos · USL Championship (25 clubes)

USL Championship: 25 equipos, 1 ruedas. En el juego suben 0 directo y bajan 0 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Liga cerrada: no hay ascensos ni descensos con la MLS.

Birmingham Legion FC (47,000) · Brooklyn FC (7,000) · Charleston Battery (5,000) · Colorado Springs Switchbacks FC (8,000) · Detroit City FC (7,933) · El Paso Locomotive FC (9,500) · FC Tulsa (7,833) · Hartford Athletic (5,500) · Indy Eleven (10,524) · Las Vegas Lights FC (9,334) · Lexington SC (7,500) · Loudoun United FC (5,000) · Louisville City FC (15,304) · Miami FC (25,000) · Monterey Bay FC (6,000) · New Mexico United (13,500) · Oakland Roots SC (53,200 (15,000)) · Orange County SC (5,000) · Phoenix Rising FC (10,000) · Pittsburgh Riverhounds SC (5,000) · Rhode Island FC (10,500) · Sacramento Republic FC (11,569) · San Antonio FC (8,296) · Sporting Club Jacksonville (12,000) · Tampa Bay Rowdies (7,227)

Fichas de los clubes (escudo, estadio, colores): Birmingham_Legion_FC, Brooklyn_FC_(2026), Charleston_Battery, Colorado_Springs_Switchbacks_FC, Detroit_City_FC, El_Paso_Locomotive_FC, FC_Tulsa, Hartford_Athletic, Indy_Eleven, Las_Vegas_Lights_FC, Lexington_SC, Loudoun_United_FC, Louisville_City_FC, Miami_FC, Monterey_Bay_FC, New_Mexico_United, Oakland_Roots_SC, Orange_County_SC, Phoenix_Rising_FC, Pittsburgh_Riverhounds_SC, Rhode_Island_FC, Sacramento_Republic_FC, San_Antonio_FC, Sporting_Club_Jacksonville, Tampa_Bay_Rowdies (en.wikipedia.org/wiki/…)

#### Guatemala · Primera División (20 clubes)

Primera División: 20 equipos, 1 ruedas. En el juego suben 0 directo y 1 por playoff y bajan 0 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Real: Apertura y Clausura con dos series de ascenso; en el juego, una tabla a una rueda y dos series (1º-4º y 2º-3º).

CSD Amatitlán (Amatitlán, Guatemala) · Coatepeque (Coatepeque, Quetzaltenango) · Marquense (San Marcos, San Marcos) · Nueva Concepción (Nueva Concepción, Escuintla) · Puerto San José (Puerto San José, Escuintla) · Quiché (Santa Cruz del Quiché, Quiché) · C. D. Iztapa (Puerto de Iztapa) · San Pedro (San Pedro Sacatepéquez, San Marcos) · Sololá (Sololá, Sololá) · Suchitepéquez (Mazatenango, Suchitepéquez) · Guatemala AFF (Ciudad de Guatemala) · Barberena (Barberena, Santa Rosa) · Chimaltenango (Chimaltenango, Chimaltenango) · Juventud Pinulteca (San José Pinula, Guatemala) · Deportivo Carchá (Carchá, Alta Verapaz) · Sacachispas (Chiquimula, Chiquimula) (Chiquimula, Chiquimula) · Sanarate (Sanarate, El Progreso) · San Benito (San Benito, Petén) · Universidad SC (Ciudad de Guatemala) · Zacapa (Zacapa, Zacapa)

Fichas de los clubes (escudo, estadio, colores): es.wikipedia.org/wiki/Aurora_FC, es.wikipedia.org/wiki/Barberena_Fútbol_Club, es.wikipedia.org/wiki/C.S.D._Sacachispas, es.wikipedia.org/wiki/CSD_Amatitlán, es.wikipedia.org/wiki/CSD_Suchitepequez, es.wikipedia.org/wiki/Club_Deportivo_Marquense, es.wikipedia.org/wiki/Club_Deportivo_Nueva_Concepción, es.wikipedia.org/wiki/Club_Social_y_Deportivo_Carchá, es.wikipedia.org/wiki/Club_Social_y_Deportivo_Puerto_San_José, es.wikipedia.org/wiki/Club_Social_y_Deportivo_Zacapa, es.wikipedia.org/wiki/Coatepeque_Fútbol_Club, es.wikipedia.org/wiki/Deportivo_Iztapa, es.wikipedia.org/wiki/Deportivo_San_Pedro, es.wikipedia.org/wiki/Fútbol_Club_Chimaltenango, es.wikipedia.org/wiki/Juventud_Pinulteca_Fútbol_Club, es.wikipedia.org/wiki/Quiché, es.wikipedia.org/wiki/San_Benito_Fútbol_Club, es.wikipedia.org/wiki/Sanarate_Fútbol_Club, es.wikipedia.org/wiki/Sololá_Fútbol_Club, es.wikipedia.org/wiki/Universidad_de_San_Carlos_Club_de_Fútbol (en.wikipedia.org/wiki/…)

#### Nicaragua · Liga de Ascenso (14 clubes)

Liga de Ascenso: 14 equipos, dos ruedas. En el juego suben 1 directo y 1 por playoff y bajan 0 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Lista de clubes 2025/26. Baja el último de la Liga Primera; sube el 1º y el 2º juega el repechaje con el penúltimo.

San Marcos (Nicaragua) · Juventus FC · Blancos FC · Chinandega · CD Ocotal · Matiguás · FC Estelí · CD Junior · Pumas Darío · Managua · El Rama · Deportivo Masaya · Río Blanco · Masaya

Fichas de los clubes (escudo, estadio, colores): es.wikipedia.org/wiki/Chinandega, es.wikipedia.org/wiki/Ciudad_Darío, es.wikipedia.org/wiki/Deportivo_Masaya, es.wikipedia.org/wiki/Deportivo_Ocotal, es.wikipedia.org/wiki/El_Rama, es.wikipedia.org/wiki/FC_Estelí, es.wikipedia.org/wiki/Junior_de_Managua, es.wikipedia.org/wiki/Juventus_de_Managua, es.wikipedia.org/wiki/Managua, es.wikipedia.org/wiki/Masaya, es.wikipedia.org/wiki/Matiguás, es.wikipedia.org/wiki/Río_Blanco_(Nicaragua), es.wikipedia.org/wiki/San_Marcos_(Nicaragua), es.wikipedia.org/wiki/Villa_El_Carmen (en.wikipedia.org/wiki/…)

#### Panamá · Liga Prom (22 clubes)

Liga Prom: 22 equipos, 1 ruedas. En el juego suben 0 directo y bajan 0 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Sin ascensos en el juego: la fuente no precisa los cupos con la Liga Panameña.

Academy Champions (Colón, Colón) · Águilas de la U (Ciudad de Panamá, Panamá) · Alianza U-20 (Juan Díaz, Panamá) · Árabe Unido U-20 (Colón, Colón) · Atlético Chiriquí (David, Chiriquí) · Atlético Nacional (Juan Díaz, Panamá) (Juan Díaz, Panamá) · Bocas FC (Changuinola, Bocas del Toro) · Colón C-3 FC (Colón, Colón) · Panama City FC (Ciudad de Panamá, Panamá) · Potros del Este U-20 (Pacora, Panamá) · Herrera "B" (Chitré, Herrera) · Independiente U-20 (La Chorrera, Panamá Oeste) · Mario Méndez (David, Chiriquí) · Plaza Amador U-20 (El Chorrillo, Panamá) · Panamá Oeste (Capira, Panamá Oeste) · San Martín (San Martín, Panamá) · San Miguelito (San Miguelito, Panamá) · Tauro (Pedregal, Panamá) · UDELAS FC (San Miguelito, Panamá) · UMECIT (Villa Zaita, Panamá) · Unión Coclé (Penonomé, Coclé) · Universidad Latina (Penonomé, Coclé)

Fichas de los clubes (escudo, estadio, colores): es.wikipedia.org/wiki/Alianza_Fútbol_Club_II_(Panamá), es.wikipedia.org/wiki/Atlético_Chiriquí, es.wikipedia.org/wiki/Champions_FC_Academy, es.wikipedia.org/wiki/Club_Atlético_Independiente_de_La_Chorrera, es.wikipedia.org/wiki/Club_Deportivo_Bocas_Fútbol_Club, es.wikipedia.org/wiki/Club_Deportivo_Plaza_Amador, es.wikipedia.org/wiki/Club_Deportivo_Universitario_(Panamá), es.wikipedia.org/wiki/Colón_C-3_Fútbol_Club, es.wikipedia.org/wiki/Costa_del_Este_FC, es.wikipedia.org/wiki/Herrera_FC, es.wikipedia.org/wiki/Mario_Méndez_FC, es.wikipedia.org/wiki/Panama_City_Fútbol_Club, es.wikipedia.org/wiki/SD_Atlético_Nacional, es.wikipedia.org/wiki/SD_Panamá_Oeste, es.wikipedia.org/wiki/San_Antonio_Fútbol_Club_(Panamá), es.wikipedia.org/wiki/San_Martín_FC, es.wikipedia.org/wiki/Sporting_San_Miguelito, es.wikipedia.org/wiki/Tauro_FC, es.wikipedia.org/wiki/UDELAS_Fútbol_Club, es.wikipedia.org/wiki/Umecit_Fútbol_Club, es.wikipedia.org/wiki/Águilas_de_la_U, es.wikipedia.org/wiki/Árabe_Unido (en.wikipedia.org/wiki/…)

#### Paraguay · División Intermedia (16 clubes)

División Intermedia: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Suben el campeón y el subcampeón; bajan 2 de la Primera.

Deportivo Santaní (San Estanislao) · General Caballero (JLM) (Juan León Mallorquín) · 12 de Junio (Villa Hayes) · Paraguarí (Carapeguá) · Sol de América (Villa Elisa) (Villa Elisa) · Independiente (CG) (Asunción) · Sportivo Carapeguá (Carapeguá) · Resistencia (Asunción) · Benjamín Aceval (Villa Hayes) · Deportivo Capiatá (Capiatá) · Tembetary (Villa Elisa) · Fernando de la Mora (Asunción) · 3 de Noviembre (Asunción) · Guaireña (Villarrica) · Tacuary (Asunción) · Encarnación (Encarnación)

Fichas de los clubes (escudo, estadio, colores): Club_12_de_Junio, Club_3_de_Noviembre, Club_Atlético_Tembetary, Club_Dr._Benjamín_Aceval, Club_Fernando_de_la_Mora, Club_General_Caballero_(Juan_León_Mallorquín), Club_Sol_de_América, Club_Sportivo_Carapeguá, Deportivo_Capiatá, Deportivo_Santaní, Encarnación_F.C., Guaireña_F.C., Independiente_F.B.C., Paraguarí_Atlético_Club, Resistencia_S.C., Tacuary (en.wikipedia.org/wiki/…)

#### Perú · Liga 2 (18 clubes)

Liga 2: 18 equipos, dos ruedas. En el juego suben 1 directo y 1 por playoff y bajan 3 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Real: dos grupos y fases; en el juego, una tabla. Sube el 1º y el ganador de un repechaje del 2º al 5º; bajan 2 de la Liga 1.

Academia Cantolao (Callao) · ADA (Jaén) · Alianza Universidad (Huánuco) · Ayacucho (Ayacucho) · Bentín Tacna Heroica (Tacna) · Binacional (Juliaca) · Carlos A. Mannucci (Trujillo) · Comerciantes (Iquitos) · Deportivo Llacuabamba (Huamachuco) · Estudiantil CNI (Iquitos) · Pirata (Chongoyape) · San Marcos (Huaraz) · Santos (Nazca) (Nazca) · Sport Huancayo (Huancayo) · Unión Comercio (Tarapoto) · Unión Minas (Cerro de Pasco) · Universidad César Vallejo (Trujillo) · Universidad San Martín (Lima)

Fichas de los clubes (escudo, estadio, colores): AD_Comerciantes_FC, Academia_Deportiva_Cantolao, Alianza_Universidad, Asociación_Deportiva_Agropecuaria, Ayacucho_FC, Bentín_Tacna_Heroica, Carlos_A._Mannucci, Club_Deportivo_Universidad_César_Vallejo, Club_Deportivo_Universidad_de_San_Martín_de_Porres, Deportivo_Binacional_FC, Deportivo_Llacuabamba, Estudiantil_CNI, FC_San_Marcos_de_Huari, Molinos_El_Pirata, Santos_de_Nasca, Sport_Huancayo, Unión_Comercio, Unión_Minas (en.wikipedia.org/wiki/…)

#### San Martín · Senior League (8 clubes)

Senior League: 8 equipos, 4 ruedas.

Orléans Attackers (Quartier-d'Orleans) · Saint-Louis Stars (Sandy Ground) · Concordia (Marigot) · Flamingo (Quartier-d'Orleans) · FC Marigot (Sandy Ground) · Junior Stars (Marigot) · United Stars (Grand Case) · Juventus de Saint-Martin (Sandy Ground)

Fichas de los clubes (escudo, estadio, colores): ASC_St._Louis_Stars, FC_Concordia_(Saint_Martin), FC_Flamingo, FC_Marigot, Junior_Stars_FC, Juventus_de_Saint-Martin, Orléans_Attackers, United_Stars_FC (en.wikipedia.org/wiki/…)

#### Sint Maarten · Premier League (5 clubes)

Premier League: 5 equipos, 4 ruedas.

Reggae Lions · Soualiga · Flames United · 758 Boyz · SCSA Eagles

Fichas de los clubes (escudo, estadio, colores): 758_Boyz_SC, FC_Soualiga, Flames_United_SC, Reggae_Lions, SCSA_Eagles (en.wikipedia.org/wiki/…)

#### Venezuela · Segunda División (17 clubes)

Segunda División: 17 equipos, dos ruedas. En el juego suben 1 directo y bajan 0 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Real: torneos cortos por grupos y una final absoluta; en el juego, una tabla: sube el 1º y baja 1 de la Liga FUTVE.

Atlético Ávila (Caracas) · Aragua (Maracay) · Bolívar (Ciudad Bolívar) (Ciudad Bolívar) · Deportivo Miranda (Caracas) · Dynamo Puerto (Puerto La Cruz) · Marítimo (La Guaira) (La Guaira) · Mineros de Guayana (Ciudad Guayana) · Monagas "B" (Maturín) · Puerto Cabello (Puerto Cabello) · Atlético Barinas (Barinas) · El Vigía (El Vigía) · Barquisimeto (Barquisimeto) · Deportivo Lara (Cabudare) · Real Frontera (San Cristóbal) · Ureña (Ureña) · Yaracuyanos (San Felipe) · Zamora "B" (Barinas)

Fichas de los clubes (escudo, estadio, colores): es.wikipedia.org/wiki/Academia_Puerto_Cabello_Club_de_Fútbol, es.wikipedia.org/wiki/Aragua_Fútbol_Club, es.wikipedia.org/wiki/Asociación_Civil_Club_Deportivo_Mineros_de_Guayana, es.wikipedia.org/wiki/Asociación_Civil_Deportivo_Lara, es.wikipedia.org/wiki/Atlético_Ávila_Fútbol_Club, es.wikipedia.org/wiki/Barquisimeto_Sport_Club, es.wikipedia.org/wiki/Bolívar_Sports_Club, es.wikipedia.org/wiki/Club_Atlético_Barinas, es.wikipedia.org/wiki/Club_Sport_Marítimo_de_La_Guaira, es.wikipedia.org/wiki/Deportivo_Miranda_Fútbol_Club, es.wikipedia.org/wiki/Dynamo_Puerto_Fútbol_Club, es.wikipedia.org/wiki/Fundación_Atlético_El_Vigía_Fútbol_Club, es.wikipedia.org/wiki/Monagas_Sport_Club_"B", es.wikipedia.org/wiki/Real_Frontera_Sport_Club, es.wikipedia.org/wiki/Ureña_Sport_Club, es.wikipedia.org/wiki/Yaracuyanos_Fútbol_Club, es.wikipedia.org/wiki/Zamora_Fútbol_Club_"B" (en.wikipedia.org/wiki/…)


## Parte 3 · AFC (Asia y Australia) — explicación corta

Sumé **7 primeras divisiones que no estaban** (Corea del Sur, Jordania, Siria, Líbano, Afganistán, Sri Lanka y Yemen) y **13 segundas divisiones profesionales** (Japón, Corea del Sur, China, Arabia Saudita, Irán, Uzbekistán, Tailandia, Vietnam, Indonesia, India, Kuwait, Camboya y Bangladesh): **20 ligas y 268 clubes reales**, con planteles **generados** (25 por club, marcados "generado", nivel acorde a la liga) y escudo real (212) o genérico (56). Las segundas se bajan por demanda (`data/mundo/afc.js`, 20 KB); las primeras nuevas, al abrir (`data/mundo/primeras.js`). Los jugadores que ya estaban en el juego no se tocaron.

**Copas continentales**: las primeras nuevas entran solas en las copas de la AFC del juego, que reparten los cupos con el ranking de países que ya tenía (Corea del Sur es 3ª: va a la AFC Champions League Elite desde la próxima temporada; las demás, según su puesto).

**Nombres de los planteles generados**: sumé listas de nombres coreanos, japoneses, chinos, árabes, persas, tailandeses, vietnamitas, indonesios, indios, camboyanos, bengalíes, uzbekos, afganos y de Sri Lanka. No cambia ningún jugador generado que ya existiera (ningún país de esos tenía planteles generados).

**Ascensos y descensos** (los cupos de bajada son los de la primera del juego; detalle en cada liga):
- Japón: suben el 1º y el 2º y del 3º al 6º juegan un playoff a partido único; bajan 3 de la J1.
- Corea del Sur: sube el campeón de la K League 2; el 2º y el 3º juegan la promoción con el 11º y el 10º de la K League 1; baja el último.
- Arabia Saudita: suben 2 y del 3º al 6º hay playoff a partido único; bajan 3. China, Irán, Vietnam, Indonesia, Kuwait y Bangladesh: suben 2 y bajan 2. Tailandia: suben 2 (la primera del juego baja 2). Uzbekistán y Camboya: sube 1 y baja 1.
- **Sin ascensos**: India (la Indian Super League del juego no tiene descensos).
- Los formatos con grupos o fases finales se simplificaron a una tabla (anotado en cada liga).

### Temporada
La actual de cada liga: 2026/27 donde se juega de agosto a mayo y 2026 donde se juega por año calendario (Corea, China, Uzbekistán, Sri Lanka, Afganistán). Excepciones, anotadas: **China** usa la segunda de 2026 (la misma temporada que la Superliga china del juego; la de 2027 repetía clubes). **Arabia Saudita**: la lista 2026/27 no está publicada en la fuente; la armé con la de 2025/26 menos los 3 que subieron y los 3 que bajaron, más los 3 que bajaron de la Saudi Pro League 2025/26 y los 3 que subieron de la Segunda División 2025/26 (cada dato en la ficha de su temporada en Wikipedia). **Yemen y Bangladesh**: lista 2025/26 (la más nueva publicada).

### Qué quedó afuera
- **Primeras**: Palestina (la última lista de clubes publicada es de 2022/23 y la liga está parada), Pakistán (la Pakistan Premier League no se juega desde 2021 y no hay lista vigente), Guam (la última lista es de 2024) e Islas Marianas del Norte (3 clubes y 2 equipos de desarrollo de la federación).
- **Segundas que la fuente no describe como profesionales**: Emiratos Árabes Unidos, Qatar, Irak, Baréin, Omán, Jordania, Líbano, Siria, Malasia (semiprofesional), Hong Kong, Kirguistán, Tayikistán, Turkmenistán, Myanmar, Nepal, Laos, Maldivas, Mongolia, Brunéi, Bután y Timor Oriental.
- **Sin segunda nacional**: Australia (la segunda categoría son las ligas estaduales NPL; el Australian Championship es un torneo corto sin ascensos), Singapur, Filipinas, Taiwán, Corea del Norte y Macao.
- **Escudos**: Camboya (0 de 5), Uzbekistán (2 de 14), Sri Lanka (3 de 10), Afganistán (4 de 10), Yemen (5 de 14) e Irán (7 de 16) tienen pocos escudos reales porque muchos clubes no tienen artículo o imagen en Wikipedia: van con escudo genérico. **Logos de liga**: 14 de 20 (Tailandia 2, Indonesia 2, Kuwait 2, Bangladesh 2, Líbano y Afganistán no tienen logo en su ficha).

### Pruebas de la Parte 3 (corridas a mano)

| Prueba | Resultado |
|---|---|
| Divisiones · A) los 1.849 clubes de todas las etapas y una carrera en cada una de las **130 divisiones** | **OK** · 46.202 jugadores generados, 1.587 escudos reales + 262 genéricos, 130/130 carreras |
| B) **2 temporadas sin intervención** (Inglaterra y Argentina) | **OK** · cada cierre: 362 a 368 ascensos y descensos en las 130 divisiones, sin clubes repetidos ni perdidos; cierre de temporada 1,4 a 1,7 s |
| C) escenarios | **OK** · nuevos: un club de la J2 gana todo y sube a la J1; un club de la K League 1 pierde todo y baja a la K League 2. Siguen en verde los anteriores (Estonia, Polonia, Perú, Inglaterra, España, Alemania, Argentina, Brasil) |
| Primera corrida | **falló y se corrigió**: en Arabia Saudita subían 4 y bajaban 3 (al rearmar la lista quedó el cupo directo en 3 más el playoff). Ahora suben 2 directo + 1 por playoff; revisé que en todas las ligas de todas las partes suban tantos como bajan |
| Carga en el celular | sin carrera: igual que main (2,6-2,7 s); +203 KB al abrir. Con una carrera abierta: main 7,6-8,1 s · rama 8,4-8,9 s (Arsenal) |
| Peso de la partida (River, 2 temporadas) | 507 / 760 KB (main 478 / 709 KB) |
| Actualización desde la 12.2.2 y desde la 12.6.0 | **OK** (0 campos distintos, copia "Antes de actualizar a la versión 12.11.0") |

### Fuentes
- Lista de clubes: la página de la temporada (o la sección de clubes del artículo de la liga) en la Wikipedia en inglés, anotada abajo por liga. Estadio, ciudad, capacidad, colores y escudo: la ficha de cada club (fuente por club en `data/mundo/afc.js` y `primeras.js`).
- Qué segundas son profesionales: el primer párrafo del artículo de cada liga en Wikipedia ("professional league"), o que la organice la liga profesional del país (J.League, VPF en Vietnam, I.League en Indonesia).

### Ligas y clubes de la Parte 3

| Liga | País | Nivel | Clubes | Escudos reales | Fuente de la lista |
|---|---|---|---|---|---|
| Afghanistan Champions League | Afganistán | 1ª | 10 | 4 | https://en.wikipedia.org/wiki/Afghanistan_Champions_League |
| Primera División Saudí | Arabia Saudita | 2ª | 18 | 15 | https://en.wikipedia.org/wiki/2025–26_Saudi_First_Division_League |
| Bangladesh Championship League | Bangladesh | 2ª | 10 | 10 | https://en.wikipedia.org/wiki/Bangladesh_Championship_League |
| Cambodian League 2 | Camboya | 2ª | 5 | 0 | https://en.wikipedia.org/wiki/2026–27_Cambodian_League_2 |
| China League One | China | 2ª | 16 | 16 | https://en.wikipedia.org/wiki/2026_China_League_One |
| K League 1 | Corea del Sur | 1ª | 12 | 12 | https://en.wikipedia.org/wiki/2026_K_League_1 |
| K League 2 | Corea del Sur | 2ª | 17 | 16 | https://en.wikipedia.org/wiki/2026_K_League_2 |
| Indian Football League | India | 2ª | 11 | 11 | https://en.wikipedia.org/wiki/2026–27_Indian_Football_League |
| Championship | Indonesia | 2ª | 20 | 20 | https://en.wikipedia.org/wiki/2026–27_Championship_(Indonesia) |
| Azadegan League | Irán | 2ª | 16 | 7 | https://en.wikipedia.org/wiki/2026–27_Azadegan_League |
| J2 League | Japón | 2ª | 20 | 20 | https://en.wikipedia.org/wiki/2026–27_J2_League |
| Liga Profesional de Jordania | Jordania | 1ª | 10 | 10 | https://en.wikipedia.org/wiki/2026–27_Jordanian_Pro_League |
| Primera División de Kuwait | Kuwait | 2ª | 7 | 7 | https://en.wikipedia.org/wiki/2026–27_Kuwaiti_Division_One |
| Primera División del Líbano | Líbano | 1ª | 12 | 10 | https://en.wikipedia.org/wiki/2026–27_Lebanese_Premier_League |
| Liga Premier de Siria | Siria | 1ª | 14 | 13 | https://en.wikipedia.org/wiki/2026–27_Syrian_Premier_League |
| Sri Lanka Super League | Sri Lanka | 1ª | 10 | 3 | https://en.wikipedia.org/wiki/2026_Sri_Lanka_Super_League |
| Thai League 2 | Tailandia | 2ª | 18 | 17 | https://en.wikipedia.org/wiki/2026–27_Thai_League_2 |
| Pro League de Uzbekistán | Uzbekistán | 2ª | 14 | 2 | https://en.wikipedia.org/wiki/2026_Uzbekistan_Pro_League |
| V.League 2 | Vietnam | 2ª | 14 | 14 | https://en.wikipedia.org/wiki/2026–27_V.League_2 |
| Liga de Yemen | Yemen | 1ª | 14 | 5 | https://en.wikipedia.org/wiki/2025–26_Yemeni_League |

**Total: 20 ligas, 268 clubes.**

#### Afganistán · Afghanistan Champions League (10 clubes)

Afghanistan Champions League: 10 equipos, 2 ruedas. Lista de clubes de la temporada 2026 (el artículo dice 12, la tabla de la fuente trae 10).

Abu Muslim (Farah) · Aino Mina (Kandahar) · Ariana Kabul (Kabul) · Arman (Kabul) · Istiqlal Kabul (Kabul) · Khurasan (Faryab) · Omar Zawak (Kabul) · Sarsabz Yashlar (Faryab) · Sorkh Poshan (Herat) · Toofan Herat (Herat)

Fichas de los clubes (escudo, estadio, colores): Abu_Muslim_FC, Aino_Mina_FC, Ariana_Kabul_FC, Arman, FC_Sorkh_Poshan, Istiqlal_FC, Khurasan_FC, Omar_Zawak, Sarsabz_Yashlar, Toofan_Harirod_FC (en.wikipedia.org/wiki/…)

#### Arabia Saudita · Primera División Saudí (18 clubes)

Primera División Saudí: 18 equipos, dos ruedas. En el juego suben 3 directo y 1 por playoff y bajan 3 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Lista 2026/27 armada con la fuente: los clubes de 2025/26, menos los 3 que subieron y los 3 que bajaron, más los 3 que bajaron de la Saudi Pro League 2025/26 y los 3 que subieron de la Segunda División 2025/26 (cada uno en la ficha de su temporada). Suben el 1º y el 2º; del 3º al 6º, playoff a partido único; bajan 3 de la Saudi Pro League.

Al-Ula (al-Ula) · Al-Orobah (Sakakah) · Al-Jabalain FC · Al Raed FC · Al-Zulfi (Al-Zulfi) · Al-Tai (Hail) · Al-Wehda (Mecca) · Al-Bukiryah (Al-Bukiryah) · Al-Anwar (Hotat Bani Tamim) · Jeddah (Jeddah) · Al-Adalah FC · Al-Jandal (Dumat al-Jandal) · Damac (Khamis Mushait) · Al-Najma (Unaizah) · Al-Okhdood (Najran) · Al-Saqer (Buraidah (Al-Basr)) · Al-Jeel (Al-Hasa (Hofuf)) · Hajer (Al-Hasa (Hofuf))

Fichas de los clubes (escudo, estadio, colores): Al-Adalah_FC, Al-Anwar_Club, Al-Bukiryah_FC, Al-Jabalain_FC, Al-Jandal_SC, Al-Jeel_Club, Al-Najma_SC_(Saudi_Arabia), Al-Okhdood_Club, Al-Orobah_FC, Al-Saqer_FC, Al-Tai_FC, Al-Ula_FC, Al-Zulfi_FC, Al_Raed_FC, Al_Wehda_FC, Damac_Club, Hajer_FC, Jeddah_Club (en.wikipedia.org/wiki/…)

#### Bangladesh · Bangladesh Championship League (10 clubes)

Bangladesh Championship League: 10 equipos, 4 ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Lista de clubes 2025/26. Suben 2 y bajan 2 de la Premier League de Bangladesh.

BRTC SC (Dhaka) · City Club ((Mirpur), Dhaka) · Chattogram City (Chattogram) · Chattogram Abahani (Chattogram) · Dhaka Rangers (Uttara, Dhaka) · Dhaka Wanderers ((Motijheel), Dhaka) · Khelaghar SKS (Dhaka) · Little Friends ((Gopibagh), Dhaka) · Suktara JS (Narayanganj) · Wari Club ((Motijheel), Dhaka)

Fichas de los clubes (escudo, estadio, colores): BRTC_Sports_Club, Chattogram_City_FC, Chittagong_Abahani_Limited, City_Club_(football), Dhaka_Rangers_FC, Dhaka_Wanderers_Club, Khelaghar_Samaj_Kallyan_Samity, Little_Friends_Club, Suktara_Jubo_Sangsad, Wari_Club (en.wikipedia.org/wiki/…)

#### Camboya · Cambodian League 2 (5 clubes)

Cambodian League 2: 5 equipos, 4 ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Solo 5 clubes en 2026/27. Sube el campeón y baja 1 de la primera de Camboya (cupos del juego).

Chheu Tom Pursat (Pursat Province) · Kandal United (Kandal Province) · Lion King (Siem Reap Province) · Phnom Penh City (Phnom Penh) · Siem Reap United (Siem Reap Province)

Fichas de los clubes (escudo, estadio, colores): Chheu_Tom_Pursat_FC, Kandal_United, Lion_King_FC, Phnom_Penh_City_FC, Siem_Reap_United (en.wikipedia.org/wiki/…)

#### China · China League One (16 clubes)

China League One: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Temporada 2026 (la misma de la Superliga china del juego). Suben 2 y bajan 2 de la Superliga (cupos del juego).

Guangdong GZ-Power (Guangzhou) · Nantong Zhiyun (Rugao) · Shaanxi Union (Xi'an) · Guangxi Hengchen (Nanning) · Shenzhen Juniors (Shenzhen) · Yanbian Longding (Yanji) · Wuxi Wugo (Wuxi) · Shijiazhuang Gongfu (Shijiazhuang) · Changchun Yatai (Changchun) · Ningbo (Ningbo) · Dalian K'un City (Dalian) · Nanjing City (Nanjing) · Suzhou Dongwu (Suzhou) · Jiangxi Dingnan United (Dingnan) · Meizhou Hakka (Wuhua) · Foshan Nanshi (Foshan)

Fichas de los clubes (escudo, estadio, colores): Changchun_Yatai_F.C., Dalian_K'un_City_F.C., Foshan_Nanshi_F.C., Guangdong_GZ-Power_F.C., Guangxi_Hengchen_F.C., Jiangxi_Dingnan_United_F.C., Meizhou_Hakka_F.C., Nanjing_City_F.C., Nantong_Zhiyun_F.C., Ningbo_Professional_F.C., Shaanxi_Union_F.C., Shenzhen_Juniors_F.C., Shijiazhuang_Gongfu_F.C., Suzhou_Dongwu_F.C., Wuxi_Wugo_F.C., Yanbian_Longding_F.C. (en.wikipedia.org/wiki/…)

#### Corea del Sur · K League 1 (12 clubes)

K League 1: 12 equipos, 3 ruedas. Real: 33 fechas y después una fase final dividida en dos grupos; en el juego, tres ruedas (33 fechas) sin la fase final.

FC Anyang (Anyang) · Bucheon FC 1995 (Bucheon) · Daejeon Hana Citizen (Daejeon) · Gangwon FC (Gangwon) · Gimcheon Sangmu (Gimcheon) · Gwangju FC (Gwangju) · Incheon United (Incheon) · Jeju SK (Jeju) · Jeonbuk Hyundai Motors (Jeonbuk) · Pohang Steelers (Pohang) · FC Seoul (Seoul) · Ulsan HD (Ulsan)

Fichas de los clubes (escudo, estadio, colores): Bucheon_FC_1995, Daejeon_Hana_Citizen, FC_Anyang, FC_Seoul, Gangwon_FC, Gimcheon_Sangmu_FC, Gwangju_FC, Incheon_United_FC, Jeju_SK_FC, Jeonbuk_Hyundai_Motors, Pohang_Steelers, Ulsan_HD_FC (en.wikipedia.org/wiki/…)

#### Corea del Sur · K League 2 (17 clubes)

K League 2: 17 equipos, dos ruedas. En el juego suben 1 directo y 1 por playoff y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Sube el campeón; el 2º y el 3º juegan la promoción ida y vuelta contra el 11º y el 10º de la K League 1 (real: el 3º pasa antes por un playoff con el 4º y el 5º); baja el último de la K League 1.

Ansan Greeners (Ansan) · Busan IPark (Busan) · Cheonan City (Cheonan) · Chungbuk Cheongju (Cheongju) · Chungnam Asan (Asan) · Daegu FC (Daegu) · Gimpo FC (Gimpo) · Gimhae FC 2008 (Gimhae) · Gyeongnam FC (Gyeongnam) · Hwaseong FC (Hwaseong) · Jeonnam Dragons (Jeonnam) · Paju Frontier (Paju) · Seongnam FC (Seongnam) · Seoul E-Land (Seoul) · Suwon Samsung Bluewings (Suwon) · Suwon FC (Suwon) · Yongin FC (Yongin)

Fichas de los clubes (escudo, estadio, colores): Ansan_Greeners_FC, Busan_IPark, Cheonan_City_FC, Chungbuk_Cheongju_FC, Chungnam_Asan_FC, Daegu_FC, Gimhae_FC_2008, Gimpo_FC, Gyeongnam_FC, Hwaseong_FC, Jeonnam_Dragons_FC, Paju_Frontier_FC, Seongnam_FC, Seoul_E-Land_FC, Suwon_FC, Suwon_Samsung_Bluewings, Yongin_FC (en.wikipedia.org/wiki/…)

#### India · Indian Football League (11 clubes)

Indian Football League: 11 equipos, 3 ruedas. En el juego suben 0 directo y bajan 0 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). La Indian Super League del juego no tiene descensos, así que en el juego no hay ascensos.

Nagaland United (Chümoukedima, Nagaland) · Chanmari (Aizawl, Mizoram) · Mohammedan (Kolkata, West Bengal) · Dempo (Margao, Goa) · Gokulam Kerala (Kozhikode, Kerala) · Bengaluru United (Bengaluru, Karnataka) · Rajasthan United (Jaipur, Rajasthan) · Real Kashmir (Srinagar, Jammu & Kashmir) · Samaleswari (Rourkela, Odisha) · Shillong Lajong (Shillong, Meghalaya) · Sreenidi Deccan (Hyderabad, Telangana)

Fichas de los clubes (escudo, estadio, colores): Chanmari_FC, Dempo_SC, FC_Bengaluru_United, Gokulam_Kerala_FC, Mohammedan_SC_(Kolkata), Nagaland_United_SC, Rajasthan_United_FC, Real_Kashmir_FC, Samaleswari_SC, Shillong_Lajong_FC, Sreenidi_Deccan_FC (en.wikipedia.org/wiki/…)

#### Indonesia · Championship (20 clubes)

Championship: 20 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Real: dos grupos de 10 (Oeste y Este) y fase final; en el juego, una tabla de 20. Suben 2 y bajan 2 de la Super League (cupos del juego).

PSPS (Pekanbaru) · PSMS (Medan) · PSIS (Semarang) · Persikad (Depok) · Semen Padang (Padang) · Sumsel United (Palembang) · Persiraja (Banda Aceh) · Adhyaksa Bekasi (Bekasi) · PSGC (Ciamis) · Persiku (Kudus) · Kendal Tornado (Kendal) · Barito Putera (Banjarmasin) · Persela (Lamongan) · RANS Nusantara (Batu) · Persipura (Jayapura) · Deltras (Sidoarjo) · de Red (Surabaya) · Persis (Surakarta) · Persiba (Balikpapan) · PSBS (Biak Numfor)

Fichas de los clubes (escudo, estadio, colores): Adhyaksa_F.C._Bekasi, De_Red_F.C., Deltras_F.C., Kendal_Tornado_F.C., PSBS_Biak, PSGC_Ciamis, PSIS_Semarang, PSMS_Medan, PSPS_Pekanbaru, PS_Barito_Putera, Persela_Lamongan, Persiba_Balikpapan, Persikad_Depok_(2025), Persiku_Kudus, Persipura_Jayapura, Persiraja_Banda_Aceh, Persis_Solo, RANS_Nusantara_F.C., Semen_Padang_F.C., Sumsel_United_F.C. (en.wikipedia.org/wiki/…)

#### Irán · Azadegan League (16 clubes)

Azadegan League: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Suben 2 y bajan 2 de la Persian Gulf Pro League (cupos del juego).

Pars Jonoubi (Jam) · Qeshm Island (Qeshm) · Fard (Karaj) · Mes Rafsanjan (Rafsanjan) · Kara Gostar (Shabestar) · Shahin (Bandar Ameri) · Ario (Eslamshahr) · Naft Gachsaran (Gachsaran) · Foolad B (Ahvaz) · Saipa (Tehran) · Naft M.I.S (Masjed Soleyman) · Be'sat (Kermanshah) · Mes Kerman (Kerman) · Palayesh Naft (Bandar Abbas) · Niroye Zamini (Tehran) · Havadar (Tehran)

Fichas de los clubes (escudo, estadio, colores): Ario_Eslamshahr_F.C., Be'sat_Kermanshah_F.C., F.C._Pars_Jonoubi_Jam, Fard_Alborz_F.C., Foolad_Khuzestan_B_F.C., Havadar_S.C., Kara_Gostar_Shabestar_F.C., Mes_Kerman_F.C., Mes_Rafsanjan_F.C., Naft_Gachsaran_F.C., Naft_Masjed_Soleyman_F.C., Niroye_Zamini_F.C., Palayesh_Naft_F.C., Qeshm_Island_CSC, Saipa_F.C., Shahin_Bandar_Ameri_F.C. (en.wikipedia.org/wiki/…)

#### Japón · J2 League (20 clubes)

J2 League: 20 equipos, dos ruedas. En el juego suben 2 directo y 1 por playoff y bajan 3 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Suben el 1º y el 2º; del 3º al 6º juegan un playoff a partido único por el tercer ascenso; bajan 3 de la J1.

Albirex Niigata (Niigata) · Kataller Toyama (Toyama) · Vegalta Sendai (Sendai) · RB Omiya Ardija (Saitama) · Yokohama FC (Yokohama) · Tegevajaro Miyazaki (Shintomi) · Júbilo Iwata (Iwata) · Shonan Bellmare (Hiratsuka) · Hokkaido Consadole Sapporo (Sapporo) · Sagan Tosu (Tosu) · Iwaki FC (Iwaki) · Tokushima Vortis (Naruto) · Blaublitz Akita (Akita) · Oita Trinita (Ōita) · Montedio Yamagata (Tendō) · Vanraure Hachinohe (Hachinohe) · Fujieda MYFC (Fujieda) · FC Imabari (Imabari) · Tochigi City (Tochigi) · Ventforet Kofu (Kōfu)

Fichas de los clubes (escudo, estadio, colores): Albirex_Niigata, Blaublitz_Akita, FC_Imabari, Fujieda_MYFC, Hokkaido_Consadole_Sapporo, Iwaki_FC, Júbilo_Iwata, Kataller_Toyama, Montedio_Yamagata, Oita_Trinita, RB_Omiya_Ardija, Sagan_Tosu, Shonan_Bellmare, Tegevajaro_Miyazaki, Tochigi_City_FC, Tokushima_Vortis, Vanraure_Hachinohe, Vegalta_Sendai, Ventforet_Kofu, Yokohama_FC (en.wikipedia.org/wiki/…)

#### Jordania · Liga Profesional de Jordania (10 clubes)

Liga Profesional de Jordania: 10 equipos, 2 ruedas. Diez clubes en 2026/27, ida y vuelta.

Al-Wehdat (Amman) · Al-Hussein (Irbid) · Al-Faisaly (Amman) (Amman) · Al-Ramtha (Ar-Ramtha) · Al-Jazeera (Amman) · Al-Baqa'a (Ain Al-Basha, Balqa Governorate) · Al-Arabi (Irbid) · Al-Salt (As-Salt) · Shabab Al-Ordon (Amman) · Doqara (Irbid)

Fichas de los clubes (escudo, estadio, colores): Al-Arabi_SC_(Irbid), Al-Baqa'a_SC, Al-Faisaly_SC, Al-Hussein_SC_(Irbid), Al-Jazeera_SC_(Amman), Al-Ramtha_SC, Al-Salt_SC, Al-Wehdat_SC, Doqara_SC, Shabab_Al-Ordon_SC (en.wikipedia.org/wiki/…)

#### Kuwait · Primera División de Kuwait (7 clubes)

Primera División de Kuwait: 7 equipos, 4 ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Suben 2 y bajan 2 de la primera de Kuwait.

Burgan SC · Ittihad Al-Shorta SC · Al-Jazeera FC · Khaitan SC · Al-Shamiya FC · Sporty FC · Al-Yarmouk SC (Kuwait)

Fichas de los clubes (escudo, estadio, colores): Al-Jazeera_FC, Al-Shamiya_FC, Al-Yarmouk_SC_(Kuwait), Burgan_SC, Ittihad_Al-Shorta_SC, Khaitan_SC, Sporty_FC (en.wikipedia.org/wiki/…)

#### Líbano · Primera División del Líbano (12 clubes)

Primera División del Líbano: 12 equipos, 2 ruedas. Real: dos ruedas y después una fase final dividida; en el juego, dos ruedas.

Jwaya (Jwaya) · Tadamon Sour (Tyre) · Safa (Beirut (Wata el-Msaytbeh)) · Ahed (Beirut (Ouzai)) · Tripoli (Tripoli) · Nejmeh (Beirut (Ras Beirut)) · Ansar (Beirut (Tariq el-Jdideh)) · Mabarra (Beirut (Tariq el-Matar)) · Sagesse (Beirut (Achrafieh)) · Riyadi Abbasiyah (Abbassiyeh) · Shabab Sahel (Beirut (Haret Hreik)) · Akhaa Ahli Aley (Aley)

Fichas de los clubes (escudo, estadio, colores): AC_Tripoli, Akhaa_Ahli_Aley_FC, Al_Ahed_FC, Al_Ansar_FC, Al_Mabarra_Club, Al_Riyadi_Al_Abbasiyah_Club, Jwaya_SC, Nejmeh_SC, Safa_SC, Sagesse_SC_(football), Shabab_Al_Sahel_FC, Tadamon_SC_Sour (en.wikipedia.org/wiki/…)

#### Siria · Liga Premier de Siria (14 clubes)

Liga Premier de Siria: 14 equipos, 2 ruedas. Catorce clubes, ida y vuelta.

Al-Karamah (Homs) · Homs Al-Fidaa (Homs) · Hutteen (Latakia) · Al-Hurriya (Aleppo) · Al-Taliya (Hama) · Al-Ittihad Ahli (Aleppo) · Al-Jaish (Damascus) · Al-Nawair (Hama) · Qamishli (Qamishli) · Al-Shorta (Damascus) (Damascus) · Damascus Al-Ahli (Damascus) · Tishreen (Latakia) · Al-Wahda (Damascus) · Al-Fotuwa (Deir ez-Zor)

Fichas de los clubes (escudo, estadio, colores): Al-Fotuwa_SC, Al-Hurriya_SC, Al-Jaish_SC_(Damascus), Al-Karamah_SC, Al-Shorta_SC_(Syria), Al-Wahda_SC_Damascus, Al_Ittihad_Ahli_of_Aleppo_SC, Damascus_Al-Ahli_Club, Homs_Al_Fidaa_SC, Hutteen_SC, Nawair_SC, Qamishli_Sport, Taliya_SC, Tishreen_SC (en.wikipedia.org/wiki/…)

#### Sri Lanka · Sri Lanka Super League (10 clubes)

Sri Lanka Super League: 10 equipos, 2 ruedas. Diez clubes, ida y vuelta.

Up Country Lions SC · Colombo FC · Navy Sea Hawks FC · Air Force SC · Red Stars SC · Renown SC · Defenders Football Club · Blue Star SC · New Young's SC · Ratnam SC

Fichas de los clubes (escudo, estadio, colores): Air_Force_SC, Blue_Star_SC, Colombo_FC, Defenders_Football_Club, Navy_Sea_Hawks_FC, New_Young's_SC, Ratnam_SC, Red_Stars_SC, Renown_SC, Up_Country_Lions_SC (en.wikipedia.org/wiki/…)

#### Tailandia · Thai League 2 (18 clubes)

Thai League 2: 18 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Real: bajan 3 de la Thai League 1 y hay un playoff del 3º al 6º; en el juego la primera baja 2, así que suben el 1º y el 2º.

Khonkaen United (Khon Kaen) · Kanchanaburi Power (Kanchanaburi) · Nongbua Pitchaya (Nong Bua Lamphu) · Phrae United (Phrae) · Nakhon Pathom United (Nakhon Pathom) · Muangthong United (Pak Kret) · Nakhon Ratchasima (Nakhon Ratchasima) · Uttaradit (Uttaradit) · PT Satun (Satun) · Chainat Hornbill (Chai Nat) · Pattaya United (Pattaya) · Chanthaburi (Chanthaburi) · Muang Loei United (Loei) · Police Tero (Lak Si) · Chiangmai United (Chiang Mai) · Mahasarakham SBT F.C. · Songkhla (Mueang Songkhla) · Kasetsart (Chatuchak)

Fichas de los clubes (escudo, estadio, colores): Chainat_Hornbill_F.C., Chanthaburi_F.C., Chiangmai_United_F.C., Kanchanaburi_Power_F.C., Kasetsart_F.C., Khon_Kaen_United_F.C., Mahasarakham_SBT_F.C., Muang_Loei_United_F.C., Muangthong_United_F.C., Nakhon_Pathom_United_F.C., Nakhon_Ratchasima_F.C., Nongbua_Pitchaya_F.C., PT_Satun_F.C., Pattaya_United_F.C._(2023), Phrae_United_F.C., Police_Tero_F.C., Songkhla_F.C., Uttaradit_F.C. (en.wikipedia.org/wiki/…)

#### Uzbekistán · Pro League de Uzbekistán (14 clubes)

Pro League de Uzbekistán: 14 equipos, dos ruedas. En el juego suben 1 directo y bajan 1 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). La primera del juego tiene 10 clubes y baja 1: sube solo el campeón (real: hay más cupos y un playoff).

FC Aral Nukus · FC Shurtan Guzar · PFK Metallurg Bekabad · FC FarDU · Kattakurgan · FC Olympic MobiUz · FC Gazalkent · FC Lochin · FC Respublika · FC Jaykhun · FC Yaypan · FC Buxoro University · Pakhtakor-2 · FC TerDU

Fichas de los clubes (escudo, estadio, colores): FC_Aral_Nukus, FC_Buxoro_University, FC_FarDU, FC_Gazalkent, FC_Jaykhun, FC_Lochin, FC_Olympic_MobiUz, FC_Respublika, FC_Shurtan_Guzar, FC_TerDU, FC_Yaypan, Kattakurgan, PFK_Metallurg_Bekabad, Pakhtakor-2 (en.wikipedia.org/wiki/…)

#### Vietnam · V.League 2 (14 clubes)

V.League 2: 14 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Real: sube el campeón y el 2º juega un repechaje; en el juego, suben 2 y bajan 2 de la V.League 1 (cupos del juego).

Aurora Saigon United (Ho Chi Minh City) · Van Hien University · Becamex Ho Chi Minh City (Bình Dương) · Ho Chi Minh City FC (Bà Rịa) · Hue (Hue) · Cong An Nhan Dan (Hung Yen) · Hung Yen · Khatoco Khanh Hoa (Khanh Hoa) · Lam Dong (Lam Dong) · Long An (Tay Ninh) · Quy Nhon United (Gia Lai) · Thai Nguyen (Thai Nguyen) · Thep Can Tho (Can Tho) · Xuan Thien Phu Tho (Phu Tho)

Fichas de los clubes (escudo, estadio, colores): Aurora_Saigon_United_FC, Becamex_Ho_Chi_Minh_City_FC, Cong_An_Nhan_Dan_FC_(2026), Ho_Chi_Minh_City_FC_(2017), Hue_FC, Hung_Yen_FC, Khatoco_Khanh_Hoa_FC, Lam_Dong_FC, Long_An_FC, Quy_Nhon_United_FC, Thai_Nguyen_FC, Thep_Can_Tho_FC, Van_Hien_University_FC, Xuan_Thien_Phu_Tho_FC (en.wikipedia.org/wiki/…)

#### Yemen · Liga de Yemen (14 clubes)

Liga de Yemen: 14 equipos, 2 ruedas. Lista de clubes 2025/26.

Al-Shaab Hadramaut (Mukalla) · Al-Tadamun Hadramaut (Mukalla) · Al Sadd (Marib) (Marib) · Ahli Sanaa (Sanaa) · Al-Wehda Sanaa (Sanaa) · Fahman (Mudiyah) · Al-Yarmuk (Sanaa) · Al Mukalla (Mukalla) · Al-Oruba (Sanaa) · Salam Al-Gharfa · Al Ittihad SCC (Ibb) · Ittihad Hadramout (Seiyun) · Hilal Hodeidah (Hodeidah) · Shabab Al Bayda (Sanaa)

Fichas de los clubes (escudo, estadio, colores): Ahli_Sanaa_Club, Al-Oruba_(Zabid), Al-Shaab_Hadramaut, Al-Tadamun_Hadramaut, Al-Wehda_SCC_(Sanaa), Al-Yarmuk, Al_Hilal_Al_Sahili, Al_Ittihad_SCC_(Ibb), Al_Mukalla, Al_Sadd, Fahman_SCC, Ittihad_Hadramout, Salam_Al-Gharfa, Shabab_Al_Bayda (en.wikipedia.org/wiki/…)

## Parte 4 · CAF (África) y OFC (Oceanía) — explicación corta

Sumé **2 primeras divisiones que no estaban** (Senegal y Túnez) y **4 segundas divisiones profesionales** (Egipto, Marruecos, Sudáfrica y Túnez, esta última en dos grupos): **7 ligas y 109 clubes reales**, con planteles **generados** (25 por club, marcados "generado", nivel acorde a la liga) y escudo real (44) o genérico (65). Las segundas se bajan por demanda (`data/mundo/caf.js`, 9 KB); las primeras nuevas, al abrir. Senegal y Túnez entran solos en las copas de la CAF del juego, según el ranking de países que ya tenía. Los jugadores que ya estaban no se tocaron.

**Ascensos y descensos**:
- Túnez: sube el ganador de cada grupo y los dos segundos juegan un playoff ida y vuelta por el tercer ascenso; bajan 3 de la Ligue 1.
- Egipto y Marruecos: suben 2 y bajan 2. Sudáfrica: sube el campeón y el 2º y el 3º juegan un playoff por el segundo ascenso; bajan 2.
- Los playoffs reales con equipos de la primera o con más clubes se simplificaron (anotado en cada liga).

**Oceanía (OFC)**: no sumé nada. Todas las primeras de la OFC ya estaban en el juego y ningún país tiene una segunda división profesional (la de Nueva Zelanda es la National League, que ya es la primera; la Senior League de Fiyi es amateur; Papúa Nueva Guinea solo tiene su primera).

### Temporada
2026/27, salvo **Senegal y Egipto**: lista 2025/26 (la más nueva publicada en la fuente).

### Qué quedó afuera
- **Primeras sin lista de clubes vigente en la fuente**: Libia (la última es de 2023/24), Congo, Liberia, Níger (2021/22) y Yibuti (2022/23).
- **Segundas que la fuente no describe como profesionales o sin lista vigente**: Argelia (la organiza la liga nacional amateur), Nigeria, Ghana, Kenia, Tanzania, Senegal, Costa de Marfil, Camerún, RD Congo, Zambia, Zimbabue, Uganda (profesional, pero sin lista de clubes vigente), Angola, Sudán, Etiopía, Ruanda, Malí, Burkina Faso, Guinea, Benín, Mozambique, Namibia, Botsuana (dividida en Norte y Sur, sin lista vigente), Malaui, Libia y el resto.
- **Asyut Petroleum** (Egipto) ya está en la primera del juego: no se repitió en la segunda.
- **Escudos**: muchos clubes de estas ligas no tienen artículo o imagen en la Wikipedia en inglés (Túnez 2ª: 4 de 28, Senegal 5 de 16, Egipto 7 de 17, Marruecos 7 de 16): el resto va con escudo genérico. En la segunda de Túnez, 16 clubes solo tienen artículo en francés o árabe: no se bajó su ficha y quedan con escudo genérico y sin estadio (17 de 28 sin estadio cargado). **Logos de liga**: 3 de 6 (Senegal, Egipto y Marruecos no tienen logo en su ficha).

### Pruebas de la Parte 4 (corridas a mano)

| Prueba | Resultado |
|---|---|
| Divisiones · A) los 1.958 clubes de todas las etapas y una carrera en cada una de las **137 divisiones** | **OK** · 48.927 jugadores generados, 1.631 escudos reales + 327 genéricos, 137/137 carreras |
| B) **2 temporadas sin intervención** (Inglaterra y Argentina) | **OK** · cada cierre: 374 a 384 ascensos y descensos en las 137 divisiones, sin clubes repetidos ni perdidos; cierre de temporada 1,5 a 2,1 s |
| C) escenarios | **OK** · nuevo: un club del Grupo A de la Ligue Professionnelle 2 de Túnez gana todo y sube a la Ligue 1. Siguen en verde los 15 anteriores (J2, Corea, Estonia, Polonia, Perú, Inglaterra, España, Alemania, Argentina, Brasil) |
| Carga en el celular | sin carrera: casi igual que main (rama 2,7-3,0 s · main 2,5 s); +206 KB al abrir. Con una carrera abierta: main 7,4-7,6 s · rama 8,8-9,1 s (Arsenal) |
| Peso de la partida (River, 2 temporadas) | 520 / 766 KB (main 478 / 709 KB) |
| Actualización desde la 12.2.2 y desde la 12.6.0 | **OK** (0 campos distintos, copia "Antes de actualizar a la versión 12.11.0") |

### Fuentes
- Lista de clubes: la página de la temporada (o la sección de clubes del artículo de la liga) en la Wikipedia en inglés, anotada abajo por liga. Estadio, ciudad, capacidad, colores y escudo: la ficha de cada club (fuente por club en `data/mundo/caf.js` y `primeras.js`).
- Qué segundas son profesionales: el primer párrafo del artículo de cada liga en Wikipedia, o que la organice la liga profesional del país (LNFP en Marruecos, Ligue Nationale de Football Professionnel en Túnez, PSL en Sudáfrica; en Egipto se la llama "Liga de Profesionales").

### Ligas y clubes de la Parte 4

| Liga | País | Nivel | Clubes | Escudos reales | Fuente de la lista |
|---|---|---|---|---|---|
| Segunda División A de Egipto | Egipto | 2ª | 17 | 7 | https://en.wikipedia.org/wiki/Egyptian_Second_Division_A |
| Botola Pro 2 | Marruecos | 2ª | 16 | 7 | https://en.wikipedia.org/wiki/2026–27_Botola_Pro_2 |
| Ligue 1 de Senegal | Senegal | 1ª | 16 | 5 | https://en.wikipedia.org/wiki/2025–26_Ligue_1_(Senegal) |
| Motsepe Foundation Championship | Sudáfrica | 2ª | 16 | 8 | https://en.wikipedia.org/wiki/2026–27_National_First_Division |
| Ligue Professionnelle 1 | Túnez | 1ª | 16 | 13 | https://en.wikipedia.org/wiki/2026–27_Tunisian_Ligue_Professionnelle_1 |
| Ligue Professionnelle 2 (grupo) | Túnez | 2ª | 14 | 2 | https://en.wikipedia.org/wiki/2026–27_Tunisian_Ligue_Professionnelle_2 |
| Ligue Professionnelle 2 (grupo) | Túnez | 2ª | 14 | 2 | https://en.wikipedia.org/wiki/2026–27_Tunisian_Ligue_Professionnelle_2 |

**Total: 7 ligas, 109 clubes.**

#### Egipto · Segunda División A de Egipto (17 clubes)

Segunda División A de Egipto: 17 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Lista de clubes 2025/26 (la más nueva publicada). Suben 2 y bajan 2 de la primera del juego (real: suben 3 de una primera más grande).

Abou Qir Fertilizers SC · Aswan FC · Baladiyyat Al Mehalla · Dayrout SC · El Mansoura · El Dakhleya SC · El Sekka · El Entag El Harby · FC Masar · La Viena FC · Maleyat Kafr El Zayat · Olympic El Qanah · Proxy · Raya Ghazl · Tanta SC · Telephonat Beni Suef SC · Tersana

Fichas de los clubes (escudo, estadio, colores): Abou_Qir_Fertilizers_SC, Aswan_FC, Baladiyat_El_Mahalla_SC, Dayrout_SC, El_Dakhleya_SC, El_Entag_El_Harby_SC, El_Mansoura_SC, El_Qanah_FC, El_Sekka_El_Hadid_SC, FC_Masar, La_Viena_FC, Maleyat_Kafr_El_Zayat_SC, Proxy_FC, Raya_Ghazl_Kafr_El_Dawar_SC, Tanta_SC, Telephonat_Beni_Suef_SC, Tersana (en.wikipedia.org/wiki/…)

#### Marruecos · Botola Pro 2 (16 clubes)

Botola Pro 2: 16 equipos, dos ruedas. En el juego suben 2 directo y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Suben 2 y bajan 2 de la Botola Pro (real: además hay un playoff del 3º y 4º).

Olympic Dcheira (Dcheira) · IZ Khemisset (Khemisset) · Wydad Fez (Fez) · US Yacoub Mansour (Rabat) · Stade Marocain (Rabat) · USM Oujda (Oujda) · OC Khouribga (Khouribga) · Kenitra AC (Kenitra) · OC Safi (Safi) · Mouloudia Oujda · JS Massira (Laayoune) · CJ Ben Guerir (Ben Guerir) · JS Soualem (Soualem) · US Boujaâd (Bejaad) · CA Khenifra (Khenifra) · SCC Mohammedia (Mohammedia)

Fichas de los clubes (escudo, estadio, colores): Chabab_Atlas_Khénifra, Chabab_Mohammédia, Club_Jeunesse_Ben_Guerir, Ittihad_Khemisset, JS_Massira, JS_Soualem, Kenitra_AC, Mouloudia_Oujda, Olympic_Dcheira, Olympic_Safi, Olympique_Khouribga, Stade_Marocain, USM_Oujda, US_Boujaâd, US_Yacoub_El_Mansour, Wydad_Fès (en.wikipedia.org/wiki/…)

#### Senegal · Ligue 1 de Senegal (16 clubes)

Ligue 1 de Senegal: 16 equipos, 2 ruedas. Lista de clubes 2025/26 (la más nueva publicada). Ida y vuelta.

AJEL de Rufisque · ASC Camberene · ASC Linguere · ASC HLM · ASC Jaraaf · ASC SONACOS · AS Dakar Sacré-Cœur · AS Pikine · Casa Sports · Génération Foot · Guediawaye FC · Stade de Mbour · Teungueth FC · US Goree · US Ouakam · Wally Daan FC

Fichas de los clubes (escudo, estadio, colores): AJEL_de_Rufisque, ASC_Camberene, ASC_HLM, ASC_Jaraaf, ASC_Linguere, ASC_SONACOS, AS_Dakar_Sacré-Cœur, AS_Pikine, Casa_Sports, Guediawaye_FC, Génération_Foot, Stade_de_Mbour, Teungueth_FC, US_Goree, US_Ouakam, Wally_Daan_FC (en.wikipedia.org/wiki/…)

#### Sudáfrica · Motsepe Foundation Championship (16 clubes)

Motsepe Foundation Championship: 16 equipos, dos ruedas. En el juego suben 1 directo y 1 por playoff y bajan 2 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Sube el campeón y el 2º y el 3º juegan un playoff por el segundo ascenso (real: el playoff incluye al 15º de la primera); bajan 2 de la primera.

Lerumo Lions F.C. · Real Native F.C. · Magesi F.C. · Cape Town City F.C. · Hope F.C. · Upington City F.C. · Highbury F.C. · Hungry Lions F.C. · NWU Soccer Institute F.C. · Gomora United F.C. · Leicesterford City F.C. · Venda F.C. · Midlands Wanderers F.C. · University of Pretoria F.C. · The Bees F.C. · Orbit College F.C.

Fichas de los clubes (escudo, estadio, colores): Cape_Town_City_F.C._(2016), Gomora_United_F.C., Highbury_F.C., Hope_F.C., Hungry_Lions_F.C., Leicesterford_City_F.C., Lerumo_Lions_F.C., Magesi_F.C., Midlands_Wanderers_F.C., NWU_Soccer_Institute_F.C., Orbit_College_F.C., Real_Native_F.C., The_Bees_F.C., University_of_Pretoria_F.C., Upington_City_F.C., Venda_F.C. (en.wikipedia.org/wiki/…)

#### Túnez · Ligue Professionnelle 1 (16 clubes)

Ligue Professionnelle 1: 16 equipos, 2 ruedas. Dieciséis clubes, ida y vuelta.

US Ben Guerdane (Ben Guerdane) · Stade Tunisien (Tunis (Le Bardo)) · Espérance de Tunis (Tunis (Bab Souika)) · US Monastir (Monastir) · Club Africain (Tunis (Bab Jedid)) · CA Bizertin (Bizerte) · CS Sfaxien (Sfax) · PS Sakiet Eddaïer (Sfax (Sakiet Eddaïer)) · JS El Omrane (Tunis (El Omrane)) · ES Zarzis (Zarzis) · ES Métlaoui (Métlaoui) · Étoile du Sahel (Sousse) · AS Marsa (Tunis (La Marsa)) · CS Hammam-Lif (Tunis (Hammam-Lif)) · Olympique Béja (Béja) · ES Hammam Sousse (Sousse (Hammam Sousse))

Fichas de los clubes (escudo, estadio, colores): AS_Marsa, CA_Bizertin, CS_Hammam-Lif, CS_Sfaxien, Club_Africain, ES_Hammam_Sousse, ES_Métlaoui, ES_Zarzis, Espérance_Sportive_de_Tunis, JS_El_Omrane, Olympique_Béja, PS_Sakiet_Eddaïer, Stade_Tunisien, US_Ben_Guerdane, US_Monastir_(football), Étoile_Sportive_du_Sahel (en.wikipedia.org/wiki/…)

#### Túnez · Ligue Professionnelle 2 (14 clubes)

Ligue Professionnelle 2: 14 equipos, dos ruedas. En el juego suben 1 directo y 1 por playoff y bajan 3 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Dos grupos de 14 (A y B). Sube el ganador de cada grupo y los dos segundos juegan un playoff ida y vuelta por el tercer ascenso (real: playoff con más equipos); bajan 3 de la Ligue 1.

EM Mahdia · Association Mégrine Sport · CS Chebbien · AS Soliman · CS M'saken · Stade soussien · Sfax RS · Baath sportif de Bou Hajla · US Tataouine · SC Ben Arous · OC Kerkennah · Astre sportif d'Agareb · ES Beni-Khalled · AS Gabès

Fichas de los clubes (escudo, estadio, colores): AS_Gabès, AS_Soliman, Association_Mégrine_Sport, Astre_sportif_d'Agareb, Baath_sportif_de_Bou_Hajla, CS_Chebbien, CS_M'saken, ES_Beni-Khalled, El_Makarem_de_Mahdia, OC_Kerkennah, SC_Ben_Arous, Sfax_RS, Stade_soussien, US_Tataouine (en.wikipedia.org/wiki/…)

#### Túnez · Ligue Professionnelle 2 (14 clubes)

Ligue Professionnelle 2: 14 equipos, dos ruedas. En el juego suben 1 directo y 1 por playoff y bajan 3 de la primera división (cupos de la primera del juego o de la fuente). Formato real: ver la fuente. Sin descensos a la tercera (no está cargada). Dos grupos de 14 (A y B). Sube el ganador de cada grupo y los dos segundos juegan un playoff ida y vuelta por el tercer ascenso (real: playoff con más equipos); bajan 3 de la Ligue 1.

AS Kasserine · US Ksour Essef · EGS Gafsa · CS Korba · AS Ariana · Kalâa Sport · Jendouba Sport · ES Bouchemma · Olympique du Kef · JS Kairouanaise · CS Redeyef · Stade Gabésien · SC Moknine · CO Médenine

Fichas de los clubes (escudo, estadio, colores): AS_Ariana, AS_Kasserine, CO_Médenine, CS_Korba, CS_Redeyef, EGS_Gafsa, ES_Bouchemma, JS_Kairouanaise, Jendouba_Sport, Kalâa_Sport, Olympique_du_Kef, SC_Moknine, Stade_Gabésien, US_Ksour_Essef (en.wikipedia.org/wiki/…)
