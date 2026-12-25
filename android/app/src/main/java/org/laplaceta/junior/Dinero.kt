package org.laplaceta.junior

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex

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

/** Una pieza de la cartera: se toca o se arrastra hasta la hucha. Apagada si no queda tanto. */
@Composable
private fun DeLaCartera(valor: Int, activa: Boolean, hucha: () -> Rect, alMeter: () -> Unit) {
    var arrastre by remember { mutableStateOf(Offset.Zero) }
    var cogida by remember { mutableStateOf(false) }
    var sitio by remember { mutableStateOf(Rect.Zero) }
    val meter by rememberUpdatedState(alMeter)
    val tamano by animateFloatAsState(if (cogida) 1.18f else 1f, spring(dampingRatio = 0.5f), label = "cogida")
    Box(
        Modifier.zIndex(if (cogida) 1f else 0f).onGloballyPositioned { sitio = it.boundsInRoot() }
            .graphicsLayer { translationX = arrastre.x; translationY = arrastre.y }
            .pointerInput(activa) {
                if (!activa) return@pointerInput
                detectDragGestures(
                    onDragStart = { cogida = true },
                    onDragEnd = {
                        // Vale en cuanto el centro de la pieza llega a la hucha
                        if (hucha().contains(sitio.center + arrastre)) meter()
                        arrastre = Offset.Zero
                        cogida = false
                    },
                    onDragCancel = { arrastre = Offset.Zero; cogida = false }
                ) { cambio, cuanto -> cambio.consume(); arrastre += cuanto }
            }
            .pulsable(activa) { meter() }
            .graphicsLayer { scaleX = tamano; scaleY = tamano; alpha = if (activa) 1f else 0.3f }
    ) { Pieza(valor, 1f) }
}

/** Cae dentro de la hucha con un rebote. */
@Composable
private fun EnLaHucha(valor: Int, giro: Float, alQuitar: () -> Unit) {
    val caida = remember { Animatable(0f) }
    LaunchedEffect(Unit) { caida.animateTo(1f, spring(dampingRatio = Spring.DampingRatioMediumBouncy, stiffness = Spring.StiffnessLow)) }
    Pieza(valor, 0.68f, Modifier.graphicsLayer { translationY = (1f - caida.value) * -90.dp.toPx() }.rotate(giro).pulsable { alQuitar() })
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun Enviar(app: MainActivity) {
    val amigos = app.monedero?.amigos.orEmpty().filter { it.estado == "aprobado" }
    var elegido by rememberSaveable { mutableStateOf(amigos.singleOrNull()?.id.orEmpty()) }
    var concepto by rememberSaveable { mutableStateOf("") }
    var hucha by remember { mutableStateOf(Rect.Zero) }
    val vibrar = LocalHapticFeedback.current
    val total = app.piezas.sum()
    val queda = (app.monedero?.disponible ?: 0.0) - total
    val nombre = amigos.firstOrNull { it.id == elegido }?.alias
    fun meter(valor: Int) {
        if (valor > queda || app.piezas.size >= 24) return
        app.piezas = app.piezas + valor
        Sonido.efecto("pop")
        vibrar.performHapticFeedback(HapticFeedbackType.LongPress)
    }
    Column(Modifier.fillMaxSize().imePadding().verticalScroll(rememberScrollState()).padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("¿A quién?", fontSize = 24.sp, fontWeight = FontWeight.Bold)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            amigos.forEach { a ->
                Column(
                    Modifier.pulsable { elegido = a.id }.clip(RoundedCornerShape(18.dp)).background(if (elegido == a.id) Color.White else Color.Transparent).padding(8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Inicial(a.alias, if (elegido == a.id) 58 else 46)
                    Text(a.alias, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                }
            }
        }
        // La hucha: aquí van cayendo las piezas
        Column(
            Modifier.fillMaxWidth().onGloballyPositioned { hucha = it.boundsInRoot() }.clip(RoundedCornerShape(28.dp)).background(Morado).padding(14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(if (nombre == null) "La hucha" else tr("La hucha de %s", nombre), color = Color.White, fontWeight = FontWeight.SemiBold)
            androidx.compose.material3.Text("$total Pz", color = Color.White, fontSize = 40.sp, fontWeight = FontWeight.Bold)
            Box(Modifier.fillMaxWidth().heightIn(min = 112.dp), contentAlignment = Alignment.Center) {
                if (app.piezas.isEmpty()) Text("Toca o arrastra aquí tus monedas y billetes", color = Color.White.copy(alpha = 0.8f), textAlign = TextAlign.Center)
                else FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    app.piezas.forEachIndexed { i, valor ->
                        key(i, valor) {
                            EnLaHucha(valor, ((i * 37) % 17 - 8).toFloat()) { app.piezas = app.piezas.filterIndexed { n, _ -> n != i } }
                        }
                    }
                }
            }
            if (app.piezas.isNotEmpty()) TextButton(onClick = { app.piezas = emptyList() }) { Text("Vaciar la hucha", color = Color.White) }
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("Tu cartera", fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
            Text(tr("Te quedan %s Pz", pz(queda)), color = Color(0xFF5E5A74))
        }
        Row(Modifier.fillMaxWidth().zIndex(1f), horizontalArrangement = Arrangement.SpaceEvenly) {
            MONEDAS.forEach { v -> DeLaCartera(v, v <= queda, { hucha }) { meter(v) } }
        }
        Row(Modifier.fillMaxWidth().zIndex(2f), horizontalArrangement = Arrangement.SpaceEvenly) {
            BILLETES.forEach { v -> DeLaCartera(v, v <= queda, { hucha }) { meter(v) } }
        }
        OutlinedTextField(concepto, { concepto = it.take(80) }, Modifier.fillMaxWidth(), label = { Text("Mensaje (si quieres)") }, singleLine = true, shape = RoundedCornerShape(18.dp))
        Boton(
            if (nombre != null && total > 0) tr("Enviar %s Pz a %s", "$total", nombre) else "Enviar",
            activo = nombre != null && total > 0, ocupado = app.ocupado
        ) { app.enviar(elegido, total.toDouble(), concepto.trim()) }
        Boton("Cancelar", color = Color.White) { app.hoja = null }
    }
}
