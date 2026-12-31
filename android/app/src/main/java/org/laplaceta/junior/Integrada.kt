package org.laplaceta.junior

import android.content.res.AssetManager
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayInputStream

/*
 * Lo que va dentro de la app: el reproductor con todos sus tipos de actividad, los niveles de Code y la Biblioteca.
 * Son los archivos de la web, empaquetados al compilar (tools/web-app.mjs). El visor los pide con su dirección de
 * siempre y la app responde desde el móvil; solo lo que no está dentro (premios, catálogo) sale a la red.
 */
object Incluido {
    lateinit var assets: AssetManager

    private val TIPOS = mapOf(
        "html" to "text/html", "js" to "text/javascript", "css" to "text/css", "json" to "application/json", "webmanifest" to "application/json",
        "svg" to "image/svg+xml", "webp" to "image/webp", "png" to "image/png", "jpg" to "image/jpeg", "gif" to "image/gif",
        "woff2" to "font/woff2", "woff" to "font/woff", "wav" to "audio/wav", "mp3" to "audio/mpeg"
    )
    private val DE_TEXTO = setOf("html", "js", "css", "json", "webmanifest", "svg")

    private val rutas: List<Pair<Regex, String>> by lazy {
        runCatching {
            val lista = JSONArray(texto("web/rutas.json"))
            (0 until lista.length()).map { lista.getJSONArray(it) }.map { Regex(it.getString(0)) to it.getString(1) }
        }.getOrDefault(emptyList())
    }

    private fun texto(archivo: String) = assets.open(archivo).bufferedReader().use { it.readText() }

    fun json(archivo: String): JSONObject? = runCatching { JSONObject(texto("web/data/$archivo.json")) }.getOrNull()

    /** El archivo de la app que corresponde a una dirección de la web. Sonidos y miniaturas de juegos ya iban en otras carpetas. */
    private fun archivo(ruta: String): String {
        val r = ruta.removePrefix("/")
        return when {
            r.startsWith("sounds/") -> r.removePrefix("sounds/")
            r.startsWith("img/juegos/") -> "infantil/miniaturas/" + r.removePrefix("img/juegos/")
            else -> "web/" + (rutas.firstOrNull { it.first.containsMatchIn(ruta) }?.second ?: r)
        }
    }

    fun leer(ruta: String): ByteArray? =
        if (".." in ruta) null else runCatching { assets.open(archivo(ruta)).use { it.readBytes() } }.getOrNull()

    /** Respuesta para el visor, o null si no está dentro y hay que pedirlo a la red. */
    fun responder(peticion: WebResourceRequest, alEmpezar: String): WebResourceResponse? {
        val url = peticion.url
        if (peticion.method != "GET" || url.scheme != "https" || "https://${url.host}" != WEB) return null
        val ruta = url.path.orEmpty()
        if (ruta.startsWith("/api/")) return null
        val extension = archivo(ruta).substringAfterLast('.')
        val tipo = TIPOS[extension] ?: return null
        var datos = leer(ruta) ?: return null
        // El idioma, las letras y el sonido de la app quedan puestos antes de que arranque la página
        if (extension == "html") datos = String(datos).replaceFirst("<head>", "<head><script>$alEmpezar</script>").toByteArray()
        // La vista previa de Code está aislada (sin origen) y necesita este permiso para leer letras y dibujos
        val cabeceras = mutableMapOf("Access-Control-Allow-Origin" to "*", "Cache-Control" to "no-store")
        val codificacion = if (extension in DE_TEXTO) "utf-8" else null
        // La música se pide por trozos
        val trozo = peticion.requestHeaders.entries.firstOrNull { it.key.equals("Range", true) }?.value?.let { Regex("bytes=(\\d+)-(\\d*)").matchEntire(it) }
        if (trozo != null) {
            val desde = trozo.groupValues[1].toIntOrNull() ?: 0
            val hasta = (trozo.groupValues[2].toIntOrNull() ?: datos.lastIndex).coerceAtMost(datos.lastIndex)
            if (desde <= hasta) {
                cabeceras["Accept-Ranges"] = "bytes"
                cabeceras["Content-Range"] = "bytes $desde-$hasta/${datos.size}"
                cabeceras["Content-Length"] = "${hasta - desde + 1}"
                return WebResourceResponse(tipo, codificacion, 206, "Partial Content", cabeceras, ByteArrayInputStream(datos, desde, hasta - desde + 1))
            }
        }
        return WebResourceResponse(tipo, codificacion, 200, "OK", cabeceras, ByteArrayInputStream(datos))
    }
}

data class NivelCode(val id: String, val nombre: String, val imagen: String)

data class MundoCode(val color: Color, val edad: String, val nombre: String, val niveles: List<NivelCode>)

private fun JSONObject.nombre(): String {
    val propio = optJSONObject("traducciones")?.optJSONObject(Ajustes.idioma)?.optString("titulo").orEmpty()
    return propio.ifEmpty { optString("titulo") }
}

private fun JSONArray?.lista(): List<JSONObject> = if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it) }

/** Los mundos del camino y, al final, los retos para mayores. */
fun mundosCode(): List<MundoCode> {
    val datos = Incluido.json("niveles-code") ?: return emptyList()
    val niveles = datos.optJSONArray("actividades").lista() + datos.optJSONArray("mayores").lista()
    return datos.optJSONArray("mundos").lista().map { m ->
        MundoCode(
            Color(android.graphics.Color.parseColor(m.getString("color"))), m.getString("edad") + " años", m.nombre(),
            niveles.filter { it.optString("mundo") == m.getString("id") }.map { NivelCode(it.getString("id"), it.nombre(), it.optString("miniatura_url").let { x -> if (x.isEmpty()) x else WEB + x }) }
        )
    }
}

private const val ESTRELLA = "M12 3l2.6 5.6l6 .7l-4.5 4.2l1.2 6l-5.3-3l-5.3 3l1.2-6L3.4 9.3l6-.7z"

/** El camino de Code: los mundos con su edad, los niveles superados y un botón para seguir por donde iba. */
@Composable
fun CaminoCode(app: MainActivity) {
    val mundos = remember(Ajustes.idioma) { mundosCode() }
    val hechos = app.nivelesHechos
    // El último nivel del camino es libre («Crea lo que quieras»): no se supera, así que no cuenta como pendiente
    val pendiente = mundos.dropLast(1).flatMap { it.niveles }.firstOrNull { it.id !in hechos && it.id != "pjw-crear" }
    Column(Modifier.fillMaxSize().background(Fondo)) {
        Barra(app, "Code")
        LazyVerticalGrid(
            GridCells.Adaptive(150.dp), Modifier.weight(1f).navigationBarsPadding(), contentPadding = PaddingValues(16.dp, 16.dp, 16.dp, 28.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp), verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (pendiente != null) item(span = { GridItemSpan(maxLineSpan) }) {
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(26.dp)).background(MoradoOscuro).padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Programa con Candela, paso a paso", fontSize = 22.sp, lineHeight = 26.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    if (hechos.isNotEmpty()) Text(pendiente.nombre, color = Color.White)
                    Boton(if (hechos.isEmpty()) "¡Empezar!" else "¡Seguir!", Modifier.widthIn(max = 420.dp), color = Amarillo) { app.abrirNivel(pendiente.id, pendiente.nombre) }
                }
            }
            mundos.forEachIndexed { i, mundo ->
                item(key = "m$i", span = { GridItemSpan(maxLineSpan) }) {
                    Row(Modifier.padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(Modifier.size(38.dp).clip(Roseta).background(mundo.color), contentAlignment = Alignment.Center) { Text("${i + 1}", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp) }
                        Text(mundo.nombre, Modifier.weight(1f), fontSize = 21.sp, lineHeight = 24.sp, fontWeight = FontWeight.Bold, color = Tinta)
                        Text(mundo.edad, Modifier.clip(CircleShape).background(Color.White).padding(horizontal = 12.dp, vertical = 6.dp), fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = Tinta)
                    }
                }
                items(mundo.niveles, key = { it.id }) { nivel -> TarjetaNivel(app, nivel, mundo.niveles.indexOf(nivel) + 1, mundo.color, nivel.id in hechos, nivel == pendiente) }
            }
            item(span = { GridItemSpan(maxLineSpan) }) {
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) { Boton("Taller con todos los bloques", Modifier.widthIn(max = 420.dp), color = Color.White) { app.abrirWeb("$WEB/code/taller", "Code", dentro = true) } }
            }
        }
    }
}

@Composable
private fun TarjetaNivel(app: MainActivity, nivel: NivelCode, numero: Int, color: Color, hecho: Boolean, ahora: Boolean) {
    val forma = RoundedCornerShape(22.dp)
    Column(Modifier.pulsable { Sonido.efecto("abrir"); app.abrirNivel(nivel.id, nivel.nombre) }.clip(forma).background(Color.White).border(3.dp, if (ahora) Amarillo else Color.Transparent, forma)) {
        val marco = Modifier.fillMaxWidth().aspectRatio(16f / 9f)
        if (nivel.imagen.isEmpty()) Box(marco.background(color), contentAlignment = Alignment.Center) { Icono("M8 7l-5 5l5 5 M16 7l5 5l-5 5 M14 4l-4 16", Color.White, 38.dp) }
        else ImagenWeb(nivel.imagen, color, marco)
        Row(Modifier.fillMaxWidth().padding(10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(Modifier.size(30.dp).clip(CircleShape).background(if (hecho) Amarillo else Fondo), contentAlignment = Alignment.Center) {
                if (hecho) Icono(ESTRELLA, Tinta, 20.dp) else Text("$numero", fontWeight = FontWeight.Bold, color = Tinta)
            }
            Text(nivel.nombre, Modifier.weight(1f), fontSize = 15.sp, lineHeight = 18.sp, minLines = 2, maxLines = 2, fontWeight = FontWeight.SemiBold, color = Tinta, overflow = TextOverflow.Ellipsis)
        }
    }
}
