package org.laplaceta.junior

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

/** Intro con el logotipo mientras se cargan las actividades. */
@Composable
fun Intro() {
    val logo = remember { Animatable(0f) }
    LaunchedEffect(Unit) { logo.animateTo(1f, spring(dampingRatio = 0.5f, stiffness = Spring.StiffnessLow)) }
    Box(
        Modifier.fillMaxSize().background(Color.White).semantics { contentDescription = "Cargando Placeta Junior" },
        contentAlignment = Alignment.Center
    ) {
        Confeti(Modifier.fillMaxSize().graphicsLayer { alpha = logo.value.coerceIn(0f, 1f) }, cuantas = 22)
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(36.dp)) {
            Image(
                painterResource(R.drawable.logo_color), null,
                Modifier.padding(horizontal = 40.dp).widthIn(max = 420.dp).fillMaxWidth().graphicsLayer {
                    val s = 0.55f + 0.45f * logo.value
                    scaleX = s; scaleY = s; alpha = (logo.value * 2f).coerceIn(0f, 1f)
                }
            )
            Puntos(tam = 14.dp)
        }
    }
}
