// Detecta (y con --aplicar borra) reglas CSS cuyas clases no aparecen en HTML/JS. Requiere postcss (npm i --no-save postcss).
// Uso: node tools/css-muerto.cjs . [--aplicar]  — verificar siempre con capturas antes de subir.
// Quita reglas cuyos selectores usan todos alguna clase que no aparece en HTML/JS (ni como prefijo dinámico).
const fs=require('fs'),path=require('path'),postcss=require('postcss');
const ROOT=process.argv[2], APPLY=process.argv[3]==='--aplicar';
const files=[];(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())w(p);else files.push(p)}})(ROOT+'/public');
const extra=[];['lib','api'].forEach(d=>(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())w(p);else if(/\.(js|cjs|json)$/.test(p))extra.push(p)}})(ROOT+'/'+d));
const src=extra.map(f=>fs.readFileSync(f,'utf8')).join('\n')+files.filter(f=>/\.(html|js|json)$/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('\n');
const tokens=new Set(src.match(/[A-Za-z_][\w-]*/g));
const prefijos=new Set((src.match(/['"`][A-Za-z_][\w-]*-['"`]/g)||[]).map(s=>s.slice(1,-1)));
// prefijos escritos como 'cat-' + x  o  `sf-cols-${n}`
(src.match(/[A-Za-z_][\w-]*-\$\{/g)||[]).forEach(s=>prefijos.add(s.slice(0,-2)));
(src.match(/[A-Za-z_][\w-]*-['"`]\s*\+/g)||[]).forEach(s=>prefijos.add(s.replace(/['"`]\s*\+$/,'')));
const NO_TOCAR=/pj-system|pj-pulido|accesibilidad|tools\.css|devai-skin/;
const vivo=c=>{if(tokens.has(c))return true;for(const p of prefijos)if(c.startsWith(p))return true;
  // clases de una letra+número (v100, f3, w4) o nombres de animales: se generan, no tocar
  if(/^[a-z]{1,2}\d+$/.test(c))return true;return false};
let total=0;const informe=[];
for(const f of files.filter(f=>f.endsWith('.css')&&!/bundle|leaflet/.test(f)&&!NO_TOCAR.test(f))){
  const css=fs.readFileSync(f,'utf8');const root=postcss.parse(css);let n=0;
  root.walkRules(r=>{
    if(r.parent&&r.parent.type==='atrule'&&/keyframes/i.test(r.parent.name))return;
    const sels=r.selectors;
    const muerto=s=>{const cs=(s.replace(/:not\([^)]*\)/g,'').replace(/\[[^\]]*\]/g,'').match(/\.[A-Za-z_][\w-]*/g)||[]).map(x=>x.slice(1));return cs.some(c=>!vivo(c))};
    if(sels.every(muerto)){n++;r.remove();}
    else if(sels.some(muerto)){r.selectors=sels.filter(s=>!muerto(s));n++;}
  });
  root.walkAtRules(a=>{if(/media|supports/.test(a.name)&&(!a.nodes||!a.nodes.length))a.remove()});
  if(n){total+=n;informe.push(f+' '+n);if(APPLY)fs.writeFileSync(f,root.toString())}
}
console.log(informe.join('\n'));console.log('total',total);
