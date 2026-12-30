# Juegos de Infantil y modalidades de Primaria

## 1. Infantil (3-5 años) — `public/js/infantil/`

Los juegos nuevos viven en módulos propios y se registran en el motor de `index.html` mediante `window.PJINF`
(cada módulo es `function (api) {…}`; `api` expone los helpers del motor: `add`, `tr`, `D`, `S`, `sp`, `cv`, `dg`, `win`, `conf`, `sfx`, `tone`, `say`, `hintPath`, `env()` …).
Añadir un juego = una llamada a `add(categoria, 'Nom en català', 'sprite', e => {…}, fondoCSS, gesto)` y otra a `tr(...)` con las traducciones ES/EN y las instrucciones.

| Módulo | Categoría | Juegos |
|---|---|---|
| `trazos.js` | 8 · Traza y escribe | Segueix el camí · Ones i zigzags · Traça les vocals · Traça l'abecedari · Traça els números · Traça les minúscules · Uneix els punts · Laberint |
| `agarrar.js` | 9 · Agarra y desliza | Talla la fruita · Pesca peixos · Escombra les fulles · Ovelles al corral · Dóna menjar · Ombres · Ordena per mida · Ordena els números · Uneix amb una línia · Puzle lliscant · Completa el tren |
| `pensar.js` | 5 · Piensa y juega | Quina lletra comença? · El número que falta · Més o menys · Escolta i toca · Quin és diferent? |
| `pensar.js` | 6 · Más diversión | Munta el robot · Cuina la pizza |
| `sprites.js` | — | 14 sprites nuevos (fruta, comida, oveja, ratón, pato, robot, lápiz…) |

**Motor de trazado** (`trazos.js › tracer`): cada trazo debe empezar en su punto y seguirse **en orden y dirección** (como en grafomotricidad real),
con tolerancia que se estrecha y guía que se desvanece en las pasadas siguientes. La tipografía de trazos (`F`) cubre A-Z, 0-9 y las minúsculas más comunes; para añadir un carácter basta definir sus polilíneas en una caja 60×100.

**Pista animada** nueva (`gesto = 'trace'`): la manita recorre el trazo actual cuando el niño se para.

### Miniaturas
`public/img/juegos/*.webp` (480×270, capturas reales de cada juego) + `public/js/juegos-miniaturas.js` (`window.PJ_GIMG`, clave = nombre catalán; `col` y `puz` para los grupos).
Para regenerarlas tras cambiar un juego: `python3 tools/generar-miniaturas.py "Nom del joc"` (o sin argumentos para todas).

## 2. Modalidades clásicas de Primaria (6-12 años) — `public/js/actividades/primaria-clasica.js`

Once tipos de bloque clásicos, 100 % declarativos (JSON dentro de `datos`, también aceptados en el nivel superior del bloque). Cada reto es una pantalla con su estado en `kpEstado`, suma `kpScore.verdes/rojos` y usa el mismo `mostrarFeedback` que el test. Si faltan datos hay un ejemplo por defecto.

| `tipo` | Qué trabaja | `datos` |
|---|---|---|
| `reloj` | Hora analógica | `modo:"poner"\|"leer"`, `ejercicios:[{hora:"HH:MM", modo?}]` |
| `recta_numerica` | Ubicar números | `min`, `max`, `paso`, `valores:[…]` |
| `grafico` | Lectura de datos | `datos:[{etiqueta,valor,color?}]`, `tipo_grafico:"barras"\|"pictograma"`, `preguntas?:[{pregunta,opciones,correcta}]` (si faltan, se generan) |
| `balanza` | Igualdad / álgebra | `ejercicios:[{izq:[…], der:[…], pesas:[…], ecuacion?}]` |
| `ahorcado` | Vocabulario, ortografía | `intentos`, `palabras:[{palabra,pista}]` |
| `anagrama` | Ortografía | `palabras:[{palabra,pista}]` |
| `patrones` | Series y lógica | `secuencias:[{serie:[… "?" …], opciones, correcta}]` |
| `simetria` | Geometría | `ejercicios:[{ancho(2-6), alto(2-9), celdas:[[x,y]]}]` (mitad izquierda) |
| `silabas` | Lengua | `palabras:[{palabra, silabas:[…]}]` |
| `vf_rapido` | Cualquier materia | `segundos`, `afirmaciones:[{texto, verdadero, explicacion?}]` |
| `ruleta_preguntas` | Cualquier materia | `preguntas:[{categoria, pregunta, opciones, correcta}]` |

Integración:
- **Reproductor** (`player.js`): rama en `abrirJuego`, `renderPantalla`, etiqueta y texto accesible. Script cargado en `jugar.html` y `preview.html`.
- **DevAI** (`devai.html`): ejemplos y reglas en el prompt + sección «Retos de Primaria» con plantillas que abren el reproductor real.
- **Studio docente** (`/crear-actividad`, `public/education/studio/index.html` y `public/education/studio/studio.js`): paleta y edición visual de los ejercicios; las modalidades no requieren editar JSON.
- **PDF/fichas** (`app.js › fichaPrimariaPdf`): versión imprimible de cada tipo.
- **Modalidades** (`modalidades.js`): añadidos a la lista de la etapa `primaria`.

## 3. Modalidades nuevas de Primaria — `public/js/actividades/`

Estas modalidades están implementadas en el repositorio principal; no dependen de la carpeta de origen `primaria-nueva`. Se configuran desde el Studio de docentes y centros en `/crear-actividad`.

| `tipo` | Qué trabaja | Datos principales |
|---|---|---|
| `geometria` | Figuras, propiedades y medida del área o perímetro | `modo:"medir"`, `medida:"area"\|"perimetro"\|"mixto"`, ejercicios opcionales `{ancho,alto,medida}` |
| `dinero` | Monedas, pagos y cambio | `modo`, `cantidad`, `nivel` |
| `vertical` | Sumas y restas en vertical | `operacion`, `ejercicios:[{a,b,op}]`, `cantidad`, `nivel` |
| `abaco` | Representación y lectura de números | `modo`, `columnas`, `cantidad` |
| `calculo_mental` | Operaciones y cálculo mental | `ejercicios:[{enunciado,respuesta}]`, `cantidad`, `nivel` |
| `horas` | Leer, poner y calcular horas con reloj analógico, digital o ambos | `modo`, `reloj:"analogico"\|"digital"\|"ambos"`, ejercicios `{hora,duracion?}` o `{inicio,fin}` |
| `dados` | Sumas, restas y multiplicaciones representadas con dados | `operacion`, `dados:2..4`, ejercicios `{caras:[…],operacion}` |
| `tesoro` | Orientación y programación de recorridos | `modo:"pista"\|"programar"\|"dibujar"`, `cantidad`, `nivel` |
| `simetria_dibujo` | Completar figuras simétricas | `eje`, `cantidad`, `nivel` |
| `patron_visual` | Patrones de formas, colores o números | `modo`, `cantidad`, `nivel` |
| `batalla` | Operaciones en un tablero de batalla naval | `nivel` |
| `tangram` | Reconocimiento y composición de piezas | `modo`, `estilo`, `cantidad` |

El Studio ofrece controles visuales para los ajustes y los ejercicios de las modalidades. En el reloj, las horas se introducen en formato de 24 horas (`16:30`) y el docente elige la representación analógica, digital o combinada. La medición geométrica muestra rectángulos cuadriculados con dimensiones en centímetros. El tipo de dados admite retos con caras propias y las monedas/billetes de euros se dibujan con recursos SVG locales. El mapa del tesoro permite seleccionar casillas, usar flechas o trazar la ruta arrastrando con ratón o pantalla táctil.

Para añadir una modalidad nueva, sigue la guía de [`public/js/actividades/README.md`](../../public/js/actividades/README.md), registra tipo y opciones en el Studio, añade traducciones y actualización de catálogo/DevAI/PDF/offline, y comprueba reproducción, vista previa y publicación con pruebas.

## 4. Tipos de los cuadernos BotXifra — `public/js/actividades/juegos-lc.js`

| `tipo` | Qué trabaja | `ejercicios` |
|---|---|---|
| `bx_bucle` | Bucles | `{pregunta, cols, filas, inicio:[c,f], meta:[c,f], bloques:[["R",3],["U",2]]}`: flechas y veces que se repiten |
| `bx_binario` | Código binario | `{pregunta, numero, bits}` |
| `bx_cifra` | Mensajes cifrados | `{pregunta, clave:[["▲","S"],…], mensaje:["▲",…]}` |
| `bx_puertas` | Lógica | `{pregunta, puerta:"Y"\|"O"\|"NO"\|"YNO"\|"XO"}` |

Los ejercicios están en `public/js/pj-demos-botxifra.js` (B28–B47), se agrupan en actividades en `public/js/pj-junior.js` y se enlazan con cada cuaderno en `public/js/pj-biblioteca.js` (tipo `preparada`). Después: `node tools/catalogo-preparadas.cjs`, `python3 tools/miniaturas-preparadas.py <slug>`, `lib/seo/paginas.json` y `npm test`.
