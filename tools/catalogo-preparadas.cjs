// Listas ligeras para la app: actividades preparadas y niveles de Code. node tools/catalogo-preparadas.cjs
const fs = require('fs');
const path = require('path');
const lista = require('../public/js/pj-junior.js').todas().map((a) => ({
  id: a.id, titulo: a.titulo, categoria: a.categoria, edad_recomendada: a.edad_recomendada,
  miniatura_url: '/img/actividades/' + a.id + '.webp?v=1',
  traducciones: Object.fromEntries(Object.entries(a.traducciones).map(([l, t]) => [l, { titulo: t.titulo }]))
}));
const json = JSON.stringify({ actividades: lista }, null, 1) + '\n';
// Los niveles van en su propio archivo: las versiones de la app anteriores a la 26.12.6 no saben abrirlos
const C = require('../public/code/camino-niveles.js');
const niveles = C.NIVELES.map((n) => {
  const edad = C.mundo(n.mundo).edad;
  return {
    id: 'pjw-' + n.id, mundo: n.mundo, titulo: n.nombre[0], categoria: 'Pensamiento computacional', edad_recomendada: edad + '-' + (edad + 4),
    miniatura_url: C.portada(n), url: C.url(n), traducciones: { ca: { titulo: n.nombre[1] }, eu: { titulo: n.nombre[2] }, en: { titulo: n.nombre[3] } }
  };
});
// Para la pantalla de Code de la app: los mundos con su edad y los retos de Secundaria, que no salen en el catálogo de Primaria
const MAYORES = {
  'WEB-101': ['Un botó que respon', 'Erantzuten duen botoia', 'A button that answers'], 'WEB-102': ['La meva fitxa de personatge', 'Nire pertsonaiaren fitxa', 'My character card'],
  'WEB-103': ['Avaluació: portada endreçada', 'Ebaluazioa: azal ordenatua', 'Test: a tidy front page'], 'WEB-104': ['Comptador de clics', 'Klik-kontagailua', 'Click counter'],
  'WEB-105': ['Saludador', 'Agurtzailea', 'Greeter'], 'WEB-106': ['Portada amb estil', 'Estilodun azala', 'A stylish front page'], 'WEB-107': ['Dau màgic', 'Dado magikoa', 'Magic dice'],
  'WEB-108': ['Semàfor automàtic', 'Semaforo automatikoa', 'Automatic traffic light'], 'WEB-109': ['Avaluació: mini qüestionari', 'Ebaluazioa: galdetegi txikia', 'Test: mini quiz'],
  'WEB-110': ['Calculadora de la compra', 'Erosketen kalkulagailua', 'Shopping calculator'], 'WEB-111': ['Endevina el número', 'Asmatu zenbakia', 'Guess the number'],
  'WEB-112': ['Compte enrere', 'Atzerako kontaketa', 'Countdown'], 'WEB-113': ['Pedra, paper o tisores', 'Harria, papera ala guraizeak', 'Rock, paper, scissors'],
  'WEB-114': ['Taula de multiplicar', 'Biderketa-taula', 'Times table'], 'WEB-115': ['Avaluació: marcador del partit', 'Ebaluazioa: partidaren markagailua', 'Test: match scoreboard']
};
const enIdiomas = (x) => x && { ca: { titulo: x[0] }, eu: { titulo: x[1] }, en: { titulo: x[2] } };
const mayores = require('../public/code/retos-base.js').BASE.filter((r) => !C.get(r.codigo)).map((r) => (
  { id: 'pjw-' + r.codigo, mundo: 'mayores', titulo: r.nombre, edad_recomendada: '12-16', traducciones: enIdiomas(MAYORES[r.codigo]) || {} }));
const mundos = C.MUNDOS.map((m) => ({ id: m.id, color: m.color, edad: m.edad + '+', titulo: m.nombre[0], traducciones: enIdiomas(m.nombre.slice(1)) }))
  .concat({ id: 'mayores', color: '#0E7490', edad: '12-16', titulo: 'Para Secundaria (ESO)', traducciones: enIdiomas(['Per a Secundària (ESO)', 'Bigarren Hezkuntzarako (DBH)', 'For secondary school']) });
const code = JSON.stringify({ mundos, actividades: niveles, mayores }, null, 1) + '\n';
const escribir = (f, x) => fs.writeFileSync(path.join(__dirname, '..', 'public', 'data', f), x);
if (require.main === module) { escribir('actividades-preparadas.json', json); escribir('niveles-code.json', code); }
module.exports = { json, code };
