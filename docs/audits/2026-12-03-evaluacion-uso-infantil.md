# Evaluación de uso por niñas y niños de 6 a 15 años (heurística)

Fecha: 2026-12-03 · Alcance: Code (editor de retos) y portada · **Método: revisión experta y medidas automáticas. No se probó con niñas ni niños reales; este documento no lo sustituye.**

## Qué se midió
- Legibilidad de los 22 retos oficiales (índice Fernández-Huerta) y longitud de frase máxima.
- Tamaño de los objetivos táctiles en 390×844 px.
- Orientación en el editor: qué bloque toca y dónde se pone, comprobado recorriendo los 22 retos con un script.

## Resultados por edad
| Tramo | Retos (etapa) | Lectura | Riesgo principal | Estado |
|---|---|---|---|---|
| 6 a 8 años | WEB-001 a 007 (`kids`) | Fácil (índice 70 a 95); frases de 8 a 17 palabras | Leen despacio; un objetivo de 25 a 32 palabras es largo | Misión actual con icono y bloque señalado; falta voz o lectura en alto |
| 9 a 11 años | WEB-101 a 106 | Fácil (índice 61 a 94); frases de 11 a 17 palabras | No saben dónde va un bloque (dentro de «Al pulsar», «Botón») | Corregido: la ayuda marca antes el bloque contenedor |
| 12 a 15 años | WEB-107 a 115 | Fácil (índice 78 a 103); objetivos de hasta 46 palabras | Instrucciones largas con nombres de bloques | Se acortaron las frases de WEB-114 y WEB-115; el resto, pendiente |

## Medidas de interfaz (móvil)
- Objetivos táctiles menores de 40 px: de 47 a 1 en la portada, de 22 a 2 en `/privacidad`, `/code` sin cambios (14), porque su portada no se toca.
- Ayuda de bloques: señala un bloque en 17 de los 22 retos; en WEB-103, 109 y 115 la misión no nombra bloques y no señala ninguno.

## Lo que no se puede concluir sin niñas y niños
Si entienden «misión», «bloque» y «Ver paso a paso»; cuánto tardan en la primera página; si arrastran o prefieren tocar; si los 6 a 8 años leen sin ayuda.

## Prueba propuesta (30 min por sesión)
1. 5 niñas y niños por tramo (6 a 8, 9 a 11, 12 a 15), sin explicar nada antes.
2. Tarea: completar WEB-001 en un móvil y en una tableta. Anotar: tiempo hasta el primer bloque, errores, dónde miran y qué preguntan.
3. Medidas: porcentaje que termina sin ayuda, toques fallidos y misiones completadas.
4. Sin recoger nombre, correo ni IP: apuntar solo edad, dispositivo y observaciones (AGENTS.md).
