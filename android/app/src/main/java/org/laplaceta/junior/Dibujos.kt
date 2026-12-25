package org.laplaceta.junior

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val PASTEL = listOf(Color(0xFFFFF3C4), Color(0xFFDCE6FF), Color(0xFFDDF4FC), Color(0xFFE3FBE6), Color(0xFFFFE3EF), Color(0xFFEFE7FF))

/** Un dibujo dentro de la roseta. */
@Composable
fun Medalla(dibujo: Int, color: Color, tam: Dp, modifier: Modifier = Modifier) {
    Box(modifier.size(tam).clip(Roseta).background(color), contentAlignment = Alignment.Center) {
        Box(Modifier.size(tam * 0.76f).clip(Roseta).background(Color.White), contentAlignment = Alignment.Center) {
            Image(painterResource(dibujo), null, Modifier.size(tam * 0.52f))
        }
    }
}

/** Tarjetita blanca con fondo pastel, como en las miniaturas. */
@Composable
private fun Carta(dibujo: Int, lado: Dp, pastel: Color, giro: Float, modifier: Modifier) {
    Box(modifier.size(lado).rotate(giro).clip(RoundedCornerShape(lado * 0.24f)).background(Color.White).padding(lado * 0.09f)) {
        Box(Modifier.size(lado).clip(RoundedCornerShape(lado * 0.18f)).background(pastel), contentAlignment = Alignment.Center) {
            Image(painterResource(dibujo), null, Modifier.size(lado * 0.62f))
        }
    }
}

/** Composición al estilo de las miniaturas: la roseta con un dibujo, dos tarjetas y estrellas que flotan. */
@Composable
fun Escena(dibujo: Int, color: Color, tam: Dp, modifier: Modifier = Modifier, izquierda: Int = R.drawable.d_libro, derecha: Int = R.drawable.d_estrella) {
    val flota by rememberInfiniteTransition(label = "escena").animateFloat(-1f, 1f, infiniteRepeatable(tween(2600), RepeatMode.Reverse), label = "flota")
    Box(modifier.size(tam * 1.34f, tam * 1.08f)) {
        Medalla(dibujo, color, tam, Modifier.align(Alignment.Center))
        Carta(izquierda, tam * 0.36f, PASTEL[1], -12f, Modifier.align(Alignment.BottomStart).graphicsLayer { translationY = flota * 5.dp.toPx() })
        Carta(derecha, tam * 0.34f, PASTEL[4], 11f, Modifier.align(Alignment.TopEnd).graphicsLayer { translationY = -flota * 5.dp.toPx() })
        Box(Modifier.size(tam * 0.11f).align(Alignment.TopStart).offset(x = tam * 0.1f, y = tam * 0.12f).clip(Roseta).background(Amarillo))
        Box(Modifier.size(tam * 0.08f).align(Alignment.BottomEnd).offset(x = -tam * 0.08f, y = -tam * 0.1f).clip(Roseta).background(Verde))
    }
}

/** Pantalla para cuando algo no sale: qué ha pasado y cómo seguir. */
@Composable
fun Fallo(dibujo: Int, titulo: String, texto: String, boton: String, modifier: Modifier = Modifier, ocupado: Boolean = false, alPulsar: () -> Unit) {
    Column(
        modifier.fillMaxWidth().padding(28.dp), horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(14.dp, Alignment.CenterVertically)
    ) {
        Escena(dibujo, Rosa, 150.dp, Modifier.entra(0), R.drawable.d_nube, R.drawable.d_luna)
        Text(titulo, fontSize = 25.sp, lineHeight = 30.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        Text(texto, textAlign = TextAlign.Center, color = Color(0xFF5E5A74))
        Boton(boton, ocupado = ocupado, alPulsar = alPulsar)
    }
}
