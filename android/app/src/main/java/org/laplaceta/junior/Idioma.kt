package org.laplaceta.junior

import androidx.compose.ui.res.painterResource
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.util.Locale

/** Los mismos idiomas que la web. */
val IDIOMAS = listOf("es" to "Español", "ca" to "Català", "eu" to "Euskara", "en" to "English")

/** Ajustes de lectura: los lee toda la interfaz, así que al cambiarlos se repinta sola. */
object Ajustes {
    var idioma by mutableStateOf("es")
    var mayusculas by mutableStateOf(false)
}

fun idiomaDelMovil(): String = Locale.getDefault().language.takeIf { l -> IDIOMAS.any { it.first == l } } ?: "es"

/** Traduce un texto escrito en castellano; los huecos %s se rellenan con los datos. */
fun tr(es: String, vararg datos: Any): String {
    val i = IDIOMAS.indexOfFirst { it.first == Ajustes.idioma }
    val texto = if (i > 0) (TEXTOS[es] ?: TEXTOS_JUEGO[es])?.get(i - 1) ?: es else es
    return if (datos.isEmpty()) texto else String.format(Locale.ROOT, texto, *datos)
}

private val EDAD = Regex("([0-9]+[+]?|[0-9]+-[0-9]+) años")

/** Lo que se ve: traducido y, si se ha pedido, en mayúsculas. */
fun rotulo(texto: String): String {
    val edad = EDAD.matchEntire(texto)
    val t = if (edad != null) tr("%s años", edad.groupValues[1]) else tr(texto)
    return if (Ajustes.mayusculas) t.uppercase(Locale.forLanguageTag(Ajustes.idioma)) else t
}

/** El Text de toda la app: el de Material, pasando por los ajustes de lectura. */
@Composable
fun Text(
    text: String, modifier: Modifier = Modifier, color: Color = Color.Unspecified, fontSize: TextUnit = TextUnit.Unspecified,
    fontWeight: FontWeight? = null, fontFamily: FontFamily? = null, textAlign: TextAlign? = null,
    lineHeight: TextUnit = TextUnit.Unspecified, overflow: TextOverflow = TextOverflow.Clip,
    maxLines: Int = Int.MAX_VALUE, minLines: Int = 1, style: TextStyle? = null
) {
    androidx.compose.material3.Text(
        rotulo(text), modifier, color = color, fontSize = fontSize, fontWeight = fontWeight, fontFamily = fontFamily,
        textAlign = textAlign, lineHeight = lineHeight, overflow = overflow, maxLines = maxLines, minLines = minLines,
        style = style ?: androidx.compose.material3.LocalTextStyle.current
    )
}

/** La configuración, una cosa cada vez: idioma, letras y animal. */
@Composable
fun Configuracion(app: MainActivity) {
    val paso = app.paso
    Column(
        // Tapa del todo lo que hay debajo: un toque en un hueco no llega a los botones de atrás
        Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures { } }.background(Morado).statusBarsPadding()
            .background(Fondo).navigationBarsPadding().verticalScroll(rememberScrollState()).padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Column(Modifier.widthIn(max = 520.dp).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
            LogoEnPlaca(84.dp)
            // La primera vez solo se pregunta el idioma y la edad
            val corto = app.totalPasos == 2
            val cual = if (corto && paso == 2) 3 else paso
            Pasos(paso, if (corto) listOf("Idioma", "Tu edad") else listOf("Idioma", "Letras", "Tu edad", "Tu animal"))
            when (cual) {
                1 -> {
                    Escena(R.drawable.d_globo, Azul, 140.dp, izquierda = R.drawable.d_libro, derecha = R.drawable.d_estrella)
                    Titulo("¿En qué idioma?")
                    IDIOMAS.forEach { (codigo, nombre) ->
                        Opcion(Ajustes.idioma == codigo, Modifier.fillMaxWidth(), { app.elegirIdioma(codigo) }) {
                            Text(nombre, color = it, fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
                2 -> {
                    Escena(R.drawable.d_lapiz, Naranja, 140.dp, izquierda = R.drawable.d_carta, derecha = R.drawable.d_estrella)
                    Titulo("¿Cómo quieres las letras?")
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        // La muestra se ve siempre tal como quedará, sin pasar por el ajuste actual
                        listOf(true, false).forEach { mayus ->
                            Opcion(Ajustes.mayusculas == mayus, Modifier.weight(1f), { app.elegirMayusculas(mayus) }) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    androidx.compose.material3.Text(if (mayus) "ABC" else "abc", color = it, fontSize = 38.sp, fontWeight = FontWeight.Bold)
                                    val nombre = tr(if (mayus) "Mayúsculas" else "Minúsculas")
                                    androidx.compose.material3.Text(if (mayus) nombre.uppercase() else nombre.lowercase(), color = it, fontSize = 14.sp)
                                }
                            }
                        }
                    }
                    Text("Así se leerán los textos.", color = Color(0xFF5E5A74), textAlign = TextAlign.Center)
                }
                3 -> {
                    Escena(R.drawable.d_estrella, Verde, 140.dp, izquierda = R.drawable.d_libro, derecha = R.drawable.d_lapiz)
                    Titulo("¿En qué curso estás?")
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        listOf(Triple(INFANTIL, "Infantil", "De 3 a 5 años"), Triple(PRIMARIA, "Primaria", "De 6 a 12 años")).forEach { (id, nombre, franja) ->
                            Opcion(app.etapa == id, Modifier.weight(1f), { if (app.etapa != id) app.elegirNivel(id, 0) }) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(nombre, color = it, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                                    Text(franja, color = it, fontSize = 14.sp)
                                }
                            }
                        }
                    }
                    EDADES[app.etapa]?.let { edades ->
                        Titulo("¿Cuántos años tienes?")
                        edades.chunked(4).forEach { fila ->
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                fila.forEach { n ->
                                    Opcion(app.anios == n, Modifier.weight(1f), { app.elegirNivel(app.etapa, n) }) {
                                        Text("$n", color = it, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                                repeat(4 - fila.size) { Spacer(Modifier.weight(1f)) }
                            }
                        }
                    }
                    Text("Así verás primero lo tuyo.", color = Color(0xFF5E5A74), textAlign = TextAlign.Center)
                }
                else -> {
                    Medalla(AVATARES[app.avatar % AVATARES.size], Paleta[app.fondoAvatar % Paleta.size], 150.dp)
                    Titulo("Elige tu animal y tu color")
                    ElegirAnimal(app)
                }
            }
            Boton(if (paso < app.totalPasos) "Seguir" else "Listo") { app.pasoSiguiente() }
            if (paso > 1) Boton("Atrás", color = Color.White) { app.atras() }
        }
    }
}

@Composable
private fun Titulo(texto: String) = Text(texto, fontSize = 27.sp, lineHeight = 31.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)

@Composable
private fun ElegirAnimal(app: MainActivity) {
    Tarjeta {
        AVATARES.chunked(4).forEachIndexed { fila, animales ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                animales.forEachIndexed { columna, dibujo ->
                    val i = fila * 4 + columna
                    Box(Modifier.size(62.dp).pulsable { app.elegirAvatar(i, app.fondoAvatar) }.clip(Roseta).background(if (i == app.avatar) Morado else Fondo), contentAlignment = Alignment.Center) {
                        Box(Modifier.size(50.dp).clip(Roseta).background(Color.White), contentAlignment = Alignment.Center) { Image(painterResource(dibujo), null, Modifier.size(34.dp)) }
                    }
                }
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
            Paleta.forEachIndexed { i, color ->
                Box(Modifier.size(if (i == app.fondoAvatar) 40.dp else 30.dp).pulsable { app.elegirAvatar(app.avatar, i) }.clip(Roseta).background(color))
            }
        }
    }
}

@Composable
private fun Opcion(activa: Boolean, modifier: Modifier, alPulsar: () -> Unit, contenido: @Composable (Color) -> Unit) {
    Box(
        modifier.pulsable(alPulsar = alPulsar).clip(RoundedCornerShape(16.dp)).background(if (activa) Morado else Fondo).padding(vertical = 10.dp),
        contentAlignment = Alignment.Center
    ) { contenido(if (activa) Color.White else Tinta) }
}
