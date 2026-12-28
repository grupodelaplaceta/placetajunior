"""Miniaturas 16:9 de las actividades preparadas (public/img/actividades/pja-*.webp).
Uso: python3 tools/miniaturas-preparadas.py   (necesita Playwright y Pillow)"""
import base64, io, pathlib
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

LISTA = [('candela-programadora', candela, '#5B3FD6'), ('detectives-noticias', noticias, '#2F7BFF'), ('seguro-en-internet', seguro, '#7C3AED'),
         ('archivos-y-ordenadores', archivos, '#1F5FD0'), ('cada-cosa-en-su-sitio', sitio, '#FF8A00'), ('detectives-de-datos', datos, '#0FA87C'),
         ('calculo-y-medidas', calculo, '#128C69'), ('palabras-en-forma', palabras, '#F04F6E'), ('letras-y-frases', letras, '#D93A5B'),
         ('pensar-como-una-maquina', maquina, '#3D2AA8'), ('quien-es', quien, '#E67600'), ('disena-y-presenta', disena, '#4B2FC4')]

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    font = base64.b64encode((R / 'public/fonts' / FUENTE).read_bytes()).decode()
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 675})
        for slug, hacer, color in LISTA:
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
