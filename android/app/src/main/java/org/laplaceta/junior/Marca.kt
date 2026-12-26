package org.laplaceta.junior

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** La cinta con los colores de las letras de «Junior». */
@Composable
fun CintaMarca(modifier: Modifier = Modifier) = Row(modifier.fillMaxWidth().height(6.dp)) {
    Paleta.forEach { Box(Modifier.weight(1f).height(6.dp).background(it)) }
}

/** El logotipo a color sobre una placa blanca, para los fondos de color. */
@Composable
fun LogoEnPlaca(alto: Dp, modifier: Modifier = Modifier) = Box(
    modifier.clip(RoundedCornerShape(30.dp)).background(Color.White).padding(horizontal = 26.dp, vertical = 14.dp)
) { Image(painterResource(R.drawable.logo_color), "Placeta Junior", Modifier.height(alto)) }
