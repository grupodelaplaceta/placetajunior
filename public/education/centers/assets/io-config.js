/* Panel del centro: apartado «Placeta Junior IO» (perfiles, programas, juegos, actividades y páginas permitidas). */
(function () {
  'use strict';
  const APPS = { actividades: 'Actividades', juegos: 'Juegos', code: 'Code', misdiapos: 'Mis Diapos', escribir: 'Escribir', pintar: 'Pintar', calculadora: 'Calculadora', archivos: 'Mis archivos', navegador: 'Internet (solo las páginas de abajo)' };
  const nodo = (tag, props, hijos) => { const e = Object.assign(document.createElement(tag), props || {}); e.append(...(hijos || [])); return e; };
  const check = (grupo, valor, texto, marcado) => nodo('label', { className: 'check' }, [nodo('input', { type: 'checkbox', checked: marcado, value: valor, name: grupo }), ' ' + texto]);
  const selector = (nombre, texto, opciones, actual) => nodo('label', {}, [texto, nodo('select', { name: nombre }, opciones.map(([v, t]) => nodo('option', { value: v, textContent: t, selected: v === actual })))]);
  const caja = (titulo, hijos) => nodo('fieldset', {}, [nodo('legend', { textContent: titulo }), ...hijos]);
  let estado;

  // Lista con casillas que se carga aparte; mientras no llega, se conserva lo guardado
  function lista(titulo, grupo, previos, cargar) {
    const cuerpo = nodo('div', { className: 'io-lista' }, [nodo('p', { className: 'nota', textContent: 'Cargando…' })]);
    const control = { cargada: false, ocultos: () => (control.cargada ? [...new Set([...cuerpo.querySelectorAll('input:not(:checked)')].map((i) => i.value).concat(previos.filter((id) => !control.ids.has(id))))] : previos), ids: new Set() };
    cargar().then((items) => {
      if (!items.length) throw new Error('vacia');
      control.ids = new Set(items.map((x) => x.id));
      cuerpo.replaceChildren(...items.map((x) => check(grupo, x.id, x.nombre, !previos.includes(x.id))));
      control.cargada = true;
    }).catch(() => cuerpo.replaceChildren(nodo('p', { className: 'nota', textContent: 'No se ha podido cargar la lista. Se mantiene la selección guardada.' })));
    return { control, nodo: nodo('details', {}, [nodo('summary', { textContent: titulo }), cuerpo]) };
  }

  function montar(formulario, c, alumnos) {
    const io = c.io || { perfiles: 'local', etapaLocal: 'preguntar', grupos: {}, apps: {}, enlaces: [] };
    const grupos = [...new Set([...Object.keys(io.grupos || {}), ...(alumnos || []).map((a) => a.grupo).filter(Boolean)])].sort();
    const filasGrupos = nodo('div', {}, []);
    const filaGrupo = (g) => filasGrupos.append(selector('grupo:' + g, g, [['', 'Automática'], ['infantil', 'Infantil (solo juegos)'], ['primaria', 'Primaria (escritorio)']], io.grupos[g] || ''));
    grupos.forEach(filaGrupo);
    const nuevo = nodo('input', { maxLength: 30, placeholder: 'Ej. 1º A' });
    const anadir = nodo('button', { type: 'button', textContent: 'Añadir grupo', onclick: () => { const g = nuevo.value.trim().replace(/[<>@]/g, ''); if (g && !grupos.includes(g)) { grupos.push(g); filaGrupo(g); } nuevo.value = ''; } });
    const juegos = lista('Elegir juegos visibles', 'juego', Object.entries(c.juegos.estados || {}).filter(([, e]) => e !== 'visible').map(([id]) => id), () => fetch('/data/io-juegos.json').then((r) => r.json()));
    const actividades = lista('Elegir actividades visibles', 'actividad', c.actividades.ocultas || [], () => fetch('/api/junior/actividades?solo_publicas=1').then((r) => r.json()).then((d) => (d.actividades || []).map((a) => ({ id: String(a.id), nombre: String(a.titulo || a.title || a.nombre || a.id) })).filter((a) => a.id.length <= 64)));
    const enlaces = nodo('textarea', { name: 'enlaces', rows: 4, value: (io.enlaces || []).map((e) => `${e.nombre} | ${e.url}`).join('\n'), placeholder: 'Diccionario | https://dle.rae.es' });
    const bloque = nodo('div', { id: 'io-config' }, [
      nodo('h3', { textContent: 'Placeta Junior IO (ordenadores del centro)' }),
      caja('Cómo se entra', [
        selector('ioPerfiles', 'Perfiles', [['local', 'Un usuario local (sin nombres)'], ['grupo', 'Un perfil por grupo'], ['alumno', 'Un perfil por alumno (cuentas del apartado Alumnado)']], io.perfiles),
        selector('ioTrabajos', 'Dónde se guardan las presentaciones', [['equipo', 'Solo en cada ordenador'], ['centro', 'En el centro, para seguir desde cualquier equipo (perfiles por alumno)']], io.trabajos || 'equipo'),
        selector('ioDias', 'Sin conexión con el centro, el equipo se bloquea tras', [['3', '3 días'], ['7', '7 días'], ['15', '15 días'], ['30', '30 días'], ['90', '90 días']], String(io.diasSinConexion || 15)),
        selector('ioEtapa', 'Etapa del usuario local', [['preguntar', 'Elegir al entrar'], ['infantil', 'Infantil'], ['primaria', 'Primaria']], io.etapaLocal),
        selector('mayusculas', 'Letras', [['mixtas', 'Normales (Infantil en mayúsculas)'], ['mayusculas', 'Mayúsculas'], ['minusculas', 'Minúsculas']], c.interfaz.mayusculas),
        selector('ventanas', 'Ventanas en Primaria', [['maximizadas', 'A pantalla completa'], ['libres', 'Libres, para aprender a moverlas']], c.interfaz.ventanas)
      ]),
      caja('Etapa de cada grupo', [filasGrupos, nodo('div', { className: 'io-nuevo' }, [nuevo, anadir])]),
      caja('Programas del escritorio de Primaria', Object.entries(APPS).map(([k, t]) => check('app', k, t, (io.apps || {})[k] !== false))),
      caja('Contenidos', [juegos.nodo, actividades.nodo]),
      caja('Páginas permitidas en el navegador', [nodo('label', {}, ['Una por línea: nombre | dirección https', enlaces])])
    ]);
    formulario.insertBefore(bloque, formulario.querySelector('button[type="submit"]'));
    estado = { c, juegos: juegos.control, actividades: actividades.control };
  }

  // Devuelve las secciones de configuración que gestiona este apartado
  function leer(f) {
    const enlaces = f.enlaces.value.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.lastIndexOf('|'); return { nombre: l.slice(0, Math.max(0, i)).trim(), url: l.slice(i + 1).trim() }; });
    if (enlaces.some((e) => !e.nombre || !/^https:\/\//.test(e.url))) throw new Error('Revisa las páginas permitidas: «nombre | https://…», una por línea.');
    const grupos = Object.fromEntries([...f.querySelectorAll('select[name^="grupo:"]')].filter((s) => s.value).map((s) => [s.name.slice(6), s.value]));
    const apps = Object.fromEntries([...f.querySelectorAll('input[name="app"]')].map((i) => [i.value, i.checked]));
    const antes = estado.c.juegos.estados || {};
    return {
      io: { perfiles: f.ioPerfiles.value, trabajos: f.ioTrabajos.value, diasSinConexion: Number(f.ioDias.value), etapaLocal: f.ioEtapa.value, grupos, apps, enlaces },
      juegos: { defecto: estado.c.juegos.defecto, estados: Object.fromEntries(estado.juegos.ocultos().map((id) => [id, antes[id] && antes[id] !== 'visible' ? antes[id] : 'oculto'])) },
      actividades: { ocultas: estado.actividades.ocultos() },
      interfaz: { mayusculas: f.mayusculas.value, ventanas: f.ventanas.value }
    };
  }
  window.PJIOConfig = { montar, leer };
})();
