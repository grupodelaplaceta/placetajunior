package org.laplaceta.junior

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONObject

/** Actividad de pago que todavía no se puede jugar. estado: sin_cuenta, sin_comprar, pendiente o rechazada. */
data class Cobro(val id: String, val titulo: String, val precio: Int, val estado: String)

fun precioDe(actividad: JSONObject): Int =
    actividad.optInt("precio_licencia").takeIf { it > 0 } ?: actividad.optJSONObject("contenido")?.optInt("precio_licencia") ?: 0

@Composable
fun DialogoCompra(app: MainActivity, cobro: Cobro) {
    Box(Modifier.fillMaxSize().background(Color(0xB3000000)).pulsable { app.cobro = null }, contentAlignment = Alignment.Center) {
        Column(
            Modifier.padding(24.dp).clip(RoundedCornerShape(28.dp)).background(Color.White).pulsable {}.padding(22.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(cobro.titulo, fontSize = 20.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
            Text(tr("Cuesta %s Pz", cobro.precio), fontSize = 26.sp, fontWeight = FontWeight.Bold, color = Morado)
            val explicacion = when (cobro.estado) {
                "sin_cuenta" -> "Entra con tu cuenta Junior para comprarla."
                "pendiente" -> "Ya se la has pedido a tu tutor. Tiene que aprobarla en PlacetaID."
                "rechazada" -> "Tu tutor no ha aprobado esta compra."
                else -> "Se paga una sola vez con tus Placetas."
            }
            Text(explicacion, fontSize = 16.sp, textAlign = TextAlign.Center)
            if (cobro.estado == "sin_comprar") Boton("Comprar", Modifier.fillMaxWidth(), color = Amarillo, activo = !app.ocupado) { app.comprar(cobro) }
            Boton("Cerrar", Modifier.fillMaxWidth(), color = Color.White) { app.cobro = null }
        }
    }
}
