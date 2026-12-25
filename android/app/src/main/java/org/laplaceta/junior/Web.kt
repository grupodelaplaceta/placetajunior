package org.laplaceta.junior

import android.annotation.SuppressLint
import android.net.Uri
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceResponse
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView

/** Solo se navega por las páginas del Grupo; cualquier otro destino se queda sin abrir. */
private val DOMINIOS = listOf("laplaceta.org", "junior.laplaceta.org", "www.laplaceta.org", "rsp.laplaceta.org", "id.laplaceta.org", Uri.parse(PLACETAID).host)

/** PlacetaID, el registro del tutor, las actividades y los textos legales, siempre dentro de la app. */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun VistaWeb(app: MainActivity) {
    var cargando by remember { mutableStateOf(true) }
    var vista by remember { mutableStateOf<WebView?>(null) }
    var rota by remember { mutableStateOf(false) }
    BackHandler { val v = vista; if (v != null && v.canGoBack()) v.goBack() else app.atras() }
    DisposableEffect(Unit) { onDispose { vista?.destroy(); vista = null } }
    Box(Modifier.fillMaxSize().background(Color.White)) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { contexto ->
                WebView(contexto).apply {
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.mediaPlaybackRequiresUserGesture = false
                    settings.allowFileAccess = false
                    settings.allowContentAccess = false
                    webChromeClient = WebChromeClient()
                    webViewClient = object : WebViewClient() {
                        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                            val destino = request.url
                            // Vuelta de PlacetaID: la recoge la app sin salir a ningún sitio
                            if (destino.scheme == "placetajunior") { app.volverDePlacetaID(destino); return true }
                            return destino.scheme != "https" || destino.host !in DOMINIOS
                        }
                        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                            if (request.isForMainFrame) rota = true
                        }
                        override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, respuesta: WebResourceResponse) {
                            if (request.isForMainFrame && respuesta.statusCode >= 400) rota = true
                        }
                        override fun onPageFinished(view: WebView, url: String) { cargando = false }
                    }
                    vista = this
                    loadUrl(app.direccionWeb)
                }
            }
        )
        if (rota) Fallo(R.drawable.d_nube, "La página no responde", "Revisa la conexión y vuelve a probar.", "Probar otra vez", Modifier.fillMaxSize().background(Fondo)) {
            rota = false
            cargando = true
            vista?.reload()
        }
        else if (cargando) Box(Modifier.fillMaxSize().background(Color.White), contentAlignment = Alignment.Center) { Puntos(tam = 14.dp) }
    }
}
