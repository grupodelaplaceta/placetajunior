package org.laplaceta.junior

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import android.webkit.WebView

/**
 * Las miniaturas publicadas en la web, sacadas con los mismos archivos de la web: miniatura del equipo,
 * portada subida, miniatura de Code o carátula de marca, y sin las actividades retiradas.
 * La vista no se ve y solo carga esta página propia y los archivos de Placeta Junior.
 */
class Portadas(private val contexto: Context) {
    private var vista: WebView? = null
    private val principal = Handler(Looper.getMainLooper())

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    fun pintar(lista: String, idioma: String, alPintar: (String, String, String) -> Unit, alQuitar: (String) -> Unit, alAcabar: () -> Unit) {
        cerrar()
        val nueva = WebView(contexto)
        vista = nueva
        fun siSigue(tarea: () -> Unit) { principal.post { if (vista === nueva) tarea() } }
        nueva.settings.javaScriptEnabled = true
        nueva.settings.domStorageEnabled = true
        nueva.settings.allowFileAccess = false
        nueva.settings.allowContentAccess = false
        nueva.addJavascriptInterface(object {
            @JavascriptInterface fun lista() = lista
            @JavascriptInterface fun portada(id: String, titulo: String, imagen: String) = siSigue { alPintar(id, titulo, imagen) }
            @JavascriptInterface fun quitar(id: String) = siSigue { alQuitar(id) }
            @JavascriptInterface fun fin() = siSigue { alAcabar(); cerrar() }
        }, "App")
        nueva.loadDataWithBaseURL("$WEB/?lang=$idioma", pagina(idioma), "text/html", "utf-8", null)
        // Sin red o con la web caída no se espera para siempre
        principal.postDelayed({ if (vista === nueva) { alAcabar(); cerrar() } }, 25000)
    }

    fun cerrar() {
        vista?.destroy()
        vista = null
    }

    private fun pagina(idioma: String) = """<!doctype html><html lang="$idioma"><meta charset="utf-8">
<link rel="stylesheet" href="/css/fuentes.css">
<script src="/js/pj-contenido.js"></script>
<script src="/js/pj-traducciones.js"></script>
<script src="/js/pj-code-miniatura.js"></script>
<script src="/js/pj-portada.js"></script>
<script>
(async function () {
  var L = '$idioma';
  try {
    var a = JSON.parse(localStorage.getItem('junior_acc_web') || '{}') || {}, p = JSON.parse(localStorage.getItem('pj2') || 'null') || { s: 1 };
    a.idioma = L; p.l = L;
    localStorage.setItem('junior_acc_web', JSON.stringify(a)); localStorage.setItem('pj2', JSON.stringify(p));
  } catch (e) {}
  function corto(v) { var c = String(v || '').toLowerCase().slice(0, 2); return c === 'va' ? 'ca' : c; }
  // Las miniaturas vectoriales se pasan a imagen para que Android las pueda pintar
  function plana(u) {
    if (!/^data:image\/svg|\.svg(\?|$)/i.test(u)) return Promise.resolve(u);
    return new Promise(function (ok) {
      var i = new Image();
      i.onload = function () { var c = document.createElement('canvas'); c.width = 640; c.height = 360; c.getContext('2d').drawImage(i, 0, 0, 640, 360); ok(c.toDataURL('image/png')); };
      i.onerror = function () { ok(''); };
      i.src = u;
    });
  }
  try {
    if (window.PJContenido) await PJContenido.listo;
    var lista = JSON.parse(App.lista());
    for (var n = 0; n < lista.length; n++) {
      try {
        var x = window.PJContenido ? PJContenido.aplicar(lista[n]) : lista[n];
        if (!x) { App.quitar(String(lista[n].id)); continue; }
        var tr = x.traducciones || (x.contenido && x.contenido.traducciones) || {};
        var k = Object.keys(tr).find(function (z) { return corto(z) === L; }), tx = (k && tr[k]) || {};
        var titulo = String(tx.titulo || x.titulo || '');
        var u = [tx.miniaturaUrl, tx.miniatura_url, tx.portadaUrl, tx.portada_url].find(function (v) { return typeof v === 'string' && v.trim(); })
          || await PJPortada.de(Object.assign({}, x, { titulo: titulo }), L);
        App.portada(String(x.id), titulo, await plana(String(u || '')));
      } catch (e) {}
    }
  } catch (e) {}
  App.fin();
})();
</script></html>"""
}
