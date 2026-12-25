package org.laplaceta.junior

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONObject
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.roundToInt

private val redondo = RoundedCornerShape(22.dp)

/** Letras grandes pintadas dentro de un dibujo, con borde blanco para que se lean encima de cualquier color. */
private fun DrawScope.rotular(texto: String, donde: Offset, tam: Float, color: Color = Tinta) {
    val letra = android.graphics.Paint().apply { textSize = tam; textAlign = android.graphics.Paint.Align.CENTER; isFakeBoldText = true; isAntiAlias = true }
    letra.style = android.graphics.Paint.Style.STROKE
    letra.strokeWidth = tam * 0.28f
    letra.strokeJoin = android.graphics.Paint.Join.ROUND
    letra.color = Color.White.toArgb()
    drawContext.canvas.nativeCanvas.drawText(texto, donde.x, donde.y, letra)
    letra.style = android.graphics.Paint.Style.FILL
    letra.color = color.toArgb()
    drawContext.canvas.nativeCanvas.drawText(texto, donde.x, donde.y, letra)
}

/* ---------- Recta numérica ---------- */

/** Mover la chincheta por la recta hasta el número que se pide. */
class Recta(private val minimo: Int, private val maximo: Int, private val paso: Int, private val valor: Int) : Reto("La recta numérica") {
    private var tocado by mutableStateOf<Int?>(null)

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(tr("Lleva la chincheta hasta el %s", valor))
        val tramos = ((maximo - minimo) / paso).coerceAtLeast(1)
        Box(Modifier.size(86.dp).clip(Roseta).background(if (hecho) Verde else if (tocado != null) Rosa else Color(0xFFE3DEF5)), contentAlignment = Alignment.Center) {
            Text(tocado?.toString() ?: "?", color = Color.White, fontSize = 34.sp, fontWeight = FontWeight.Bold)
        }
        fun elegir(x: Float, ancho: Int, margen: Float) {
            if (hecho) return
            val nuevo = minimo + ((x - margen) / (ancho - 2 * margen) * tramos).roundToInt().coerceIn(0, tramos) * paso
            if (nuevo != tocado) { tocado = nuevo; Sonido.efecto("pop") }
        }
        Canvas(
            Modifier.fillMaxWidth().height(150.dp).clip(redondo).background(Color.White)
                .pointerInput(this) { detectTapGestures { elegir(it.x, size.width, 24.dp.toPx()) } }
                .pointerInput(this) { detectDragGestures { cambio, _ -> cambio.consume(); elegir(cambio.position.x, size.width, 24.dp.toPx()) } }
        ) {
            val margen = 24.dp.toPx()
            val y = size.height * 0.55f
            fun x(i: Float) = margen + (size.width - 2 * margen) * i / tramos
            drawLine(Violeta, Offset(margen / 2, y), Offset(size.width - margen / 2, y), 10.dp.toPx(), StrokeCap.Round)
            tocado?.let { v ->
                val p = Offset(x((v - minimo).toFloat() / paso), y)
                drawLine(Tinta, p, Offset(p.x, p.y - 46.dp.toPx()), 4.dp.toPx(), StrokeCap.Round)
                drawCircle(if (hecho) Verde else Rosa, 15.dp.toPx(), Offset(p.x, p.y - 50.dp.toPx()))
                drawCircle(Color.White, 5.dp.toPx(), Offset(p.x, p.y - 50.dp.toPx()))
                drawCircle(Tinta, 7.dp.toPx(), p)
            }
            // Todos los números se leen: uno arriba y el siguiente abajo cuando son muchos
            val juntos = tramos > 10
            val cada = if (tramos > 30) tramos / 10 else 1
            for (i in 0..tramos) {
                drawCircle(Color.White, 4.dp.toPx(), Offset(x(i.toFloat()), y))
                if (i % cada == 0) {
                    val arriba = juntos && (i / cada) % 2 == 1
                    rotular("${minimo + i * paso}", Offset(x(i.toFloat()), if (arriba) y - 16.dp.toPx() else y + 30.dp.toPx()), 15.dp.toPx())
                }
            }
        }
        if (!hecho) Boton("Comprobar", activo = tocado != null) { j.resolver(this, tocado == valor, "$valor") }
    }
}

/* ---------- Mapa ---------- */

/** Un país: sus contornos en grados (la y va hacia abajo) y el centro de su parte más grande. */
private class Pais(val nombre: String, val anillos: List<List<Offset>>) {
    val principal: List<Offset> = anillos.maxByOrNull { a -> (a.maxOf { it.x } - a.minOf { it.x }) * (a.maxOf { it.y } - a.minOf { it.y }) }.orEmpty()
    val centro: Offset = if (principal.isEmpty()) Offset.Zero
    else Offset((principal.minOf { it.x } + principal.maxOf { it.x }) / 2, (principal.minOf { it.y } + principal.maxOf { it.y }) / 2)
    val contorno: Path by lazy {
        Path().apply { anillos.forEach { a -> a.forEachIndexed { i, o -> if (i == 0) moveTo(o.x, o.y) else lineTo(o.x, o.y) }; close() } }
    }
}

/** El mapa del mundo (world-atlas, el mismo archivo que usa la web). */
private var mundo: List<Pais>? = null

private fun leerMundo(texto: String): List<Pais> {
    val j = JSONObject(texto)
    val t = j.getJSONObject("transform")
    val (sx, sy) = t.getJSONArray("scale").let { it.getDouble(0) to it.getDouble(1) }
    val (dx, dy) = t.getJSONArray("translate").let { it.getDouble(0) to it.getDouble(1) }
    val crudos = j.getJSONArray("arcs")
    val arcos = List(crudos.length()) { i ->
        val a = crudos.getJSONArray(i)
        var x = 0
        var y = 0
        List(a.length()) { n -> x += a.getJSONArray(n).getInt(0); y += a.getJSONArray(n).getInt(1); Offset((x * sx + dx).toFloat(), (-(y * sy + dy)).toFloat()) }
    }
    fun anillo(indices: org.json.JSONArray): List<Offset> = (0 until indices.length()).flatMap { n ->
        val i = indices.getInt(n)
        if (i >= 0) arcos[i] else arcos[i.inv()].asReversed()
    }
    return j.getJSONObject("objects").getJSONObject("countries").getJSONArray("geometries").objetos().map { g ->
        val partes = g.optJSONArray("arcs")
        val poligonos = when (g.optString("type")) {
            "Polygon" -> listOf(partes!!)
            "MultiPolygon" -> List(partes!!.length()) { partes.getJSONArray(it) }
            else -> emptyList()
        }
        val nombre = g.getJSONObject("properties").optString("name")
        Pais(nombre, poligonos.map {
            val puntos = anillo(it.getJSONArray(0))
            // Rusia y Fiyi cruzan el borde del mapa: sin esto se pintan franjas de lado a lado
            if (nombre != "Antarctica" && puntos.maxOf { p -> p.x } - puntos.minOf { p -> p.x } > 180f) puntos.map { p -> if (p.x < 0) p.copy(x = p.x + 360f) else p } else puntos
        })
    }
}

private fun dentro(p: Offset, anillo: List<Offset>): Boolean {
    var si = false
    var j = anillo.lastIndex
    for (i in anillo.indices) {
        val a = anillo[i]
        val b = anillo[j]
        if ((a.y > p.y) != (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) si = !si
        j = i
    }
    return si
}

private val TIERRAS = listOf(0xFFFFD6A5, 0xFFFDFFB6, 0xFFCAFFBF, 0xFFFFC6FF, 0xFFFFADAD, 0xFFD9C8FF, 0xFFF1E3C6).map { Color(it) }

private fun enCastellano(nombre: String) = PAISES.entries.firstOrNull { it.value == nombre }?.key ?: nombre

/** Los países que ya se han encontrado en esta partida, que se quedan pintados. */
class Hallados {
    var nombres by mutableStateOf(emptySet<String>())
}

/** Buscar un país: mapa de colores que se amplía con los dedos, con pistas si no sale. */
class Mapa(rotulo: String, internal val pais: String, private val todos: List<String>, internal val hallados: Hallados) : Reto(rotulo) {
    private var tocado by mutableStateOf<String?>(null)
    private var fallos by mutableStateOf(0)
    private var pista by mutableStateOf("")
    private var zoom by mutableStateOf(1f)
    private var mueve by mutableStateOf(Offset.Zero)

    @Composable
    override fun Cuerpo(j: Juez) {
        val contexto = LocalContext.current
        val paises = remember { mundo ?: runCatching { leerMundo(contexto.assets.open("mundo.json").bufferedReader().use { it.readText() }) }.getOrDefault(emptyList()).also { mundo = it } }
        val buscado = PAISES[pais] ?: pais
        // La vista abarca todos los países de la actividad, con un margen alrededor
        val metas = todos.mapNotNull { n -> paises.firstOrNull { it.nombre == (PAISES[n] ?: n) } }
        val puntos = metas.flatMap { it.principal }.ifEmpty { listOf(Offset(-180f, -80f), Offset(180f, 60f)) }
        val x0 = puntos.minOf { it.x } - 4
        val x1 = puntos.maxOf { it.x } + 4
        val y0 = puntos.minOf { it.y } - 4
        val y1 = puntos.maxOf { it.y } + 4
        val centro = Offset((x0 + x1) / 2, (y0 + y1) / 2)
        val achatado = cos(centro.y * PI / 180).toFloat().coerceIn(0.5f, 1f)
        val latido by rememberInfiniteTransition(label = "pista").animateFloat(0.25f, 1f, infiniteRepeatable(tween(600), RepeatMode.Reverse), label = "latido")

        fun escala(ancho: Float, alto: Float) = minOf(ancho / ((x1 - x0) * achatado), alto / (y1 - y0)) * zoom
        fun acercar(cuanto: Float) { zoom = (zoom * cuanto).coerceIn(0.6f, 7f) }

        Text("Busca en el mapa", fontSize = 17.sp)
        Text(pais, Modifier.clip(CircleShape).background(Violeta).padding(horizontal = 26.dp, vertical = 8.dp), color = Color.White, fontSize = 27.sp, fontWeight = FontWeight.Bold)

        Box(Modifier.fillMaxWidth().aspectRatio(0.95f).clip(redondo).background(Color(0xFF9AD7FF)).border(5.dp, Azul, redondo)) {
            Canvas(
                Modifier.matchParentSize()
                    .pointerInput(this@Mapa) {
                        detectTransformGestures { _, arrastre, pellizco, _ ->
                            acercar(pellizco)
                            val s = escala(size.width.toFloat(), size.height.toFloat())
                            mueve = Offset((mueve.x - arrastre.x / (s * achatado)).coerceIn(-90f, 90f), (mueve.y - arrastre.y / s).coerceIn(-50f, 50f))
                        }
                    }
                    .pointerInput(this@Mapa) {
                        detectTapGestures { o ->
                            if (hecho) return@detectTapGestures
                            val s = escala(size.width.toFloat(), size.height.toFloat())
                            val g = Offset(centro.x + mueve.x + (o.x - size.width / 2f) / (s * achatado), centro.y + mueve.y + (o.y - size.height / 2f) / s)
                            // Los países pequeños se perdonan: vale tocar muy cerca
                            val cual = paises.firstOrNull { p -> p.anillos.any { dentro(g, it) } }
                                ?: paises.map { p -> p to (p.principal.minOfOrNull { hypot((it.x - g.x) * achatado, it.y - g.y) } ?: 999f) }
                                    .minByOrNull { it.second }?.takeIf { it.second * s < 18.dp.toPx() }?.first
                                ?: return@detectTapGestures
                            tocado = cual.nombre
                            if (cual.nombre == buscado) {
                                hallados.nombres = hallados.nombres + buscado
                                pista = ""
                                if (fallos == 0) j.resolver(this@Mapa, true) else { hecho = true; Sonido.efecto("exito") }
                            } else {
                                fallos++
                                j.fallo()
                                val meta = paises.firstOrNull { it.nombre == buscado }?.centro ?: centro
                                val arriba = if (meta.y < cual.centro.y - 2) tr("arriba") else if (meta.y > cual.centro.y + 2) tr("abajo") else ""
                                val lado = if (meta.x < cual.centro.x - 2) tr("a la izquierda") else if (meta.x > cual.centro.x + 2) tr("a la derecha") else ""
                                pista = tr("Eso es %s.", tr(enCastellano(cual.nombre))) + " " +
                                    if (fallos >= 2) tr("Fíjate en el que parpadea.") else tr("Busca más %s.", listOf(arriba, lado).filter { it.isNotEmpty() }.joinToString(tr(" y ")).ifEmpty { tr("cerca") })
                            }
                        }
                    }
            ) {
                val s = escala(size.width, size.height)
                val c = centro + mueve
                fun aqui(p: Offset) = Offset(size.width / 2 + (p.x - c.x) * s * achatado, size.height / 2 + (p.y - c.y) * s)
                // Olas sueltas en el mar
                for (f in 0..6) for (col in 0..4) {
                    val o = Offset(size.width * (col + 0.3f + 0.4f * (f % 2)) / 5, size.height * (f + 0.5f) / 7)
                    drawArc(Color.White.copy(alpha = 0.55f), 200f, 140f, false, o, androidx.compose.ui.geometry.Size(18.dp.toPx(), 12.dp.toPx()), style = Stroke(2.dp.toPx(), cap = StrokeCap.Round))
                }
                withTransform({
                    translate(size.width / 2 - c.x * s * achatado, size.height / 2 - c.y * s)
                    scale(s * achatado, s, Offset.Zero)
                }) {
                    paises.forEachIndexed { i, p ->
                        val color = when {
                            p.nombre in hallados.nombres -> Verde
                            p.nombre == tocado && p.nombre != buscado -> Rojo
                            p.nombre == buscado && fallos >= 2 -> Amarillo.copy(alpha = latido).compositeOver(Color.White)
                            else -> TIERRAS[i % TIERRAS.size]
                        }
                        drawPath(p.contorno, color)
                        drawPath(p.contorno, Color(0xFF4B3A8F), style = Stroke(1.4.dp.toPx() / s, join = StrokeJoin.Round))
                    }
                }
                paises.filter { it.nombre in hallados.nombres }.forEach { rotular(tr(enCastellano(it.nombre)), aqui(it.centro), 15.dp.toPx()) }
                tocado?.takeIf { it != buscado }?.let { n -> paises.firstOrNull { it.nombre == n }?.let { rotular(tr(enCastellano(n)), aqui(it.centro), 15.dp.toPx(), Rojo) } }
                // Rosa de los vientos
                val r = Offset(30.dp.toPx(), size.height - 36.dp.toPx())
                drawCircle(Color.White, 22.dp.toPx(), r)
                drawLine(Rosa, r, Offset(r.x, r.y - 17.dp.toPx()), 6.dp.toPx(), StrokeCap.Round)
                drawLine(Tinta, r, Offset(r.x, r.y + 17.dp.toPx()), 6.dp.toPx(), StrokeCap.Round)
                drawCircle(Tinta, 4.dp.toPx(), r)
                rotular("N", Offset(r.x, r.y - 24.dp.toPx()), 13.dp.toPx())
            }
            Column(Modifier.align(Alignment.BottomEnd).padding(10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                BotonMapa("+") { acercar(1.5f) }
                BotonMapa("−") { acercar(1 / 1.5f) }
            }
        }
        when {
            hecho -> Text(tr("¡Has encontrado %s!", tr(pais)), color = Verde, fontWeight = FontWeight.Bold, fontSize = 20.sp)
            pista.isNotEmpty() -> Text(pista, color = Rojo, fontWeight = FontWeight.SemiBold, fontSize = 18.sp, textAlign = TextAlign.Center)
            else -> Text("Toca el país. Con dos dedos puedes acercar el mapa.", fontSize = 15.sp, textAlign = TextAlign.Center)
        }
    }
}

@Composable
private fun BotonMapa(signo: String, alPulsar: () -> Unit) {
    Box(Modifier.size(48.dp).pulsable(alPulsar = alPulsar).clip(CircleShape).background(Color.White).border(3.dp, Azul, CircleShape), contentAlignment = Alignment.Center) {
        Text(signo, fontSize = 26.sp, fontWeight = FontWeight.Bold)
    }
}

/* ---------- Esquema ---------- */

/** Una caja del esquema: su nombre, sus ejemplos y lo que explica al tocarla. */
private class Caja2(val x: Float, val y: Float, val ancho: Float, val alto: Float, val accion: JSONObject?) {
    val textos = mutableListOf<String>()
    val titulo get() = accion?.texto("titulo").orEmpty().ifBlank { textos.firstOrNull().orEmpty() }
    /** El nombre puede ir escrito en dos líneas; lo demás son ejemplos. */
    val ejemplos get() = textos.flatMap { it.split('·') }.map { it.trim() }
        .filter { it.isNotEmpty() && !normal(titulo).contains(normal(it)) && !normal(it).contains(normal(titulo)) }
    fun distancia(px: Float, py: Float) = hypot(maxOf(x - px, 0f, px - x - ancho), maxOf(y - py, 0f, py - y - alto))
}

private val TONOS = listOf(Azul, Verde, Naranja, Rosa, Violeta)

/** Un esquema de la web convertido en tarjetas grandes: se tocan para descubrir qué son. */
class Esquema(private val titulo: String, escena: JSONObject) : Reto("Esquema") {
    override val libre = true
    private val cajas: List<Caja2>
    private val uniones: List<Pair<Int, Int>>
    private val frases = mutableListOf<String>()
    private var abierta by mutableStateOf<Int?>(null)
    private var vistas by mutableStateOf(emptySet<Int>())

    init {
        val partes = escena.optJSONArray("elementos").objetos()
        fun n(o: JSONObject, clave: String, otro: Double = 0.0) = o.optDouble(clave, otro).toFloat()
        cajas = partes.filter { it.optString("tipo") == "rectangulo" || it.optString("tipo") == "circulo" }.map { p ->
            val accion = p.optJSONObject("accion")
            if (p.optString("tipo") == "circulo") n(p, "radio", 40.0).let { r -> Caja2(n(p, "x") - r, n(p, "y") - r, r * 2, r * 2, accion) }
            else Caja2(n(p, "x"), n(p, "y"), n(p, "ancho", 100.0), n(p, "alto", 50.0), accion)
        }
        partes.filter { it.optString("tipo") == "texto" }.forEach { t ->
            val texto = limpio(t.texto("texto"))
            val caja = cajas.firstOrNull { it.distancia(n(t, "x"), n(t, "y")) == 0f }
            if (texto.isNotEmpty()) if (caja != null) caja.textos.add(texto) else frases.add(texto)
        }
        uniones = partes.filter { it.optString("tipo") == "linea" }.mapNotNull { l ->
            if (cajas.size < 2) return@mapNotNull null
            val x = n(l, "x"); val y = n(l, "y")
            // Algunas líneas cortas guardan el final a cero: van de una caja a la siguiente
            val x2 = n(l, "x2").takeIf { it > 0 } ?: (x + n(l, "ancho", 60.0))
            val y2 = n(l, "y2").takeIf { it > 0 } ?: y
            val a = cajas.indices.minByOrNull { cajas[it].distancia(x, y) }!!
            val b = cajas.indices.minByOrNull { cajas[it].distancia(x2, y2) }!!
            (a to b).takeIf { a != b }
        }.distinct()
    }

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(titulo)
        val con = cajas.indices.filter { cajas[it].accion != null }
        if (con.isNotEmpty()) {
            Text(if (vistas.size >= con.size) "¡Lo has descubierto todo!" else "Toca cada tarjeta para descubrirla", fontSize = 16.sp, textAlign = TextAlign.Center)
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                con.forEach { i -> Box(Modifier.size(18.dp).clip(Roseta).background(if (i in vistas) Amarillo else Color(0xFFE3DEF5))) }
            }
        }
        val centro = cajas.indices.firstOrNull { i -> uniones.count { it.first == i || it.second == i } >= 3 }
        val parejas = uniones.size >= 2 && uniones.flatMap { listOf(it.first, it.second) }.let { it.size == it.toSet().size }
        val orden = cajas.indices.sortedWith(compareBy({ cajas[it].y }, { cajas[it].x }))
        when {
            // Un centro del que salen ramas
            centro != null -> {
                Tarjeta(centro, Violeta, Modifier.fillMaxWidth(0.75f), grande = true)
                Flecha(abajo = true)
                orden.filter { it != centro }.chunked(2).forEach { fila ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        fila.forEach { i -> Tarjeta(i, TONOS[orden.indexOf(i) % TONOS.size], Modifier.weight(1f)) }
                        if (fila.size == 1) Spacer(Modifier.weight(1f))
                    }
                }
            }
            // Parejas enfrentadas, como los contrarios
            parejas -> uniones.sortedBy { cajas[it.first].y }.forEachIndexed { n, (a, b) ->
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Tarjeta(a, TONOS[n % TONOS.size], Modifier.weight(1f))
                    Flecha(abajo = false, doble = true)
                    Tarjeta(b, TONOS[n % TONOS.size], Modifier.weight(1f))
                }
            }
            // Pasos que van uno detrás de otro, o tarjetas sueltas
            else -> orden.forEachIndexed { n, i ->
                if (n > 0 && uniones.isNotEmpty()) Flecha(abajo = true)
                Tarjeta(i, TONOS[n % TONOS.size], Modifier.fillMaxWidth(), numero = if (uniones.isNotEmpty()) n + 1 else null)
            }
        }
        frases.forEach {
            Text(it, Modifier.fillMaxWidth().clip(redondo).background(Amarillo).padding(16.dp), fontSize = 20.sp, lineHeight = 26.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        }
    }

    @OptIn(ExperimentalLayoutApi::class)
    @Composable
    private fun Tarjeta(i: Int, tono: Color, modifier: Modifier, numero: Int? = null, grande: Boolean = false) {
        val caja = cajas[i]
        Column(
            modifier.pulsable(caja.accion != null) {
                abierta = if (abierta == i) null else i
                vistas = vistas + i
                Sonido.efecto("pop")
            }.clip(redondo).background(tono.copy(alpha = 0.16f).compositeOver(Color.White)).border(4.dp, tono, redondo).animateContentSize().padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            if (numero != null) Box(Modifier.size(38.dp).clip(Roseta).background(tono), contentAlignment = Alignment.Center) { Text("$numero", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp) }
            Text(caja.titulo, fontSize = if (grande) 24.sp else 19.sp, lineHeight = if (grande) 28.sp else 23.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
            if (caja.ejemplos.isNotEmpty()) FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                caja.ejemplos.forEach { Text(it, Modifier.clip(CircleShape).background(Color.White).padding(horizontal = 12.dp, vertical = 6.dp), fontSize = 16.sp, fontWeight = FontWeight.SemiBold) }
            }
            if (abierta == i) Text(limpio(caja.accion?.texto("contenido").orEmpty()), Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(Color.White).padding(10.dp), fontSize = 16.sp, lineHeight = 22.sp, textAlign = TextAlign.Center)
            else if (caja.accion != null && i !in vistas) Box(Modifier.size(30.dp).clip(CircleShape).background(tono), contentAlignment = Alignment.Center) { Text("?", color = Color.White, fontWeight = FontWeight.Bold) }
        }
    }
}

/** Flecha gorda entre tarjetas. */
@Composable
private fun Flecha(abajo: Boolean, doble: Boolean = false) {
    Canvas(Modifier.size(if (abajo) 34.dp else 30.dp)) {
        val w = size.width
        val trazo = 6.dp.toPx()
        fun linea(a: Offset, b: Offset) = drawLine(Violeta, a, b, trazo, StrokeCap.Round)
        if (abajo) {
            linea(Offset(w / 2, 4f), Offset(w / 2, w - 6f))
            linea(Offset(w / 2, w - 6f), Offset(w * 0.2f, w * 0.6f))
            linea(Offset(w / 2, w - 6f), Offset(w * 0.8f, w * 0.6f))
        } else {
            linea(Offset(4f, w / 2), Offset(w - 4f, w / 2))
            linea(Offset(w - 4f, w / 2), Offset(w * 0.65f, w * 0.22f))
            linea(Offset(w - 4f, w / 2), Offset(w * 0.65f, w * 0.78f))
            if (doble) {
                linea(Offset(4f, w / 2), Offset(w * 0.35f, w * 0.22f))
                linea(Offset(4f, w / 2), Offset(w * 0.35f, w * 0.78f))
            }
        }
    }
}
