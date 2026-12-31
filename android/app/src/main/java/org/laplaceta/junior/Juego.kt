package org.laplaceta.junior

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.OutlinedTextField
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import org.json.JSONArray
import org.json.JSONObject
import java.text.Normalizer

/** Lleva la cuenta de la partida y enseña la respuesta después de contestar. */
class Juez {
    var verdes by mutableStateOf(0)
    var rojos by mutableStateOf(0)
    /** Aviso tras contestar: acierto y, si se falló, la respuesta. */
    var aviso by mutableStateOf<Pair<Boolean, String>?>(null)

    fun acierto() { verdes++; Sonido.efecto("exito") }
    fun fallo() { rojos++; Sonido.efecto("error") }

    fun resolver(reto: Reto, bien: Boolean, respuesta: String = "") {
        if (reto.hecho) return
        if (bien) acierto() else fallo()
        reto.hecho = true
        aviso = bien to respuesta
    }
}

/** Una pantalla de la partida. Guarda su propio estado. */
abstract class Reto(val rotulo: String) {
    var hecho by mutableStateOf(false)
    /** Las lecturas se pasan sin contestar nada. */
    open val libre = false
    @Composable abstract fun Cuerpo(j: Juez)
}

private val ADORNOS = Regex("[\\x{1F000}-\\x{1FAFF}\\x{2300}-\\x{23FF}\\x{2600}-\\x{27BF}\\x{2B00}-\\x{2BFF}\\x{FE0F}\\x{200D}\\x{20E3}]")

/** La app no usa emojis: se quitan de los textos escritos para la web. */
fun limpio(texto: String): String = texto.replace(ADORNOS, "").replace(Regex("<br\\s*/?>|</p>|</li>"), "\n")
    .replace(Regex("<[a-zA-Z/][^>]*>"), "").replace(Regex("[ \\t]+"), " ").trim()

fun normal(texto: String): String = Normalizer.normalize(texto.trim().lowercase(), Normalizer.Form.NFD)
    .replace(Regex("\\p{Mn}+"), "").replace(Regex("[^a-z0-9 ]"), "").replace(Regex("\\s+"), " ")

fun JSONArray?.textos(): List<String> = this?.let { a -> (0 until a.length()).map { a.optString(it) } }.orEmpty()
fun JSONArray?.objetos(): List<JSONObject> = this?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } }.orEmpty()
fun JSONObject.texto(vararg claves: String): String =
    claves.firstNotNullOfOrNull { k -> optString(k).takeIf { it.isNotBlank() && it != "null" } }.orEmpty()

/** Algunas imágenes se guardaron como enlace Markdown; se recompone la dirección. */
fun imagenDe(o: JSONObject): String {
    var x = o.texto("imagenUrl", "imagen_url", "imagen", "pictograma")
    if (x.contains("](")) x = x.replace(Regex("\\[([^\\]]*)]\\(([^)]*)\\)"), "$1")
    return if (x.startsWith("https://") || x.startsWith("data:image/")) x else if (x.startsWith("/")) WEB + x else ""
}

@Composable
fun Enunciado(texto: String, imagen: String = "") {
    if (texto.isNotBlank()) Text(limpio(texto), Modifier.fillMaxWidth(), fontSize = if (esBaja()) 19.sp else 22.sp, lineHeight = if (esBaja()) 23.sp else 28.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
    if (imagen.isNotEmpty()) ImagenWeb(imagen, Color.White, Modifier.widthIn(max = 460.dp).fillMaxWidth().aspectRatio(16f / 10f).clip(RoundedCornerShape(22.dp))) { Puntos() }
}

/** Una respuesta que se toca. */
@Composable
fun Opcion(texto: String, modifier: Modifier = Modifier, fondo: Color = Color.White, borde: Color = Color(0xFFE3DEF5), activa: Boolean = true, alPulsar: () -> Unit) {
    Box(
        modifier.fillMaxWidth().heightIn(min = if (esBaja()) 48.dp else 56.dp).pulsable(activa, alPulsar).clip(RoundedCornerShape(18.dp))
            .background(fondo).border(BorderStroke(3.dp, borde), RoundedCornerShape(18.dp)).padding(horizontal = 16.dp, vertical = if (esBaja()) 8.dp else 12.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(limpio(texto), fontSize = 18.sp, lineHeight = 23.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center,
            color = if (fondo == Color.White || fondo == Amarillo) Tinta else Color.White)
    }
}

/** Elegir una respuesta: preguntas, cálculos, relojes, dados, series, figuras… */
class Eleccion(
    rotulo: String,
    private val pregunta: String,
    private val opciones: List<String>,
    private val correcta: Int,
    private val imagen: String = "",
    /** Si se puede volver a probar tras fallar. */
    private val reintentar: Boolean = false,
    private val segundos: Int = 0,
    private val alAcertar: () -> Unit = {},
    private val figura: (@Composable () -> Unit)? = null
) : Reto(rotulo) {
    private val orden = opciones.indices.shuffled()
    private var elegida by mutableStateOf<Int?>(null)
    private var malas by mutableStateOf(emptySet<Int>())
    private var quedan by mutableStateOf(segundos)

    @Composable
    override fun Cuerpo(j: Juez) {
        if (segundos > 0 && !hecho) LaunchedEffect(this) {
            while (quedan > 0) { delay(1000); quedan-- }
            elegida = -1
            j.resolver(this@Eleccion, false, opciones.getOrElse(correcta) { "" })
        }
        val reloj: @Composable () -> Unit = { if (segundos > 0) Medidor(quedan.toFloat() / segundos, if (quedan <= 5) Rojo else Verde) }
        if (!esBaja()) {
            Enunciado(pregunta, imagen)
            figura?.invoke()
            reloj()
            orden.forEach { Respuesta(it, j) }
        } else if (imagen.isNotEmpty() || figura != null) {
            // Móvil tumbado: lo que se mira a un lado y las respuestas al otro
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    if (imagen.isNotEmpty()) Enunciado("", imagen)
                    figura?.invoke()
                }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Enunciado(pregunta)
                    reloj()
                    orden.forEach { Respuesta(it, j) }
                }
            }
        } else {
            // Sin dibujo, las respuestas van de dos en dos para verlas todas a la vez
            Enunciado(pregunta)
            reloj()
            orden.chunked(2).forEach { fila ->
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    fila.forEach { Box(Modifier.weight(1f)) { Respuesta(it, j) } }
                    if (fila.size == 1) Spacer(Modifier.weight(1f))
                }
            }
        }
    }

    @Composable
    private fun Respuesta(i: Int, j: Juez) {
        val buena = hecho && i == correcta
        val mala = i in malas || hecho && i == elegida && i != correcta
        Opcion(
            opciones[i], fondo = if (buena) Verde else if (mala) Rojo else Color.White,
            borde = if (buena) Verde else if (mala) Rojo else Color(0xFFE3DEF5), activa = !hecho && i !in malas
        ) {
            elegida = i
            when {
                i == correcta -> { alAcertar(); j.resolver(this, true) }
                reintentar -> { malas = malas + i; j.fallo() }
                else -> j.resolver(this, false, limpio(opciones.getOrElse(correcta) { "" }))
            }
        }
    }
}

@Composable
fun Medidor(parte: Float, color: Color) {
    Box(Modifier.fillMaxWidth().height(12.dp).clip(CircleShape).background(Color(0xFFE3DEF5))) {
        Box(Modifier.fillMaxWidth(parte.coerceIn(0f, 1f)).fillMaxHeight().clip(CircleShape).background(color))
    }
}

@Composable
fun Casilla(valor: String, alCambiar: (String) -> Unit, numerico: Boolean, activa: Boolean = true, pista: String = "Escribe aquí", alTerminar: () -> Unit = {}) {
    OutlinedTextField(
        valor, alCambiar, Modifier.fillMaxWidth(), enabled = activa, singleLine = true, placeholder = { Text(pista) },
        textStyle = TextStyle(fontSize = 24.sp, textAlign = TextAlign.Center, fontWeight = FontWeight.Bold), shape = RoundedCornerShape(18.dp),
        keyboardOptions = KeyboardOptions(keyboardType = if (numerico) KeyboardType.Decimal else KeyboardType.Text, imeAction = ImeAction.Done),
        keyboardActions = KeyboardActions(onDone = { alTerminar() })
    )
}

/** Escribir la palabra o el número que falta. */
class Escribir(
    rotulo: String, private val pregunta: String, private val respuesta: String,
    private val numerico: Boolean = false, private val imagen: String = "",
    private val figura: (@Composable () -> Unit)? = null
) : Reto(rotulo) {
    private var escrito by mutableStateOf("")
    private var casi by mutableStateOf(false)

    private fun vale(): Boolean =
        if (numerico) escrito.trim().replace(',', '.').toDoubleOrNull() == respuesta.replace(',', '.').toDoubleOrNull()
        else normal(escrito) == normal(respuesta) || normal(escrito).trimEnd('s') == normal(respuesta).trimEnd('s')

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(pregunta, imagen)
        figura?.invoke()
        fun comprobar() {
            if (hecho || escrito.isBlank()) return
            if (vale()) j.resolver(this, true)
            // Con palabras se puede volver a probar; un cálculo se corrige enseñando el resultado
            else if (numerico) j.resolver(this, false, respuesta) else { casi = true; j.fallo() }
        }
        Casilla(if (hecho && !numerico) respuesta else escrito, { escrito = it; casi = false }, numerico, !hecho) { comprobar() }
        if (casi) Text("Casi… inténtalo otra vez", color = Rojo, fontWeight = FontWeight.SemiBold)
        if (!hecho) Boton("Comprobar", activo = escrito.isNotBlank()) { comprobar() }
    }
}

/** Texto para leer, con sus títulos, listas y negritas sencillas. */
class Lectura(private val titulo: String, private val contenido: String, private val imagen: String) : Reto("Lee") {
    override val libre = true

    @Composable
    override fun Cuerpo(j: Juez) {
        Enunciado(titulo, imagen)
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Color.White).padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            limpio(contenido).replace("**", "").replace("__", "").split('\n').forEach { linea ->
                val t = linea.trim()
                when {
                    t.isEmpty() -> {}
                    t.startsWith("#") -> Text(t.trimStart('#', ' '), fontSize = 20.sp, fontWeight = FontWeight.Bold, color = MoradoOscuro)
                    t.startsWith("- ") || t.startsWith("• ") -> Text("•  " + t.drop(2), fontSize = 18.sp, lineHeight = 26.sp)
                    else -> Text(t.removePrefix("> "), fontSize = 18.sp, lineHeight = 26.sp)
                }
            }
        }
    }
}

/** El principio de cada unidad. */
class Unidad(private val numero: Int, private val titulo: String, private val detalle: String) : Reto("Unidad") {
    override val libre = true

    @Composable
    override fun Cuerpo(j: Juez) {
        Spacer(Modifier.height(30.dp))
        Box(Modifier.size(110.dp).clip(Roseta).background(Amarillo), contentAlignment = Alignment.Center) { Text("$numero", fontSize = 46.sp, fontWeight = FontWeight.Bold) }
        Enunciado(titulo)
        if (detalle.isNotBlank()) Text(limpio(detalle), fontSize = 17.sp, textAlign = TextAlign.Center)
    }
}

/** La partida completa: progreso, puntos, pantalla actual y final. */
@Composable
fun Jugando(app: MainActivity) {
    val partida = app.partida
    if (partida == null) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Puntos(tam = 14.dp) }
        return
    }
    val j = partida.juez
    val indice = partida.indice
    if (indice >= partida.retos.size) {
        Final(app, partida)
        return
    }
    val reto = partida.retos[indice]
    Centrado(if (esBaja()) 780.dp else 640.dp) { Column(Modifier.fillMaxSize()) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = if (esBaja()) 4.dp else 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Box(Modifier.weight(1f)) { Medidor((indice + 1f) / partida.retos.size, partida.color) }
            Marca(j.verdes, Verde)
            Marca(j.rojos, Rojo)
        }
        key(indice) {
            Column(
                Modifier.weight(1f).imePadding().verticalScroll(rememberScrollState()).padding(horizontal = 18.dp, vertical = if (esBaja()) 2.dp else 8.dp),
                verticalArrangement = Arrangement.spacedBy(if (esBaja()) 8.dp else 14.dp), horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(reto.rotulo, color = partida.color, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                reto.Cuerpo(j)
            }
        }
        val aviso = j.aviso
        if (aviso != null) {
            Column(Modifier.fillMaxWidth().background(if (aviso.first) Verde else Rojo).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(if (aviso.first) "¡Muy bien!" else "¡Casi!", color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                if (!aviso.first && aviso.second.isNotBlank()) Text(tr("La respuesta era: %s", aviso.second), color = Color.White, fontSize = 17.sp)
                Boton("Continuar", color = Color.White) { partida.seguir() }
            }
        } else Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = if (esBaja()) 6.dp else 16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            if (indice > 0) Boton("Atrás", Modifier.weight(1f), color = Color.White) { partida.indice-- }
            if (reto.libre || reto.hecho) Boton("Continuar", Modifier.weight(2f)) { partida.seguir() }
            // Nadie se queda atascado: se puede pasar de largo
            else Boton("Saltar", Modifier.weight(1f), color = Color.White) { partida.seguir() }
        }
    } }
}

@Composable
fun Marca(n: Int, color: Color) {
    Box(Modifier.size(if (n > 99) 42.dp else 34.dp).clip(Roseta).background(color), contentAlignment = Alignment.Center) { Text("$n", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 15.sp) }
}

@Composable
private fun Final(app: MainActivity, partida: Partida) {
    val j = partida.juez
    val total = j.verdes + j.rojos
    // Si se ha pasado todo de largo no se regalan las tres estrellas
    val estrellas = if (total == 0) (if (partida.retos.all { it.libre }) 3 else 1) else if (j.verdes >= total * 0.85) 3 else if (j.verdes >= total * 0.5) 2 else 1
    LaunchedEffect(partida) {
        Sonido.efecto("victoria")
        // Solo se premia si se ha contestado algo (o la actividad es de leer)
        if (j.verdes > 0 || partida.retos.all { it.libre }) app.premiar(partida, estrellas)
    }
    Centrado(480.dp) { Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(24.dp), verticalArrangement = Arrangement.spacedBy(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.height(24.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            repeat(3) { i ->
                Box(Modifier.size(if (i == 1) 92.dp else 72.dp).entra(i).clip(Roseta).background(if (i < estrellas) Amarillo else Color(0xFFE3DEF5)), contentAlignment = Alignment.Center) {
                    Icono("M12 3l2.600 5.600l6 .7l-4.500 4.200l1.200 6l-5.300-3l-5.300 3l1.200-6L3.400 9.300l6-.7z", Color.White, 40.dp)
                }
            }
        }
        Text("¡Lo has conseguido!", fontSize = 30.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        Text(partida.titulo, fontSize = 18.sp, textAlign = TextAlign.Center)
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Marca(j.verdes, Verde); Text("puntos verdes"); Marca(j.rojos, Rojo); Text("puntos rojos")
        }
        if (app.sesion?.rol == "junior") Text("Tus puntos se guardan para cambiarlos por placetas.", fontSize = 15.sp, textAlign = TextAlign.Center)
        if (app.premio > 0) Text(tr("Has ganado %s Pz", app.premio), fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Morado)
        Spacer(Modifier.height(8.dp))
        Boton("Jugar otra vez", color = Amarillo) { app.repetir() }
        Boton("Volver al menú") { app.atras() }
    } }
}
