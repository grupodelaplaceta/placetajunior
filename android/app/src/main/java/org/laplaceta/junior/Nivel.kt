package org.laplaceta.junior

/*
 * El nivel de quien juega: etapa (Infantil o Primaria) y edad. Solo ordena lo que se recomienda:
 * no esconde nada, y se queda en el dispositivo.
 */

const val INFANTIL = "infantil"
const val PRIMARIA = "primaria"

val EDADES = mapOf(INFANTIL to (3..5).toList(), PRIMARIA to (6..12).toList())

private val CIFRAS = Regex("\\d+")

/** Cuanto menor, más a su medida: dentro de la franja (mejor si es estrecha), sin edad, o fuera. */
fun encaje(franja: String, edad: Int): Int {
    if (edad <= 0) return 0
    val cifras = CIFRAS.findAll(franja).map { it.value.toInt() }.toList()
    if (cifras.isEmpty()) return 100
    val desde = cifras[0]
    val hasta = cifras.getOrNull(1) ?: 99
    return when {
        edad < desde -> 200 + desde - edad
        edad > hasta -> 200 + edad - hasta
        else -> minOf(hasta - desde, 20)
    }
}

/** Los primeros, los de su edad; el resto conserva su orden. */
fun paraSuEdad(lista: List<Actividad>, edad: Int): List<Actividad> = lista.sortedBy { encaje(it.edad, edad) }

/** La edad de cada grupo de juegos de infantil, en el orden de GRUPOS. La web usa la misma lista (juegos-ids.js). */
val EDAD_GRUPO = listOf("3-5", "3-5", "3-5", "4-5", "4-5", "5+", "4-5", "5+", "5+", "4-5")

/** Qué grupos de juegos de infantil van antes según los años. */
fun gruposPara(edad: Int): List<Int> = when (edad) {
    3 -> listOf(0, 1, 2)
    4 -> listOf(3, 9, 4, 6)
    else -> listOf(8, 5, 7)
}

/** Un puñado de juegos de infantil, alternando tipos para que haya de todo. */
fun juegosParaEdad(juegos: List<JuegoInfantil>, edad: Int, cuantos: Int = 12): List<JuegoInfantil> {
    val porGrupo = gruposPara(edad).map { g -> juegos.filter { it.grupo == g } }
    return (0 until cuantos).flatMap { i -> porGrupo.mapNotNull { it.getOrNull(i) } }.take(cuantos)
}
