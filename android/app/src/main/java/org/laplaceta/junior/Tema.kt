package org.laplaceta.junior

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight

// Colores planos de la paleta del logotipo
val Morado = Color(0xFF6D28D9)
val MoradoOscuro = Color(0xFF5B21B6)
val Tinta = Color(0xFF1D1744)
val Rosa = Color(0xFFF0506E)
val Naranja = Color(0xFFFF8A00)
val Amarillo = Color(0xFFFFC400)
val Verde = Color(0xFF12C994)
val Rojo = Color(0xFFE5484D)
val Azul = Color(0xFF2E8BFF)
val Violeta = Color(0xFF7C3AED)
val Fondo = Color(0xFFF7F6FD)
val Paleta = listOf(Rosa, Naranja, Amarillo, Verde, Azul, Violeta)

val Fredoka = FontFamily(
    Font(R.font.fredoka_400, FontWeight.Normal),
    Font(R.font.fredoka_500, FontWeight.Medium),
    Font(R.font.fredoka_600, FontWeight.SemiBold),
    Font(R.font.fredoka_700, FontWeight.Bold)
)

@Composable
fun TemaJunior(contenido: @Composable () -> Unit) {
    val t = Typography()
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = Morado, secondary = Naranja, background = Fondo, surface = Color.White,
            onSurface = Tinta, onBackground = Tinta, error = Color(0xFFC62850)
        ),
        typography = Typography(
            bodyLarge = t.bodyLarge.copy(fontFamily = Fredoka),
            bodyMedium = t.bodyMedium.copy(fontFamily = Fredoka),
            bodySmall = t.bodySmall.copy(fontFamily = Fredoka),
            labelLarge = t.labelLarge.copy(fontFamily = Fredoka),
            labelMedium = t.labelMedium.copy(fontFamily = Fredoka),
            titleLarge = t.titleLarge.copy(fontFamily = Fredoka),
            titleMedium = t.titleMedium.copy(fontFamily = Fredoka)
        ),
        content = contenido
    )
}
