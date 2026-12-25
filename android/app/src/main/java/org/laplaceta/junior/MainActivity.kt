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

enum class Pantalla { BIENVENIDA, MENOR, TUTOR, CONFIRMAR, ENVIADA, SOLICITUDES, AVISOS, INICIO, WEB }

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
    var monedero by mutableStateOf<Monedero?>(null)
    var avisos by mutableStateOf<List<Aviso>>(emptyList())
    var sinLeer by mutableStateOf(0)
    /** Paso de la configuración que se está viendo; 0, ninguno. */
    var paso by mutableStateOf(0)
    var dipNuevo by mutableStateOf("")
    var nombreNuevo by mutableStateOf("")
    /** Error de acceso que merece pantalla propia. */
    var fallo by mutableStateOf<String?>(null)
    var falloSolicitudes by mutableStateOf(false)
    private var visto: Visto? = null
    /** Hoja abierta sobre el monedero: "enviar", "amigo" o ninguna. */
    var hoja by mutableStateOf<String?>(null)
    var avatar by mutableStateOf(0)
    var fondoAvatar by mutableStateOf(3)
    /** Se repite si hay que reintentar el mismo envío, para no cobrar dos veces. */
    private var claveEnvio: Pair<String, String>? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(statusBarStyle = SystemBarStyle.dark(0), navigationBarStyle = SystemBarStyle.light(0, 0))
        caja = Caja(this)
        Ajustes.idioma = caja.leer("idioma") ?: idiomaDelMovil()
        Ajustes.mayusculas = caja.leer("mayus") == "1"
        // La primera vez se pregunta paso a paso antes de empezar
        if (caja.leer("configurado") == null) paso = 1
        avisos = avisosDeTexto(caja.leer("avisos"))
        sinLeer = caja.leer("sinLeer")?.toIntOrNull() ?: 0
        visto = caja.leer("visto")?.let { t -> runCatching { JSONObject(t).let { j -> Visto(j.getLong("m"), j.getString("a").split(",").filter { it.isNotEmpty() }.toSet()) } }.getOrNull() }
        avatar = caja.leer("avatar")?.toIntOrNull() ?: 0
        fondoAvatar = caja.leer("fondoAvatar")?.toIntOrNull() ?: 3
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
            BackHandler(enabled = paso > 0 || fallo != null || hoja != null || pantalla != Pantalla.BIENVENIDA && !(pantalla == Pantalla.INICIO && sesion != null)) { atras() }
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

    /** Lo que se cambie en la web se ve al volver a la app, sin tener que cerrarla. */
    private fun sincronizarDiapositivas() {
        if (cargando) return
        lifecycleScope.launch {
            runCatching { diapositivas() }.onSuccess { if (it.isNotEmpty()) diapos = it }
        }
    }

    fun abrirAjustes() {
        aviso = null
        paso = 1
    }

    fun pasoSiguiente() {
        if (paso < PASOS) paso++ else cerrarAjustes()
    }

    private fun cerrarAjustes() {
        paso = 0
        caja.guardar("configurado", "1")
    }

    fun elegirIdioma(codigo: String) {
        if (codigo == Ajustes.idioma) return
        Ajustes.idioma = codigo
        caja.guardar("idioma", codigo)
        recargar() // los títulos de las actividades vienen traducidos del catálogo
    }

    fun elegirMayusculas(si: Boolean) {
        Ajustes.mayusculas = si
        caja.guardar("mayus", if (si) "1" else "0")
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
        datos.getQueryParameter("error")?.let { fallo = mensaje(it); return }
        val vale = datos.getQueryParameter("vale") ?: return
        // Sin secreto propio pendiente, el enlace no lo ha pedido esta app: se ignora.
        val secreto = caja.leer("secreto") ?: return
        caja.guardar("secreto", null)
        lanzar {
            val j = pedir("/api/app/sesion", JSONObject().put("vale", vale).put("secreto", secreto))
            val nueva = Sesion(j.getString("sesion"), j.getString("rol"), j.optString("nombre"))
            caja.guardar("sesion", j.toString().takeIf { nueva.rol == "junior" })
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
            cargarAvatar()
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
                aviso = e.aviso.ifBlank { mensaje(e.codigo) }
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
        falloSolicitudes = false
        lanzar {
            val lista = runCatching { pedir("/api/app/alta", sesion = actual.vale) }.onFailure { falloSolicitudes = true }.getOrThrow().optJSONArray("altas")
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
            val hecho = pedir("/api/app/alta", cuerpo, actual.vale)
            dipNuevo = hecho.optString("dip")
            nombreNuevo = menor
            val familia = apellidos
            olvidarMenor()
            // Los hermanos suelen compartir apellidos: quedan escritos solo en memoria
            apellidos = familia
            pantalla = Pantalla.ENVIADA
        }
    }

    /** Con el tutor ya dentro, se puede dar de alta a otro hijo sin volver a entrar. */
    fun otroMenor() {
        menor = ""
        nacimiento = ""
        dipNuevo = ""
        aviso = null
        pantalla = Pantalla.MENOR
    }

    fun verFamilia() {
        pantalla = Pantalla.SOLICITUDES
        cargarSolicitudes()
    }

    private fun olvidarMenor() {
        menor = ""
        apellidos = ""
        nacimiento = ""
        caja.guardar("apellidos", null)
        caja.guardar("menor", null)
        caja.guardar("nacimiento", null)
    }

    fun elegirAvatar(foto: Int, fondo: Int) {
        avatar = foto
        fondoAvatar = fondo
        caja.guardar(claveAvatar("avatar"), foto.toString())
        caja.guardar(claveAvatar("fondoAvatar"), fondo.toString())
    }

    private fun claveAvatar(base: String) = sesion?.takeIf { it.rol == "junior" }?.let { "$base:${it.nombre}" } ?: base

    private fun cargarAvatar() {
        avatar = caja.leer(claveAvatar("avatar"))?.toIntOrNull() ?: 0
        fondoAvatar = caja.leer(claveAvatar("fondoAvatar"))?.toIntOrNull() ?: 3
    }

    fun cargarMonedero() {
        val actual = sesion?.takeIf { it.rol == "junior" } ?: return
        if (actual.vale == "muestra") return
        lanzar { recibir(leerMonedero(pedir("/api/app/pz", sesion = actual.vale))) }
    }

    /** Mira si hay novedades sin molestar: si falla, se deja para la próxima vez. */
    private fun refrescar() {
        val actual = sesion?.takeIf { it.rol == "junior" && it.vale != "muestra" } ?: return
        lifecycleScope.launch {
            runCatching { leerMonedero(pedir("/api/app/pz", sesion = actual.vale)) }.onSuccess { if (sesion == actual) recibir(it) }
        }
    }

    override fun onResume() {
        super.onResume()
        refrescar()
        sincronizarDiapositivas()
    }

    private fun recibir(m: Monedero) {
        monedero = m
        val (nuevos, ahora) = novedades(visto, m)
        visto = ahora
        caja.guardar("visto", JSONObject().put("m", ahora.movimiento).put("a", ahora.amigos.joinToString(",")).toString())
        if (nuevos.isEmpty()) return
        avisos = (nuevos + avisos).take(20)
        sinLeer += nuevos.size
        caja.guardar("avisos", avisosATexto(avisos))
        caja.guardar("sinLeer", sinLeer.toString())
        aviso = if (nuevos.size == 1) nuevos[0].texto else tr("Tienes %s avisos nuevos", nuevos.size)
    }

    fun avisosLeidos() {
        sinLeer = 0
        caja.guardar("sinLeer", null)
    }

    /** En un móvil compartido no puede quedar nada de la cuenta anterior. */
    private fun olvidarAvisos() {
        avisos = emptyList()
        sinLeer = 0
        visto = null
        listOf("avisos", "sinLeer", "visto").forEach { caja.guardar(it, null) }
    }

    fun pedirAmigo(codigo: String, alias: String) {
        val actual = sesion ?: return
        lanzar {
            val j = pedir("/api/app/pz", JSONObject().put("accion", "amigo").put("codigo", codigo).put("alias", alias), actual.vale)
            hoja = null
            recibir(leerMonedero(pedir("/api/app/pz", sesion = actual.vale)))
            aviso = if (j.optString("estado") == "aprobado") "¡Ya es tu amigo!" else "Pedido. Tu madre, padre o tutor tiene que aprobarlo."
        }
    }

    fun enviar(amigo: String, importe: Double, concepto: String) {
        val actual = sesion ?: return
        val envio = "$amigo|$importe|$concepto"
        val clave = claveEnvio?.takeIf { it.first == envio }?.second ?: java.util.UUID.randomUUID().toString()
        claveEnvio = envio to clave
        lanzar {
            val cuerpo = JSONObject().put("accion", "enviar").put("amigo", amigo).put("importe", importe).put("concepto", concepto).put("clave", clave)
            pedir("/api/app/pz", cuerpo, actual.vale)
            claveEnvio = null
            hoja = "enviado"
            recibir(leerMonedero(pedir("/api/app/pz", sesion = actual.vale)))
        }
    }

    fun cerrarSesion() {
        monedero = null
        if (sesion?.rol == "junior") olvidarAvisos()
        hoja = null
        falloSolicitudes = false
        claveEnvio = null
        if (sesion?.rol == "tutor") olvidarMenor()
        sesion = null
        cargarAvatar()
        solicitudes = emptyList()
        caja.guardar("sesion", null)
        pantalla = Pantalla.BIENVENIDA
    }

    fun atras() {
        aviso = null
        if (paso > 1) { paso--; return }
        if (paso == 1) { cerrarAjustes(); return }
        if (fallo != null) { fallo = null; return }
        if (hoja != null) { hoja = null; return }
        pantalla = when (pantalla) {
            Pantalla.WEB -> antesDeWeb
            Pantalla.TUTOR -> Pantalla.MENOR
            Pantalla.AVISOS -> Pantalla.INICIO
            Pantalla.CONFIRMAR -> Pantalla.MENOR
            Pantalla.MENOR -> if (sesion?.rol == "tutor") { verFamilia(); Pantalla.SOLICITUDES } else Pantalla.BIENVENIDA
            else -> { if (sesion?.rol == "tutor") cerrarSesion(); Pantalla.BIENVENIDA }
        }
    }
}
