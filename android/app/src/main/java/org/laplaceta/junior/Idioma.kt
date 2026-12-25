package org.laplaceta.junior

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
    val texto = if (i > 0) TEXTOS[es]?.get(i - 1) ?: es else es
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

/** Idioma y tipo de letra, para la pestaña «Yo» y la pantalla de entrada. */
@Composable
fun PanelAjustes(app: MainActivity, modifier: Modifier = Modifier) {
    Column(modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(Color.White).padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("Idioma", fontWeight = FontWeight.Bold)
        IDIOMAS.chunked(2).forEach { fila ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                fila.forEach { (codigo, nombre) ->
                    Opcion(Ajustes.idioma == codigo, Modifier.weight(1f), { app.elegirIdioma(codigo) }) { Text(nombre, color = it, fontWeight = FontWeight.SemiBold) }
                }
            }
        }
        Text("Letras", fontWeight = FontWeight.Bold)
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            // La muestra se ve siempre tal como quedará, sin pasar por el ajuste actual
            listOf(true, false).forEach { mayus ->
                Opcion(Ajustes.mayusculas == mayus, Modifier.weight(1f), { app.elegirMayusculas(mayus) }) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        androidx.compose.material3.Text(if (mayus) "ABC" else "abc", color = it, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                        val nombre = tr(if (mayus) "Mayúsculas" else "Minúsculas")
                        androidx.compose.material3.Text(if (mayus) nombre.uppercase() else nombre.lowercase(), color = it, fontSize = 12.sp)
                    }
                }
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
