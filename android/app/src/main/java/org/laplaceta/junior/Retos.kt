package org.laplaceta.junior

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Fill
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONObject
import java.util.Locale
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.random.Random

private val Borde = Color(0xFFE3DEF5)
private val redondo = RoundedCornerShape(18.dp)

private fun euros(n: Double) = String.format(Locale.ROOT, "%.2f", n).replace('.', ',') + " €"

/** Unir cada cosa de la izquierda con la suya. */
class Emparejar(private val pares: List<Pair<String, String>>, private val imagenes: List<String>, private val imagen: String) : Reto("Relacionar") {
    private val izquierda = pares.indices.shuffled()
    private val derecha = pares.indices.shuffled()
    private var marcada by mutableStateOf<Int?>(null)
    private var hechas by mutableStateOf(emptySet<Int>())

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado("Toca una de cada lado", imagen)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                izquierda.forEach { i ->
                    val foto = imagenes.getOrElse(i) { "" }
                    val elegir = { if (i !in hechas) marcada = i }
                    if (foto.startsWith("https://")) ImagenWeb(foto, Color.White, Modifier.fillMaxWidth().height(86.dp).pulsable(i !in hechas, elegir).clip(redondo).border(3.dp, if (i in hechas) Verde else if (marcada == i) Azul else Borde, redondo))
                    else Opcion(pares[i].first, fondo = if (i in hechas) Verde else Color.White, borde = if (i in hechas) Verde else if (marcada == i) Azul else Borde, activa = i !in hechas, alPulsar = elegir)
                }
            }
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                derecha.forEach { i ->
                    Opcion(pares[i].second, fondo = if (i in hechas) Verde else Color.White, borde = if (i in hechas) Verde else Borde, activa = i !in hechas) {
                        val m = marcada ?: return@Opcion
                        // Dos tarjetas iguales valen la una por la otra
                        if (normal(pares[m].second) == normal(pares[i].second)) {
                            hechas = hechas + m + i
                            j.acierto()
                            if (hechas.size >= pares.size) hecho = true
                        } else j.fallo()
                        marcada = null
                    }
                }
            }
        }
    }
}

/** Pasos o palabras que se tocan en orden. */
class Ordenar(rotulo: String, private val titulo: String, private val piezas: List<String>, private val imagen: String, private val enFila: Boolean) : Reto(rotulo) {
    private val revueltas = piezas.indices.shuffled()
    private var puestas by mutableStateOf(emptyList<Int>())
    private var mal by mutableStateOf(false)

    @OptIn(ExperimentalLayoutApi::class)
    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(titulo.ifBlank { "Toca en el orden correcto" }, imagen)
        fun tocar(i: Int) {
            if (piezas[i] == piezas[puestas.size]) {
                puestas = puestas + i
                mal = false
                Sonido.efecto("pop")
                if (puestas.size == piezas.size) { hecho = true; j.acierto() }
            } else { mal = true; j.fallo() }
        }
        if (enFila) {
            Text(puestas.joinToString(" ") { piezas[it] }.ifBlank { "…" }, fontSize = 22.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                revueltas.filter { it !in puestas }.forEach { i ->
                    Text(piezas[i], Modifier.pulsable { tocar(i) }.clip(redondo).background(Color.White).border(3.dp, Borde, redondo).padding(horizontal = 18.dp, vertical = 14.dp), fontSize = 19.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        } else {
            puestas.forEachIndexed { n, i -> Opcion("${n + 1}.  ${piezas[i]}", fondo = Verde, borde = Verde, activa = false) {} }
            revueltas.filter { it !in puestas }.forEach { i -> Opcion(piezas[i]) { tocar(i) } }
        }
        if (mal) Text("Ese todavía no toca", color = Rojo, fontWeight = FontWeight.SemiBold)
    }
}

private data class Casilla2(val f: Int, val c: Int)

/** Sopa de letras: se arrastra el dedo o se tocan la primera y la última letra. */
class Sopa(palabras: List<String>, tamano: Int, private val pistas: List<String>, private val imagen: String) : Reto("Sopa de letras") {
    private val validas = palabras.map { it.uppercase(Locale.ROOT).replace(Regex("[^A-ZÑÁÉÍÓÚÜÇ]"), "") }
        .map { p -> p.replace('Á', 'A').replace('É', 'E').replace('Í', 'I').replace('Ó', 'O').replace('Ú', 'U').replace('Ü', 'U') }.filter { it.length >= 2 }
    private val rejilla: List<CharArray>
    private val lado: Int
    private var halladas by mutableStateOf(emptyMap<Int, List<Casilla2>>())
    private var trazo by mutableStateOf(emptyList<Casilla2>())
    private var primera: Casilla2? = null

    init {
        var n = maxOf(8, tamano, (validas.maxOfOrNull { it.length } ?: 3) + 1).coerceAtMost(16)
        var g: List<CharArray>
        while (true) {
            g = List(n) { CharArray(n) { ' ' } }
            val todas = validas.all { p -> colocar(g, p) }
            if (todas || n >= 16) break
            n++
        }
        lado = n
        g.forEach { fila -> fila.indices.forEach { if (fila[it] == ' ') fila[it] = ('A'..'Z').random() } }
        rejilla = g
    }

    private fun colocar(g: List<CharArray>, p: String): Boolean {
        val n = g.size
        if (p.length > n) return false
        for (vertical in listOf(false, true).shuffled()) repeat(80) {
            val f = Random.nextInt(if (vertical) n - p.length + 1 else n)
            val c = Random.nextInt(if (vertical) n else n - p.length + 1)
            val cabe = p.indices.all { k -> val x = if (vertical) g[f + k][c] else g[f][c + k]; x == ' ' || x == p[k] }
            if (cabe) {
                p.indices.forEach { k -> if (vertical) g[f + k][c] = p[k] else g[f][c + k] = p[k] }
                return true
            }
        }
        return false
    }

    private fun linea(a: Casilla2, b: Casilla2): List<Casilla2> = when {
        a.f == b.f -> (if (a.c <= b.c) a.c..b.c else a.c downTo b.c).map { Casilla2(a.f, it) }
        a.c == b.c -> (if (a.f <= b.f) a.f..b.f else a.f downTo b.f).map { Casilla2(it, a.c) }
        else -> listOf(a)
    }

    private fun comprobar(celdas: List<Casilla2>, j: Juez): Boolean {
        val letras = celdas.joinToString("") { rejilla[it.f][it.c].toString() }
        val cual = validas.indices.firstOrNull { it !in halladas && (validas[it] == letras || validas[it] == letras.reversed()) } ?: return false
        halladas = halladas + (cual to celdas)
        j.acierto()
        if (halladas.size >= validas.size) hecho = true
        return true
    }

    @OptIn(ExperimentalLayoutApi::class)
    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado("Busca las palabras", imagen)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            validas.forEachIndexed { i, p ->
                Text(p, Modifier.clip(CircleShape).background(if (i in halladas) Verde else Color.White).padding(horizontal = 12.dp, vertical = 6.dp), fontWeight = FontWeight.Bold, color = if (i in halladas) Color.White else Tinta)
            }
        }
        val encontradas = halladas.values.flatten().toSet()
        BoxWithConstraints(Modifier.fillMaxWidth()) {
            val celda = maxWidth / lado
            fun en(o: Offset, ancho: Int) = Casilla2((o.y / (ancho.toFloat() / lado)).toInt().coerceIn(0, lado - 1), (o.x / (ancho.toFloat() / lado)).toInt().coerceIn(0, lado - 1))
            Column(
                Modifier.clip(redondo).background(Color.White)
                    .pointerInput(this@Sopa) {
                        detectTapGestures { o ->
                            val t = en(o, size.width)
                            val a = primera
                            if (a == null) { primera = t; trazo = listOf(t) }
                            else {
                                val l = linea(a, t)
                                if (l.size > 1 && !comprobar(l, j)) Sonido.efecto("error")
                                primera = null
                                trazo = emptyList()
                            }
                        }
                    }
                    .pointerInput(this@Sopa) {
                        var desde = Casilla2(0, 0)
                        detectDragGestures(
                            onDragStart = { desde = en(it, size.width); trazo = listOf(desde); primera = null },
                            onDragEnd = { comprobar(trazo, j); trazo = emptyList() },
                            onDragCancel = { trazo = emptyList() }
                        ) { cambio, _ ->
                            cambio.consume()
                            val t = en(cambio.position, size.width)
                            // La palabra va en horizontal o en vertical, según hacia dónde se arrastre más
                            val recta = if (kotlin.math.abs(t.c - desde.c) >= kotlin.math.abs(t.f - desde.f)) Casilla2(desde.f, t.c) else Casilla2(t.f, desde.c)
                            trazo = linea(desde, recta)
                        }
                    }
            ) {
                repeat(lado) { f ->
                    Row {
                        repeat(lado) { c ->
                            val x = Casilla2(f, c)
                            Box(Modifier.size(celda).padding(1.dp).clip(CircleShape).background(if (x in encontradas) Verde else if (x in trazo) Amarillo else Color.Transparent), contentAlignment = Alignment.Center) {
                                androidx.compose.material3.Text(rejilla[f][c].toString(), fontSize = (celda.value * 0.5f).sp, fontWeight = FontWeight.Bold, color = if (x in encontradas) Color.White else Tinta)
                            }
                        }
                    }
                }
            }
        }
        if (pistas.isNotEmpty()) Column(Modifier.fillMaxWidth()) { pistas.forEach { Text("•  " + limpio(it), fontSize = 15.sp) } }
    }
}

/** Encontrar en la frase las palabras que hay que corregir. */
class Cazador(private val frase: String, private val errores: List<Pair<String, String>>) : Reto("Cazador de errores") {
    private var cazadas by mutableStateOf(emptySet<String>())

    @OptIn(ExperimentalLayoutApi::class)
    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado("Toca las palabras marcadas para revisar")
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            frase.split(' ').filter { it.isNotBlank() }.forEach { palabra ->
                val n = normal(palabra)
                Text(palabra, Modifier.pulsable(!hecho && n !in cazadas) {
                    if (errores.any { normal(it.first) == n }) {
                        cazadas = cazadas + n
                        j.acierto()
                        if (errores.all { normal(it.first) in cazadas }) hecho = true
                    } else j.fallo()
                }.clip(redondo).background(if (n in cazadas) Verde else Color.White).padding(horizontal = 14.dp, vertical = 12.dp), fontSize = 20.sp, color = if (n in cazadas) Color.White else Tinta)
            }
        }
        errores.filter { normal(it.first) in cazadas }.forEach { Text("${it.first} → ${it.second}", fontWeight = FontWeight.SemiBold, fontSize = 18.sp) }
    }
}

/** Un cuento en el que cada respuesta lleva a una escena distinta. */
class Historia(private val escenas: List<JSONObject>) : Reto("Historia") {
    private var actual by mutableStateOf(0)

    @Composable
    override fun Cuerpo(j: Juez) {
        val escena = escenas.getOrNull(actual) ?: return
        val opciones = escena.optJSONArray("opciones")
        Enunciado(escena.texto("titulo"), imagenDe(escena))
        Text(limpio(escena.texto("texto")), Modifier.fillMaxWidth().clip(redondo).background(Color.White).padding(18.dp), fontSize = 19.sp, lineHeight = 27.sp)
        repeat(opciones?.length() ?: 0) { i ->
            val o = opciones!!.optJSONObject(i)
            Opcion(o?.texto("texto") ?: opciones.optString(i)) {
                val sigue = o?.opt("siguiente") as? Number
                if (sigue != null) actual = sigue.toInt() else { hecho = true; j.acierto() }
            }
        }
        if ((opciones?.length() ?: 0) == 0) {
            if (!hecho) SideEffect { hecho = true }
            if (actual > 0) Boton("Volver al principio", color = Color.White) { actual = 0 }
        }
    }
}

/** Dados con sus puntos. */
@Composable
fun Dados(caras: List<Int>) {
    val puntos = mapOf(
        1 to listOf(50 to 50), 2 to listOf(28 to 28, 72 to 72), 3 to listOf(28 to 28, 50 to 50, 72 to 72),
        4 to listOf(28 to 28, 72 to 28, 28 to 72, 72 to 72), 5 to listOf(28 to 28, 72 to 28, 50 to 50, 28 to 72, 72 to 72),
        6 to listOf(28 to 26, 72 to 26, 28 to 50, 72 to 50, 28 to 74, 72 to 74)
    )
    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        caras.forEach { cara ->
            Canvas(Modifier.size(72.dp).clip(redondo).background(Color.White).border(3.dp, Borde, redondo)) {
                puntos.getValue(cara).forEach { (x, y) -> drawCircle(Tinta, size.width * 0.08f, Offset(size.width * x / 100, size.height * y / 100)) }
            }
        }
    }
}

/** Reloj de agujas. */
@Composable
fun Reloj(h: Int, m: Int) {
    Canvas(Modifier.size(210.dp)) {
        val r = size.width / 2
        drawCircle(Color.White, r)
        drawCircle(Violeta, r - 5.dp.toPx(), style = Stroke(8.dp.toPx()))
        val letra = android.graphics.Paint().apply { color = Tinta.toArgb(); textSize = r * 0.16f; textAlign = android.graphics.Paint.Align.CENTER; isFakeBoldText = true; isAntiAlias = true }
        for (n in 1..12) {
            val a = n * PI / 6 - PI / 2
            drawContext.canvas.nativeCanvas.drawText("$n", center.x + (r * 0.74f * cos(a)).toFloat(), center.y + (r * 0.74f * sin(a)).toFloat() + letra.textSize / 3, letra)
        }
        fun aguja(vueltas: Double, largo: Float, grosor: Float, color: Color) {
            val a = vueltas * 2 * PI - PI / 2
            drawLine(color, center, Offset(center.x + (r * largo * cos(a)).toFloat(), center.y + (r * largo * sin(a)).toFloat()), grosor, StrokeCap.Round)
        }
        aguja((h % 12 + m / 60.0) / 12, 0.42f, 9.dp.toPx(), Tinta)
        aguja(m / 60.0, 0.62f, 6.dp.toPx(), Rosa)
        drawCircle(Tinta, 7.dp.toPx())
    }
}

/** Mover las agujas hasta la hora que se pide. */
class PonerHora(private val minutos: Int) : Reto("El reloj") {
    private var h by mutableStateOf(0)
    private var m by mutableStateOf(0)

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(tr("Pon el reloj a las %s", "%d:%02d".format((minutos / 60).let { if (it == 0) 12 else it }, minutos % 60)))
        Reloj(h, m)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Boton("Hora +", Modifier.weight(1f), color = Color.White, activo = !hecho) { h = (h + 1) % 12 }
            Boton("Minutos +", Modifier.weight(1f), color = Color.White, activo = !hecho) { m = (m + 5) % 60 }
        }
        if (!hecho) Boton("Comprobar") { if (h == (minutos / 60) % 12 && m == minutos % 60) j.resolver(this, true) else j.fallo() }
    }
}

/** Tocar en la recta el número que se pide. */
class Recta(private val minimo: Int, private val maximo: Int, private val paso: Int, private val valor: Int) : Reto("La recta numérica") {
    private var tocado by mutableStateOf<Int?>(null)

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(tr("Toca en la recta dónde está el %s", valor))
        val tramos = ((maximo - minimo) / paso).coerceAtLeast(1)
        Canvas(
            Modifier.fillMaxWidth().height(120.dp).clip(redondo).background(Color.White).pointerInput(this) {
                detectTapGestures { o ->
                    if (hecho) return@detectTapGestures
                    val margen = 20.dp.toPx()
                    tocado = minimo + ((o.x - margen) / (size.width - 2 * margen) * tramos).roundToInt().coerceIn(0, tramos) * paso
                }
            }
        ) {
            val margen = 20.dp.toPx()
            val y = size.height * 0.45f
            drawLine(Tinta, Offset(margen, y), Offset(size.width - margen, y), 5.dp.toPx(), StrokeCap.Round)
            val letra = android.graphics.Paint().apply { color = Tinta.toArgb(); textSize = 13.dp.toPx(); textAlign = android.graphics.Paint.Align.CENTER; isAntiAlias = true }
            val cada = if (tramos > 12) tramos / 10 + 1 else 1
            for (i in 0..tramos) {
                val x = margen + (size.width - 2 * margen) * i / tramos
                drawLine(Tinta, Offset(x, y - 10.dp.toPx()), Offset(x, y + 10.dp.toPx()), 3.dp.toPx())
                if (i % cada == 0 || i == tramos) drawContext.canvas.nativeCanvas.drawText("${minimo + i * paso}", x, y + 34.dp.toPx(), letra)
            }
            tocado?.let { v -> drawCircle(if (hecho) Verde else Rosa, 13.dp.toPx(), Offset(margen + (size.width - 2 * margen) * (v - minimo) / (tramos * paso), y)) }
        }
        if (!hecho) Boton("Comprobar", activo = tocado != null) { j.resolver(this, tocado == valor, "$valor") }
    }
}

/** Llenar el carrito sin pasarse del dinero que hay. */
class Compra(private val productos: List<Producto>, private val dinero: Double) : Reto("La compra") {
    private var carrito by mutableStateOf(emptyMap<Int, Int>())

    @Composable
    override fun Cuerpo(j: Juez) {
        val gastado = carrito.entries.sumOf { productos[it.key].precio * it.value }
        Enunciado(tr("Tienes %s. Elige lo que quieres comprar.", euros(dinero)))
        Medidor((gastado / dinero).toFloat(), if (gastado > dinero * 0.85) Naranja else Verde)
        Text(tr("Llevas %s", euros(gastado)), fontWeight = FontWeight.Bold, fontSize = 20.sp)
        productos.forEachIndexed { i, p ->
            Opcion("${limpio(p.nombre)}  ·  ${euros(p.precio)}" + (carrito[i]?.let { "  ×$it" } ?: ""), borde = if (i in carrito) Verde else Borde, activa = !hecho && gastado + p.precio <= dinero + 0.001) {
                carrito = carrito + (i to (carrito[i] ?: 0) + 1)
                Sonido.efecto("pop")
            }
        }
        if (!hecho) {
            if (carrito.isNotEmpty()) Boton("Vaciar", color = Color.White) { carrito = emptyMap() }
            Boton("Terminar la compra", activo = carrito.isNotEmpty()) { j.resolver(this, true) }
        }
    }
}

/** El ticket de la tienda: cuánto cuesta todo y cuánto devuelven. */
class Ticket(private val compra: List<Pair<Producto, Int>>, private val pago: Double, private val descuento: Int) : Reto("La tienda") {
    private var total by mutableStateOf("")
    private var vuelta by mutableStateOf("")
    private var mal by mutableStateOf(false)

    @Composable
    override fun Cuerpo(j: Juez) {
        Column(Modifier.fillMaxWidth().clip(redondo).background(Color.White).padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            compra.forEach { (p, n) -> Text("$n × ${limpio(p.nombre)}  ·  ${euros(p.precio)}", fontSize = 19.sp) }
            if (descuento > 0) Text(tr("Descuento: %s por ciento", descuento), color = Rosa, fontWeight = FontWeight.Bold)
            Text(tr("Pagas con %s", euros(pago)), fontWeight = FontWeight.Bold, fontSize = 19.sp)
        }
        Text("¿Cuánto cuesta todo?", fontWeight = FontWeight.SemiBold)
        Casilla(total, { total = it; mal = false }, true, !hecho)
        Text("¿Cuánto te devuelven?", fontWeight = FontWeight.SemiBold)
        Casilla(vuelta, { vuelta = it; mal = false }, true, !hecho)
        if (mal) Text("Revisa las cuentas", color = Rojo, fontWeight = FontWeight.SemiBold)
        if (!hecho) Boton("Comprobar", activo = total.isNotBlank() && vuelta.isNotBlank()) {
            val suma = compra.sumOf { (p, n) -> (p.precio * (1 - descuento / 100.0) * 100).roundToInt() / 100.0 * n }
            fun igual(dicho: String, bueno: Double) = dicho.replace(',', '.').trim().toDoubleOrNull()?.let { (it * 100).roundToInt() == (bueno * 100).roundToInt() } == true
            if (igual(total, suma) && igual(vuelta, pago - suma)) j.resolver(this, true) else { mal = true; j.fallo() }
        }
    }
}

/** Servir en la pizza la fracción que pide el cliente. */
class Pizza(private val mesa: String, private val pedido: String, private val numerador: Int, private val porciones: Int) : Reto("La pizzería") {
    private var servidas by mutableStateOf(emptySet<Int>())
    private var mal by mutableStateOf(false)

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(mesa)
        Text(limpio(pedido).ifBlank { tr("Quiero %s de pizza, por favor", "$numerador/$porciones") }, fontSize = 19.sp, textAlign = TextAlign.Center)
        Canvas(
            Modifier.size(270.dp).pointerInput(this) {
                detectTapGestures { o ->
                    if (hecho) return@detectTapGestures
                    val x = o.x - size.width / 2f
                    val y = o.y - size.height / 2f
                    if (hypot(x, y) > size.width / 2f) return@detectTapGestures
                    val a = (atan2(y, x) + PI / 2 + 2 * PI) % (2 * PI)
                    val i = (a / (2 * PI) * porciones).toInt().coerceIn(0, porciones - 1)
                    servidas = if (i in servidas) servidas - i else servidas + i
                    mal = false
                    Sonido.efecto("pop")
                }
            }
        ) {
            val r = size.width / 2
            drawCircle(Color(0xFFE6C489), r)
            val dentro = r * 0.92f
            val caja = Offset(center.x - dentro, center.y - dentro)
            val tam = Size(dentro * 2, dentro * 2)
            repeat(porciones) { i ->
                val desde = -90f + i * 360f / porciones
                drawArc(if (i in servidas) Color(0xFFF7B32B) else Color(0xFFFFF3D6), desde, 360f / porciones, true, caja, tam)
                drawArc(Color(0xFFB9853F), desde, 360f / porciones, true, caja, tam, style = Stroke(3.dp.toPx()))
                if (i in servidas) {
                    val medio = (desde + 180f / porciones) * PI / 180
                    listOf(0.45f, 0.72f).forEach { d -> drawCircle(Color(0xFFD9382F), r * 0.07f, Offset(center.x + (dentro * d * cos(medio)).toFloat(), center.y + (dentro * d * sin(medio)).toFloat())) }
                }
            }
        }
        Text(tr("Has servido %s", "${servidas.size}/$porciones"), fontWeight = FontWeight.Bold, fontSize = 20.sp)
        if (mal) Text("Cuenta otra vez las porciones", color = Rojo, fontWeight = FontWeight.SemiBold)
        if (!hecho) Boton("Servir al cliente") { if (servidas.size == numerador) j.resolver(this, true) else { mal = true; j.fallo() } }
    }
}

private class Trozo(val id: String, val clase: String, val puntos: List<Pair<Float, Float>>)

/** Las siete piezas del tangram sobre un cuadrado de 200×200, como en la web. */
private val TANGRAM = listOf(
    Trozo("L1", "Triángulo grande", listOf(0f to 0f, 200f to 0f, 100f to 100f)),
    Trozo("L2", "Triángulo grande", listOf(0f to 0f, 100f to 100f, 0f to 200f)),
    Trozo("SQ", "Cuadrado", listOf(100f to 100f, 150f to 50f, 200f to 100f, 150f to 150f)),
    Trozo("S1", "Triángulo pequeño", listOf(200f to 0f, 150f to 50f, 200f to 100f)),
    Trozo("S2", "Triángulo pequeño", listOf(200f to 100f, 200f to 200f, 150f to 150f)),
    Trozo("M1", "Triángulo mediano", listOf(0f to 200f, 100f to 100f, 150f to 150f)),
    Trozo("M2", "Triángulo mediano", listOf(0f to 200f, 150f to 150f, 200f to 200f))
)
private val COLORES_TANGRAM = listOf(0xFFE11D48, 0xFFF97316, 0xFFFACC15, 0xFF22C55E, 0xFF06B6D4, 0xFF2563EB, 0xFFA855F7).map { Color(it) }

@Composable
private fun Figura(lado: Int, hueco: String? = null, marcada: String? = null) {
    Canvas(Modifier.size(lado.dp)) {
        val e = size.width / 212f
        TANGRAM.forEachIndexed { i, t ->
            val p = Path().apply {
                t.puntos.forEachIndexed { n, (x, y) -> if (n == 0) moveTo((x + 6) * e, (y + 6) * e) else lineTo((x + 6) * e, (y + 6) * e) }
                close()
            }
            drawPath(p, if (t.id == hueco) Color(0xFFEDE9FE) else COLORES_TANGRAM[i], style = Fill)
            drawPath(p, if (t.id == marcada) Tinta else Color.White, style = Stroke((if (t.id == marcada) 7 else 3) * e))
        }
    }
}

@Composable
private fun PiezaSuelta(trozo: Trozo) {
    val color = COLORES_TANGRAM[TANGRAM.indexOf(trozo)]
    Canvas(Modifier.size(76.dp)) {
        val x0 = trozo.puntos.minOf { it.first }
        val y0 = trozo.puntos.minOf { it.second }
        val ancho = maxOf(trozo.puntos.maxOf { it.first } - x0, trozo.puntos.maxOf { it.second } - y0)
        val e = size.width / ancho
        // Centrada en su tarjeta
        val dx = (size.width - (trozo.puntos.maxOf { it.first } - x0) * e) / 2 - x0 * e
        val dy = (size.height - (trozo.puntos.maxOf { it.second } - y0) * e) / 2 - y0 * e
        val p = Path().apply { trozo.puntos.forEachIndexed { n, (x, y) -> if (n == 0) moveTo(x * e + dx, y * e + dy) else lineTo(x * e + dx, y * e + dy) }; close() }
        drawPath(p, color)
    }
}

/** Los tres retos de la web: completar la figura, contar piezas y reconocer formas. */
fun figurasTangram(d: JSONObject): List<Reto> {
    val modos = listOf("completar", "contar", "identificar")
    val cuantos = d.optInt("cantidad", 4).coerceIn(1, 8)
    return List(cuantos) { n ->
        val rotulo = tr("Tangram %s de %s", n + 1, cuantos)
        when (d.optString("modo").takeIf { it in modos } ?: modos[n % 3]) {
            "completar" -> {
                val falta = TANGRAM.random()
                val otras = TANGRAM.filter { it.clase != falta.clase }.shuffled().take(3)
                Elegir(rotulo, "¿Qué pieza falta?", (listOf(falta) + otras).shuffled(), falta.id)
            }
            "contar" -> {
                val (que, cuantas) = listOf("¿Cuántos triángulos hay?" to 6, "¿Cuántos cuadrados hay?" to 1, "¿Cuántas piezas hay?" to 7).random()
                val opciones = listOf(cuantas, cuantas + 1, cuantas + 2).shuffled()
                Eleccion(rotulo, que, opciones.map { "$it" }, opciones.indexOf(cuantas), figura = { Figura(230) })
            }
            else -> {
                val pieza = TANGRAM.random()
                val clases = TANGRAM.map { it.clase }.distinct()
                Eleccion(rotulo, "¿Cómo se llama la pieza señalada?", clases, clases.indexOf(pieza.clase), figura = { Figura(230, marcada = pieza.id) })
            }
        }
    }
}

private class Elegir(rotulo: String, private val pregunta: String, private val opciones: List<Trozo>, private val falta: String) : Reto(rotulo) {
    private var malas by mutableStateOf(emptySet<String>())

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(pregunta)
        Figura(230, hueco = if (hecho) null else falta)
        opciones.chunked(2).forEach { fila ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                fila.forEach { t ->
                    Box(
                        Modifier.weight(1f).height(108.dp).pulsable(!hecho && t.id !in malas) {
                            if (t.id == falta) j.resolver(this@Elegir, true) else { malas = malas + t.id; j.fallo() }
                        }.clip(redondo).background(Color.White).border(3.dp, if (t.id in malas) Rojo else if (hecho && t.id == falta) Verde else Borde, redondo),
                        contentAlignment = Alignment.Center
                    ) { PiezaSuelta(t) }
                }
            }
        }
    }
}

/** Hundir la flota: cada operación da el número de la casilla a la que se dispara. */
fun flota(nivel: Int): List<Reto> {
    val n = if (nivel <= 1) 4 else if (nivel == 2) 5 else 6
    val largos = when (n) { 4 -> listOf(3, 2); 5 -> listOf(3, 2, 2); else -> listOf(4, 3, 2) }
    var barcos: List<List<Int>> = emptyList()
    var intentos = 0
    while (barcos.size < largos.size && intentos++ < 300) {
        val puestos = mutableListOf<List<Int>>()
        for (largo in largos) {
            for (t in 0 until 80) {
                val tumbado = Random.nextBoolean()
                val x = Random.nextInt(if (tumbado) n - largo + 1 else n)
                val y = Random.nextInt(if (tumbado) n else n - largo + 1)
                val celdas = List(largo) { k -> (if (tumbado) y * n + x + k else (y + k) * n + x) + 1 }
                if (celdas.none { c -> puestos.any { c in it } }) { puestos.add(celdas); break }
            }
        }
        barcos = puestos
    }
    val mar = Mar(n, barcos.flatten().toSet())
    val dianas = (barcos.flatten() + (1..n * n).filter { it !in mar.flota }.shuffled().take(if (nivel <= 1) 3 else 4)).shuffled()
    return dianas.mapIndexed { i, casilla ->
        val operacion = if (casilla >= 2 && Random.nextFloat() < 0.6f) Random.nextInt(1, casilla).let { "$it + ${casilla - it} = ?" }
        else Random.nextInt(1, 10).let { "${casilla + it} − $it = ?" }
        val (opciones, bien) = (listOf(casilla) + listOf(casilla + 1, casilla + 2, casilla - 1, casilla - 2).filter { it > 0 }.shuffled().take(2)).shuffled()
            .let { l -> l.map { "$it" } to l.indexOf(casilla) }
        Eleccion(tr("Disparo %s de %s", i + 1, dianas.size), operacion, opciones, bien, reintentar = true, alAcertar = { mar.disparar(casilla) }, figura = { mar.Tablero() })
    }
}

private class Mar(private val lado: Int, val flota: Set<Int>) {
    private var disparos by mutableStateOf(emptySet<Int>())
    fun disparar(c: Int) { disparos = disparos + c }

    @Composable
    fun Tablero() {
        Column(Modifier.clip(redondo).background(Color(0xFF1D6FD6)).padding(6.dp)) {
            repeat(lado) { f ->
                Row {
                    repeat(lado) { c ->
                        val n = f * lado + c + 1
                        val dado = n in disparos
                        Box(Modifier.size((288 / lado).dp).padding(3.dp).clip(RoundedCornerShape(10.dp)).background(if (dado && n in flota) Rojo else if (dado) Color(0xFF9CCBFF) else Azul), contentAlignment = Alignment.Center) {
                            if (dado && n in flota) Icono("M3 14h18l-3 6H6z M12 3v11 M12 4l6 7h-6", Color.White, 26.dp)
                            else if (!dado) Text("$n", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}

/** Llevar cada pieza a su sitio: se toca la pieza y después el lugar. */
class Colocar(private val titulo: String, private val instrucciones: String, private val piezas: List<Pair<String, String>>, private val zonas: List<String>) : Reto("Cada cosa en su sitio") {
    private val revueltas = piezas.indices.shuffled()
    private var marcada by mutableStateOf<Int?>(null)
    private var puestas by mutableStateOf(emptySet<Int>())

    @OptIn(ExperimentalLayoutApi::class)
    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(titulo)
        if (instrucciones.isNotBlank()) Text(limpio(instrucciones), textAlign = TextAlign.Center)
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            revueltas.filter { it !in puestas }.forEach { i ->
                Text(limpio(piezas[i].first), Modifier.pulsable { marcada = i }.clip(redondo).background(if (marcada == i) Amarillo else Color.White).padding(horizontal = 16.dp, vertical = 12.dp), fontWeight = FontWeight.Bold, fontSize = 17.sp)
            }
        }
        zonas.forEach { zona ->
            val dentro = puestas.filter { normal(piezas[it].second) == normal(zona) }.joinToString { limpio(piezas[it].first) }
            Opcion(zona.replaceFirstChar { it.uppercase() } + if (dentro.isNotBlank()) ": $dentro" else "", borde = if (dentro.isNotBlank()) Verde else Borde, activa = !hecho) {
                val m = marcada ?: return@Opcion
                if (normal(piezas[m].second) == normal(zona)) {
                    puestas = puestas + m
                    j.acierto()
                    if (puestas.size == piezas.size) hecho = true
                } else j.fallo()
                marcada = null
            }
        }
    }
}

/** Encontrar los objetos que se piden. */
class Buscar(private val titulo: String, private val instrucciones: String, private val objetos: List<Pair<String, Boolean>>, private val objetivo: Int) : Reto("Busca") {
    private val orden = objetos.indices.shuffled()
    private var vistos by mutableStateOf(emptySet<Int>())

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(titulo)
        if (instrucciones.isNotBlank()) Text(limpio(instrucciones), textAlign = TextAlign.Center)
        orden.forEach { i ->
            val (nombre, vale) = objetos[i]
            Opcion(nombre, fondo = if (i in vistos) (if (vale) Verde else Rojo) else Color.White, activa = !hecho && i !in vistos) {
                vistos = vistos + i
                if (vale) j.acierto() else j.fallo()
                if (vistos.count { objetos[it].second } >= minOf(objetivo, objetos.count { it.second })) hecho = true
            }
        }
    }
}

private class Pais(val nombre: String, val anillos: List<List<Offset>>)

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

/** Tocar un país. Se enseña la parte del mundo donde están los países de la actividad. */
class Mapa(rotulo: String, private val pais: String, private val todos: List<String>) : Reto(rotulo) {
    private var tocado by mutableStateOf<String?>(null)

    @Composable
    override fun Cuerpo(j: Juez) {
        val contexto = LocalContext.current
        val paises = remember { mundo ?: runCatching { leerMundo(contexto.assets.open("mundo.json").bufferedReader().use { it.readText() }) }.getOrDefault(emptyList()).also { mundo = it } }
        val europa = todos.all { it in listOf("España", "Portugal", "Francia", "Italia", "Alemania", "Noruega", "Grecia", "Polonia", "Reino Unido", "Irlanda", "Suecia", "Suiza", "Austria", "Bélgica", "Países Bajos", "Dinamarca", "Rumanía", "Finlandia", "Islandia", "Ucrania") }
        val x0 = if (europa) -25f else -180f
        val x1 = if (europa) 45f else 180f
        val y0 = if (europa) -72f else -85f
        val y1 = if (europa) -34f else 60f
        val buscado = PAISES[pais] ?: pais
        Enunciado(tr("Toca en el mapa: %s", pais))
        Canvas(
            Modifier.fillMaxWidth().aspectRatio((x1 - x0) / ((y1 - y0) * if (europa) 1.45f else 1f)).clip(redondo).background(Color(0xFFCDE7FF)).pointerInput(this) {
                detectTapGestures { o ->
                    if (hecho) return@detectTapGestures
                    val g = Offset(x0 + o.x / size.width * (x1 - x0), y0 + o.y / size.height * (y1 - y0))
                    val cual = paises.firstOrNull { p -> p.anillos.any { dentro(g, it) } } ?: return@detectTapGestures
                    tocado = cual.nombre
                    j.resolver(this@Mapa, cual.nombre == buscado, pais)
                }
            }
        ) {
            scale(size.width / (x1 - x0), size.height / (y1 - y0), Offset.Zero) {
                translate(-x0, -y0) {
                    paises.forEach { p ->
                        val color = if (hecho && p.nombre == buscado) Verde else if (p.nombre == tocado) Rojo else Color.White
                        p.anillos.forEach { a ->
                            val camino = Path().apply { a.forEachIndexed { i, o -> if (i == 0) moveTo(o.x, o.y) else lineTo(o.x, o.y) }; close() }
                            drawPath(camino, color)
                            drawPath(camino, Violeta, style = Stroke((x1 - x0) / 700f))
                        }
                    }
                }
            }
        }
    }
}

private fun colorDe(texto: String, otro: Color) = runCatching { Color(android.graphics.Color.parseColor(texto)) }.getOrDefault(otro)

/** Un esquema dibujado; al tocar una parte se explica. */
class Esquema(private val titulo: String, private val escena: JSONObject) : Reto("Esquema") {
    override val libre = true
    private var abierto by mutableStateOf<JSONObject?>(null)

    @Composable
    override fun Cuerpo(j: Juez) {
        val ancho = escena.optDouble("ancho", 800.0).toFloat()
        val alto = escena.optDouble("alto", 450.0).toFloat()
        val partes = escena.optJSONArray("elementos").objetos()
        Enunciado(titulo)
        Canvas(
            Modifier.fillMaxWidth().aspectRatio(ancho / alto).clip(redondo).background(Color.White).pointerInput(this) {
                detectTapGestures { o ->
                    val e = size.width / ancho
                    partes.lastOrNull { p ->
                        val x = p.optDouble("x").toFloat() * e
                        val y = p.optDouble("y").toFloat() * e
                        p.optJSONObject("accion") != null && o.x in x..(x + p.optDouble("ancho", 100.0).toFloat() * e) && o.y in y..(y + p.optDouble("alto", 50.0).toFloat() * e)
                    }?.let { abierto = it.optJSONObject("accion"); Sonido.efecto("pop") }
                }
            }
        ) {
            val e = size.width / ancho
            partes.forEach { p ->
                val x = p.optDouble("x").toFloat() * e
                val y = p.optDouble("y").toFloat() * e
                val w = p.optDouble("ancho", 100.0).toFloat() * e
                val h = p.optDouble("alto", 50.0).toFloat() * e
                val color = colorDe(p.texto("color", "relleno"), Borde)
                when (p.optString("tipo")) {
                    "rectangulo" -> drawRoundRect(color, Offset(x, y), Size(w, h), androidx.compose.ui.geometry.CornerRadius(12f * e))
                    "circulo" -> drawCircle(color, p.optDouble("radio", 20.0).toFloat() * e, Offset(x, y))
                    "linea" -> drawLine(color, Offset(x, y), Offset(p.optDouble("x2").toFloat() * e, p.optDouble("y2").toFloat() * e), p.optDouble("grosor", 2.0).toFloat() * e)
                    "texto" -> {
                        val letra = android.graphics.Paint().apply { this.color = colorDe(p.texto("color"), Tinta).toArgb(); textSize = p.optDouble("tamano", 20.0).toFloat() * e; isFakeBoldText = p.optBoolean("negrita"); isAntiAlias = true }
                        drawContext.canvas.nativeCanvas.drawText(limpio(p.texto("texto")), x, y, letra)
                    }
                }
            }
        }
        Text("Toca cada parte para saber más", fontSize = 15.sp)
        abierto?.let { a ->
            Column(Modifier.fillMaxWidth().clip(redondo).background(Color.White).border(3.dp, Violeta, redondo).padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(limpio(a.texto("titulo")), fontWeight = FontWeight.Bold, fontSize = 19.sp)
                Text(limpio(a.texto("contenido")), fontSize = 17.sp)
            }
        }
    }
}
