package org.laplaceta.junior

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.BitmapFactory
import android.util.Log
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.WebChromeClient
import android.speech.tts.TextToSpeech
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import org.json.JSONArray
import java.io.ByteArrayInputStream
import java.util.Locale

/*
 * Juegos de infantil (3 a 5 años). La lista, la barra y los botones son nativos; el dibujo de cada juego lo hace
 * el mismo motor que la web, empaquetado dentro de la app al compilar (tools/infantil.mjs). No usa la red.
 */

data class JuegoInfantil(val clave: String, val grupo: Int, val es: String, val ca: String, val en: String, val miniatura: String) {
    val nombre get() = when (Ajustes.idioma) { "ca" -> ca; "en" -> en; else -> es }
}

/** El orden es el de los grupos de la web. */
private val GRUPOS = listOf(
    "Pintar" to Rosa, "Música" to Violeta, "Explota y toca" to Naranja, "Sigue el dedo" to Azul, "Arrastra y construye" to Verde,
    "Piensa y juega" to Morado, "Más diversión" to Rosa, "Puzles" to Azul, "Trazos y letras" to Naranja, "Agarra y desliza" to Verde
)

private var guardados: List<JuegoInfantil>? = null

fun juegosInfantiles(c: Context): List<JuegoInfantil> = guardados ?: runCatching {
    val lista = JSONArray(c.assets.open("infantil-catalogo.json").bufferedReader().use { it.readText() })
    (0 until lista.length()).map { lista.getJSONObject(it) }.map {
        JuegoInfantil(it.getString("n"), it.getInt("c"), it.getString("es"), it.getString("ca"), it.getString("en"), it.getString("m"))
    }
}.getOrDefault(emptyList()).also { guardados = it }

@Composable
private fun Miniatura(juego: JuegoInfantil, modifier: Modifier) {
    val contexto = LocalContext.current
    val imagen = remember(juego.miniatura) {
        runCatching { contexto.assets.open("infantil/miniaturas/${juego.miniatura}").use { BitmapFactory.decodeStream(it) }.asImageBitmap() }.getOrNull()
    }
    if (imagen != null) Image(imagen, null, modifier, contentScale = ContentScale.Crop) else Box(modifier.background(Fondo))
}

/** La entrada desde el inicio. */
@Composable
fun PuertaInfantil(app: MainActivity, modifier: Modifier = Modifier) {
    val juegos = juegosInfantiles(LocalContext.current)
    if (juegos.isEmpty()) return
    Column(
        modifier.fillMaxWidth().pulsable { app.pantalla = Pantalla.INFANTIL }.clip(RoundedCornerShape(26.dp)).background(Amarillo).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Infantil", fontSize = 26.sp, lineHeight = 30.sp, fontWeight = FontWeight.Bold, color = Tinta)
                Text(tr("%s juegos para 3 a 5 años", juegos.size), color = Tinta)
            }
            Box(Modifier.size(52.dp).clip(Roseta).background(Color.White), contentAlignment = Alignment.Center) {
                Icono("M9 6l8 6-8 6z", Morado, 24.dp)
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            // Uno de cada tipo, para que se vea de un vistazo lo que hay
            listOf(1, 0, 5, 7).forEach { g ->
                juegos.firstOrNull { it.grupo == g }?.let { Miniatura(it, Modifier.weight(1f).aspectRatio(1.2f).clip(RoundedCornerShape(16.dp))) }
            }
        }
    }
}

/** En el inicio de quien está en infantil: sus juegos, sin tener que buscarlos. */
@Composable
fun FilaInfantil(app: MainActivity, edad: Int) {
    val juegos = juegosInfantiles(LocalContext.current)
    if (juegos.isEmpty()) return
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("Para ti", Modifier.weight(1f), fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Tinta)
            Ficha("Ver todo", Morado, true) { app.pantalla = Pantalla.INFANTIL }
        }
        LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            items(juegosParaEdad(juegos, edad), key = { it.clave }) { TarjetaInfantil(app, it, Modifier.width(170.dp)) }
        }
    }
}

@Composable
private fun TarjetaInfantil(app: MainActivity, juego: JuegoInfantil, modifier: Modifier) {
    Column(modifier.pulsable { app.abrirInfantil(juego.clave) }.clip(RoundedCornerShape(22.dp)).background(Color.White)) {
        Miniatura(juego, Modifier.fillMaxWidth().aspectRatio(1.35f))
        Box(Modifier.fillMaxWidth().height(5.dp).background(GRUPOS[juego.grupo.coerceIn(0, GRUPOS.lastIndex)].second))
        Text(
            juego.nombre, Modifier.fillMaxWidth().height(52.dp).padding(horizontal = 10.dp, vertical = 6.dp),
            fontSize = 15.sp, lineHeight = 19.sp, fontWeight = FontWeight.SemiBold, color = Tinta, maxLines = 2, overflow = TextOverflow.Ellipsis
        )
        Text("${EDAD_GRUPO[juego.grupo.coerceIn(0, EDAD_GRUPO.lastIndex)]} años", Modifier.padding(start = 10.dp, end = 10.dp, bottom = 10.dp), fontSize = 13.sp, color = Color(0xFF777487))
    }
}

@Composable
fun GaleriaInfantil(app: MainActivity) {
    val juegos = juegosInfantiles(LocalContext.current)
    var grupo by rememberSaveable { mutableIntStateOf(-1) }
    // Con la edad puesta, los tipos que mejor le van salen arriba
    val orden = if (app.etapa == INFANTIL && app.anios > 0) (gruposPara(app.anios) + GRUPOS.indices).distinct() else GRUPOS.indices.toList()
    Column(Modifier.fillMaxSize().background(Fondo)) {
        Barra(app, "Infantil")
        LazyRow(contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            item { Ficha("Todos", Morado, grupo < 0) { grupo = -1 } }
            items(GRUPOS.indices.toList()) { i -> Ficha(GRUPOS[i].first, GRUPOS[i].second, grupo == i) { grupo = i } }
        }
        LazyVerticalGrid(
            GridCells.Adaptive(150.dp), Modifier.weight(1f).navigationBarsPadding(), contentPadding = PaddingValues(16.dp, 4.dp, 16.dp, 24.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp), verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            orden.forEach { i ->
                if (grupo >= 0 && grupo != i) return@forEach
                val titulo = GRUPOS[i].first
                item(key = "g$i", span = { GridItemSpan(maxLineSpan) }) {
                    Text(titulo, fontSize = 22.sp, fontWeight = FontWeight.Bold, color = Tinta)
                }
                items(juegos.filter { it.grupo == i }, key = { it.clave }) { TarjetaInfantil(app, it, Modifier) }
            }
        }
    }
}

@Composable
private fun Ficha(texto: String, color: Color, activa: Boolean, alPulsar: () -> Unit) {
    Text(
        texto, Modifier.pulsable(alPulsar = alPulsar).clip(CircleShape).background(if (activa) color else Color.White).padding(horizontal = 16.dp, vertical = 10.dp),
        color = if (activa) Color.White else Tinta, fontWeight = FontWeight.SemiBold
    )
}

/** La voz de las instrucciones: el navegador interno de Android no trae la suya. */
class Voz(c: Context) {
    private var lista = false
    private var pendiente: Pair<String, String>? = null
    private val motor: TextToSpeech = TextToSpeech(c.applicationContext) { estado ->
        lista = estado == TextToSpeech.SUCCESS
        pendiente?.let { decir(it.first, it.second) }
    }

    fun decir(texto: String, idioma: String) {
        if (!lista) { pendiente = texto to idioma; return }
        pendiente = null
        motor.language = Locale.forLanguageTag(idioma.ifBlank { "es-ES" })
        motor.speak(texto.take(300), TextToSpeech.QUEUE_FLUSH, null, "juego")
    }
    fun callar() { pendiente = null; motor.stop() }
    fun cerrar() { motor.stop(); motor.shutdown() }
}

private const val ORIGEN = "appassets.androidplatform.net"
private val TIPOS = mapOf("html" to "text/html", "woff2" to "font/woff2", "wav" to "audio/wav", "webp" to "image/webp")

/** Todo sale de dentro de la app: cualquier otra dirección se queda sin respuesta. */
private fun deLaApp(c: Context, peticion: WebResourceRequest): WebResourceResponse {
    val url = peticion.url
    val ruta = url.path.orEmpty().removePrefix("/")
    val tipo = TIPOS[ruta.substringAfterLast('.')]
    val datos = if (url.host == ORIGEN && ruta.startsWith("infantil/") && ".." !in ruta && tipo != null)
        runCatching { c.assets.open(ruta) }.getOrNull() else null
    // Los .wav están en la carpeta de sonidos de la app, que es la raíz de sus recursos
    val sonido = if (datos == null && url.host == ORIGEN && ruta.startsWith("infantil/sounds/") && ".." !in ruta)
        runCatching { c.assets.open(ruta.removePrefix("infantil/sounds/")) }.getOrNull() else null
    val cuerpo = datos ?: sonido
    return if (cuerpo != null) WebResourceResponse(tipo, "utf-8", cuerpo)
    else WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", emptyMap(), ByteArrayInputStream(ByteArray(0)))
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun JuegoDeInfantil(app: MainActivity) {
    val contexto = LocalContext.current
    val juego = juegosInfantiles(contexto).firstOrNull { it.clave == app.juegoInfantil } ?: return
    var puntos by remember { mutableIntStateOf(0) }
    var sonido by remember { mutableStateOf(Sonido.efectos) }
    var vista by remember { mutableStateOf<WebView?>(null) }
    val voz = remember { Voz(contexto) }
    val salto by animateFloatAsState(if (puntos % 2 == 0) 1f else 1.14f, spring(dampingRatio = Spring.DampingRatioHighBouncy), label = "marcador")
    DisposableEffect(Unit) {
        // La música de la app calla: cada juego tiene sus sonidos
        Sonido.web(true)
        val mirar = LifecycleEventObserver { _, evento ->
            if (evento == Lifecycle.Event.ON_PAUSE) { vista?.onPause(); voz.callar() }
            if (evento == Lifecycle.Event.ON_RESUME) vista?.onResume()
        }
        app.lifecycle.addObserver(mirar)
        onDispose {
            app.lifecycle.removeObserver(mirar)
            vista?.destroy(); vista = null; voz.cerrar(); Sonido.web(false)
        }
    }
    Column(Modifier.fillMaxSize().background(Tinta).statusBarsPadding().navigationBarsPadding()) {
        Row(
            Modifier.fillMaxWidth().background(Color.White).padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Redondo(Fondo, { app.atras() }) { Icono("M15 5l-7 7 7 7", Tinta, 24.dp) }
            Text(juego.nombre, Modifier.weight(1f), fontSize = 18.sp, lineHeight = 21.sp, fontWeight = FontWeight.SemiBold, color = Tinta, maxLines = 2, overflow = TextOverflow.Ellipsis)
            Redondo(Fondo, { vista?.evaluateJavascript("document.getElementById('rp').click()", null) }) {
                Icono("M9.2 9.4a2.9 2.9 0 1 1 4.4 2.5c-1 .6-1.6 1.2-1.6 2.3 M12 17.3h.01", Morado, 24.dp)
            }
            Redondo(Fondo, { sonido = !sonido; if (!sonido) voz.callar(); vista?.evaluateJavascript("window.PJG.setMute(${!sonido})", null) }) {
                Icono(if (sonido) "M4 10v4h4l5 4V6l-5 4z M16 9c1.5 1.5 1.5 4.5 0 6" else "M4 10v4h4l5 4V6l-5 4z M16 10l4 4 M20 10l-4 4", Morado, 24.dp)
            }
            Row(
                Modifier.graphicsLayer { scaleX = salto; scaleY = salto }.height(42.dp).clip(CircleShape).background(Amarillo).padding(horizontal = 12.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                Icono("M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4-4.9-2.8-4.9 2.8 1.1-5.4-4-3.7 5.4-.6z", Tinta, 20.dp)
                Text("$puntos", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Tinta)
            }
        }
        CintaMarca()
        AndroidView(
            modifier = Modifier.weight(1f).fillMaxWidth(),
            factory = { c ->
                WebView(c).apply {
                    // Sin esto la página mide cero de alto y el juego no llega a dibujarse
                    layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
                    webChromeClient = object : WebChromeClient() {
                        override fun onConsoleMessage(m: ConsoleMessage): Boolean { Log.w("infantil", "${m.message()} (${m.lineNumber()})"); return true }
                    }
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.mediaPlaybackRequiresUserGesture = false
                    settings.allowFileAccess = false
                    settings.allowContentAccess = false
                    settings.setSupportZoom(false)
                    // Que no se note que es una página: sin barras, rebote, selección ni menú al mantener pulsado
                    isVerticalScrollBarEnabled = false
                    isHorizontalScrollBarEnabled = false
                    overScrollMode = WebView.OVER_SCROLL_NEVER
                    isLongClickable = false
                    isHapticFeedbackEnabled = false
                    setOnLongClickListener { true }
                    addJavascriptInterface(object {
                        @JavascriptInterface fun puntos(n: Int) { post { puntos = n } }
                        @JavascriptInterface fun salir() {}
                        @JavascriptInterface fun decir(texto: String, idioma: String) { post { if (sonido) voz.decir(texto, idioma) } }
                        @JavascriptInterface fun callar() { post { voz.callar() } }
                        @JavascriptInterface fun listo(hay: Boolean) { if (!hay) post { app.atras() } }
                    }, "Puente")
                    webViewClient = object : WebViewClient() {
                        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest) = true
                        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest) = deLaApp(view.context, request)
                    }
                    val ajustes = android.net.Uri.Builder().appendQueryParameter("j", juego.clave)
                        .appendQueryParameter("l", Ajustes.idioma).appendQueryParameter("mudo", if (Sonido.efectos) "0" else "1").build().encodedQuery
                    loadUrl("https://$ORIGEN/infantil/index.html#$ajustes")
                    vista = this
                }
            }
        )
    }
}

@Composable
private fun Redondo(color: Color, alPulsar: () -> Unit, contenido: @Composable () -> Unit) {
    Box(Modifier.size(42.dp).pulsable(alPulsar = alPulsar).clip(CircleShape).background(color), contentAlignment = Alignment.Center) { contenido() }
}
