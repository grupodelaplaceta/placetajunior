"""Portadas 16:9 de los niveles del camino de Code (public/img/code/<nivel>.webp).
Uso: python3 tools/miniaturas-code.py [nivel…]   (sin niveles, todas; necesita Playwright y Pillow)
El tablero y los bloques son los mismos del juego (camino-niveles.js y candela.js)."""
import io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parent.parent
P = R / 'public'
OUT = P / 'img/code'
CSS = '''@font-face{font-family:"Fredoka One";src:url(/fonts/fredoka_one.woff2)}*{margin:0;box-sizing:border-box}
body{width:1200px;height:675px;overflow:hidden;position:relative;font-family:"Fredoka One",sans-serif;color:#1D1744}
.c1,.c2{position:absolute;border-radius:50%}.c1{left:-160px;top:-220px;width:620px;height:620px;background:rgba(255,255,255,.12)}.c2{right:-180px;bottom:-280px;width:720px;height:720px;background:rgba(29,23,68,.16)}
.franja{position:absolute;left:0;bottom:0;width:100%;height:16px;display:flex}.franja i{flex:1}
.tab{position:absolute;left:50px;top:45px;width:1100px;height:410px}.tab svg{width:100%;height:100%}
.orden{position:absolute;left:0;right:0;top:482px;height:140px;display:flex;justify-content:center;align-items:center;gap:18px}
.b{height:128px;min-width:128px;padding:14px;border-radius:30px;color:#fff;display:grid;place-items:center;border:6px solid #fff;box-shadow:0 12px 0 rgba(29,23,68,.2)}.b .cm-flecha{width:86px;height:86px}.b .cm-picto{width:180px;height:100px;background:#fff;border-radius:18px;display:block}
.n{height:128px;padding:0 30px;border-radius:30px;background:#FFF3C4;font-size:80px;display:grid;place-items:center;box-shadow:0 12px 0 rgba(29,23,68,.2)}
.web{position:absolute;left:70px;top:60px;width:680px;height:530px;border-radius:34px;overflow:hidden;box-shadow:0 16px 0 rgba(29,23,68,.2)}.barra{height:58px;background:#1D1744;display:flex;gap:14px;align-items:center;padding-left:28px}.barra i{width:20px;height:20px;border-radius:50%}
.pag{height:472px;padding:30px 40px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px}.pag h1{font-weight:400;font-size:62px;line-height:1}.pag img{height:220px}.fila{display:flex;align-items:center;gap:26px;font-size:80px}.lin{display:block;height:20px;border-radius:10px;background:#8F87B5}.btn{position:relative;height:96px;padding:0 54px;border-radius:48px;background:#6D28D9;color:#fff;font-size:46px;display:grid;place-items:center}.btn img{position:absolute;right:-46px;bottom:-66px;height:130px}
.lado{position:absolute;left:800px;top:90px;width:330px;display:flex;flex-direction:column;gap:30px}.lado .b{width:100%;height:210px;min-width:0}.lado .b .cm-picto{width:280px;height:168px}.cand{position:absolute;right:60px;bottom:30px;width:230px}'''
JS = '''(n)=>{const C=PJCamino,M=C.mundo(n.mundo),N=C.get(n.id),t=x=>x[0];
const COL={R:'#1F6FE0',L:'#0B7A52',U:'#6D28D9',D:'#C2410C',J:'#B4236B',titulo:'#1F6FE0',imagen:'#0B7A52',fondo:'#B4236B',parrafo:'#0E7490',boton:'#C2410C',mostrar_mensaje:'#6D28D9',sonido:'#8A5A00',animar:'#1F6FE0',cambiar_imagen:'#0B7A52',cambiar_texto:'#0E7490'};
const b=k=>`<div class="b" style="background:${COL[k]}">${C.picto(k)}</div>`,im=k=>`<img src="/img/dibujos/${k}.svg">`,lin=w=>`<i class="lin" style="width:${w}px"></i>`,btn=x=>`<div class="btn">${x}${im('dedo')}</div>`;
const FL='<svg width="90" height="70" viewBox="0 0 90 70"><path d="M8 35h64M48 10l26 25-26 25" fill="none" stroke="#FF8A00" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>';let h='';
if(!N.pagina){const piezas=N.bloques.map(b).join(''),q='<div class="n">?</div>'; // sin enseñar la solución
const orden=N.mundo==='fallo'?N.previo[0].map(b).join('')+'<div class="n" style="background:#F0485F;color:#fff">?</div>':N.mundo==='si'?'<div class="n"><img src="/img/dibujos/piedra.svg" style="height:100px"></div>'+q+piezas:N.mundo==='repite'?'<div class="n">? ×</div>'+piezas:piezas;
h=`<div class="tab">${C.tablero(Object.assign({},N),PJCandela,M.color)}</div><div class="orden">${orden}</div>`;}
else{const V={
'WEB-002':['#BFE3FF','<h1 style="font-size:110px">Aa</h1>'+im('sol'),['titulo','imagen']],
'WEB-001':['#C9F2C7',im('gato')+lin(420)+lin(300),['imagen','parrafo']],
'WEB-003':['#FFC2D1','<div class="fila">'+im('corazon')+im('regalo')+'</div>'+lin(400),['imagen','fondo']],
'WEB-004':['#FFE9A8',im('campana')+btn('?'),['mostrar_mensaje','sonido']],
'WEB-005':['#D7C2FF','<div style="transform:rotate(-12deg)">'+im('perro')+'</div>'+btn('↑↓'),['boton','animar']],
'WEB-006':['#FFD0B0','<div class="fila">'+im('rana')+FL+im('unicornio')+'</div>'+btn('✦'),['boton','cambiar_imagen']],
'WEB-007':['#BFE3FF','<div class="fila">'+im('robot')+FL+im('cohete')+'</div>'+lin(440)+lin(320),['cambiar_texto','cambiar_imagen']],
'crear':['#FFE9A8','<div class="fila">'+im('dragon')+im('castillo')+'</div>'+btn('★'),null]}[N.id];
h=`<div class="web"><div class="barra"><i style="background:#F0485F"></i><i style="background:#FFC400"></i><i style="background:#12C894"></i></div><div class="pag" style="background:${V[0]}">${V[1]}</div></div>`+(V[2]?`<div class="lado">${V[2].map(b).join('')}</div>`:`<div style="position:absolute;left:800px;top:90px;width:340px">${PJCandela.retrato('x')}</div>`);}
document.body.style.background=M.color;document.body.innerHTML='<div class="c1"></div><div class="c2"></div>'+h+'<div class="franja">'+['#F04F6E','#FF8A00','#FFC400','#12C894','#2F7BFF','#7C3AED'].map(c=>`<i style="background:${c}"></i>`).join('')+'</div>';
const c=document.querySelector('[data-candela]');if(c)c.style.transform=`translate(${N.ini[0]*100+50}px,${N.ini[1]*100+50}px)`;}'''

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    TIPOS = {'.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.js': 'text/javascript'}
    def servir(r):
        f = P / r.request.url.split('//', 1)[1].split('/', 1)[1]
        if f.is_file(): r.fulfill(body=f.read_bytes(), content_type=TIPOS.get(f.suffix, 'application/octet-stream'))
        else: r.fulfill(body=f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><script src="/code/candela.js"></script><script src="/code/camino-niveles.js"></script><body>', content_type='text/html; charset=utf-8')
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 675}); pg.route('**/*', servir); pg.goto('http://portadas.local/x')
        for n in pg.evaluate('PJCamino.NIVELES.map(n=>({id:n.id,mundo:n.mundo}))'):
            if sys.argv[1:] and n['id'] not in sys.argv[1:]: continue
            pg.evaluate(JS, n); pg.evaluate('document.fonts.ready.then(()=>1)'); pg.wait_for_timeout(250)
            Image.open(io.BytesIO(pg.screenshot())).convert('RGB').resize((960, 540), Image.LANCZOS).save(OUT / (n['id'].lower() + '.webp'), quality=86, method=6)
        b.close()

main()
