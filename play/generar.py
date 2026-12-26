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
PANTALLAS = ['inicio', 'mapa', 'sopa', 'pizza', 'tangram', 'actividades', 'placetas', 'perfiles']
# Fondo, y los dos dibujos que acompañan al rótulo
ESTILO = {
    'inicio': ('#6D28D9', 'cometa', 'estrella'), 'mapa': ('#1D7FE8', 'globo', 'tortuga'), 'sopa': ('#E8590C', 'libro', 'zorro'),
    'pizza': ('#E0385A', 'abeja', 'leon'), 'tangram': ('#0B9A73', 'buho', 'dinosaurio'), 'actividades': ('#7C3AED', 'unicornio', 'lapiz'),
    'placetas': ('#D64A86', 'conejo', 'mariposa'), 'perfiles': ('#2B2360', 'ballena', 'sol'),
}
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


def captura(pagina, origen, rotulo, pantalla, w, h, destino):
    """Rótulo grande arriba, dos dibujos en roseta y el móvil asomando por abajo."""
    imagen = Image.open(origen).convert('RGB')
    recorte = destino.parent / '_captura.png'
    # La barra de tareas de las tabletas enseña iconos de otras marcas: fuera de la captura
    imagen = imagen.crop((0, 0, imagen.width, round(imagen.height * (1 - BARRA.get(destino.parent.name, 0)))))
    imagen.save(recorte)
    (titulo, sub), (fondo, uno, dos) = rotulo, ESTILO[pantalla]
    movil = destino.parent.name == 'movil'
    u = w if movil else w * 0.86
    cabeza = h * 0.205
    ancho = w * (0.79 if movil else 0.82)
    borde = w * 0.016
    letra = min(u * 0.088, w * 0.9 / (len(titulo) * 0.53))
    d = w * (0.19 if movil else 0.15)
    html = (f"<body style='width:{w}px;height:{h}px;background:{fondo};position:relative'>"
            + manchas(w, h, [(-0.12, 0.17, 0.3, 'rgba(255,255,255,.12)'), (0.8, 0.3, 0.34, 'rgba(255,255,255,.12)'), (-0.14, 0.7, 0.36, 'rgba(255,255,255,.1)'), (0.83, 0.82, 0.3, 'rgba(255,255,255,.1)')])
            + manchas(w, h, [(0.2, 0.012, 0.03, '#FFC400'), (0.79, 0.008, 0.022, '#12C994'), (0.035, 0.125, 0.022, '#F0506E'), (0.945, 0.15, 0.028, '#FFC400')])
            + f"<div style='position:absolute;left:0;width:{w}px;top:{h * 0.035}px;text-align:center;color:#fff;font-size:{letra}px;line-height:1.1;white-space:nowrap;"
              f"text-shadow:0 {u * 0.007}px 0 rgba(0,0,0,.18)'>{titulo}</div>"
            + f"<div style='position:absolute;left:0;width:{w}px;top:{h * 0.108}px;display:flex;justify-content:center'><span style='background:#FFC400;color:#1D1744;"
              f"border-radius:99px;padding:{u * 0.014}px {u * 0.035}px;font-size:{u * 0.039}px;white-space:nowrap'>{sub}</span></div>"
            + f"<div style='position:absolute;left:{(w - ancho) / 2 - borde}px;top:{cabeza}px;width:{ancho + 2 * borde}px;padding:{borde}px;background:#14102F;"
              f"border-radius:{w * 0.075}px;box-shadow:0 {w * 0.025}px {w * 0.07}px rgba(0,0,0,.35)'>"
              f"<img src='{url(recorte)}' style='width:{ancho}px;border-radius:{w * 0.06}px'></div>"
            # Los dibujos asoman a los lados, donde la pantalla no tiene nada que tapar
            + dibujo(uno, -d * 0.24, h * 0.114, d, -12) + dibujo(dos, w - d * 0.76, h * 0.114, d, 12, '#FFC400')
            + "</body>")
    pintar(pagina, html, w, h, destino)
    recorte.unlink()


def cabecera(pagina, lema, destino):
    colores = ['#F0506E', '#FF8A00', '#FFC400', '#12C994', '#2E8BFF', '#7C3AED']
    cinta = ''.join(f"<div style='position:absolute;left:{i * 1024 / 6}px;top:482px;width:{1024 / 6 + 1}px;height:18px;background:{c}'></div>" for i, c in enumerate(colores))
    html = (f"<body style='width:1024px;height:500px;background:#fff;position:relative'>"
            + manchas(1024, 500, [(-0.05, -0.16, 0.2, '#FFC400'), (0.42, 0.78, 0.09, '#2E8BFF'), (0.9, -0.1, 0.17, '#F0506E'), (0.47, 0.06, 0.035, '#FF8A00'), (0.05, 0.82, 0.04, '#12C994'), (0.94, 0.82, 0.03, '#7C3AED')])
            + cinta
            + f"<img src='{url(RAIZ / 'public/img/PJ-LOGO-COLOR.webp')}' style='position:absolute;left:50px;top:64px;width:460px;height:260px;object-fit:contain'>"
            + f"<div style='position:absolute;left:50px;width:460px;top:352px;text-align:center;color:#1D1744;font-size:44px'>{lema}</div>"
            + dibujo('unicornio', 566, 46, 196, -8, '#2E8BFF') + dibujo('dinosaurio', 782, 116, 176, 9, '#FFC400')
            + dibujo('zorro', 608, 262, 204, 6, '#12C994') + dibujo('cometa', 836, 306, 150, -10, '#F0506E')
            + "</body>")
    pintar(pagina, html, 1024, 500, destino)


def icono(destino):
    logo = Image.open(RES / 'drawable-nodpi/icono_frente.png').convert('RGBA')
    logo = logo.crop(logo.getbbox())
    ancho = 416
    logo = logo.resize((ancho, round(logo.height * ancho / logo.width)), Image.LANCZOS)
    lienzo = Image.new('RGBA', (512, 512), '#FFFFFF')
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
                for vieja in (carpeta / equipo).glob('*.png'):
                    vieja.unlink()
                for n, pantalla in enumerate(PANTALLAS, 1):
                    origen = capturas / f'{equipo}-{idioma}-{pantalla}.jpg'
                    if origen.exists():
                        captura(pagina, origen, ficha['capturas'][pantalla], pantalla, w, h, carpeta / equipo / f'{n}-{pantalla}.png')
                    else:
                        print('falta', origen.name)
        navegador.close()


if __name__ == '__main__':
    main(*sys.argv[1:3])
