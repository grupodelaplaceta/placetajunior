package org.laplaceta.junior

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.max

/* En tableta el contenido no crece con la pantalla: se queda en una medida cómoda y se centra. */

/** Desde aquí se considera tableta (o móvil muy ancho, tumbado). */
@Composable
fun esAncha(): Boolean = LocalConfiguration.current.screenWidthDp >= 600

/** Un móvil tumbado: sobra ancho y falta alto. */
@Composable
fun esBaja(): Boolean = LocalConfiguration.current.let { it.screenHeightDp < 480 && it.screenWidthDp >= 560 }

/** Margen lateral, dentro de [ancho], para que lo de dentro no pase de esa medida. */
fun margenPara(ancho: Dp, medida: Dp, minimo: Dp): Dp = max(minimo, (ancho - medida) / 2)

/** Columna central de anchura limitada. */
@Composable
fun Centrado(ancho: Dp = 560.dp, contenido: @Composable BoxScope.() -> Unit) {
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) { Box(Modifier.widthIn(max = ancho).fillMaxWidth(), content = contenido) }
}
