"""Miniaturas 16:9 de las actividades preparadas (public/img/actividades/pja-*.webp).
Uso: python3 tools/miniaturas-preparadas.py [slug…]   (sin slugs, todas; necesita Playwright y Pillow)"""
import base64, io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parent.parent
D = R / 'public/img/dibujos'
OUT = R / 'public/img/actividades'
INK = '#1D1744'

def dib(n, w, x, y, r=0, chapa=True):
    u = 'data:image/svg+xml;base64,' + base64.b64encode((D / (n + '.svg')).read_bytes()).decode()
    img = f'<img src="{u}" style="width:100%;height:100%;object-fit:contain">'
    base = f'position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{w}px;transform:rotate({r}deg);box-sizing:border-box;'
    if not chapa: return f'<div style="{base}">{img}</div>'
    return f'<div style="{base}background:#fff;border-radius:{w*.22}px;padding:{w*.14}px;box-shadow:0 14px 0 rgba(29,23,68,.18)">{img}</div>'

def caja(x, y, w, h, c='', fondo='#fff', col=INK, r=0, fs=64, radio=28, extra=''):
    return (f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:{fondo};color:{col};border-radius:{radio}px;'
            f'transform:rotate({r}deg);display:flex;align-items:center;justify-content:center;font-size:{fs}px;font-weight:800;box-shadow:0 14px 0 rgba(29,23,68,.18);{extra}">{c}</div>')

def svg(x, y, w, h, cuerpo, vb='0 0 100 100'):
    return f'<svg style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;overflow:visible" viewBox="{vb}">{cuerpo}</svg>'

def icono(d, col, s=8):
    return f'<svg width="70%" height="70%" viewBox="0 0 24 24" fill="none" stroke="{col}" stroke-width="{s/4}" stroke-linecap="round" stroke-linejoin="round"><path d="{d}"/></svg>'

FLECHA = {'u': 'M12 20V5M6 11l6-6 6 6', 'r': 'M4 12h15M13 6l6 6-6 6'}
ESTRELLA = 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z'
GATO, PERRO = 'gato', 'perro'

def candela():
    h = ''
    for f in range(3):
        for c in range(4):
            h += caja(560 + c * 150, 90 + f * 150, 134, 134, fondo='#fff' if (c + f) % 2 else '#EEF0FF', radio=26)
    h += caja(1010, 90, 134, 134, icono(ESTRELLA, '#FF8A00', 9), '#FFF3C4', radio=26)
    h += svg(560, 90, 584, 434, '<path d="M67 367H217V217H367V67H495" fill="none" stroke="#2F7BFF" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 34"/>', '0 0 584 434')
    h += caja(572, 402, 110, 110, '<i style="width:18px;height:18px;border-radius:9px;background:#1D1744;margin:0 9px"></i><i style="width:18px;height:18px;border-radius:9px;background:#1D1744;margin:0 9px"></i>', '#FF8A00', radio=40)
    for i, (k, c) in enumerate((('r', '#2F7BFF'), ('u', '#12C894'), ('r', '#2F7BFF'))):
        h += caja(90 + i * 135, 250 + (i % 2) * 30, 115, 115, icono(FLECHA[k], '#fff', 11), c, radio=30)
    return h

def noticias():
    h = caja(120, 80, 560, 450, fondo='#fff', r=-4)
    h += caja(160, 120, 480, 70, '', '#1D1744', r=-4, radio=14)
    h += dib('perro', 230, 170, 220, -4, False) + dib('nube', 170, 410, 210, -4, False)
    for y, w in ((460, 440), (490, 330)): h += caja(180, y, w, 14, fondo='#D9D4EE', r=-4, radio=7, extra='box-shadow:none')
    h += svg(640, 130, 420, 420, '<circle cx="42" cy="42" r="32" fill="rgba(255,255,255,.55)" stroke="#1D1744" stroke-width="7"/><path d="M66 66l26 26" stroke="#FF8A00" stroke-width="12" stroke-linecap="round"/><path d="M42 28v18M42 56v1" stroke="#F04F6E" stroke-width="8" stroke-linecap="round"/>')
    return h

def seguro():
    h = svg(130, 70, 440, 500, '<path d="M50 4l40 14v30c0 26-17 40-40 48C27 88 10 74 10 48V18z" fill="#fff" stroke="#1D1744" stroke-width="4" stroke-linejoin="round"/><path d="M30 50l14 14 27-29" fill="none" stroke="#12C894" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>')
    h += caja(650, 130, 450, 140, '● ● ● ● ● ●', fs=46, col='#7C3AED', r=3)
    h += caja(690, 340, 170, 170, icono('M7 11V8a5 5 0 0110 0v3M5 11h14v10H5zM12 15v2', '#fff', 8), '#FF8A00', r=-6)
    h += caja(910, 330, 170, 170, icono('M3 6h18v12H3zM3 7l9 7 9-7', '#1D1744', 7), '#FFC400', r=7)
    return h

def archivos():
    def carpeta(x, y, c, d):
        return svg(x, y, 300, 250, f'<path d="M2 16q0-8 8-8h26l9 11h45q8 0 8 8v45q0 8-8 8H10q-8 0-8-8z" fill="{c}" stroke="#1D1744" stroke-width="2.5"/>', '0 0 100 82') + dib(d, 130, x + 85, y + 95, 0)
    h = carpeta(80, 300, '#FFC400', 'foto') + carpeta(450, 300, '#12C894', 'campana') + carpeta(820, 300, '#F04F6E', 'libro')
    for x, t, c, r in ((150, '.jpg', '#2F7BFF', -8), (520, '.mp3', '#12C894', 3), (890, '.txt', '#F04F6E', 8)):
        h += caja(x, 60, 160, 190, t, col=c, r=r, fs=52, radio=22, extra=f'border-top:26px solid {c};box-sizing:border-box')
    return h

def sitio():
    h = caja(90, 90, 300, 440, fondo='#fff') + caja(430, 90, 300, 440, fondo='#fff')
    for x, c in ((90, '#12C894'), (430, '#FF8A00')): h += caja(x + 30, 120, 240, 30, fondo=c, radio=15, extra='box-shadow:none')
    for n, x, y in (('manzana', 170, 185), ('pera', 170, 345), ('gato', 510, 185), ('pez', 510, 345)): h += dib(n, 140, x, y, 0, False)
    h += svg(800, 110, 310, 390, '<path d="M15 110L55 15l40 95z" fill="#FFC400" stroke="#1D1744" stroke-width="4" stroke-linejoin="round"/>' + ''.join(f'<circle cx="{x}" cy="{y}" r="8" fill="#fff" stroke="#1D1744" stroke-width="4"/>' for x, y in ((55, 15), (95, 110), (15, 110))), '0 0 110 125')
    return h

def datos():
    h = caja(110, 70, 640, 470, fondo='#fff')
    for i, (al, c, d) in enumerate(((230, '#7C3AED', 'manzana'), (130, '#FF8A00', 'pera'), (300, '#12C894', 'platano'))):
        x = 180 + i * 190
        h += caja(x, 440 - al, 130, al, fondo=c, radio=18, extra='box-shadow:none') + dib(d, 90, x + 20, 445, 0, False)
    h += svg(830, 110, 300, 300, '<circle cx="50" cy="50" r="46" fill="#fff" stroke="#1D1744" stroke-width="3"/><path d="M50 50V4a46 46 0 0140 69z" fill="#FFC400"/><path d="M50 50l40 23a46 46 0 01-79 0z" fill="#2F7BFF"/><path d="M50 50L11 73A46 46 0 0150 4z" fill="#F04F6E"/>')
    return h

def calculo():
    h = caja(100, 110, 470, 200, '8 + 7', fs=120, r=-4) + caja(160, 360, 420, 150, '6 × 4', fs=92, col='#7C3AED', r=3)
    h += caja(650, 100, 210, 210, '15', '#FFC400', fs=110, r=8) + caja(890, 190, 180, 180, '24', '#12C894', col='#fff', fs=90, r=-7)
    ray = ''.join(f'<path d="M{8+i*8} 2v{9 if i%5==0 else 5}" stroke="#1D1744" stroke-width="1.2"/>' for i in range(21))
    h += svg(620, 420, 520, 104, f'<rect x="0" y="0" width="176" height="34" rx="6" fill="#FFE08A" stroke="#1D1744" stroke-width="1.5"/>{ray}', '0 0 176 34')
    return h

def palabras():
    h = ''
    for i, l in enumerate('PELOTA'): h += caja(100 + i * 118, 120, 108, 108, l, fs=68, radio=20, fondo='#FFC400' if i == 3 else '#fff')
    for i, l in enumerate('SO', 1): h += caja(454, 120 + i * 118, 108, 108, l, fs=68, radio=20)
    h += dib('pelota', 220, 130, 300, -8) + dib('libro', 250, 860, 120, 7) + dib('pan', 180, 690, 340, -6)
    return h

def letras():
    h = dib('gato', 320, 110, 130, -5)
    for i, l in enumerate(('g', 'a', 't', '')):
        h += caja(500 + i * 165, 230, 145, 165, l, fs=110, fondo='#fff' if l else '#FFC400', extra='' if l else 'border:8px dashed #1D1744;box-sizing:border-box')
    h += caja(1000, 80, 130, 130, 'o', '#12C894', '#fff', 10, 96) + caja(620, 450, 120, 120, '¿', '#FF8A00', '#fff', -8, 80) + caja(790, 440, 120, 120, '?', '#2F7BFF', '#fff', 6, 80)
    return h

def maquina():
    h = svg(130, 60, 430, 500, '<path d="M50 16V6" stroke="#1D1744" stroke-width="4"/><circle cx="50" cy="6" r="6" fill="#FF8A00"/><rect x="12" y="18" width="76" height="60" rx="16" fill="#fff" stroke="#1D1744" stroke-width="4"/><circle cx="34" cy="44" r="9" fill="#2F7BFF"/><circle cx="66" cy="44" r="9" fill="#2F7BFF"/><path d="M36 62q14 9 28 0" fill="none" stroke="#1D1744" stroke-width="4" stroke-linecap="round"/><rect x="26" y="84" width="48" height="30" rx="8" fill="#12C894" stroke="#1D1744" stroke-width="4"/>', '0 0 100 118')
    h += dib('manzana', 190, 650, 80, -6) + dib('zapato', 190, 900, 110, 7)
    h += caja(690, 360, 150, 150, icono('M4 12l5 5L20 6', '#fff', 12), '#12C894') + caja(930, 370, 150, 150, icono('M6 6l12 12M18 6L6 18', '#fff', 12), '#F04F6E')
    return h

def quien():
    def cara(x, y, pelo, gafas, gorra, ko=False):
        g = '<g fill="none" stroke="#1D1744" stroke-width="3"><circle cx="37" cy="52" r="9"/><circle cx="63" cy="52" r="9"/><path d="M46 52h8"/></g>' if gafas else ''
        c = '<path d="M20 34q30-30 60 0z" fill="#F04F6E"/><path d="M66 32h26" stroke="#F04F6E" stroke-width="7" stroke-linecap="round"/>' if gorra else ''
        x_ = '<path d="M14 14l72 72M86 14L14 86" stroke="#F04F6E" stroke-width="8" stroke-linecap="round" opacity=".9"/>' if ko else ''
        return caja(x, y, 260, 300, fondo='#fff', extra='opacity:' + ('.75' if ko else '1')) + svg(x + 20, y + 35, 220, 220, f'<circle cx="50" cy="55" r="34" fill="#FFD3A8"/><path d="M15 55q-2-38 35-38t35 38q-10-24-35-24T15 55z" fill="{pelo}"/><circle cx="37" cy="52" r="3.5" fill="#1D1744"/><circle cx="63" cy="52" r="3.5" fill="#1D1744"/><path d="M39 70q11 8 22 0" fill="none" stroke="#1D1744" stroke-width="3" stroke-linecap="round"/>{g}{c}{x_}')
    h = cara(100, 150, '#8B4A22', False, True, True) + cara(400, 150, '#1D1744', True, False) + cara(700, 150, '#E09A2B', False, False, True)
    h += caja(1000, 80, 140, 140, '?', '#FFC400', fs=100, r=9, radio=70)
    return h

def disena():
    h = caja(90, 90, 640, 420, fondo='#fff') + caja(130, 130, 560, 80, '', '#7C3AED', radio=16, extra='box-shadow:none')
    h += dib('gato', 240, 130, 240, 0, False)
    for y, w in ((270, 260), (330, 230), (390, 250)): h += caja(410, y, w, 30, fondo='#D9D4EE', radio=15, extra='box-shadow:none')
    m = ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..']
    for f, fila in enumerate(m):
        for c, v in enumerate(fila): h += caja(790 + c * 72, 140 + f * 72, 64, 64, fondo='#F04F6E' if v == 'R' else '#fff', radio=12, extra='box-shadow:none')
    return h

# ---------- cuadernos BotXifra ----------
def bombilla(x, y, w, on):
    return svg(x, y, w, w, f'<path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" fill="{"#FFC400" if on else "#E4E0F0"}" stroke="#1D1744" stroke-width="1.3" stroke-linejoin="round"/><path d="M9 20h6M10.5 22.5h3" stroke="#1D1744" stroke-width="1.6" stroke-linecap="round"/>', '0 0 24 24')
def robot(x, y, w, col='#12C894'):
    return svg(x, y, w, w * 1.18, f'<path d="M50 16V6" stroke="#1D1744" stroke-width="4"/><circle cx="50" cy="6" r="6" fill="#FF8A00"/><rect x="12" y="18" width="76" height="60" rx="16" fill="#fff" stroke="#1D1744" stroke-width="4"/><circle cx="34" cy="44" r="9" fill="#2F7BFF"/><circle cx="66" cy="44" r="9" fill="#2F7BFF"/><path d="M36 62q14 9 28 0" fill="none" stroke="#1D1744" stroke-width="4" stroke-linecap="round"/><rect x="26" y="84" width="48" height="30" rx="8" fill="{col}" stroke="#1D1744" stroke-width="4"/>', '0 0 100 118')
SI, NO = 'M4 12l5 5L20 6', 'M6 6l12 12M18 6L6 18'
def pasos():
    h = ''
    for i, (c, d) in enumerate((('#2F7BFF', 'grifo'), ('#FFC400', 'mano'), ('#12C894', 'sol'))):
        h += caja(90 + i * 360, 170, 300, 300, fondo='#fff') + dib(d, 190, 145 + i * 360, 235, 0, False) + caja(70 + i * 360, 110, 110, 110, str(i + 1), c, fs=70, r=-6, radio=55)
    return h
def patrones():
    h = ''.join(dib(d, 190, 70 + i * 220, 90) for i, d in enumerate(('sol', 'luna', 'sol', 'luna'))) + caja(950, 90, 190, 190, '?', '#FFC400', fs=120, r=5)
    return h + caja(230, 360, 420, 170, '3 ×', '#FF8A00', '#fff', -3, 110) + caja(690, 360, 170, 170, icono(FLECHA['r'], '#fff', 11), '#2F7BFF', r=4)
def traviesos():
    return dib('gato', 260, 90, 70, -6) + dib('gato', 260, 380, 110, 5) + caja(720, 90, 400, 180, '7 + ?', fs=110, r=4) + caja(760, 330, 220, 220, '10', '#FFC400', fs=130, r=-7) + dib('globo', 200, 480, 370, 8, False)
def figuras():
    h = ''
    for i, (f, l, c) in enumerate((('▲', 'S', '#F04F6E'), ('●', 'O', '#2F7BFF'), ('■', 'L', '#12C894'))):
        h += caja(170 + i * 300, 70, 240, 200, f, col=c, fs=140) + caja(190 + i * 300, 340, 200, 200, l, '#FFC400', fs=130, r=(-4, 3, -3)[i])
    return h
def aparatos():
    return robot(110, 70, 360) + dib('lampara', 230, 560, 80, -5) + dib('libro', 230, 860, 90, 6) + caja(600, 370, 150, 150, icono(SI, '#fff', 12), '#12C894') + caja(900, 380, 150, 150, icono(NO, '#fff', 12), '#F04F6E')
def primeros():
    h = caja(90, 60, 620, 490, fondo='#fff')
    for i, (al, c, d) in enumerate(((170, '#12C894', 'pera'), (290, '#7C3AED', 'uva'), (110, '#FFC400', 'limon'))): h += caja(150 + i * 185, 410 - al, 130, al, fondo=c, radio=18, extra='box-shadow:none') + dib(d, 100, 165 + i * 185, 425, 0, False)
    return h + dib('dado', 300, 800, 150, 10)
def pantallas():
    h = caja(110, 90, 660, 430, fondo='#1D1744', radio=44) + caja(145, 125, 590, 360, fondo='#fff', radio=20, extra='box-shadow:none') + dib('helado', 230, 180, 190, -5, False) + caja(450, 190, 230, 100, '3 €', '#FFC400', fs=64, r=5) + caja(450, 340, 230, 80, '', '#F04F6E', radio=40)
    return h + dib('ojo', 270, 840, 170, 8)
def ensena():
    return robot(90, 70, 360, '#FF8A00') + dib('perro', 210, 530, 60, -5) + dib('pera', 210, 780, 60, 5) + dib('rana', 210, 530, 330, 5) + dib('fresa', 210, 780, 330, -5) + caja(1020, 220, 130, 130, '?', '#FFC400', fs=90, r=8, radio=65)
def bucles():
    h = caja(80, 150, 480, 270, fondo='#FFF3C4') + caja(110, 180, 180, 210, '4 ×', '#FF8A00', '#fff', fs=90) + caja(330, 200, 190, 170, icono(FLECHA['r'], '#fff', 11), '#2F7BFF')
    for f in range(3):
        for c in range(4): h += caja(630 + c * 130, 90 + f * 130, 116, 116, fondo='#fff' if (c + f) % 2 else '#EEF0FF', radio=22, extra='box-shadow:none')
    return h + svg(630, 350, 506, 116, '<path d="M60 58H400" stroke="#2F7BFF" stroke-width="16" stroke-linecap="round" stroke-dasharray="2 34"/>', '0 0 506 116') + caja(1020, 350, 116, 116, icono(ESTRELLA, '#FF8A00', 9), '#FFF3C4', radio=22)
def ingenio():
    return caja(110, 80, 190, 190, '2', fs=120, r=-6) + caja(340, 100, 190, 190, '3', fs=120, r=5) + caja(570, 80, 190, 190, '4', fs=120, r=-3) + caja(300, 350, 270, 190, '24', '#FFC400', fs=130, r=4) + caja(700, 350, 200, 200, '×', '#12C894', '#fff', 6, 140) + caja(930, 180, 190, 190, '?', '#F04F6E', '#fff', 9, 130, 95)
def binario():
    h = ''
    for i, (n, v) in enumerate(((8, 1), (4, 0), (2, 0), (1, 1))): h += caja(80 + i * 200, 100, 180, 420, fondo='#FFF3C4' if v else '#fff') + bombilla(100 + i * 200, 120, 140, v) + caja(100 + i * 200, 285, 140, 90, str(n), 'none', extra='box-shadow:none') + caja(100 + i * 200, 385, 140, 100, str(v), 'none', '#7C3AED', fs=80, extra='box-shadow:none')
    return h + caja(920, 200, 210, 210, '9', '#1D1744', '#FFC400', 6, 150)
def secretos():
    h = ''.join(caja(90 + i * 180, 80, 160, 160, l, '#1D1744', '#FFC400', fs=100) + caja(90 + i * 180, 350, 160, 160, m, fs=100) for i, (l, m) in enumerate(zip('OXQD', 'LUNA')))
    return h + svg(840, 110, 300, 380, '<path d="M28 50V34a22 22 0 0144 0v16" fill="none" stroke="#1D1744" stroke-width="10"/><rect x="12" y="50" width="76" height="62" rx="14" fill="#FFC400" stroke="#1D1744" stroke-width="5"/><circle cx="50" cy="76" r="9" fill="#1D1744"/><path d="M50 78v16" stroke="#1D1744" stroke-width="8" stroke-linecap="round"/>', '0 0 100 125')
def internet():
    h = caja(90, 80, 470, 330, fondo='#1D1744', radio=34) + caja(120, 110, 410, 270, fondo='#fff', radio=16, extra='box-shadow:none') + dib('castillo', 200, 225, 145, 0, False) + caja(250, 430, 150, 70, '', '#1D1744', radio=16)
    for i in range(3): h += caja(840, 90 + i * 150, 280, 125, '', '#fff', radio=22) + caja(875, 130 + i * 150, 44, 44, '', ('#12C894', '#FFC400', '#F04F6E')[i], radio=22, extra='box-shadow:none') + caja(945, 140 + i * 150, 140, 24, '', '#D9D4EE', radio=12, extra='box-shadow:none')
    return h + svg(575, 170, 250, 220, '<path d="M10 30H215M190 10l28 20-28 20M240 110H35M60 90l-28 20 28 20" fill="none" stroke="#FFC400" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 250 140')
def entrena():
    return robot(820, 80, 320, '#7C3AED') + ''.join(caja(x, y, 220, 220, fondo=c, r=r) + dib('gato', 160, x + 30, y + 30, r, False) for x, y, c, r in ((80, 60, '#fff', -5), (330, 80, '#FFE3C2', 4), (80, 330, '#DDF7EC', 4), (330, 340, '#EAF4FF', -4))) + caja(610, 230, 160, 160, icono(FLECHA['r'], '#fff', 11), '#FF8A00')
def variables():
    return svg(100, 120, 420, 400, '<path d="M8 34h84v56H8z" fill="#FFC400" stroke="#1D1744" stroke-width="4" stroke-linejoin="round"/><path d="M8 34L20 14h60l12 20z" fill="#FFE08A" stroke="#1D1744" stroke-width="4" stroke-linejoin="round"/>') + caja(200, 290, 220, 170, 'x', 'none', fs=150, extra='box-shadow:none') + caja(620, 90, 480, 130, 'x = 1', fs=84, r=-2) + caja(620, 270, 480, 130, 'x = x × 2', col='#7C3AED', fs=76, r=2) + caja(780, 440, 170, 120, '?', '#F04F6E', '#fff', -5, 90)
def puertas():
    def inter(y, on, n): return caja(90, y, 110, 130, n, 'none', '#fff', fs=100, extra='box-shadow:none') + caja(220, y + 15, 210, 105, '', '#12C894' if on else '#8A84A8', radio=52) + caja(330 if on else 232, y + 25, 85, 85, '', '#fff', radio=43, extra='box-shadow:none')
    return inter(110, True, 'A') + inter(350, True, 'B') + svg(440, 100, 480, 400, '<path d="M0 72H130M0 312H130M320 192H470" stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="M120 20h80a172 172 0 010 344h-80z" fill="#fff" stroke="#1D1744" stroke-width="14" stroke-linejoin="round"/>', '0 0 480 400') + caja(585, 220, 170, 150, 'AND', 'none', fs=70, extra='box-shadow:none') + bombilla(870, 130, 290, 1)
def media():
    h = ''
    for i, v in enumerate((3, 3, 5, 8, 11)): h += caja(90 + i * 155, 460 - v * 32, 130, v * 32, '', ('#F04F6E', '#F04F6E', '#FFC400', '#2F7BFF', '#12C894')[i], radio=16) + caja(90 + i * 155, 475, 130, 80, str(v), 'none', '#fff', fs=62, extra='box-shadow:none')
    return h + svg(80, 255, 800, 30, '<path d="M8 15H790" stroke="#fff" stroke-width="10" stroke-dasharray="22 20" stroke-linecap="round"/>', '0 0 800 30') + caja(910, 170, 210, 210, '6', '#fff', '#7C3AED', 6, 150)
def trucos():
    return caja(90, 80, 560, 280, '', '#fff', r=-3) + caja(140, 130, 460, 34, '', '#D9D4EE', r=-3, radio=17, extra='box-shadow:none') + caja(140, 205, 330, 34, '', '#D9D4EE', r=-3, radio=17, extra='box-shadow:none') + caja(150, 265, 330, 60, '● ● ● ●', '#FFF3C4', '#7C3AED', -3, 34, 16, 'box-shadow:none') + caja(120, 410, 390, 130, 'OK!', '#12C894', '#fff', 0, 86, 65) + caja(550, 450, 90, 46, 'no', '#8A84A8', '#fff', 0, 28, 23, 'box-shadow:none') + svg(740, 90, 400, 400, '<path d="M50 8L95 88H5z" fill="#FFC400" stroke="#1D1744" stroke-width="5" stroke-linejoin="round"/><path d="M50 36v26M50 74v1" stroke="#1D1744" stroke-width="9" stroke-linecap="round"/>')

LISTA = [('candela-programadora', candela, '#5B3FD6'), ('detectives-noticias', noticias, '#2F7BFF'), ('seguro-en-internet', seguro, '#7C3AED'),
         ('archivos-y-ordenadores', archivos, '#1F5FD0'), ('cada-cosa-en-su-sitio', sitio, '#FF8A00'), ('detectives-de-datos', datos, '#0FA87C'),
         ('calculo-y-medidas', calculo, '#128C69'), ('palabras-en-forma', palabras, '#F04F6E'), ('letras-y-frases', letras, '#D93A5B'),
         ('pensar-como-una-maquina', maquina, '#3D2AA8'), ('quien-es', quien, '#E67600'), ('disena-y-presenta', disena, '#4B2FC4'),
         ('primeros-algoritmos', pasos, '#1288EA'), ('patrones-y-repeticiones', patrones, '#5B3FD6'), ('numeros-traviesos', traviesos, '#128C69'), ('mensajes-de-figuras', figuras, '#7C3AED'),
         ('maquinas-de-cada-dia', aparatos, '#1F5FD0'), ('mis-primeros-datos', primeros, '#E67600'), ('pantallas-con-cabeza', pantallas, '#D93A5B'), ('ensena-a-la-maquina', ensena, '#3D2AA8'),
         ('bucles-con-candela', bucles, '#6A37E8'), ('numeros-con-ingenio', ingenio, '#2456A6'), ('codigo-binario', binario, '#4B2FC4'), ('mensajes-secretos', secretos, '#6D28D9'),
         ('viaje-por-internet', internet, '#2F7BFF'), ('entrena-una-ia', entrena, '#0C9462'), ('programas-con-variables', variables, '#08613F'), ('puertas-logicas', puertas, '#B0244A'),
         ('media-mediana-moda', media, '#3D2AA8'), ('trucos-de-pantalla', trucos, '#C2560A')]

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    font = base64.b64encode((R / 'public/fonts' / FUENTE).read_bytes()).decode()
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 675})
        for slug, hacer, color in LISTA:
            if sys.argv[1:] and slug not in sys.argv[1:]: continue
            fondo = (f'<div style="position:absolute;left:-160px;top:-220px;width:620px;height:620px;border-radius:50%;background:rgba(255,255,255,.10)"></div>'
                     f'<div style="position:absolute;right:-180px;bottom:-280px;width:720px;height:720px;border-radius:50%;background:rgba(29,23,68,.14)"></div>')
            franja = ''.join(f'<i style="flex:1;background:{c}"></i>' for c in ('#F04F6E', '#FF8A00', '#FFC400', '#12C894', '#2F7BFF', '#7C3AED'))
            pg.set_content(f"<style>@font-face{{font-family:F;src:url(data:font/woff2;base64,{font})}}*{{margin:0}}body{{width:1200px;height:675px;overflow:hidden;position:relative;background:{color};font-family:F,sans-serif}}</style>"
                           + fondo + f'<div style="position:absolute;left:0;top:25px;width:1200px;height:600px">{hacer()}</div>'
                           + f'<div style="position:absolute;left:0;bottom:0;width:100%;height:16px;display:flex">{franja}</div>')
            pg.wait_for_timeout(150)
            Image.open(io.BytesIO(pg.screenshot())).resize((960, 540), Image.LANCZOS).save(OUT / f'pja-{slug}.webp', quality=88, method=6)
            print(slug)
        b.close()

FUENTE = next((f.name for f in sorted((R / 'public/fonts').glob('*.woff2')) if 'redoka' in f.name.lower() or 'aloo' in f.name.lower()), None) or sorted(f.name for f in (R / 'public/fonts').glob('*.woff2'))[0]
main()
