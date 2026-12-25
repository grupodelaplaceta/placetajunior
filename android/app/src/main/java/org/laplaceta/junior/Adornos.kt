package org.laplaceta.junior

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Matrix
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin
import kotlin.random.Random

private val contorno by lazy { PathParser().parsePathString(FORMA).toPath() }

/** La roseta oficial del Grupo de La Placeta, centrada en el hueco que se le dé. */
fun caminoRoseta(size: Size): Path {
    val escala = min(size.width / FORMA_ANCHO, size.height / FORMA_ALTO)
    val matriz = Matrix()
    matriz.translate((size.width - FORMA_ANCHO * escala) / 2f, (size.height - FORMA_ALTO * escala) / 2f)
    matriz.scale(escala, escala)
    matriz.translate(-FORMA_X, -FORMA_Y)
    return Path().apply { addPath(contorno); transform(matriz) }
}

object Roseta : Shape {
    override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density) =
        Outline.Generic(caminoRoseta(size))
}

@Composable
fun Vueltas(segundos: Int): Float {
    val giro by rememberInfiniteTransition(label = "giro").animateFloat(
        0f, 360f, infiniteRepeatable(tween(segundos * 1000, easing = LinearEasing)), label = "grados"
    )
    return giro
}

@Composable
fun RosetaGiratoria(color: Color, modifier: Modifier, segundos: Int = 30) {
    val giro = Vueltas(segundos)
    Canvas(modifier) { rotate(giro) { drawPath(caminoRoseta(size), color) } }
}

/** Candela recortada con la forma de la roseta, sobre una sola roseta que gira despacio. */
@Composable
fun CandelaEnRoseta(foto: Int, tam: Dp, color: Color, modifier: Modifier = Modifier, encuadre: Alignment = Alignment.BottomCenter) {
    Box(modifier.size(tam), contentAlignment = Alignment.Center) {
        RosetaGiratoria(Color.White, Modifier.fillMaxSize(), 40)
        Box(Modifier.size(tam * 0.88f).clip(Roseta).background(color), contentAlignment = Alignment.BottomCenter) {
            Image(painterResource(foto), null, Modifier.fillMaxSize().padding(top = tam * 0.04f), contentScale = ContentScale.Crop, alignment = encuadre)
        }
    }
}

/** Rosetas pequeñas que flotan por el fondo. */
@Composable
fun Confeti(modifier: Modifier = Modifier, cuantas: Int = 14, semilla: Int = 7) {
    val piezas = remember {
        val azar = Random(semilla)
        List(cuantas) { floatArrayOf(azar.nextFloat(), azar.nextFloat(), azar.nextFloat(), azar.nextFloat()) }
    }
    val t by rememberInfiniteTransition(label = "flota").animateFloat(
        0f, (2 * PI).toFloat(), infiniteRepeatable(tween(7000, easing = LinearEasing)), label = "fase"
    )
    Canvas(modifier) {
        piezas.forEachIndexed { i, p ->
            val tam = (10 + 18 * p[2]).dp.toPx()
            val x = p[0] * size.width + cos(t + p[3] * 6) * 8.dp.toPx()
            val y = p[1] * size.height + sin(t + p[3] * 6) * 12.dp.toPx()
            val camino = caminoRoseta(Size(tam, tam)).apply { translate(Offset(x, y)) }
            drawPath(camino, Paleta[i % Paleta.size].copy(alpha = 0.85f))
        }
    }
}

/** Seis puntos de colores saltando, como en la web. */
@Composable
fun Puntos(modifier: Modifier = Modifier, tam: Dp = 12.dp, colores: List<Color> = Paleta) {
    val t = rememberInfiniteTransition(label = "puntos")
    Row(modifier, horizontalArrangement = Arrangement.spacedBy(tam * 0.7f)) {
        colores.forEachIndexed { i, color ->
            val y by t.animateFloat(0f, 0f, infiniteRepeatable(keyframes {
                durationMillis = 1000
                0f at i * 90
                -1f at i * 90 + 220 using FastOutSlowInEasing
                0f at i * 90 + 440
            }, RepeatMode.Restart), label = "salto$i")
            Box(Modifier.size(tam).graphicsLayer { translationY = y * tam.toPx() }.clip(CircleShape).background(color))
        }
    }
}

/** Entrada escalonada: aparece subiendo con un pequeño rebote. */
@Composable
fun Modifier.entra(orden: Int = 0): Modifier {
    val v = remember { Animatable(0f) }
    LaunchedEffect(Unit) {
        kotlinx.coroutines.delay(70L * orden)
        v.animateTo(1f, spring(dampingRatio = 0.7f, stiffness = Spring.StiffnessLow))
    }
    return graphicsLayer {
        alpha = v.value.coerceIn(0f, 1f)
        translationY = (1f - v.value) * 40.dp.toPx()
    }
}

/** Pulsar encoge un poco la pieza. */
@Composable
fun Modifier.pulsable(activo: Boolean = true, alPulsar: () -> Unit): Modifier {
    val fuente = remember { MutableInteractionSource() }
    val pulsado by fuente.collectIsPressedAsState()
    val escala by animateFloatAsState(if (pulsado) 0.95f else 1f, spring(dampingRatio = 0.5f), label = "pulso")
    return graphicsLayer { scaleX = escala; scaleY = escala }
        .clickable(fuente, indication = null, enabled = activo, onClick = alPulsar)
}

@Composable
fun Boton(
    texto: String,
    modifier: Modifier = Modifier,
    activo: Boolean = true,
    color: Color = Morado,
    ocupado: Boolean = false,
    alPulsar: () -> Unit
) {
    val tinta = if (color == Amarillo || color == Naranja || color == Color.White || color == Fondo) Tinta else Color.White
    Box(
        modifier.fillMaxWidth().heightIn(min = 58.dp)
            .pulsable(activo && !ocupado, alPulsar)
            .graphicsLayer { alpha = if (activo || ocupado) 1f else 0.45f }
            .clip(RoundedCornerShape(20.dp)).background(color).padding(horizontal = 18.dp, vertical = 14.dp),
        contentAlignment = Alignment.Center
    ) {
        if (ocupado) Puntos(tam = 9.dp, colores = List(3) { tinta })
        else Text(texto, color = tinta, fontFamily = Fredoka, fontSize = 19.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
    }
}
