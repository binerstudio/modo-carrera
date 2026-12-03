#!/usr/bin/env python3
"""MODO CARRERA · Etapa A · escudos que faltaban (Wikipedia).

Uso: python3 tools/escudos_wikipedia.py faltan.json [salida.json]
  faltan.json: lista [[país, club, ...], ...] (la arma tests/etapa-a.mjs o la auditoría del juego).
Para cada club busca su artículo en la Wikipedia en inglés (títulos fijos para las 5 grandes ligas; para el resto, la
búsqueda "<club> <país> football club"), toma la imagen de la ficha (infobox), la baja y la guarda achicada a 64 px en
WebP (fondo transparente) en assets/escudos/top/<slug>.webp, igual que la etapa de datos del mundo. Al final agrega los
slugs nuevos a data/escudos-top.js. Lo que no se encuentra queda con el escudo genérico (colores e iniciales del club).
Las consultas van de a una, con pausa, y con un User-Agent propio (pedido de Wikimedia para clientes automáticos).
"""
import json, re, subprocess, sys, time, unicodedata, io, os, urllib.parse, html as H
from PIL import Image

UA = "ModoCarreraEscudos/1.0 (juego de futbol sin conexion; escudos de la ficha de cada club)"
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEST = os.path.join(RAIZ, "assets", "escudos", "top")
LISTA = os.path.join(RAIZ, "data", "escudos-top.js")

# títulos exactos para los clubes de las 5 grandes ligas que no tenían escudo (la búsqueda puede confundirse)
FIJOS = {
    "Athletic Club": "Athletic Bilbao",
    "Deportivo La Coruña": "Deportivo de La Coruña",
    "Racing de Santander": "Racing de Santander",
    "Málaga": "Málaga CF",
    "Frosinone": "Frosinone Calcio",
    "Venezia": "Venezia FC",
    "SV Elversberg": "SV Elversberg",
    "FC Schalke 04": "FC Schalke 04",
    "Bayern München": "FC Bayern Munich",
    "Le Mans FC": "Le Mans FC",
}
PAIS_EN = {
    "Argentina": "Argentina", "Brasil": "Brazil", "España": "Spain", "Inglaterra": "England", "Italia": "Italy",
    "Alemania": "Germany", "Francia": "France", "Portugal": "Portugal", "Países Bajos": "Netherlands",
    "Estados Unidos": "United States", "México": "Mexico", "Bélgica": "Belgium", "Turquía": "Turkey",
    "Arabia Saudita": "Saudi Arabia", "Japón": "Japan", "Rusia": "Russia", "Ucrania": "Ukraine", "Grecia": "Greece",
    "Suiza": "Switzerland", "Escocia": "Scotland", "Irlanda": "Ireland", "Irlanda del Norte": "Northern Ireland",
    "Gales": "Wales", "Dinamarca": "Denmark", "Suecia": "Sweden", "Noruega": "Norway", "Finlandia": "Finland",
    "Islandia": "Iceland", "Polonia": "Poland", "Chequia": "Czech Republic", "Croacia": "Croatia", "Serbia": "Serbia",
    "Rumanía": "Romania", "Hungría": "Hungary", "Bulgaria": "Bulgaria", "Chipre": "Cyprus", "Israel": "Israel",
    "Egipto": "Egypt", "Marruecos": "Morocco", "Argelia": "Algeria", "Sudáfrica": "South Africa", "Nigeria": "Nigeria",
    "Ghana": "Ghana", "Camerún": "Cameroon", "Costa de Marfil": "Ivory Coast", "Senegal": "Senegal", "Túnez": "Tunisia",
    "Kenia": "Kenya", "Uganda": "Uganda", "Tanzania": "Tanzania", "Zambia": "Zambia", "Zimbabue": "Zimbabwe",
    "RD Congo": "DR Congo", "Angola": "Angola", "Chile": "Chile", "Colombia": "Colombia", "Perú": "Peru",
    "Uruguay": "Uruguay", "Venezuela": "Venezuela", "Bolivia": "Bolivia", "Paraguay": "Paraguay", "Ecuador": "Ecuador",
    "Costa Rica": "Costa Rica", "Honduras": "Honduras", "Guatemala": "Guatemala", "Panamá": "Panama",
    "El Salvador": "El Salvador", "Nicaragua": "Nicaragua", "Jamaica": "Jamaica", "Haití": "Haiti", "Canadá": "Canada",
    "Australia": "Australia", "Nueva Zelanda": "New Zealand", "China": "China", "Corea del Sur": "South Korea",
    "India": "India", "Irán": "Iran", "Irak": "Iraq", "Qatar": "Qatar", "Kuwait": "Kuwait", "Omán": "Oman",
    "Emiratos Árabes Unidos": "United Arab Emirates", "Tailandia": "Thailand", "Vietnam": "Vietnam",
    "Indonesia": "Indonesia", "Malasia": "Malaysia", "Singapur": "Singapore", "Filipinas": "Philippines",
    "Uzbekistán": "Uzbekistan", "Kazajistán": "Kazakhstan", "Kirguistán": "Kyrgyzstan", "Tayikistán": "Tajikistan",
    "Turkmenistán": "Turkmenistan", "Georgia": "Georgia", "Armenia": "Armenia", "Azerbaiyán": "Azerbaijan",
    "Bosnia y Herzegovina": "Bosnia and Herzegovina", "Eslovaquia": "Slovakia", "Eslovenia": "Slovenia",
    "Montenegro": "Montenegro", "Kosovo": "Kosovo", "Luxemburgo": "Luxembourg", "Malta": "Malta",
    "San Marino": "San Marino", "Andorra": "Andorra", "Gibraltar": "Gibraltar", "Islas Feroe": "Faroe Islands",
    "Baréin": "Bahrain", "Bangladesh": "Bangladesh", "Nepal": "Nepal", "Bután": "Bhutan", "Maldivas": "Maldives",
    "Myanmar": "Myanmar", "Camboya": "Cambodia", "Laos": "Laos", "Mongolia": "Mongolia", "Hong Kong": "Hong Kong",
    "Macao": "Macau", "Taiwán": "Taiwan", "Corea del Norte": "North Korea", "Brunéi": "Brunei",
    "Timor Oriental": "East Timor", "Siria": "Syria", "Líbano": "Lebanon", "Afganistán": "Afghanistan",
    "Sri Lanka": "Sri Lanka", "Yemen": "Yemen", "Moldavia": "Moldova", "Cuba": "Cuba",
    "República Dominicana": "Dominican Republic", "Trinidad y Tobago": "Trinidad and Tobago", "Guyana": "Guyana",
    "Surinam": "Suriname", "Puerto Rico": "Puerto Rico", "Curazao": "Curaçao", "Aruba": "Aruba",
    "Barbados": "Barbados", "Bahamas": "Bahamas", "Bermudas": "Bermuda", "Belice": "Belize",
    "Fiyi": "Fiji", "Tahití": "Tahiti", "Samoa": "Samoa", "Tonga": "Tonga", "Vanuatu": "Vanuatu",
    "Islas Salomón": "Solomon Islands", "Papúa Nueva Guinea": "Papua New Guinea", "Nueva Caledonia": "New Caledonia",
}


def slug(n):
    s = unicodedata.normalize("NFD", str(n))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    s = re.sub(r"\s+", " ", s).strip()
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", s))


def get(url, binario=False, intentos=4):
    for k in range(intentos):
        r = subprocess.run(["curl", "-s", "-L", "--max-time", "40", "-A", UA, "-w", "\n%{http_code}", url], capture_output=True)
        cuerpo, _, cod = r.stdout.rpartition(b"\n")
        cod = cod.decode().strip()
        if cod == "200":
            return cuerpo if binario else cuerpo.decode("utf-8", "replace")
        if cod in ("429", "503", "000"):
            time.sleep(5 * (k + 1))
            continue
        return None
    return None


API = "https://en.wikipedia.org/w/api.php?"


def buscar(club, pais):
    q = f'{club} {PAIS_EN.get(pais.split(" · ")[0], pais.split(" · ")[0])} football club'
    t = get(API + urllib.parse.urlencode({"action": "query", "list": "search", "srsearch": q, "srlimit": 3, "format": "json"}))
    if not t:
        return []
    try:
        return [x["title"] for x in json.loads(t)["query"]["search"]]
    except Exception:
        return []


def imagen_ficha(titulo):
    t = get(API + urllib.parse.urlencode({"action": "parse", "page": titulo, "prop": "text", "section": 0, "redirects": 1, "format": "json"}))
    if not t:
        return None
    try:
        html = json.loads(t)["parse"]["text"]["*"]
    except Exception:
        return None
    m = re.search(r'<table class="infobox[^"]*"(.*?)</table>', html, re.S)
    if not m:
        return None
    caja = m.group(1)
    # tiene que ser la ficha de un club de fútbol
    if not re.search(r"Ground|Stadium|League|Founded|Head coach|Manager|Nickname", caja):
        return None
    for src in re.findall(r'<img[^>]+src="([^"]+)"', caja):
        if re.search(r"Flag_of|flag|Kit_|kit_|Soccer_ball|Commons-logo", src):
            continue
        src = H.unescape(src).split("?")[0]
        return "https:" + src if src.startswith("//") else src
    return None


RUIDO = {"fc", "cf", "cd", "sc", "club", "de", "del", "la", "el", "los", "las", "the", "of", "football", "futbol", "ac", "as",
         "sd", "ud", "fk", "sk", "if", "ca", "ce", "ec", "sv", "afc", "deportivo", "sporting", "atletico", "united", "city",
         "real", "union", "y", "e", "da", "do", "di", "s", "c", "f", "a"}


def coincide(club, titulo):
    """el artículo tiene que nombrar al club: al menos una palabra significativa en común"""
    a = {w for w in slug(club).split("-") if len(w) >= 3 and w not in RUIDO}
    b = {w for w in slug(titulo).split("-") if w not in RUIDO}
    if not a:
        a = {w for w in slug(club).split("-") if w}
    return bool(a & b)


def guardar(img_bytes, destino):
    im = Image.open(io.BytesIO(img_bytes)).convert("RGBA")
    im.thumbnail((64, 64), Image.LANCZOS)
    lienzo = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    lienzo.paste(im, ((64 - im.width) // 2, (64 - im.height) // 2), im)
    lienzo.save(destino, "WEBP", quality=88, method=6)


try:
    EN_GIT = {os.path.basename(x)[:-5] for x in subprocess.run(["git", "ls-files", "assets/escudos/top"], cwd=RAIZ, capture_output=True, text=True).stdout.split()}
except Exception:
    EN_GIT = set()


def main():
    faltan = json.load(open(sys.argv[1]))
    salida = sys.argv[2] if len(sys.argv) > 2 else None
    os.makedirs(DEST, exist_ok=True)
    hechos, fallas = [], []
    for k, fila in enumerate(faltan):
        pais, club = fila[0], fila[1]
        s = slug(club)
        titulos = [FIJOS[club]] if club in FIJOS else [x for x in buscar(club, pais) if coincide(club, x)]
        if os.path.exists(os.path.join(DEST, s + ".webp")):
            if s in EN_GIT or club in FIJOS:
                hechos.append([club, s, "ya estaba"])
                continue
            # de una corrida anterior sin validar: se conserva solo si la búsqueda lo confirma
            if titulos:
                hechos.append([club, s, titulos[0]])
            else:
                os.remove(os.path.join(DEST, s + ".webp"))
                fallas.append([pais, club])
            continue
        ok = False
        for tit in titulos[:2]:
            src = imagen_ficha(tit)
            time.sleep(0.35)
            if not src:
                continue
            # pedir una miniatura de 128 px (o la imagen tal cual si no es una miniatura)
            src128 = re.sub(r"/(\d+)px-", "/128px-", src)
            b = get(src128, binario=True) or get(src, binario=True)
            if not b:
                continue
            try:
                guardar(b, os.path.join(DEST, s + ".webp"))
            except Exception:
                continue
            hechos.append([club, s, tit])
            ok = True
            break
        if not ok:
            fallas.append([pais, club])
        if k % 10 == 0:
            print(f"{k}/{len(faltan)} · encontrados {len(hechos)} · sin escudo {len(fallas)}", flush=True)
            escribir(hechos, fallas, salida)
        time.sleep(0.25)
    escribir(hechos, fallas, salida)
    print(f"Listo: {len(hechos)} escudos, {len(fallas)} sin escudo (quedan con el genérico)")


def escribir(hechos, fallas, salida):
    # lista de escudos de data/escudos-top.js
    txt = open(LISTA, encoding="utf-8").read()
    m = re.search(r'window\.MC_ESCUDOS_TOP="([^"]*)"', txt)
    actuales = set(filter(None, m.group(1).split("|")))
    nuevos = sorted(actuales | {h[1] for h in hechos if os.path.exists(os.path.join(DEST, h[1] + ".webp"))})
    txt = txt[: m.start(1)] + "|".join(nuevos) + txt[m.end(1):]
    open(LISTA, "w", encoding="utf-8").write(txt)
    res = {"encontrados": hechos, "sinEscudo": fallas}
    if salida:
        json.dump(res, open(salida, "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
