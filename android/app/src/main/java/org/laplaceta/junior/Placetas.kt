package org.laplaceta.junior

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONArray
import org.json.JSONObject
import java.math.BigDecimal

data class Movimiento(val id: Long, val concepto: String, val fecha: String, val entra: Boolean, val importe: Double)
data class Amigo(val id: String, val alias: String, val nombre: String, val estado: String)
data class Monedero(val codigo: String, val disponible: Double, val movimientos: List<Movimiento>, val amigos: List<Amigo>)
private fun <T> JSONArray?.lista(de: (JSONObject) -> T): List<T> = (0 until (this?.length() ?: 0)).mapNotNull { this?.optJSONObject(it)?.let(de) }
private fun amigo(j: JSONObject) = Amigo(j.optString("id"), j.optString("alias"), j.optString("nombre"), j.optString("estado"))

fun leerMonedero(j: JSONObject): Monedero {
    val c = j.optJSONObject("cuenta")
    return Monedero(
        c?.optString("codigo").orEmpty(), c?.optDouble("disponible", 0.0) ?: 0.0,
        j.optJSONArray("movimientos").lista {
            Movimiento(it.optLong("id"), it.optString("concepto"), it.optString("fecha").take(10).split("-").reversed().joinToString("/"), it.optBoolean("entra"), it.optDouble("importe", 0.0))
        },
        j.optJSONArray("amigos").lista(::amigo)
    )
}

/** 5.0 → "5", 2.5 → "2,50" */
fun pz(n: Double): String = if (n == Math.floor(n)) n.toLong().toString() else "%.2f".format(java.util.Locale.ROOT, n).replace('.', ',')

private fun cantidad(texto: String): Double? = texto.replace(',', '.').toBigDecimalOrNull()?.takeIf { it > BigDecimal.ZERO && it.scale() <= 2 && it <= BigDecimal(100000) }?.toDouble()

private val Gris = Color(0xFF5E5A74)
private fun colorDe(texto: String) = Paleta[Math.floorMod(texto.hashCode(), Paleta.size)]

@Composable
private fun Inicial(texto: String, tam: Int = 56) {
    Box(Modifier.size(tam.dp).clip(Roseta).background(colorDe(texto)), contentAlignment = Alignment.Center) {
        Text(texto.take(1).uppercase(), color = Color.White, fontSize = (tam / 2.4f).sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
fun Placetas(app: MainActivity) {
    val sesion = app.sesion
    if (sesion?.rol != "junior") {
        Column(
            Modifier.fillMaxSize().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically)
        ) {
            Escena(R.drawable.d_cofre, Amarillo, 160.dp, Modifier.entra(0))
            Text("Tus placetas", fontSize = 28.sp, fontWeight = FontWeight.Bold)
            Text("Con tu cuenta Junior guardas placetas y las envías a tus amigos.", textAlign = TextAlign.Center, color = Gris)
            Boton("Entrar con PlacetaID", ocupado = app.ocupado) { app.entrar(false) }
            Boton("Crear cuenta", color = Amarillo) { app.pantalla = Pantalla.MENOR }
        }
        return
    }
    LaunchedEffect(Unit) { app.cargarMonedero() }
    AnimatedContent(app.hoja, Modifier.fillMaxSize(), transitionSpec = { (fadeIn(tween(240)) + scaleIn(tween(240), initialScale = 0.95f)) togetherWith fadeOut(tween(140)) }, label = "hoja") { hoja ->
        when (hoja) {
            "enviar" -> Enviar(app)
            "amigo" -> NuevoAmigo(app)
            "enviado" -> Enviado(app)
            else -> Cartera(app)
        }
    }
}

@Composable
private fun Cartera(app: MainActivity) {
    val m = app.monedero
    if (m == null || m.codigo.isEmpty()) {
        if (app.ocupado) Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Puntos() }
        else if (m == null) Fallo(R.drawable.d_nube, "No llegan tus placetas", "Están a salvo. Revisa la conexión y vuelve a probar.", "Probar otra vez", Modifier.fillMaxSize()) { app.cargarMonedero() }
        else Fallo(R.drawable.d_cofre, "Tu cofre aún no está abierto", "Pide a tu madre, padre o tutor que lo mire en PlacetaID.", "Probar otra vez", Modifier.fillMaxSize()) { app.cargarMonedero() }
        return
    }
    val saldo by animateFloatAsState(m.disponible.toFloat(), tween(900), label = "saldo")
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(30.dp)).background(Violeta)) {
                RosetaGiratoria(Color.White.copy(alpha = 0.14f), Modifier.size(190.dp).align(Alignment.TopEnd), 50)
                Column(Modifier.padding(22.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Tienes", color = Color.White)
                    Text("${pz(if (saldo == m.disponible.toFloat()) m.disponible else Math.floor(saldo.toDouble()))} Pz", color = Color.White, fontSize = 52.sp, fontWeight = FontWeight.Bold)
                    Text("Tu código: ${m.codigo}", Modifier.clip(CircleShape).background(Color.White).padding(horizontal = 14.dp, vertical = 6.dp), color = Tinta, fontWeight = FontWeight.SemiBold)
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Boton("Enviar", Modifier.weight(1f), activo = m.amigos.any { it.estado == "aprobado" }) { app.hoja = "enviar" }
                Boton("Nuevo amigo", Modifier.weight(1f), color = Amarillo) { app.hoja = "amigo" }
            }
        }
        item { Text("Mis amigos", fontSize = 22.sp, fontWeight = FontWeight.SemiBold) }
        if (m.amigos.isEmpty()) item { Tarjeta { Text("Todavía no tienes amigos aquí. Pídele a alguien su código.") } }
        else item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                items(m.amigos, key = { it.id }) { a ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Inicial(a.alias, 66)
                        Text(a.alias, fontWeight = FontWeight.SemiBold)
                        if (a.estado != "aprobado") Text(if (a.estado == "pendiente") "Por aprobar" else "No aprobado", fontSize = 12.sp, color = Gris)
                    }
                }
            }
        }
        item { Text("Movimientos", fontSize = 22.sp, fontWeight = FontWeight.SemiBold) }
        if (m.movimientos.isEmpty()) item { Tarjeta { Text("Aún no hay movimientos.") } }
        items(m.movimientos) { x ->
            Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(Color.White).padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(42.dp).clip(Roseta).background(if (x.entra) Verde else Rosa), contentAlignment = Alignment.Center) {
                    Text(if (x.entra) "↓" else "↑", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                }
                Column(Modifier.weight(1f).padding(horizontal = 12.dp)) {
                    Text(x.concepto, fontWeight = FontWeight.SemiBold)
                    Text(x.fecha, fontSize = 13.sp, color = Gris)
                }
                Text("${if (x.entra) "+" else "−"}${pz(x.importe)} Pz", fontWeight = FontWeight.Bold, fontSize = 18.sp)
            }
        }
    }
}

@Composable
private fun Enviar(app: MainActivity) {
    val amigos = app.monedero?.amigos.orEmpty().filter { it.estado == "aprobado" }
    var elegido by rememberSaveable { mutableStateOf(amigos.singleOrNull()?.id.orEmpty()) }
    var texto by rememberSaveable { mutableStateOf("") }
    var concepto by rememberSaveable { mutableStateOf("") }
    val importe = cantidad(texto)
    LazyColumn(Modifier.fillMaxSize().imePadding(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item { Text("¿A quién?", fontSize = 26.sp, fontWeight = FontWeight.Bold) }
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                items(amigos, key = { it.id }) { a ->
                    Column(
                        Modifier.pulsable { elegido = a.id }.clip(RoundedCornerShape(20.dp)).background(if (elegido == a.id) Color.White else Color.Transparent).padding(10.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Inicial(a.alias, if (elegido == a.id) 70 else 56)
                        Text(a.alias, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
        item { Text("¿Cuántas placetas?", fontSize = 22.sp, fontWeight = FontWeight.SemiBold) }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                listOf("1", "2", "5", "10").forEach { n ->
                    Box(Modifier.weight(1f).pulsable { texto = n }.clip(RoundedCornerShape(18.dp)).background(if (texto == n) Morado else Color.White).padding(vertical = 14.dp), contentAlignment = Alignment.Center) {
                        Text(n, color = if (texto == n) Color.White else Tinta, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
        item { OutlinedTextField(texto, { texto = it.take(9) }, Modifier.fillMaxWidth(), label = { Text("Otra cantidad") }, singleLine = true, shape = RoundedCornerShape(18.dp), keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal)) }
        item { OutlinedTextField(concepto, { concepto = it.take(80) }, Modifier.fillMaxWidth(), label = { Text("Mensaje (si quieres)") }, singleLine = true, shape = RoundedCornerShape(18.dp)) }
        item {
            val nombre = amigos.firstOrNull { it.id == elegido }?.alias
            Boton(
                if (nombre != null && importe != null) "Enviar ${pz(importe)} Pz a $nombre" else "Enviar",
                activo = nombre != null && importe != null, ocupado = app.ocupado
            ) { app.enviar(elegido, importe!!, concepto.trim()) }
        }
        item { Boton("Cancelar", color = Color.White) { app.hoja = null } }
    }
}

@Composable
private fun NuevoAmigo(app: MainActivity) {
    var codigo by rememberSaveable { mutableStateOf("") }
    var alias by rememberSaveable { mutableStateOf("") }
    LazyColumn(Modifier.fillMaxSize().imePadding(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item { Text("Nuevo amigo", fontSize = 26.sp, fontWeight = FontWeight.Bold) }
        item { Text("Pídele su código, el que sale en sus placetas. A veces tu madre, padre o tutor tiene que aprobarlo.", color = Gris) }
        item { OutlinedTextField(codigo, { codigo = it.uppercase().take(12) }, Modifier.fillMaxWidth(), label = { Text("Su código (PZ-0000-0000)") }, singleLine = true, shape = RoundedCornerShape(18.dp)) }
        item { OutlinedTextField(alias, { alias = it.take(40) }, Modifier.fillMaxWidth(), label = { Text("¿Cómo le llamas?") }, singleLine = true, shape = RoundedCornerShape(18.dp)) }
        item { Boton("Pedir amistad", activo = codigo.length == 12 && alias.isNotBlank(), ocupado = app.ocupado) { app.pedirAmigo(codigo, alias.trim()) } }
        item { Boton("Cancelar", color = Color.White) { app.hoja = null } }
    }
}

@Composable
private fun Enviado(app: MainActivity) {
    Box(Modifier.fillMaxSize().background(Verde)) {
        Confeti(Modifier.fillMaxSize(), cuantas = 30, semilla = 11)
        Column(Modifier.fillMaxSize().padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(18.dp, Alignment.CenterVertically)) {
            Escena(R.drawable.d_carta, Amarillo, 170.dp, Modifier.entra(0), R.drawable.d_cofre, R.drawable.d_estrella)
            Text("¡Enviadas!", fontSize = 34.sp, fontWeight = FontWeight.Bold)
            Boton("Volver a mis placetas", color = Color.White) { app.hoja = null }
        }
    }
}
