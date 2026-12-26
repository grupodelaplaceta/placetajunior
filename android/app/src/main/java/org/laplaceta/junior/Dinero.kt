package org.laplaceta.junior

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Monedas de 1, 2 y 5; billetes de 10 y 20. */
private val MONEDAS = listOf(1, 2, 5)
private val BILLETES = listOf(10, 20)

private fun colorDeValor(valor: Int) = when (valor) {
    1 -> Naranja
    2 -> Azul
    5 -> Amarillo
    10 -> Verde
    else -> Violeta
}

@Composable
fun Moneda(valor: Int, tam: Dp, modifier: Modifier = Modifier) {
    val tinta = if (valor == 2) Color.White else Tinta
    Box(modifier.size(tam).clip(Roseta).background(colorDeValor(valor)), contentAlignment = Alignment.Center) {
        Box(Modifier.size(tam * 0.7f).clip(CircleShape).border(2.dp, tinta.copy(alpha = 0.45f), CircleShape), contentAlignment = Alignment.Center) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text("$valor", color = tinta, fontSize = (tam.value * 0.3f).sp, lineHeight = (tam.value * 0.3f).sp, fontWeight = FontWeight.Bold)
                androidx.compose.material3.Text("Pz", color = tinta, fontSize = (tam.value * 0.14f).sp, lineHeight = (tam.value * 0.16f).sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun Billete(valor: Int, ancho: Dp, modifier: Modifier = Modifier) {
    Box(
        modifier.size(ancho, ancho * 0.52f).clip(RoundedCornerShape(ancho * 0.08f)).background(colorDeValor(valor))
            .padding(ancho * 0.04f).border(2.dp, Color.White.copy(alpha = 0.6f), RoundedCornerShape(ancho * 0.05f))
    ) {
        Box(Modifier.align(Alignment.CenterEnd).offset(x = ancho * 0.08f).size(ancho * 0.4f).clip(Roseta).background(Color.White.copy(alpha = 0.22f)))
        androidx.compose.material3.Text("$valor", Modifier.align(Alignment.Center), color = Color.White, fontSize = (ancho.value * 0.26f).sp, fontWeight = FontWeight.Bold)
        androidx.compose.material3.Text("Pz", Modifier.align(Alignment.BottomStart).padding(start = ancho * 0.05f), color = Color.White, fontSize = (ancho.value * 0.1f).sp, fontWeight = FontWeight.Bold)
        androidx.compose.material3.Text("$valor", Modifier.align(Alignment.TopStart).padding(start = ancho * 0.05f), color = Color.White, fontSize = (ancho.value * 0.1f).sp, fontWeight = FontWeight.Bold)
    }
}

@Composable
private fun Pieza(valor: Int, escala: Float, modifier: Modifier = Modifier) {
    if (valor in BILLETES) Billete(valor, 112.dp * escala, modifier) else Moneda(valor, 78.dp * escala, modifier)
}

/** Tres pasos, una cosa en cada pantalla: a quién, cuántas y confirmar. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun Enviar(app: MainActivity) {
    val amigos = app.monedero?.amigos.orEmpty().filter { it.estado == "aprobado" }
    val amigo = amigos.firstOrNull { it.id == app.destino }
    var concepto by rememberSaveable { mutableStateOf("") }
    val vibrar = LocalHapticFeedback.current
    val total = app.piezas.sum()
    val disponible = app.monedero?.disponible ?: 0.0
    val queda = disponible - total
    val paso = if (amigo == null) 1 else if (!app.confirmando || total == 0) 2 else 3
    fun meter(valor: Int) {
        if (valor > queda || app.piezas.size >= 24) return
        app.piezas = app.piezas + valor
        Sonido.efecto("pop")
        vibrar.performHapticFeedback(HapticFeedbackType.LongPress)
    }
    fun atras() {
        when (paso) {
            3 -> app.confirmando = false
            2 -> if (amigos.size > 1) { app.destino = ""; app.piezas = emptyList() } else app.hoja = null
            else -> app.hoja = null
        }
    }
    androidx.activity.compose.BackHandler { atras() }
    Column(Modifier.fillMaxSize().imePadding().verticalScroll(rememberScrollState()).padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Pasos(paso, listOf("Amigo", "Cuántas", "Enviar"))
        when {
            paso == 1 -> {
                Text("¿A quién?", fontSize = 28.sp, fontWeight = FontWeight.Bold)
                amigos.forEach { a ->
                    Row(
                        Modifier.fillMaxWidth().pulsable { app.destino = a.id }.clip(RoundedCornerShape(24.dp)).background(Color.White).padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Inicial(a.alias, 60)
                        Text(a.alias, fontSize = 22.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
            paso == 2 -> {
                Text(tr("¿Cuántas para %s?", amigo!!.alias), fontSize = 26.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(30.dp)).background(Violeta).padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    androidx.compose.material3.Text("$total Pz", color = Color.White, fontSize = 60.sp, fontWeight = FontWeight.Bold)
                    Text(tr("Te quedan %s Pz", pz(queda)), color = Color.White)
                }
                Text("Toca las monedas para sumar", color = Color(0xFF5E5A74), fontSize = 16.sp)
                FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    (MONEDAS + BILLETES).forEach { v ->
                        Box(Modifier.align(Alignment.CenterVertically).pulsable(v <= queda) { meter(v) }.graphicsLayer { alpha = if (v <= queda) 1f else 0.3f }) { Pieza(v, 1.1f) }
                    }
                }
                Boton("Seguir", activo = total > 0) { app.confirmando = true }
                if (total > 0) Boton("Borrar y empezar otra vez", color = Color.White) { app.piezas = emptyList() }
            }
            else -> {
                Inicial(amigo!!.alias, 90)
                Text(tr("Vas a enviar %s Pz a %s", "$total", amigo.alias), fontSize = 28.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                Text(tr("Te quedarán %s Pz", pz(queda)), color = Color(0xFF5E5A74), fontSize = 17.sp)
                Text("¿Añades un mensaje?", fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("¡Gracias!", "¡Felicidades!", "Para ti").forEach { m ->
                        val frase = tr(m)
                        Text(m, Modifier.pulsable { concepto = if (concepto == frase) "" else frase }.clip(CircleShape).background(if (concepto == frase) Violeta else Color.White).padding(horizontal = 18.dp, vertical = 12.dp),
                            color = if (concepto == frase) Color.White else Tinta, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
                Boton("Sí, enviar", color = Verde, ocupado = app.ocupado) { app.enviar(amigo.id, total.toDouble(), concepto) }
            }
        }
        Boton(if (paso == 1) "Cancelar" else "Atrás", color = Color.White) { atras() }
    }
}
