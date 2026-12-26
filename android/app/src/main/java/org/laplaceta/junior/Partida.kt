package org.laplaceta.junior

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import org.json.JSONArray
import org.json.JSONObject
import kotlin.random.Random

/** Una actividad convertida en pantallas, como hace el reproductor de la web. */
class Partida(val id: String, val titulo: String, val color: Color, val retos: List<Reto>) {
    val juez = Juez()
    var indice by mutableStateOf(0)

    fun seguir() {
        juez.aviso = null
        Sonido.efecto("pop")
        indice++
    }
}

/** Los bloques en orden, con una portada al empezar cada unidad siguiente. */
private fun bloquesDe(contenido: JSONObject): List<JSONObject> {
    val niveles = contenido.optJSONArray("niveles") ?: contenido.optJSONArray("diapositivas")
    if (niveles == null || niveles.length() == 0) return contenido.optJSONArray("bloques").objetos()
    return niveles.objetos().sortedBy { it.optInt("orden") }.flatMapIndexed { i, nivel ->
        var dentro = nivel.optJSONObject("contenido")
        if (dentro == null) dentro = runCatching { JSONObject(nivel.optString("contenido")) }.getOrNull() ?: nivel
        val bloques = dentro.optJSONArray("bloques")?.objetos() ?: listOfNotNull(dentro.takeIf { it.has("tipo") })
        val inicio = JSONObject().put("tipo", "unidad").put("numero", i + 1).put("titulo", nivel.texto("titulo")).put("descripcion", nivel.texto("descripcion"))
        (if (i > 0) listOf(inicio) else emptyList()) + bloques
    }
}

private fun cifras(correcta: Int, saltos: List<Int> = listOf(1, -1, 2, -2, 10, -10)): Pair<List<String>, Int> {
    val valores = linkedSetOf(correcta)
    for (s in saltos.shuffled()) if (valores.size < 3 && correcta + s >= 0) valores.add(correcta + s)
    var n = 1
    while (valores.size < 3) valores.add(correcta + 2 + n++)
    val lista = valores.shuffled()
    return lista.map { "$it" } to lista.indexOf(correcta)
}

private fun test(rotulo: String, p: JSONObject, imagen: String, reintentar: Boolean = false): Reto? {
    val opciones = p.optJSONArray("opciones").textos()
    if (opciones.isEmpty()) return null
    val correcta = p.opt("correcta").let { c -> (c as? Number)?.toInt() ?: opciones.indexOf(c?.toString()).coerceAtLeast(0) }
    // Alguna pregunta trae una respuesta repetida: se enseña una sola vez
    val unicas = opciones.distinct()
    val buena = unicas.indexOf(opciones.getOrElse(correcta) { opciones[0] })
    return Eleccion(rotulo, p.texto("pregunta", "enunciado"), unicas, buena, imagenDe(p).ifEmpty { imagen }, reintentar)
}

private fun calculos(b: JSONObject, d: JSONObject): List<Reto> {
    val sumas = d.optJSONArray("sumas").objetos()
    val escribir = d.optString("modo") == "escribir" || d.optBoolean("vertical")
    val segundos = if (escribir) 0 else d.optInt("segundos", b.optInt("segundos"))
    return sumas.mapIndexed { i, s ->
        val a = s.optInt("a")
        val c = s.optInt("b")
        val op = normalizarOperacion(s.optString("op").ifEmpty { d.optString("operacion") })
        val resultado = when (op) { "-" -> a - c; "×" -> a * c; "÷" -> if (c != 0) a / c else 0; else -> a + c }
        val rotulo = tr("Cálculo %s de %s", i + 1, sumas.size)
        val pregunta = "$a $op $c = ?"
        if (escribir) Escribir(rotulo, pregunta, "$resultado", numerico = true)
        else cifras(resultado).let { (ops, bien) -> Eleccion(rotulo, pregunta, ops, bien, segundos = segundos) }
    }
}

private fun normalizarOperacion(op: String) = when (op.lowercase()) {
    "resta", "-", "−" -> "-"
    "multiplicacion", "×", "x", "*" -> "×"
    "division", "÷", "/" -> "÷"
    else -> "+"
}

private fun clasificar(d: JSONObject): List<Reto> {
    val elementos = d.optJSONArray("elementos") ?: d.optJSONArray("palabras") ?: d.optJSONArray("items") ?: JSONArray()
    val pares = (0 until elementos.length()).mapNotNull { i ->
        val o = elementos.optJSONObject(i)
        val (texto, categoria) = if (o != null) o.texto("texto", "palabra", "nombre") to o.texto("categoria", "categoriaCorrecta", "respuesta")
        else elementos.optString(i).split('|').let { it[0] to it.getOrElse(1) { "" } }
        (texto to categoria).takeIf { texto.isNotBlank() && categoria.isNotBlank() }
    }
    val categorias = d.optJSONArray("categorias").textos().ifEmpty { pares.map { it.second }.distinct() }
    return pares.mapIndexed { i, (texto, categoria) ->
        val bien = categorias.indexOfFirst { normal(it) == normal(categoria) }.coerceAtLeast(0)
        Eleccion(tr("Clasifica %s de %s", i + 1, pares.size), texto, categorias, bien, reintentar = true)
    }
}

/** Devuelve las pantallas de un bloque, o null si es un tipo que la app todavía no sabe jugar. */
private fun retosDe(b: JSONObject): List<Reto>? {
    val d = JSONObject(b.toString()).also { junto ->
        b.optJSONObject("datos")?.let { datos -> datos.keys().forEach { junto.put(it, datos.get(it)) } }
    }
    val tipo = b.optString("tipo")
    val titulo = b.texto("titulo")
    val imagen = imagenDe(d)
    val instrucciones = d.texto("instrucciones", "descripcion")
    return when (tipo) {
        "unidad" -> listOf(Unidad(b.optInt("numero"), titulo, b.texto("descripcion")))
        "texto" -> listOf(Lectura(titulo, d.texto("contenido", "texto"), imagen))
        "test" -> d.optJSONArray("preguntas").objetos().let { ps -> ps.mapIndexedNotNull { i, p -> test(tr("Pregunta %s de %s", i + 1, ps.size), p, imagen) } }
        "relacionar" -> {
            val pares = d.optJSONArray("pares").objetos()
            if (d.optString("modo") == "escribir") pares.map { p ->
                Escribir("Escribe la palabra", p.texto("izq"), p.texto("der"), imagen = p.texto("izq_imagen_url", "izq_img", "izqImg").takeIf { it.startsWith("https://") }.orEmpty())
            } else listOf(Emparejar(pares.map { it.texto("izq") to it.texto("der") }, pares.map { it.texto("izq_imagen_url", "izq_img", "izqImg") }, imagen))
        }
        "completar" -> d.optJSONArray("frases").objetos().map { f ->
            val opciones = f.optJSONArray("opciones").textos()
            val frase = f.texto("texto").replace(Regex("_{2,}"), "_____")
            if (d.optString("modo") == "opciones" && opciones.isNotEmpty()) {
                val todas = (listOf(f.texto("respuesta")) + opciones).filter { it.isNotBlank() }.distinct()
                Eleccion("Completa la frase", frase, todas, 0, imagen, reintentar = true)
            } else Escribir("Completa la frase", frase, f.texto("respuesta"), imagen = imagen)
        }
        "ordenar" -> listOf(Ordenar("Ordena los pasos", titulo, d.optJSONArray("items").textos(), imagen, enFila = false))
        "construir_frase" -> listOf(Ordenar("Forma la frase", titulo, d.texto("respuesta").split(' ').filter { it.isNotBlank() }, imagen, enFila = true))
        "sopa_letras" -> listOf(Sopa(d.optJSONArray("palabras").textos(), d.optInt("tamano", 10), d.optJSONArray("pistas").textos(), imagen))
        "calculo_mental" -> calculos(b, d)
        "clasificar_palabras" -> clasificar(d)
        "cazador_errores" -> listOf(Cazador(d.texto("texto"), d.optJSONArray("errores").objetos().map { it.texto("incorrecto") to it.texto("correcto") }))
        "lectura_interactiva" -> listOf(Historia(d.optJSONArray("escenas").objetos()))
        // El formato de problemas está retirado en la web: tampoco sale aquí
        "problemas" -> emptyList()
        "escape_room" -> d.optJSONArray("pruebas").objetos().let { ps -> ps.mapIndexedNotNull { i, p -> test(tr("Prueba %s de %s", i + 1, ps.size), p, "", reintentar = true) } }
        "detective", "detective_matematico" -> listOfNotNull(test("Detective", JSONObject().put("pregunta", (listOf(d.texto("historia")) + d.optJSONArray("pistas").textos()).joinToString("\n")).put("opciones", d.optJSONArray("opciones")).put("correcta", d.opt("correcta")), imagen))
        "numero_misterioso" -> {
            val secreto = d.optInt("numeroSecreto")
            val opciones = d.optJSONArray("opciones").textos().ifEmpty { cifras(secreto).first }.let { if ("$secreto" in it) it else it + "$secreto" }
            listOf(Eleccion("El número misterioso", d.optJSONArray("pistas").textos().joinToString("\n"), opciones, opciones.indexOf("$secreto"), reintentar = true))
        }
        "patrones" -> d.optJSONArray("secuencias").objetos().let { ss ->
            ss.mapIndexedNotNull { i, s ->
                val serie = s.optJSONArray("serie") ?: return@mapIndexedNotNull null
                val fila = (0 until serie.length()).joinToString("   ") { n -> if (serie.isNull(n)) "?" else serie.optString(n) }
                test(tr("Serie %s de %s", i + 1, ss.size), JSONObject().put("pregunta", fila).put("opciones", s.optJSONArray("opciones")).put("correcta", s.opt("correcta")), "")
            }
        }
        "dados" -> d.optJSONArray("ejercicios").objetos().ifEmpty { List(5) { JSONObject() } }.map { e -> dados(e, d) }
        "horas" -> horas(d)
        "recta_numerica" -> {
            val minimo = d.optInt("min", 0)
            val maximo = d.optInt("max", 20).coerceAtLeast(minimo + 1)
            val paso = d.optInt("paso", 1).coerceAtLeast(1)
            d.optJSONArray("valores").textos().mapNotNull { it.toIntOrNull() }.map { Recta(minimo, maximo, paso, it) }
        }
        "presupuesto" -> listOf(Compra(productos(d.optJSONArray("productos")), d.optDouble("presupuesto", 10.0)))
        "tienda_matematica" -> {
            val catalogo = productos(d.optJSONArray("productos"))
            val compra = (d.optJSONArray("compra") ?: d.optJSONArray("compras")).objetos().mapNotNull { c ->
                catalogo.getOrNull(c.optInt("producto", c.optInt("indice")))?.let { it to c.optInt("cantidad", 1).coerceAtLeast(1) }
            }
            listOf(Ticket(compra, d.optDouble("pagaCon", 20.0), d.optInt("discountPct")))
        }
        "pizzeria_fracciones" -> listOf(Pizza(titulo, instrucciones, d.optInt("numerador", 3), d.optInt("denominador", 8).coerceIn(2, 16)))
        "tangram" -> figurasTangram(d)
        "batalla", "batalla_naval" -> flota(d.optInt("nivel", 1))
        "arrastrar" -> {
            val respuestas = d.optJSONObject("respuestas")
            val piezas = d.optJSONArray("elementos").textos().map { e -> e.split('|').let { p -> (if (p.size >= 3) p[1] else p[0]) to p.getOrElse(if (p.size >= 3) 2 else 1) { "" } } }
                .map { (nombre, zona) -> nombre to (respuestas?.optString(nombre)?.takeIf { it.isNotBlank() } ?: zona) }
            listOf(Colocar(titulo, instrucciones, piezas, d.optJSONArray("zonas").textos()))
        }
        "buscar" -> {
            val objetos = d.optJSONArray("objetos").textos().map { it.split('|') }
            val cosas = objetos.map { o -> o.getOrElse(1) { o[0] } to (o.getOrNull(2) == "1") }
            val buscados = cosas.filter { it.second }.map { it.first }
            // Si lo que se busca son países, se buscan en el mapa y no en una lista
            if (buscados.isNotEmpty() && buscados.all { it in PAISES }) buscados.shuffled().let { ps ->
                val hallados = Hallados()
                ps.mapIndexed { i, pais -> Mapa(tr("País %s de %s", i + 1, ps.size), pais, ps, hallados) }
            } else listOf(Buscar(titulo, instrucciones, cosas, d.optInt("objetivo", 1)))
        }
        "mapa_mundi" -> d.optJSONArray("paises").textos().shuffled().let { ps -> val hallados = Hallados()
            ps.mapIndexed { i, pais -> Mapa(tr("País %s de %s", i + 1, ps.size), pais, ps, hallados) } }
        "esquema" -> listOf(Esquema(titulo, b.optJSONObject("esquema") ?: b))
        else -> null
    }
}

private fun dados(e: JSONObject, d: JSONObject): Reto {
    val op = normalizarOperacion(e.optString("operacion").ifEmpty { d.optString("operacion") })
    val cuantos = if (op == "-") 2 else d.optInt("dados", 2).coerceIn(2, 4)
    var caras = e.optJSONArray("caras").textos().mapNotNull { it.toIntOrNull()?.coerceIn(1, 6) }.take(cuantos)
    caras = caras + List(cuantos - caras.size) { Random.nextInt(1, 7) }
    if (op == "-") caras = caras.sortedDescending()
    val resultado = when (op) { "-" -> caras[0] - caras[1]; "×" -> caras.reduce(Int::times); else -> caras.sum() }
    val (opciones, bien) = cifras(resultado)
    return Eleccion("Los dados", caras.joinToString(" $op ") + " = ?", opciones, bien, figura = { Dados(caras) })
}

private fun hora(minutos: Int) = "%d:%02d".format((minutos / 60) % 24, minutos % 60)

private fun horas(d: JSONObject): List<Reto> {
    val digital = d.optString("reloj") == "digital" || d.optString("reloj") == "ambos"
    val ejercicios = d.optJSONArray("ejercicios").objetos().ifEmpty { List(4) { JSONObject() } }
    fun leer(t: String): Int? = Regex("^([01]?\\d|2[0-3]):([0-5]\\d)$").find(t)?.let { it.groupValues[1].toInt() * 60 + it.groupValues[2].toInt() }
    return ejercicios.map { e ->
        val total = leer(e.optString("hora")) ?: (Random.nextInt(1, 12) * 60 + listOf(0, 30).random())
        when (e.optString("modo").ifEmpty { d.optString("modo", "leer") }) {
            "poner" -> PonerHora(total % 720)
            "sumar" -> {
                val dura = e.optInt("duracion", 30).coerceAtLeast(1)
                val opciones = listOf(total + dura, total + dura + 15, total + dura + 30).shuffled()
                Eleccion("El reloj", tr("Empieza a las %s y dura %s minutos. ¿A qué hora acaba?", hora(total), dura), opciones.map(::hora), opciones.indexOf(total + dura))
            }
            else -> {
                val buena = if (digital) total else total % 720
                val opciones = listOf(buena, (buena + 30) % 1440, (buena + 60) % 1440, (buena + 1425) % 1440).shuffled()
                Eleccion("El reloj", "¿Qué hora marca?", opciones.map(::hora), opciones.indexOf(buena), figura = { Reloj(total / 60, total % 60) })
            }
        }
    }
}

data class Producto(val nombre: String, val precio: Double)

private fun productos(a: JSONArray?): List<Producto> = (0 until (a?.length() ?: 0)).map { i ->
    val o = a!!.optJSONObject(i)
    if (o != null) Producto(o.texto("nombre"), o.optDouble("precio", 0.0))
    else a.optString(i).split('|').let { t -> Producto(t.getOrElse(1) { t[0] }, t.getOrNull(2)?.toDoubleOrNull() ?: 0.0) }
}

/** Monta la partida. Devuelve null si la actividad tiene algo que solo se puede jugar en la web. */
fun montarPartida(actividad: JSONObject): Partida? {
    val traducido = (actividad.optJSONObject("traducciones") ?: actividad.optJSONObject("contenido")?.optJSONObject("traducciones"))
        ?.optJSONObject(Ajustes.idioma)
    val contenido = traducido?.optJSONObject("contenido") ?: actividad.optJSONObject("contenido") ?: return null
    if (actividad.optString("tipo") == "code_blocks") return null
    val retos = bloquesDe(contenido).flatMap { retosDe(it) ?: return null }
    if (retos.none { it !is Unidad }) return null
    val titulo = traducido?.texto("titulo").orEmpty().ifEmpty { actividad.texto("titulo") }
    return Partida(actividad.optString("id"), titulo, asignatura(actividad.texto("categoria")).color, retos)
}
