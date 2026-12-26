#!/usr/bin/env python3
"""Materiales de la ficha de Google Play.  python3 play/generar.py <carpeta de capturas> <salida>

Las capturas salen de android/capturas.sh (movil|tablet7|tablet10-idioma-pantalla.jpg).
Necesita Pillow y Playwright con Chromium.
"""
import pathlib
import random
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
RES = RAIZ / 'android/app/src/main/res'
exec((RAIZ / 'play/textos.py').read_text(encoding='utf-8'))

MORADO = '#6D28D9'
PANTALLAS = ['inicio', 'mapa', 'sopa', 'pizza', 'tangram', 'actividades', 'placetas', 'perfiles']
TINTA = '#1D1744'
MARCA = ['#F0506E', '#FF8A00', '#FFC400', '#12C994', '#2E8BFF', '#7C3AED']
# Dos colores del fondo, color de la palabra destacada y los dos dibujos que acompañan al rótulo
ESTILO = {
    'inicio': ('#9B5CFF', '#5B16D6', '#FFC400', 'cometa', 'estrella'), 'mapa': ('#45B4FF', '#1265E0', '#FFC400', 'globo', 'tortuga'),
    'sopa': ('#FFB000', '#F4540C', '#1D1744', 'libro', 'zorro'), 'pizza': ('#FF7A8F', '#E01E55', '#FFE45C', 'abeja', 'leon'),
    'tangram': ('#2BE3A8', '#05906C', '#FFE45C', 'buho', 'dinosaurio'), 'actividades': ('#3FA2FF', '#6D28D9', '#FFC400', 'unicornio', 'lapiz'),
    'placetas': ('#FF6FB1', '#C7237E', '#FFE45C', 'conejo', 'mariposa'), 'perfiles': ('#7C3AED', '#1D1744', '#FFC400', 'ballena', 'sol'),
}
# Parte inferior de cada captura que ocupa la barra de tareas de Android
BARRA = {'tablet7': 120 / 1920, 'tablet10': 120 / 2560}
TAMANOS = {'movil': (1080, 1920), 'tablet7': (1200, 1920), 'tablet10': (1600, 2560)}


def url(ruta):
    return pathlib.Path(ruta).resolve().as_uri()


FUENTE = f"@font-face{{font-family:F;src:url('{url(RES / 'font/fredoka_700.ttf')}')}}" \
         "*{margin:0;padding:0;box-sizing:border-box}body{font-family:F;overflow:hidden}img{display:block}"
ROSETA = url(RAIZ / 'public/img/roseta.png')


def pegatina(x, y, w, h, color, giro=0, forma=None):
    """Una roseta (o la forma indicada) en color plano."""
    return (f"<div style=\"position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;transform:rotate({giro}deg);background:{color};"
            f"-webkit-mask:url('{forma or ROSETA}') center/contain no-repeat\"></div>")


def dibujo(nombre, x, y, tam, giro=0, color='#fff'):
    """Un dibujo dentro de la roseta del Grupo."""
    return (f"<div style='position:absolute;left:{x}px;top:{y}px;width:{tam}px;height:{tam}px;transform:rotate({giro}deg)'>{pegatina(0, 0, tam, tam, color)}"
            f"<img src='{url(RES / f'drawable-nodpi/d_{nombre}.webp')}' style='position:absolute;inset:18%;width:64%;height:64%;object-fit:contain'></div>")


def manchas(w, h, puntos):
    return ''.join(
        f"<div style=\"position:absolute;left:{x * w}px;top:{y * h}px;width:{t * w}px;height:{t * w}px;background:{c};"
        f"-webkit-mask:url('{ROSETA}') center/contain no-repeat\"></div>" for x, y, t, c in puntos)


def rayos(w, h, cx, cy, alfa=0.13):
    lado = 2.6 * max(w, h)
    return (f"<div style='position:absolute;left:{cx - lado / 2}px;top:{cy - lado / 2}px;width:{lado}px;height:{lado}px;"
            f"background:repeating-conic-gradient(rgba(255,255,255,{alfa}) 0 7.5deg,transparent 7.5deg 15deg)'></div>")


def confeti(w, h, semilla, cuantos, zona=(0, 1)):
    """Papelitos con los colores de la marca, repartidos por los bordes."""
    azar, html = random.Random(semilla), ''
    for i in range(cuantos):
        x = azar.uniform(0, 0.17) if i % 2 else azar.uniform(0.83, 0.98)
        y, t = azar.uniform(*zona), azar.uniform(0.016, 0.034) * min(w, h)
        color, forma = azar.choice(MARCA + ['#fff', '#fff']), azar.choice(['punto', 'tira', 'roseta'])
        ancho, alto, radio = (t * 2.1, t * 0.75, t) if forma == 'tira' else (t * 1.3, t * 1.3, t if forma == 'punto' else 0)
        mascara = f";-webkit-mask:url('{ROSETA}') center/contain no-repeat" if forma == 'roseta' else ''
        html += (f"<div style=\"position:absolute;left:{x * w}px;top:{y * h}px;width:{ancho}px;height:{alto}px;background:{color};"
                 f"border-radius:{radio}px;transform:rotate({azar.uniform(-60, 60)}deg){mascara}\"></div>")
    return html


def cinta(w, y, alto):
    return ''.join(f"<div style='position:absolute;left:{i * w / 6}px;top:{y}px;width:{w / 6 + 1}px;height:{alto}px;background:{c}'></div>"
                   for i, c in enumerate(MARCA))


def dos_lineas(texto):
    palabras = texto.split()
    if len(palabras) < 2:
        return [texto]
    corte = min(range(1, len(palabras)), key=lambda i: max(len(' '.join(palabras[:i])), len(' '.join(palabras[i:]))))
    return [' '.join(palabras[:corte]), ' '.join(palabras[corte:])]


def pintar(pagina, html, w, h, destino):
    temporal = destino.parent / '_pagina.html'
    temporal.write_text(f"<!doctype html><meta charset=utf-8><style>{FUENTE}</style>{html}", encoding='utf-8')
    pagina.set_viewport_size({'width': w, 'height': h})
    pagina.goto(temporal.as_uri(), wait_until='load')
    pagina.evaluate('document.fonts.ready')
    # Los rótulos largos (euskera, catalán) se encogen hasta caber
    pagina.evaluate("""() => document.querySelectorAll('[data-cabe]').forEach(e => {
        let t = parseFloat(getComputedStyle(e).fontSize);
        while (e.offsetWidth > +e.dataset.cabe && t > 10) e.style.fontSize = (t -= 2) + 'px';
    })""")
    pagina.screenshot(path=str(destino))
    temporal.unlink()
    Image.open(destino).convert('RGB').save(destino, optimize=True)


def captura(pagina, origen, rotulo, pantalla, w, h, destino):
    """Logotipo, rótulo gigante con su palabra destacada y el móvil inclinado, sobre rayos y confeti."""
    imagen = Image.open(origen).convert('RGB')
    recorte = destino.parent / '_captura.png'
    # La barra de tareas de las tabletas enseña iconos de otras marcas: fuera de la captura
    imagen = imagen.crop((0, 0, imagen.width, round(imagen.height * (1 - BARRA.get(destino.parent.name, 0)))))
    imagen.save(recorte)
    (titulo, sub), (claro, oscuro, destaca, uno, dos) = rotulo, ESTILO[pantalla]
    n = PANTALLAS.index(pantalla)
    movil = destino.parent.name == 'movil'
    u = w if movil else w * 0.8
    giro = -3.5 if n % 2 else 3.5
    ancho = w * (0.76 if movil else 0.8)
    lineas = ''.join(
        f"<div style='height:{u * 0.145}px;display:flex;justify-content:center;align-items:center'><span data-cabe='{w * 0.9}' style=\"white-space:nowrap;"
        f"font-size:{u * 0.135}px;line-height:1;color:{destaca if i else '#fff'}\">{t}</span></div>" for i, t in enumerate(dos_lineas(titulo)))
    logo_w = u * 0.29
    html = (f"<body style='width:{w}px;height:{h}px;background:radial-gradient(circle at 50% 30%,{claro},{oscuro} 78%);position:relative'>"
            + rayos(w, h, w / 2, h * 0.45) + confeti(w, h, n * 7 + 3, 34, (0.0, 0.97))
            # Logotipo a color en su placa
            + f"<div style='position:absolute;left:{(w - logo_w * 1.22) / 2}px;top:{h * 0.014}px;width:{logo_w * 1.22}px;height:{h * 0.068}px;background:#fff;"
              f"border-radius:{u * 0.05}px;transform:rotate({-giro / 2}deg);display:flex;align-items:center;justify-content:center'>"
              f"<img src='{url(RAIZ / 'public/img/PJ-LOGO-COLOR.webp')}' style='width:{logo_w}px;height:{h * 0.058}px;object-fit:contain'></div>"
            + f"<div style='position:absolute;left:0;width:{w}px;top:{h * 0.092}px'>{lineas}</div>"
            + f"<div style='position:absolute;left:{(w - ancho) / 2}px;top:{h * 0.305}px;width:{ancho}px;transform:rotate({giro}deg);background:{TINTA};"
              f"padding:{w * 0.017}px;margin-left:{-w * 0.031}px;border-radius:{w * 0.085}px;"
              f";'>"
              f"<img src='{url(recorte)}' style='width:100%;border-radius:{w * 0.055}px'></div>"
            + f"<div style='position:absolute;left:0;width:{w}px;top:{h * 0.262}px;display:flex;justify-content:center'><span data-cabe='{w * 0.84}' style='background:#fff;color:{TINTA};"
              f"border-radius:99px;padding:{u * 0.018}px {u * 0.042}px;font-size:{u * 0.045}px;white-space:nowrap;transform:rotate({-giro / 2}deg);"
              f";'>{sub}</span></div>"
            + dibujo(uno, -w * 0.045, h * 0.56, w * (0.23 if movil else 0.18), -12, MARCA[(n + 4) % 6] if n % 2 else '#fff')
            + dibujo(dos, w * (0.81 if movil else 0.85), h * 0.72, w * (0.23 if movil else 0.18), 12, '#FFC400')
            + cinta(w, h - h * 0.016, h * 0.016)
            + "</body>")
    pintar(pagina, html, w, h, destino)
    recorte.unlink()


def cabecera(pagina, lema, destino):
    html = (f"<body style='width:1024px;height:500px;background:radial-gradient(circle at 76% 45%,#8B4CF6,#4A12B8 80%);position:relative'>"
            + rayos(1024, 500, 760, 240, 0.12)
            + confeti(1024, 500, 11, 30, (0.02, 0.9))
            + "<div style='position:absolute;left:34px;top:38px;width:520px;height:298px;background:#fff;border-radius:52px;transform:rotate(-3deg);"
              ";'></div>"
            + f"<img src='{url(RAIZ / 'public/img/PJ-LOGO-COLOR.webp')}' style='position:absolute;left:58px;top:52px;width:472px;height:266px;object-fit:contain;transform:rotate(-3deg)'>"
            + f"<div style='position:absolute;left:34px;width:520px;top:362px;display:flex;justify-content:center'><span data-cabe='500' style='white-space:nowrap;"
              f"background:#FFC400;color:{TINTA};font-size:46px;padding:12px 34px;border-radius:99px;transform:rotate(2deg)'>{lema}</span></div>"
            + dibujo('unicornio', 582, 30, 232, -9, '#2E8BFF') + dibujo('dinosaurio', 800, 92, 208, 10, '#FFC400')
            + dibujo('zorro', 596, 244, 226, 7, '#12C994') + dibujo('cometa', 812, 288, 176, -11, '#F0506E')
            + cinta(1024, 478, 22)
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
