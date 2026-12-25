#!/usr/bin/env python3
"""Materiales de la ficha de Google Play.  python3 play/generar.py <carpeta de capturas> <salida>

Las capturas salen de android/capturas.sh (movil|tablet7|tablet10-idioma-pantalla.jpg).
Necesita Pillow y Playwright con Chromium.
"""
import pathlib
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
RES = RAIZ / 'android/app/src/main/res'
exec((RAIZ / 'play/textos.py').read_text(encoding='utf-8'))

MORADO = '#6D28D9'
PANTALLAS = ['inicio', 'actividades', 'biblioteca', 'placetas', 'enviar', 'perfiles']
FONDOS = {'inicio': '#6D28D9', 'actividades': '#FF8A00', 'biblioteca': '#2E8BFF', 'placetas': '#F0506E', 'enviar': '#0E9F77', 'perfiles': '#1D1744'}
# Parte inferior de cada captura que ocupa la barra de tareas de Android
BARRA = {'tablet7': 120 / 1920, 'tablet10': 120 / 2560}
TAMANOS = {'movil': (1080, 1920), 'tablet7': (1200, 1920), 'tablet10': (1600, 2560)}


def url(ruta):
    return pathlib.Path(ruta).resolve().as_uri()


FUENTE = f"@font-face{{font-family:F;src:url('{url(RES / 'font/fredoka_700.ttf')}')}}" \
         "*{margin:0;padding:0;box-sizing:border-box}body{font-family:F;overflow:hidden}img{display:block}"
ROSETA = url(RAIZ / 'public/img/roseta.png')


def dibujo(nombre, x, y, tam, giro=0, color='#fff'):
    """Un dibujo dentro de la roseta del Grupo."""
    return (f"<div style='position:absolute;left:{x}px;top:{y}px;width:{tam}px;height:{tam}px;transform:rotate({giro}deg)'>"
            f"<div style=\"position:absolute;inset:0;background:{color};-webkit-mask:url('{ROSETA}') center/contain no-repeat\"></div>"
            f"<img src='{url(RES / f'drawable-nodpi/d_{nombre}.webp')}' style='position:absolute;inset:18%;width:64%;height:64%;object-fit:contain'></div>")


def manchas(w, h, puntos):
    return ''.join(
        f"<div style=\"position:absolute;left:{x * w}px;top:{y * h}px;width:{t * w}px;height:{t * w}px;background:{c};"
        f"-webkit-mask:url('{ROSETA}') center/contain no-repeat\"></div>" for x, y, t, c in puntos)


def pintar(pagina, html, w, h, destino):
    temporal = destino.parent / '_pagina.html'
    temporal.write_text(f"<!doctype html><meta charset=utf-8><style>{FUENTE}</style>{html}", encoding='utf-8')
    pagina.set_viewport_size({'width': w, 'height': h})
    pagina.goto(temporal.as_uri(), wait_until='load')
    pagina.evaluate('document.fonts.ready')
    pagina.screenshot(path=str(destino))
    temporal.unlink()
    Image.open(destino).convert('RGB').save(destino, optimize=True)


def captura(pagina, origen, titulo, pantalla, w, h, destino):
    imagen = Image.open(origen).convert('RGB')
    recorte = None
    if destino.parent.name in BARRA:
        # La barra de tareas de las tabletas enseña iconos de otras marcas: fuera de la captura
        recorte = destino.parent / '_captura.png'
        imagen = imagen.crop((0, 0, imagen.width, round(imagen.height * (1 - BARRA[destino.parent.name]))))
        imagen.save(recorte)
        origen = recorte
    ancho, alto = imagen.size
    cabeza = int(h * 0.17)
    escala = min(w * 0.86 / ancho, (h - cabeza - h * 0.035) / alto)
    mw, mh = int(ancho * escala), int(alto * escala)
    borde = max(10, w // 90)
    html = (f"<body style='width:{w}px;height:{h}px;background:{FONDOS[pantalla]};position:relative'>"
            + manchas(w, h, [(-0.07, -0.02, 0.2, 'rgba(255,255,255,.14)'), (0.86, 0.09, 0.24, 'rgba(255,255,255,.12)'), (-0.09, 0.62, 0.22, 'rgba(255,255,255,.1)')])
            + f"<div style='position:absolute;left:{w * 0.06}px;right:{w * 0.06}px;top:0;height:{cabeza}px;display:flex;align-items:center;justify-content:center;"
              f"text-align:center;color:#fff;font-size:{w * 0.072}px;line-height:1.08'>{titulo}</div>"
            + f"<img src='{url(origen)}' style='position:absolute;left:{(w - mw) / 2 - borde}px;top:{cabeza}px;width:{mw + 2 * borde}px;height:{mh + 2 * borde}px;"
              f"border:{borde}px solid #fff;border-radius:{w * 0.05}px;box-shadow:0 {w * 0.02}px {w * 0.06}px rgba(0,0,0,.28)'></body>")
    pintar(pagina, html, w, h, destino)
    if recorte:
        recorte.unlink()


def cabecera(pagina, lema, destino):
    html = (f"<body style='width:1024px;height:500px;background:{MORADO};position:relative'>"
            + manchas(1024, 500, [(-0.05, -0.16, 0.2, '#7C3AED'), (0.42, 0.78, 0.14, '#7C3AED'), (0.9, -0.1, 0.17, '#7C3AED'), (0.47, 0.06, 0.035, '#FFC400'), (0.05, 0.82, 0.04, '#12C994'), (0.94, 0.82, 0.03, '#F0506E')])
            + f"<img src='{url(RAIZ / 'public/img/PJ-BLANCO-LOGO.png')}' style='position:absolute;left:70px;top:92px;width:400px;height:220px;object-fit:contain'>"
            + f"<div style='position:absolute;left:70px;width:400px;top:338px;text-align:center;color:#FFC400;font-size:46px'>{lema}</div>"
            + dibujo('unicornio', 566, 46, 196, -8) + dibujo('dinosaurio', 782, 116, 176, 9, '#FFC400')
            + dibujo('zorro', 608, 262, 204, 6, '#12C994') + dibujo('cometa', 836, 306, 150, -10, '#F0506E')
            + "</body>")
    pintar(pagina, html, 1024, 500, destino)


def icono(destino):
    logo = Image.open(RES / 'drawable-nodpi/icono_frente.png').convert('RGBA')
    logo = logo.crop(logo.getbbox())
    ancho = 416
    logo = logo.resize((ancho, round(logo.height * ancho / logo.width)), Image.LANCZOS)
    lienzo = Image.new('RGBA', (512, 512), MORADO)
    lienzo.alpha_composite(logo, ((512 - logo.width) // 2, (512 - logo.height) // 2))
    lienzo.save(destino, optimize=True)


def main(capturas, salida):
    capturas, salida = pathlib.Path(capturas), pathlib.Path(salida)
    salida.mkdir(parents=True, exist_ok=True)
    icono(salida / 'icono-512.png')
    with sync_playwright() as p:
        navegador = p.chromium.launch(args=['--allow-file-access-from-files'])
        pagina = navegador.new_page()
        for idioma, codigo in IDIOMAS.items():
            ficha, carpeta = FICHA[idioma], salida / codigo
            carpeta.mkdir(exist_ok=True)
            for campo, limite in (('titulo', 30), ('breve', 80), ('completa', 4000), ('novedades', 500)):
                assert len(ficha[campo]) <= limite, (idioma, campo)
                (carpeta / f'{campo}.txt').write_text(ficha[campo] + '\n', encoding='utf-8')
            cabecera(pagina, ficha['cabecera'], carpeta / 'cabecera-1024x500.png')
            for equipo, (w, h) in TAMANOS.items():
                (carpeta / equipo).mkdir(exist_ok=True)
                for n, pantalla in enumerate(PANTALLAS, 1):
                    origen = capturas / f'{equipo}-{idioma}-{pantalla}.jpg'
                    if origen.exists():
                        captura(pagina, origen, ficha['capturas'][pantalla], pantalla, w, h, carpeta / equipo / f'{n}-{pantalla}.png')
                    else:
                        print('falta', origen.name)
        navegador.close()


if __name__ == '__main__':
    main(*sys.argv[1:3])
