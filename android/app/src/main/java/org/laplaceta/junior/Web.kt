package org.laplaceta.junior

import android.annotation.SuppressLint
import android.net.Uri
import android.os.SystemClock
import android.util.Log
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView

/** Solo se navega por las páginas del Grupo; cualquier otro destino se queda sin abrir. */
private val DOMINIOS = listOf("laplaceta.org", "junior.laplaceta.org", "www.laplaceta.org", "rsp.laplaceta.org", "id.laplaceta.org", Uri.parse(PLACETAID).host)

/** Lo que habla la página con la app cuando va dentro de ella. */
private class PuenteCode(val app: MainActivity) {
    @JavascriptInterface fun nivel(id: String) { app.runOnUiThread { app.nivelHecho(id) } }
}

/** Deja en la web el idioma y las letras elegidos en la app; recarga una sola vez si no coincidían. */
private fun ajustesParaLaWeb(recargar: Boolean = true): String {
    val idioma = IDIOMAS.map { it.first }.firstOrNull { it == Ajustes.idioma } ?: "es"
    val mayus = Ajustes.mayusculas
    return """(function(){try{
        localStorage.setItem('pj-musica','${if (Sonido.musica) "si" else "no"}');localStorage.setItem('pj_snd','${if (Sonido.efectos) "1" else "0"}');
        var a=JSON.parse(localStorage.getItem('junior_acc_web')||'{}')||{},p=JSON.parse(localStorage.getItem('pj2')||'null');
        var l='$idioma',m=$mayus,c=m?'uc':'lc';
        if(a.idioma===l&&a.mayus===m&&p&&p.l===l&&p.c===c)return;
        ${if (recargar) "if(sessionStorage.getItem('pj-app-ajustes')===l+c)return;sessionStorage.setItem('pj-app-ajustes',l+c);" else ""}
        a.idioma=l;a.mayus=m;p=p||{s:1};p.l=l;p.c=c;
        localStorage.setItem('junior_acc_web',JSON.stringify(a));localStorage.setItem('pj2',JSON.stringify(p));
        ${if (recargar) "location.reload();" else ""}
    }catch(e){}})()"""
}

/** PlacetaID, el registro del tutor, las actividades y los textos legales, siempre dentro de la app. */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun VistaWeb(app: MainActivity) {
    var cargando by remember { mutableStateOf(true) }
    var vista by remember { mutableStateOf<WebView?>(null) }
    var rota by remember { mutableStateOf(false) }
    BackHandler { val v = vista; if (v != null && v.canGoBack()) v.goBack() else app.atras() }
    val dentro = remember { app.webDentro }
    val inicio = remember { SystemClock.elapsedRealtime() }
    val contextoVoz = LocalContext.current
    val voz = remember { Voz(contextoVoz) }
    DisposableEffect(Unit) {
        Sonido.web(true)
        onDispose { voz.cerrar(); vista?.destroy(); vista = null; Sonido.web(false) }
    }
    Box(Modifier.fillMaxSize().background(Color.White)) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { contexto ->
                WebView(contexto).apply {
                    // Sin esto la página cree que mide cero de alto y lo que va a pantalla completa sale aplastado
                    layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    settings.mediaPlaybackRequiresUserGesture = false
                    settings.allowFileAccess = false
                    settings.allowContentAccess = false
                    settings.userAgentString = settings.userAgentString + " PJPremio PJVoz"
                    webChromeClient = object : WebChromeClient() {
                        override fun onConsoleMessage(m: ConsoleMessage): Boolean { if (BuildConfig.DEBUG) Log.i("DENTRO", "${m.messageLevel()} ${m.message()} (${m.sourceId()}:${m.lineNumber()})"); return true }
                    }
                    if (dentro) addJavascriptInterface(PuenteCode(app), "PJApp")
                    webViewClient = object : WebViewClient() {
                        // Actividades, Code y Biblioteca salen de la propia app; null deja pasar a la red
                        override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                            if (!dentro) null else Incluido.responder(request, ajustesParaLaWeb(recargar = false)).also {
                                if (BuildConfig.DEBUG && it == null) Log.i("DENTRO", "a la red ${request.method} ${request.url}")
                            }
                        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                            val destino = request.url
                            // Actividad terminada en la web: solo se atiende si lo pide una página de Placeta Junior
                            if (destino.scheme == "placetajunior" && destino.host == "premiar") {
                                if (Uri.parse(view.url.orEmpty()).host == Uri.parse(WEB).host) destino.run {
                                    fun n(campo: String) = getQueryParameter(campo)?.toIntOrNull() ?: 0
                                    app.premiarWeb(getQueryParameter("actividad").orEmpty(), n("verdes"), n("rojos"), n("estrellas"))
                                }
                                return true
                            }
                            // Candela lee en voz alta lo que pide (Code): el visor web no tiene voz propia
                            if (destino.scheme == "placetajunior" && (destino.host == "decir" || destino.host == "callar")) {
                                if (Uri.parse(view.url.orEmpty()).host == Uri.parse(WEB).host) {
                                    if (destino.host == "callar") voz.callar()
                                    else voz.decir(destino.getQueryParameter("texto").orEmpty(), destino.getQueryParameter("idioma").orEmpty())
                                }
                                return true
                            }
                            // Vuelta de PlacetaID: la recoge la app sin salir a ningún sitio
                            if (destino.scheme == "placetajunior") { app.volverDePlacetaID(destino); return true }
                            // Desde lo que va dentro, el inicio y el camino de Code son pantallas de la app
                            if (dentro && request.isForMainFrame && destino.host == Uri.parse(WEB).host) {
                                when (destino.path.orEmpty().trimEnd('/')) {
                                    "" -> { app.salirDeWeb(); return true }
                                    "/code" -> { app.abrirCode(); return true }
                                }
                            }
                            return destino.scheme != "https" || destino.host !in DOMINIOS
                        }
                        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                            if (request.isForMainFrame) rota = true
                        }
                        override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, respuesta: WebResourceResponse) {
                            if (request.isForMainFrame && respuesta.statusCode >= 400) rota = true
                        }
                        // Si Android cierra el visor por falta de memoria, se vuelve atrás en vez de cerrar la app
                        override fun onRenderProcessGone(view: WebView, detalle: RenderProcessGoneDetail): Boolean { app.atras(); return true }
                        override fun onPageFinished(view: WebView, url: String) {
                            cargando = false
                            app.webSinBarra = dentro && !rota && Regex("^/(jugar|code/.+)").containsMatchIn(Uri.parse(url).path.orEmpty())
                            if (BuildConfig.DEBUG) Log.i("DENTRO", "lista en ${SystemClock.elapsedRealtime() - inicio} ms: $url")
                            if (Uri.parse(url).host == Uri.parse(WEB).host) view.evaluateJavascript(ajustesParaLaWeb(), null)
                        }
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
