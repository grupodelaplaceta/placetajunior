#!/usr/bin/env python3
"""Miniaturas de los juegos de la Biblioteca con el aspecto de su cuadernillo.
  public/img/biblioteca/t-<edad>-<juego>.webp  (Lógica y patrones)
  public/img/juegos/<juego>.webp + public/img/og/juego-N.jpg  (Mi Letra Mola)
Uso: python3 tools/miniaturas-libros.py"""
import asyncio, base64, io, json, pathlib, random, subprocess
from PIL import Image
from playwright.async_api import async_playwright

WEB = pathlib.Path(__file__).resolve().parent.parent / 'public'
b64 = lambda f, t: f'data:{t};base64,' + base64.b64encode((WEB / f).read_bytes()).decode()
MAPA = json.loads(subprocess.check_output(['node', '-e', "const d=require(process.argv[1]);console.log(JSON.stringify(d.mapa))", str(WEB / 'js/pj-dibujos.js')]))
NAVY, VIOLETA, ROSA, AZUL, VERDE, AMARILLO, NARANJA = '#1E1845', '#7C3AED', '#F04F6E', '#2D8CFF', '#12C894', '#FFC500', '#FF8A00'

def dib(n, x, y, s, extra=''):
    return f'<image href="{b64(f"img/dibujos/{MAPA[n]}.svg", "image/svg+xml")}" x="{x}" y="{y}" width="{s}" height="{s}" {extra}/>'
def rect(x, y, w, h, f='#fff', r=18, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {extra}/>'
def txt(x, y, t, s=40, f=NAVY, extra=''):
    return f'<text x="{x}" y="{y}" font-family="F" font-weight="700" font-size="{s}" fill="{f}" text-anchor="middle" {extra}>{t}</text>'
def linea(d, c, g=14, extra=''):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{g}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def interrogante(x, y, s):
    return rect(x, y, s, s, '#fff', 16, f'stroke="{VIOLETA}" stroke-width="7" stroke-dasharray="14 10"') + txt(x + s / 2, y + s * .72, '?', s * .62, VIOLETA)
def inicio(x, y):
    return f'<circle cx="{x}" cy="{y}" r="15" fill="{VERDE}" stroke="#fff" stroke-width="6"/>'
def roseta(cx, cy, r, f):
    return f'<g fill="{f}"><circle cx="{cx}" cy="{cy}" r="{r*.84}"/>' + ''.join(f'<circle cx="{cx}" cy="{cy-r*.78}" r="{r*.24}" transform="rotate({i*30} {cx} {cy})"/>' for i in range(12)) + '</g>'

# ---------- dibujo de cada juego, dentro del panel blanco (x 40..520, y 40..320) ----------
def patrones(a, b):
    return dib(a, 66, 132, 100) + dib(b, 176, 132, 100) + dib(a, 286, 132, 100) + interrogante(402, 134, 96)
def intruso(a, b, espejo=False):
    o = ''
    for i in range(6):
        x, y = 92 + i % 3 * 134, 62 + i // 3 * 124
        if i == 4:
            o += f'<circle cx="{x+54}" cy="{y+54}" r="63" fill="#FFF0C2" stroke="{ROSA}" stroke-width="8"/>'
            o += f'<g transform="translate({2*(x+54)} 0) scale(-1 1)">{dib(a, x+4, y+4, 100)}</g>' if espejo else dib(b, x + 4, y + 4, 100)
        else:
            o += dib(a, x + 4, y + 4, 100)
    return o
def parejas(a, b, c):
    o = ''.join(dib(n, 76, 56 + i * 88, 80) for i, n in enumerate((a, b, c))) + ''.join(dib(n, 330, 56 + i * 88, 80) for i, n in enumerate((c, a, b)))
    return linea('M178 96 L308 184', VIOLETA, 12) + ''.join(f'<circle cx="{x}" cy="{y}" r="11" fill="{VIOLETA}"/>' for x, y in ((178, 96), (308, 184))) + o
def cuadricula(a, b, c):
    f, o = [(a, b, c), (b, c, None), (c, a, b)], ''
    for j, fila in enumerate(f):
        for i, n in enumerate(fila):
            x, y = 146 + i * 92, 46 + j * 92
            o += (rect(x, y, 82, 82, '#F1ECFF', 14) + dib(n, x + 8, y + 8, 66)) if n else interrogante(x, y, 82)
    return o
def contar():
    o = ''
    for k, (n, col) in enumerate(((1, ROSA), (2, NARANJA), (3, AZUL))):
        x = 122 + k * 158
        o += txt(x, 168, str(n), 140, col)
        o += ''.join(f'<circle cx="{x + (i - (n - 1) / 2) * 42}" cy="246" r="17" fill="{col}"/>' for i in range(n))
    return o
def laberinto(lado, semilla):
    random.seed(semilla); t = 240 / lado; x0, y0 = 160, 60
    visto, pila, abiertas = {(0, 0)}, [(0, 0)], set()
    while pila:
        c = pila[-1]; v = [(c[0] + dx, c[1] + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        v = [p for p in v if 0 <= p[0] < lado and 0 <= p[1] < lado and p not in visto]
        if not v: pila.pop(); continue
        n = random.choice(v); visto.add(n); pila.append(n); abiertas.add(frozenset((c, n)))
    d = f'M{x0} {y0}h240v240h-240z'
    for i in range(lado):
        for j in range(lado):
            if i < lado - 1 and frozenset(((i, j), (i + 1, j))) not in abiertas: d += f'M{x0+(i+1)*t} {y0+j*t}v{t}'
            if j < lado - 1 and frozenset(((i, j), (i, j + 1))) not in abiertas: d += f'M{x0+i*t} {y0+(j+1)*t}h{t}'
    r = min(22, t * .27)
    return linea(d, '#1F4E96', 11) + f'<circle cx="{x0+t/2}" cy="{y0+t/2}" r="{r}" fill="{ROSA}"/><circle cx="{x0+240-t/2}" cy="{y0+240-t/2}" r="{r}" fill="{VERDE}"/>'

def rectas():
    base = lambda d, c: linea(d, '#E4E1F0', 30) + linea(d, c, 16)
    bucles = 'M80 270 C150 270 190 190 150 180 C105 180 130 270 210 270 C280 270 320 190 280 180 C235 180 260 270 340 270 C410 270 450 190 410 180 C365 180 390 270 480 270'
    return base('M84 92 H476', ROSA) + base('M84 138 H300', AZUL) + linea('M320 138 H476', '#D9D6E8', 30) + linea('M330 138 H466', '#fff', 4, 'stroke-dasharray="2 14"') + base(bucles, VIOLETA) + inicio(84, 92) + inicio(84, 138) + inicio(80, 270)
def ondas():
    o = ''
    for k, c in enumerate((ROSA, NARANJA, VERDE)):
        y = 100 + k * 82
        o += linea(f'M78 {y} ' + ' '.join(f'q33 {-46} 66 0 q33 46 66 0' for _ in range(3)), c, 20) + inicio(78, y)
    return o
def abecedario():
    o = ''
    for i, (l, c) in enumerate((('A', ROSA), ('B', AZUL), ('Ñ', VIOLETA))):
        x = 78 + i * 140
        o += f'<g transform="rotate({(-6, 3, -3)[i]} {x+62} 180)">' + rect(x, 100, 124, 160, c, 24) + txt(x + 62, 222, l, 116, '#fff') + '</g>'
    return o
def pauta(y0, y1):
    return f'<g stroke="#9FB6E8" stroke-width="4"><path d="M70 {y0}H490 M70 {y1}H490"/><path d="M70 {(y0+y1)/2}H490" stroke-dasharray="10 9"/></g>'
def palabras():
    o = dib('GATO', 225, 44, 110) + pauta(184, 292)
    return o + txt(280, 284, 'GATO', 132, 'none', f'stroke="{VIOLETA}" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round" letter-spacing="8"')
def nombre():
    o = dib('SOL', 222, 40, 116)
    for i, l in enumerate(('S', '', '')):
        o += rect(152 + i * 90, 162, 76, 76, '#D8F8EC' if l else '#fff', 16, f'stroke="{VERDE}" stroke-width="6"') + txt(190 + i * 90, 220, l, 54)
    return o + ''.join(rect(x, 254, 58, 54, VIOLETA, 14) + txt(x + 29, 295, l, 38, '#fff') for x, l in ((206, 'O'), (296, 'L')))
def frases():
    o = dib('PERRO', 220, 40, 120) + '<path d="M70 236H490" stroke="#9FB6E8" stroke-width="4" stroke-dasharray="10 9"/>'
    for t, x, y, w, c in (('EL', 82, 176, 72, VERDE), ('PERRO', 166, 176, 164, VERDE), ('CORRE.', 260, 252, 190, VIOLETA)):
        o += rect(x, y, w, 56, c, 28) + txt(x + w / 2, y + 41, t, 38, '#fff')
    return o + rect(94, 252, 150, 56, '#F1ECFF', 28, f'stroke="{VIOLETA}" stroke-width="4" stroke-dasharray="10 8"')

# Lógica: fondo crema y el color de su edad. Letra: rosa pautado.
LOGICA = {3: (AMARILLO, {'patrones': patrones('GATO', 'PATO'), 'intruso': intruso('MANZANA', 'GLOBO'), 'parejas': parejas('MANZANA', 'GATO', 'PEZ'), 'laberintos': laberinto(3, 4)}),
          4: (NARANJA, {'patrones': patrones('SOL', 'NUBE'), 'intruso': intruso('ZORRO', 'PERRO'), 'cuadriculas': cuadricula('ESTRELLA', 'FLOR', 'GLOBO'), 'laberintos': laberinto(4, 7)}),
          5: (VERDE, {'patrones': patrones('PEZ', 'PATO'), 'intruso': intruso('PEZ', None, True), 'contar': contar(), 'laberintos': laberinto(5, 11)})}
LETRA = [('Rectes i bucles', 'rectes-i-bucles', rectas), ('Ones i zigzags', 'ones-i-zigzags', ondas), ("Traça l'abecedari", 'traca-l-abecedari', abecedario),
         ('Traça paraules', 'traca-paraules', palabras), ('Escriu el nom', 'escriu-el-nom', nombre), ('Ordena la frase', 'ordena-la-frase', frases)]

def pagina(cuerpo, color, letra=False):
    fuente = f'<style>@font-face{{font-family:F;src:url({b64("fonts/fredoka-latin-700-normal.woff2", "font/woff2")})}}body{{margin:0}}svg{{display:block}}</style>'
    if letra:
        fondo = rect(0, 0, 560, 360, ROSA, 0) + ''.join(f'<path d="M0 {y}H560" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>' for y in range(30, 360, 36))
        sello = roseta(494, 66, 54, '#FFD21F') + txt(494, 84, '1.º', 50)
    else:
        fondo = rect(0, 0, 560, 360, '#FAEBC0', 0) + roseta(20, 340, 62, color) + '<circle cx="536" cy="336" r="34" fill="#F04F6E"/>'
        edad = {AMARILLO: 3, NARANJA: 4, VERDE: 5}[color]
        sello = roseta(494, 66, 54, color) + txt(494, 87, str(edad), 62)
    panel = rect(40, 46, 480, 280, NAVY, 30, 'opacity=".14"') + rect(40, 38, 480, 280, '#fff', 30)
    return f'{fuente}<svg width="560" height="360" viewBox="0 0 560 360">{fondo}{panel}<g transform="translate(0 0)">{cuerpo}</g>{sello}</svg>'

async def main():
    ids = [x for x in (l.strip().rstrip(',') for l in (WEB / 'js/juegos-ids.js').read_text().split('\n')) if x.startswith('"')]
    ids = [json.loads(x) for x in ids]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 560, 'height': 360}, device_scale_factor=2)
        async def foto(html):
            await pg.set_content(html); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(120)
            return Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
        for edad, (color, juegos) in LOGICA.items():
            for clave, cuerpo in juegos.items():
                (await foto(pagina(cuerpo, color))).resize((560, 360), Image.LANCZOS).save(WEB / f'img/biblioteca/t-{edad}-{clave}.webp', quality=88)
        for nombre_juego, slug, dibujo in LETRA:
            im = await foto(pagina(dibujo(), ROSA, True))
            im.resize((840, 540), Image.LANCZOS).save(WEB / f'img/juegos/{slug}.webp', quality=86)
            # la tarjeta para compartir es 16:9
            og = Image.new('RGB', (640, 360), ROSA); og.paste(im.resize((560, 360), Image.LANCZOS), (40, 0))
            og.save(WEB / f'img/og/juego-{ids.index(nombre_juego) + 1}.jpg', quality=86)
        await b.close()
asyncio.run(main())
