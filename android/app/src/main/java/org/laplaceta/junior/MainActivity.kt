package org.laplaceta.junior

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.CookieManager
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.async
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONObject

enum class Pantalla { BIENVENIDA, MENOR, TUTOR, CONFIRMAR, ENVIADA, SOLICITUDES, INICIO, WEB }

data class Solicitud(val nombre: String, val estado: String, val dip: String)

data class Sesion(val vale: String, val rol: String, val nombre: String)

class MainActivity : ComponentActivity() {
    private lateinit var caja: Caja

    var pantalla by mutableStateOf(Pantalla.BIENVENIDA)
    var sesion by mutableStateOf<Sesion?>(null)
    var menor by mutableStateOf("")
    var apellidos by mutableStateOf("")
    var nacimiento by mutableStateOf("")
    var aviso by mutableStateOf<String?>(null)
    var ocupado by mutableStateOf(false)
    var intro by mutableStateOf(true)
    var sinIntro = false
    var introFija = false
    var cargando by mutableStateOf(false)
    var diapos by mutableStateOf<List<Diapositiva>>(emptyList())
    var pestana by mutableStateOf(0)
    var filtro by mutableStateOf<Asignatura?>(null)
    var direccionWeb = WEB
    var tituloWeb by mutableStateOf("")
    private var antesDeWeb = Pantalla.BIENVENIDA
    var catalogo by mutableStateOf<List<Actividad>>(emptyList())
    var solicitudes by mutableStateOf<List<Solicitud>>(emptyList())

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(statusBarStyle = SystemBarStyle.dark(0), navigationBarStyle = SystemBarStyle.light(0, 0))
        caja = Caja(this)
        menor = caja.leer("menor").orEmpty()
        apellidos = caja.leer("apellidos").orEmpty()
        nacimiento = caja.leer("nacimiento").orEmpty()
        caja.leer("sesion")?.let {
            try {
                val j = JSONObject(it)
                abrirSesion(Sesion(j.getString("sesion"), j.getString("rol"), j.optString("nombre")))
            } catch (e: Exception) {
                cerrarSesion()
            }
        }
        setContent {
            BackHandler(enabled = pantalla != Pantalla.BIENVENIDA && !(pantalla == Pantalla.INICIO && sesion != null)) { atras() }
            App(this)
        }
        muestra(this, intent)
        arrancar()
    }

    /** La intro dura lo que tarden en llegar las actividades: al menos 1,4 s y como mucho 4,5 s. */
    private fun arrancar() {
        val datos = lifecycleScope.async { cargarCatalogo() }
        lifecycleScope.launch {
            if (!sinIntro) {
                delay(1400)
                withTimeoutOrNull(3100) { datos.join() }
            }
            intro = introFija
        }
    }

    private suspend fun cargarCatalogo() {
        cargando = true
        try {
            val lista = lifecycleScope.async { runCatching { diapositivas() }.getOrDefault(emptyList()) }
            catalogo = actividades()
            diapos = lista.await()
        } catch (e: Exception) {
            catalogo = emptyList()
        } finally {
            cargando = false
        }
    }

    fun recargar() {
        lifecycleScope.launch { cargarCatalogo() }
    }

    fun abrirWeb(direccion: String, titulo: String = "") {
        direccionWeb = direccion
        tituloWeb = titulo
        if (pantalla != Pantalla.WEB) antesDeWeb = pantalla
        aviso = null
        pantalla = Pantalla.WEB
    }

    fun abrirLibro(libro: Libro) = abrirWeb("$WEB/biblioteca/${libro.id}", libro.titulo)

    /** Vuelta desde PlacetaID: placetajunior://acceso?vale=… (o ?error=…). */
    fun volverDePlacetaID(datos: Uri) {
        if (datos.scheme != "placetajunior" || datos.host != "acceso") return
        pantalla = antesDeWeb
        datos.getQueryParameter("error")?.let { aviso = mensaje(it); return }
        val vale = datos.getQueryParameter("vale") ?: return
        // Sin secreto propio pendiente, el enlace no lo ha pedido esta app: se ignora.
        val secreto = caja.leer("secreto") ?: return
        caja.guardar("secreto", null)
        lanzar {
            val j = pedir("/api/app/sesion", JSONObject().put("vale", vale).put("secreto", secreto))
            val nueva = Sesion(j.getString("sesion"), j.getString("rol"), j.optString("nombre"))
            caja.guardar("sesion", j.toString())
            abrirSesion(nueva)
        }
    }

    private fun abrirSesion(nueva: Sesion) {
        sesion = nueva
        if (nueva.rol == "tutor" && caja.leer("destino") == "solicitudes") {
            pantalla = Pantalla.SOLICITUDES
            cargarSolicitudes()
        } else if (nueva.rol == "tutor") {
            pantalla = if (menor.isBlank() || apellidos.isBlank()) Pantalla.MENOR else Pantalla.CONFIRMAR
        } else {
            pantalla = Pantalla.INICIO
            pestana = 0
            lanzar { pedir("/api/app/yo", sesion = nueva.vale) }
        }
    }

    private fun lanzar(tarea: suspend () -> Unit) {
        lifecycleScope.launch {
            ocupado = true
            aviso = null
            try {
                tarea()
            } catch (e: ErrorApi) {
                if (e.estado == 401) cerrarSesion()
                aviso = mensaje(e.codigo)
            } catch (e: Exception) {
                aviso = mensaje("sin_conexion")
            } finally {
                ocupado = false
            }
        }
    }

    fun entrar(comoTutor: Boolean, verSolicitudes: Boolean = false) {
        caja.guardar("destino", if (verSolicitudes) "solicitudes" else null)
        val secreto = nuevoSecreto()
        caja.guardar("secreto", secreto)
        val modo = if (comoTutor) "tutor" else "entrar"
        // Cada acceso empieza de cero: en un móvil compartido no queda nadie dentro
        CookieManager.getInstance().removeAllCookies(null)
        abrirWeb("$WEB/api/app/acceso?modo=$modo&reto=${retoDe(secreto)}", "PlacetaID")
    }

    fun jugarSinCuenta() {
        aviso = null
        pantalla = Pantalla.INICIO
        if (catalogo.isEmpty()) recargar()
    }

    fun guardarMenor(nombre: String, sus: String, fecha: String) {
        menor = nombre
        apellidos = sus
        caja.guardar("apellidos", sus)
        nacimiento = fecha
        caja.guardar("menor", nombre)
        caja.guardar("nacimiento", fecha)
        aviso = null
        pantalla = if (sesion?.rol == "tutor") Pantalla.CONFIRMAR else Pantalla.TUTOR
    }

    fun cargarSolicitudes() {
        val actual = sesion ?: return
        lanzar {
            val lista = pedir("/api/app/alta", sesion = actual.vale).optJSONArray("altas")
            solicitudes = (0 until (lista?.length() ?: 0)).mapNotNull { lista?.optJSONObject(it) }
                .map { Solicitud(it.optString("name"), it.optString("status"), it.optString("dip")) }
        }
    }

    fun vincular(clave: String) {
        val actual = sesion ?: return
        lanzar {
            val cifrada = cifrarParaPlacetaID(clave)
            val cuerpo = JSONObject()
                .put("nombre", menor)
                .put("apellidos", apellidos)
                .put("claveCifrada", cifrada)
                .put("nacimiento", nacimiento)
                .put("aceptaTerminos", true)
                .put("aceptaPrivacidad", true)
                .put("declaraTutela", true)
            pedir("/api/app/alta", cuerpo, actual.vale)
            olvidarMenor()
            cerrarSesion()
            pantalla = Pantalla.ENVIADA
        }
    }

    private fun olvidarMenor() {
        menor = ""
        apellidos = ""
        nacimiento = ""
        caja.guardar("apellidos", null)
        caja.guardar("menor", null)
        caja.guardar("nacimiento", null)
    }

    fun cerrarSesion() {
        sesion = null
        solicitudes = emptyList()
        caja.guardar("sesion", null)
        pantalla = Pantalla.BIENVENIDA
    }

    fun atras() {
        aviso = null
        pantalla = when (pantalla) {
            Pantalla.WEB -> antesDeWeb
            Pantalla.TUTOR -> Pantalla.MENOR
            Pantalla.CONFIRMAR -> { cerrarSesion(); Pantalla.MENOR }
            else -> { if (sesion?.rol == "tutor") cerrarSesion(); Pantalla.BIENVENIDA }
        }
    }
}
