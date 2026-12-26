package org.laplaceta.junior

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONArray
import org.json.JSONObject

/** Un hermano en un dispositivo compartido: solo lo que hace falta para pintarle la app a su gusto. */
data class Perfil(val id: String, val nombre: String, val avatar: Int, val fondo: Int, val mayusculas: Boolean, val idioma: String, val etapa: String = "", val anios: Int = 0)

const val MAX_PERFILES = 6

fun perfilesATexto(lista: List<Perfil>): String = JSONArray(lista.map {
    JSONObject().put("id", it.id).put("n", it.nombre).put("a", it.avatar).put("f", it.fondo).put("m", it.mayusculas).put("i", it.idioma).put("e", it.etapa).put("y", it.anios)
}).toString()

fun perfilesDeTexto(texto: String?): List<Perfil> = runCatching {
    val a = JSONArray(texto ?: "[]")
    (0 until a.length()).map { a.getJSONObject(it).let { j -> Perfil(j.getString("id"), j.getString("n"), j.getInt("a"), j.getInt("f"), j.getBoolean("m"), j.getString("i"), j.optString("e"), j.optInt("y")) } }
}.getOrDefault(emptyList())

/** «¿Quién juega?»: cada hermano toca su animal. Las placetas piden entrar con su contraseña. */
@Composable
fun QuienJuega(app: MainActivity) {
    Column(
        Modifier.fillMaxSize().background(Morado).statusBarsPadding().navigationBarsPadding().verticalScroll(rememberScrollState()).padding(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        LogoEnPlaca(96.dp, Modifier.padding(top = 12.dp))
        Text("¿Quién juega?", color = Color.White, fontSize = 32.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        app.perfiles.chunked(2).forEach { fila ->
            Row(Modifier.widthIn(max = 520.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                fila.forEach { p ->
                    Column(
                        Modifier.weight(1f).pulsable { app.jugarComo(p) }.clip(RoundedCornerShape(28.dp)).background(Color.White).padding(vertical = 18.dp),
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Medalla(AVATARES[p.avatar % AVATARES.size], Paleta[p.fondo % Paleta.size], 104.dp)
                        Text(p.nombre, fontSize = 22.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                    }
                }
                if (fila.size == 1) Spacer(Modifier.weight(1f))
            }
        }
        Boton("Jugar sin cuenta", color = Verde) { app.jugarSinCuenta() }
        Boton("Entrar con otra cuenta", color = Color.White, ocupado = app.ocupado) { app.entrar(false) }
        TextButton(onClick = { app.entrar(true, verSolicitudes = true) }) { Text("Soy madre, padre o tutor", fontSize = 16.sp, color = Color.White) }
    }
}

/** ABC o abc. */
@Composable
fun ElegirLetras(mayusculas: Boolean?, alElegir: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        listOf(true, false).forEach { si ->
            Column(
                Modifier.weight(1f).pulsable { alElegir(si) }.clip(RoundedCornerShape(16.dp)).background(if (mayusculas == si) Morado else Fondo).padding(vertical = 10.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                androidx.compose.material3.Text(if (si) "ABC" else "abc", color = if (mayusculas == si) Color.White else Tinta, fontSize = 22.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}
