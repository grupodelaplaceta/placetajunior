package org.laplaceta.junior

import android.graphics.BitmapFactory
import android.util.Base64
import android.util.LruCache
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.net.HttpURLConnection
import java.net.URL

private val memoria = object : LruCache<String, ImageBitmap>(24 * 1024 * 1024) {
    override fun sizeOf(key: String, value: ImageBitmap) = value.width * value.height * 4
}

/** Descarga una imagen de la web (o la lee de un data:), reducida a lo que se va a ver. */
private suspend fun cargar(direccion: String): ImageBitmap? = withContext(Dispatchers.IO) {
    memoria.get(direccion) ?: try {
        val bytes = if (direccion.startsWith("data:")) {
            Base64.decode(direccion.substringAfter("base64,", ""), Base64.DEFAULT)
        } else (if (direccion.startsWith("$WEB/img/")) Incluido.leer(direccion.removePrefix(WEB).substringBefore('?')) else null) ?: run {
            val c = URL(direccion).openConnection() as HttpURLConnection
            c.connectTimeout = 10000
            c.readTimeout = 15000
            c.useCaches = true
            c.inputStream.use { it.readBytes() }
        }
        val medidas = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, medidas)
        val opciones = BitmapFactory.Options()
        opciones.inSampleSize = 1
        while (medidas.outWidth / (opciones.inSampleSize * 2) >= 800) opciones.inSampleSize *= 2
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, opciones)?.asImageBitmap()?.also { memoria.put(direccion, it) }
    } catch (e: Exception) {
        null
    }
}

@Composable
fun ImagenWeb(direccion: String, fondo: Color, modifier: Modifier, mientras: @Composable () -> Unit = {}) {
    val imagen by produceState<ImageBitmap?>(memoria.get(direccion), direccion) {
        if (direccion.isNotEmpty()) value = cargar(direccion)
    }
    Box(modifier.background(fondo), contentAlignment = Alignment.Center) {
        Crossfade(imagen, label = "imagen") { lista ->
            if (lista != null) Image(lista, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            else Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { mientras() }
        }
    }
}
