#!/usr/bin/env python3
"""Regenera en css/pj.css las superficies y textos del modo oscuro a partir de las hojas de cada apartado.
Uso: python3 tools/oscuro.py   (tras cambiar colores fijos en esas hojas o en las páginas)."""
import re, pathlib
pub = pathlib.Path(__file__).resolve().parent.parent / 'public'
pj = pub / 'css' / 'pj.css'
base = pj.read_text(encoding='utf-8')
ini, fin = '/* auto-oscuro */', '/* /auto-oscuro */'
base = re.sub(re.escape(ini) + r'.*?' + re.escape(fin) + r'\n?', '', base, flags=re.S)
paginas = [p for p in pub.rglob('*.html') if '/css/pj.css' in p.read_text(encoding='utf-8')]
textos = [base]
vistas = set()
for p in sorted(paginas):
    h = p.read_text(encoding='utf-8')
    textos += re.findall(r'<style[^>]*>(.*?)</style>', h, flags=re.S)
    for href in re.findall(r'<link[^>]*stylesheet[^>]*href="([^"?]+)', h) + re.findall(r'<link[^>]*href="([^"?]+\.css)[^>]*stylesheet', h):
        f = (pub / href.lstrip('/')) if href.startswith('/') else (p.parent / href)
        f = f.resolve()
        if f.exists() and f != pj.resolve() and f not in vistas:
            vistas.add(f); textos.append(f.read_text(encoding='utf-8'))
BLANCO = re.compile(r'(?<![-\w])background(?:-color)?\s*:\s*(?:#fff(?:fff)?(?![0-9a-f])|white|var\(--(?:pj-)?white\)|#f[4-9a-f]f[4-9a-f]f[6-9a-f]\b)', re.I)
TEXTO = re.compile(r'(?<![-\w])color\s*:\s*(#[0-9a-f]{6}|#[0-9a-f]{3}|var\(--(?:pj-)?gray-(?:500|800)\))', re.I)
FONDO = re.compile(r'(?<![-\w])background(?:-color)?\s*:\s*(#[0-9a-f]{6}|#[0-9a-f]{3})(?![0-9a-f])', re.I)

def tono(c):
    """'tinta' (texto oscuro), 'tenue' (gris) o 'pastel' (fondo claro de color)."""
    if c.startswith('var'):
        return 'tinta' if '800' in c else 'tenue'
    c = c[1:] if len(c) == 7 else ''.join(x * 2 for x in c[1:])
    r, g, b = (int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))
    luz, sat = 0.2126 * r + 0.7152 * g + 0.0722 * b, max(r, g, b) - min(r, g, b)
    if luz > 0.75 and sat < 0.5:
        return 'pastel'
    if luz < 0.16 and b - g < 0.35:
        return 'tinta'
    if luz < 0.5 and sat < 0.25:
        return 'tenue'
    return ''

OMITE = ('.pjs-pill', 'idiomas', 'juniorAcc', 'acces-', '::', 'toggle', 'thumb', 'swatch', 'lienzo', 'canvas', 'preview', 'mini', 'iframe', '.bl', '@')
superficies, tinta, tenue, pasteles = [], [], [], []
for t in textos:
    t = re.sub(r'/\*.*?\*/', '', t, flags=re.S)
    # fuera las reglas dentro de medios de impresión o de tema
    t = re.sub(r'@media[^{]*(?:print|prefers-color-scheme)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}', '', t)
    for sel, cuerpo in re.findall(r'([^{}]+)\{([^{}]*)\}', t):
        for s in sel.split(','):
            s = s.strip()
            if not s or s.startswith(('@', ':root', 'html', 'from', 'to')) or s[0].isdigit() or any(o in s for o in OMITE):
                continue
            if BLANCO.search(cuerpo) and not re.search(r'btn|button|boton', s): superficies.append(s)
            claro, f = BLANCO.search(cuerpo), FONDO.search(cuerpo)
            m = TEXTO.search(cuerpo)
            if f and not claro and tono(f.group(1)) == 'pastel': pasteles.append(s)
            elif m and tono(m.group(1)) == 'tinta' and not f: tinta.append(s)
            elif m and tono(m.group(1)) == 'tenue': tenue.append(s)
pre = ':root:not([data-theme="light"]) '
def regla(sels, decl):
    sels = sorted(set(sels))
    return ''.join(pre + s + '{' + decl + '}\n' for s in sels)
bloque = (ini + '\n@media screen and (prefers-color-scheme:dark){\n'
          + pre + 'body{background:var(--bg);color:var(--ink)}\n'
          # variables propias de las hojas de Centros y Studio
          + ':root:not([data-theme="light"]),' + pre + 'body{--pjv-ink:var(--ink);--pjv-muted:var(--mute);--pjv-violet-deep:#DCCBFF;'
          + '--bg:#150F2E;--card:#211946;--ink:#F4F1FF;--mute:#BDB6E6;--muted:#BDB6E6;--line:#362C6B;--violet-soft:#2C2257;--violet-dark:#DCCBFF;--paper:var(--bg);--tink:var(--ink);--tmut:var(--mute);--pj-purple-light:#2C2257}\n'
          + regla(superficies, 'background-color:var(--card);color:var(--ink)')
          + regla(pasteles, 'color:#1D1744')
          + pre + '.st-btn:not(.st-btn-primario){background:var(--card);color:var(--ink)}\n'
          + regla(tinta, 'color:var(--ink)') + regla(tenue, 'color:var(--mute)') + '}\n' + fin + '\n')
marca = '/* ── 6' if '/* ── 6' in base else None
i = base.index(marca) if marca else len(base)
pj.write_text(base[:i] + bloque + base[i:], encoding='utf-8')
print(len(set(superficies)), 'superficies', len(set(tinta)), 'tinta', len(set(tenue)), 'tenue', len(set(pasteles)), 'pasteles')
