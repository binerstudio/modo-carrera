# MODO CARRERA 12.11.0 · Etapa de datos: el mundo

Rama: `datos-mundo` (creada desde `datos-ligas`, porque la etapa anterior todavía no está en `main`). No se pasó nada a `main`.
Vista previa: **https://datos-mundo.carreramod0.pages.dev** (la publica sola GitHub Actions → Cloudflare Pages en cada push a la rama).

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
- Escudo y colores: ficha de cada club en Wikipedia (la imagen se baja de Wikimedia y se achica a 64 px). Logos: ficha de cada liga (27 de 41).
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


## Parte 2 · CONMEBOL y CONCACAF

Pendiente.

## Parte 3 · AFC

Pendiente.

## Parte 4 · CAF y OFC

Pendiente.
