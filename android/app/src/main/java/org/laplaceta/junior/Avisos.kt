package org.laplaceta.junior

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import org.json.JSONArray
import org.json.JSONObject

/** tipo: "placetas" o "amigo". */
data class Aviso(val tipo: String, val texto: String)

/** Lo que ya se había visto: el último movimiento y los amigos aprobados. */
data class Visto(val movimiento: Long, val amigos: Set<String>)

/** Compara el monedero con lo visto. La primera vez no avisa de nada: solo toma nota. */
fun novedades(antes: Visto?, m: Monedero): Pair<List<Aviso>, Visto> {
    val aprobados = m.amigos.filter { it.estado == "aprobado" }
    val ahora = Visto(maxOf(antes?.movimiento ?: 0L, m.movimientos.maxOfOrNull { it.id } ?: 0L), aprobados.map { it.id }.toSet())
    if (antes == null) return emptyList<Aviso>() to ahora
    val llegadas = m.movimientos.filter { it.entra && it.id > antes.movimiento }.map { Aviso("placetas", "Te han llegado ${pz(it.importe)} Pz: ${it.concepto}") }
    val amigos = aprobados.filter { it.id !in antes.amigos }.map { Aviso("amigo", "${it.alias} ya es tu amigo") }
    return (llegadas + amigos) to ahora
}

fun avisosATexto(lista: List<Aviso>): String = JSONArray(lista.map { JSONObject().put("t", it.tipo).put("x", it.texto) }).toString()
fun avisosDeTexto(texto: String?): List<Aviso> = runCatching {
    val a = JSONArray(texto ?: "[]")
    (0 until a.length()).map { a.getJSONObject(it).let { j -> Aviso(j.getString("t"), j.getString("x")) } }
}.getOrDefault(emptyList())

@Composable
fun Avisos(app: MainActivity) {
    LaunchedEffect(app.avisos.size) { app.avisosLeidos() }
    Column(Modifier.fillMaxSize()) {
        Barra(app, "Avisos")
        if (app.avisos.isEmpty()) Fallo(R.drawable.d_campana, "Todo tranquilo", "Aquí verás cuando te lleguen placetas o se apruebe un amigo.", "Volver", Modifier.fillMaxSize()) { app.atras() }
        else LazyColumn(Modifier.fillMaxSize().navigationBarsPadding(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(app.avisos) { aviso ->
                Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(Color.White).padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Medalla(if (aviso.tipo == "amigo") R.drawable.d_carta else R.drawable.d_cofre, if (aviso.tipo == "amigo") Azul else Amarillo, 50.dp)
                    Text(aviso.texto, Modifier.weight(1f).padding(start = 12.dp), fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}
