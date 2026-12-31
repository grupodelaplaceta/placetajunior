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
import org.json.JSONArray
import org.json.JSONObject

enum class Pantalla { BIENVENIDA, JUNIOR, MENOR, TUTOR, CONFIRMAR, ENVIADA, SOLICITUDES, AVISOS, PERFILES, INICIO, INFANTIL, INFANTIL_JUEGO, CODE, WEB, JUEGO }

data class Solicitud(val nombre: String, val estado: String, val dip: String, val perfil: String = "")

data class Sesion(val vale: String, val rol: String, val nombre: String, val perfil: String = "")

class MainActivity : ComponentActivity() {
    private lateinit var caja: Caja

    var pantalla by mutableStateOf(Pantalla.BIENVENIDA)
    var sesion by mutableStateOf<Sesion?>(null)
    var menor by mutableStateOf("")
    var apellidos by mutableStateOf("")
    var nacimiento by mutableStateOf("")
    var aviso by mutableStateOf<String?>(null)
    var ocupado by mutableStateOf(false)
    var cobro by mutableStateOf<Cobro?>(null)
    /** Placetas que se acaban de ganar al terminar una actividad. */
    var premio by mutableStateOf(0)
    var intro by mutableStateOf(true)
    var sinIntro = false
    var introFija = false
    var cargando by mutableStateOf(false)
    var diapos by mutableStateOf<List<Diapositiva>>(emptyList())
    var pestana by mutableStateOf(0)
    var filtro by mutableStateOf<Asignatura?>(null)
    var direccionWeb = WEB
    /** La página que se abre va empaquetada en la app (Incluido): no necesita conexión. */
    var webDentro = false
    /** La página ya se ve y tiene su propia barra; mientras carga, manda la de la app para poder volver. */
    var webSinBarra by mutableStateOf(false)
    /** No ha llegado el catálogo del servidor: solo está lo que va dentro de la app. */
    var faltan by mutableStateOf(false)
    /** Niveles de Code superados en este dispositivo. */
    var nivelesHechos by mutableStateOf<Set<String>>(emptySet())
    var tituloWeb by mutableStateOf("")
    private var antesDeWeb = Pantalla.BIENVENIDA
    /** La actividad que se está jugando; null mientras llega. */
    var partida by mutableStateOf<Partida?>(null)
    var juegoInfantil by mutableStateOf("")
    fun abrirInfantil(clave: String) { juegoInfantil = clave; pantalla = Pantalla.INFANTIL_JUEGO }
    var tituloJuego by mutableStateOf("")
    private var jugada: JSONObject? = null
    private var pidiendo: kotlinx.coroutines.Job? = null
    var catalogo by mutableStateOf<List<Actividad>>(emptyList())
    var solicitudes by mutableStateOf<List<Solicitud>>(emptyList())
    var monedero by mutableStateOf<Monedero?>(null)
    var avisos by mutableStateOf<List<Aviso>>(emptyList())
    var sinLeer by mutableStateOf(0)
    /** Paso de la configuración que se está viendo; 0, ninguno. */
    var paso by mutableStateOf(0)
    /** Las monedas y billetes que hay en la hucha del envío. */
    var piezas by mutableStateOf<List<Int>>(emptyList())
    /** A quién se le está enviando. Vacío: todavía no se ha elegido. */
    var destino by mutableStateOf("")
    var confirmando by mutableStateOf(false)
    var totalPasos by mutableStateOf(3)
    var perfiles by mutableStateOf<List<Perfil>>(emptyList())
    var perfil by mutableStateOf<String?>(null)
    /** Lo que el tutor elige al dar de alta: letras (null, según la edad) y si jugará en este dispositivo. */
    var letrasNuevo by mutableStateOf<Boolean?>(null)
    var jugaraAqui by mutableStateOf(true)
    var dipNuevo by mutableStateOf("")
    var nombreNuevo by mutableStateOf("")
    /** Error de acceso que merece pantalla propia. */
    var fallo by mutableStateOf<String?>(null)
    var falloSolicitudes by mutableStateOf(false)
    private var visto: Visto? = null
    /** Hoja abierta sobre el monedero: "enviar", "amigo" o ninguna. */
    var hoja by mutableStateOf<String?>(null)
    /** Infantil o primaria y los años de quien juega: ordena lo recomendado. */
    var etapa by mutableStateOf("")
    var anios by mutableStateOf(0)
    var avatar by mutableStateOf(0)
    var fondoAvatar by mutableStateOf(3)
    /** Se repite si hay que reintentar el mismo envío, para no cobrar dos veces. */
    private var claveEnvio: Pair<String, String>? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(statusBarStyle = SystemBarStyle.dark(0), navigationBarStyle = SystemBarStyle.light(0, 0))
        caja = Caja(this)
        Incluido.assets = assets
        nivelesHechos = caja.leer("code").orEmpty().split(',').filter { it.isNotEmpty() }.toSet()
        Sonido.preparar(this, musica = caja.leer("musica") != "0", efectos = caja.leer("efectos") != "0")
        Ajustes.idioma = caja.leer("idioma") ?: idiomaDelMovil()
        Ajustes.mayusculas = caja.leer("mayus") == "1"
        // La primera vez se pregunta paso a paso antes de empezar
        if (caja.leer("configurado") == null) { totalPasos = 2; paso = 1 }
        avisos = avisosDeTexto(caja.leer("avisos"))
        sinLeer = caja.leer("sinLeer")?.toIntOrNull() ?: 0
        visto = caja.leer("visto")?.let { t -> runCatching { JSONObject(t).let { j -> Visto(j.getLong("m"), j.getString("a").split(",").filter { it.isNotEmpty() }.toSet()) } }.getOrNull() }
        leerProgreso()
        etapa = caja.leer("etapa").orEmpty()
        anios = caja.leer("anios")?.toIntOrNull() ?: 0
        avatar = caja.leer("avatar")?.toIntOrNull() ?: 0
        fondoAvatar = caja.leer("fondoAvatar")?.toIntOrNull() ?: 3
        menor = caja.leer("menor").orEmpty()
        apellidos = caja.leer("apellidos").orEmpty()
        nacimiento = caja.leer("nacimiento").orEmpty()
        perfiles = perfilesDeTexto(caja.leer("perfiles"))
        // Con varios hermanos no se deja a nadie dentro: cada vez se pregunta quién juega
        if (perfiles.size > 1) {
            caja.guardar("sesion", null)
            olvidarAvisos()
        }
        caja.leer("sesion")?.let {
            try {
                val j = JSONObject(it)
                abrirSesion(Sesion(j.getString("sesion"), j.getString("rol"), j.optString("nombre"), j.optString("perfil")))
            } catch (e: Exception) {
                cerrarSesion()
            }
        }
        if (sesion == null && perfiles.isNotEmpty()) pantalla = Pantalla.PERFILES
        setContent {
            BackHandler(enabled = paso > 0 || fallo != null || hoja != null || pantalla != Pantalla.BIENVENIDA && !(pantalla == Pantalla.INICIO && sesion != null) && pantalla != Pantalla.PERFILES) { atras() }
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
            val copia = java.io.File(filesDir, "publicado.json")
            val habia = copia.exists()
            lifecycleScope.launch { diapos = lista.await() }
            // Lo que va dentro se ve enseguida, también sin conexión; el resto se suma al llegar
            if (catalogo.isEmpty()) catalogo = actividades(copia, emptyList())
            val servidor = delServidor(copia)
            faltan = servidor == null
            catalogo = actividades(copia, servidor.orEmpty())
            // Con la copia ya se ve todo; si el equipo ha publicado algo nuevo, se pone al llegar
            if (habia) lifecycleScope.launch { if (refrescarAjustes(copia)) catalogo = actividades(copia, servidor.orEmpty()) }
        } catch (e: kotlinx.coroutines.CancellationException) {
            throw e
        } catch (e: Exception) {
            faltan = true
        } finally {
            cargando = false
        }
    }

    fun elegirMusica(si: Boolean) {
        caja.guardar("musica", if (si) "1" else "0")
        Sonido.ponerMusica(si)
    }

    fun elegirEfectos(si: Boolean) {
        caja.guardar("efectos", if (si) "1" else "0")
        Sonido.efectos = si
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
        totalPasos = 4
        paso = 1
    }

    fun pasoSiguiente() {
        if (paso < totalPasos) paso++ else cerrarAjustes()
    }

    private fun cerrarAjustes() {
        paso = 0
        caja.guardar("configurado", "1")
    }

    fun elegirIdioma(codigo: String) {
        if (codigo == Ajustes.idioma) return
        Ajustes.idioma = codigo
        if (!cambiarPerfil { it.copy(idioma = codigo) }) caja.guardar("idioma", codigo)
        recargar() // los títulos de las actividades vienen traducidos del catálogo
    }

    fun elegirMayusculas(si: Boolean) {
        Ajustes.mayusculas = si
        if (!cambiarPerfil { it.copy(mayusculas = si) }) caja.guardar("mayus", if (si) "1" else "0")
    }

    fun elegirNivel(nueva: String, edad: Int) {
        etapa = nueva
        anios = edad
        if (cambiarPerfil { it.copy(etapa = nueva, anios = edad) }) return
        caja.guardar("etapa", nueva)
        caja.guardar("anios", edad.toString())
    }

    fun recargar() {
        lifecycleScope.launch { cargarCatalogo() }
    }

    fun abrirWeb(direccion: String, titulo: String = "", dentro: Boolean = false) {
        webDentro = dentro
        webSinBarra = false
        direccionWeb = direccion
        tituloWeb = titulo
        if (pantalla != Pantalla.WEB) antesDeWeb = pantalla
        aviso = null
        pantalla = Pantalla.WEB
    }

    fun abrirCode() { aviso = null; pantalla = Pantalla.CODE }

    fun abrirNivel(id: String, titulo: String) {
        val nivel = id.removePrefix("pjw-")
        abrirWeb("$WEB/code/${if (nivel.startsWith("WEB-")) "retos" else "camino"}/$nivel", titulo, dentro = true)
    }

    fun nivelHecho(id: String) {
        if (!Regex("[A-Za-z0-9-]{1,40}").matches(id)) return
        val nuevo = "pjw-$id" !in nivelesHechos
        nivelesHechos = nivelesHechos + "pjw-$id"
        if (nuevo || sesion != null) terminada("pjw-$id", 1, 0, 3) {}
        caja.guardar("code", nivelesHechos.joinToString(","))
    }

    /** La página ha pedido volver al inicio: se vuelve a la pantalla desde la que se abrió. */
    fun salirDeWeb() { if (pantalla == Pantalla.WEB) atras() }

    /** Las actividades se juegan con pantallas nativas o, si su tipo no las tiene, con el reproductor incluido en la app. */
    fun abrirJuego(id: String, titulo: String) {
        aviso = null
        cobro = null
        premio = 0
        partida = null
        tituloJuego = titulo
        pantalla = Pantalla.JUEGO
        pidiendo?.cancel()
        pidiendo = lifecycleScope.launch {
            val web = { abrirWeb("$WEB/jugar?jugar=$id", titulo, dentro = true); antesDeWeb = Pantalla.INICIO }
            // Las actividades preparadas (pja-) no están en el servidor: van enteras dentro de la app
            if (id.startsWith("pja-")) { web(); return@launch }
            // Los niveles de Code (pjw-) tienen su propia página
            if (id.startsWith("pjw-")) {
                abrirNivel(id, titulo)
                antesDeWeb = Pantalla.INICIO
                return@launch
            }
            try {
                val actividad = pedir("/api/junior/actividades/$id", espera = 30000).getJSONObject("actividad")
                val precio = precioDe(actividad)
                if (precio > 0) {
                    val actual = sesion?.takeIf { it.rol == "junior" }
                    val estado = if (actual == null) "sin_cuenta"
                        else pedir("/api/app/pz", JSONObject().put("accion", "acceso").put("actividad", id), actual.vale, espera = 30000).optString("estado")
                    if (estado != "pagada" && estado != "libre") {
                        pantalla = Pantalla.INICIO
                        cobro = Cobro(id, titulo, precio, estado)
                        return@launch
                    }
                }
                val nueva = montarPartida(actividad)
                if (nueva == null) web() else { jugada = actividad; partida = nueva }
            } catch (e: kotlinx.coroutines.CancellationException) {
                throw e
            } catch (e: Exception) {
                pantalla = Pantalla.INICIO
                fallo = mensaje("sin_conexion")
            }
        }
    }

    fun comprar(pedido: Cobro) {
        val actual = sesion ?: return
        lanzar {
            val j = pedir("/api/app/pz", JSONObject().put("accion", "comprar").put("actividad", pedido.id), actual.vale, espera = 30000)
            if (j.optString("estado") == "pagada") {
                cargarMonedero()
                abrirJuego(pedido.id, pedido.titulo)
            } else cobro = pedido.copy(estado = j.optString("estado"))
        }
    }

    /** Estrellas de cada actividad: se guardan en el dispositivo, por perfil, aunque no haya cuenta ni conexión. */
    var estrellas by mutableStateOf<Map<String, Int>>(emptyMap())
    private var enviando = false
    private val dueno get() = perfil ?: "local"

    private fun leerProgreso() {
        estrellas = caja.leer("estrellas-$dueno")?.let { t -> runCatching { JSONObject(t).let { j -> j.keys().asSequence().associateWith { j.optInt(it) } } }.getOrNull() }.orEmpty()
    }

    private fun sumarEstrellas(nuevas: Map<String, Int>) {
        val todas = estrellas + nuevas.filter { (id, n) -> n > (estrellas[id] ?: 0) }
        if (todas == estrellas) return
        estrellas = todas
        caja.guardar("estrellas-$dueno", JSONObject(todas).toString())
    }

    /** El servidor decide cuánto y solo paga una vez, así que se puede reintentar sin miedo. */
    fun premiar(partida: Partida, conseguidas: Int) = terminada(partida.id, partida.juez.verdes, partida.juez.rojos, conseguidas) { premio = it }

    /** Actividades que se juegan con el reproductor de la web dentro de la app. */
    fun premiarWeb(id: String, verdes: Int, rojos: Int, conseguidas: Int) =
        terminada(id, verdes, rojos, conseguidas) { android.widget.Toast.makeText(this, tr("Has ganado %s Pz", it), android.widget.Toast.LENGTH_LONG).show() }

    private fun pendientes(de: String): List<JSONObject> =
        caja.leer("pendientes-$de")?.let { t -> runCatching { JSONArray(t).let { l -> (0 until l.length()).map { l.getJSONObject(it) } } }.getOrNull() }.orEmpty()

    private fun guardarPendientes(de: String, lista: List<JSONObject>) =
        caja.guardar("pendientes-$de", if (lista.isEmpty()) null else JSONArray(lista.takeLast(200)).toString())

    /** Una sola entrada por actividad, con el mejor resultado. */
    private fun apuntar(de: String, nuevo: JSONObject) {
        val lista = pendientes(de)
        val id = nuevo.optString("actividad")
        val antes = lista.firstOrNull { it.optString("actividad") == id }
        if (antes != null) listOf("verdes", "rojos", "estrellas").forEach { nuevo.put(it, maxOf(nuevo.optInt(it), antes.optInt(it))) }
        guardarPendientes(de, lista.filterNot { it.optString("actividad") == id } + nuevo)
    }

    /** Apunta el resultado antes de enviarlo: si el banco o la conexión fallan, no se pierde y se envía más tarde. */
    private fun terminada(id: String, verdes: Int, rojos: Int, conseguidas: Int, ganado: (Int) -> Unit) {
        if (!Regex("[A-Za-z0-9_.-]{1,80}").matches(id)) return
        sumarEstrellas(mapOf(id to conseguidas.coerceIn(0, 3)))
        if (sesion?.rol == "tutor" || sesion?.vale == "muestra") return
        apuntar(dueno, JSONObject().put("actividad", id).put("verdes", verdes).put("rojos", rojos).put("estrellas", conseguidas))
        enviarPendientes(id, ganado)
    }

    /** Lo jugado en este dispositivo antes de tener cuenta pasa al primer menor que entra. */
    private fun recogerLocal() {
        if (dueno == "local") return
        pendientes("local").forEach { apuntar(dueno, it) }
        guardarPendientes("local", emptyList())
        caja.leer("estrellas-local")?.let { t ->
            runCatching { JSONObject(t) }.getOrNull()?.let { e -> sumarEstrellas(e.keys().asSequence().associateWith { e.optInt(it) }) }
            caja.guardar("estrellas-local", null)
        }
    }

    private fun enviarPendientes(actual: String = "", ganado: (Int) -> Unit = {}) {
        val con = sesion?.takeIf { it.rol == "junior" && it.vale != "muestra" } ?: return
        if (enviando) return
        val de = dueno
        enviando = true
        lifecycleScope.launch {
            var cobrado = false
            val vistos = mutableSetOf<String>()
            try {
                // Se vuelve a leer en cada vuelta: puede terminar otra actividad mientras tanto.
                // Primero lo que aún no tiene los puntos guardados; lo que solo espera al banco, después.
                while (sesion == con) {
                    val uno = pendientes(de).filter { it.toString() !in vistos }.sortedBy { it.optBoolean("espera") }.firstOrNull() ?: break
                    val texto = uno.toString()
                    vistos += texto
                    val quitar = { guardarPendientes(de, pendientes(de).filterNot { it.toString() == texto }) }
                    try {
                        val r = pedir("/api/app/pz", JSONObject(texto).put("accion", "premiar"), con.vale, espera = 30000)
                        if (r.optBoolean("premiado")) { cobrado = true; if (uno.optString("actividad") == actual) ganado(r.optInt("importe")) }
                        if (!r.optBoolean("puntos", true)) continue
                        if (!r.optBoolean("espera")) quitar()
                        else if (uno.optBoolean("espera")) break // el banco sigue sin pagar: otro día
                        else JSONObject(texto).put("espera", true).let { marcado ->
                            vistos += marcado.toString()
                            guardarPendientes(de, pendientes(de).map { if (it.toString() == texto) marcado else it })
                        }
                    } catch (e: ErrorApi) {
                        if (e.estado == 400 || e.estado == 404) quitar() // esa actividad ya no existe
                        else if (e.estado == 401 || e.estado == 429) break
                    } catch (e: java.io.IOException) { break }
                }
            } finally { enviando = false }
            if (cobrado && sesion == con) refrescar()
        }
    }

    /** Puntos verdes y rojos por placetas. */
    fun canjearPuntos() {
        val actual = sesion?.takeIf { it.vale != "muestra" } ?: return
        lanzar {
            val r = pedir("/api/app/pz", JSONObject().put("accion", "canjear"), actual.vale, espera = 30000)
            recibir(leerMonedero(pedir("/api/app/pz", sesion = actual.vale)))
            if (r.optInt("importe") > 0) { Sonido.efecto("victoria"); aviso = tr("Has ganado %s Pz", r.optInt("importe")) }
            else if (r.optBoolean("espera")) aviso = "El banco de las placetas no responde ahora. Tus puntos están guardados."
        }
    }

    fun repetir() {
        partida = jugada?.let { montarPartida(it) } ?: return
    }

    fun abrirLibro(libro: Libro) = abrirWeb("$WEB/biblioteca/${libro.id}", libro.titulo, dentro = true)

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
            val nueva = Sesion(j.getString("sesion"), j.getString("rol"), j.optString("nombre"), j.optString("perfil"))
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
            if (nueva.perfil.isNotBlank()) usar(perfiles.firstOrNull { it.id == nueva.perfil }
                ?: Perfil(nueva.perfil, nueva.nombre, avatar, fondoAvatar, Ajustes.mayusculas, Ajustes.idioma, etapa, anios).also { guardarPerfil(it) })
            pantalla = Pantalla.INICIO
            pestana = 0
            lanzar { pedir("/api/app/yo", sesion = nueva.vale) }
            recogerLocal()
            enviarPendientes()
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

    /** Código que ve el menor mientras su persona adulta confirma. Vacío: aún no ha hecho falta. */
    var codigoAdulto by mutableStateOf("")
    private var espera = ""
    private var dipEntrando = ""

    fun entrar(comoTutor: Boolean, verSolicitudes: Boolean = false) {
        // El menor no pasa por PlacetaID: entra en la pantalla de Placeta Junior
        if (!comoTutor) { olvidarEspera(); aviso = null; antesDeJunior = pantalla; pantalla = Pantalla.JUNIOR; return }
        caja.guardar("destino", if (verSolicitudes) "solicitudes" else null)
        val secreto = nuevoSecreto()
        caja.guardar("secreto", secreto)
        val modo = "tutor"
        // Cada acceso empieza de cero: en un móvil compartido no queda nadie dentro
        CookieManager.getInstance().removeAllCookies(null)
        abrirWeb("$WEB/api/app/acceso?modo=$modo&reto=${retoDe(secreto)}", "PlacetaID")
    }

    var antesDeJunior = Pantalla.BIENVENIDA

    fun olvidarEspera() { codigoAdulto = ""; espera = "" }

    fun entrarJunior(dip: String, clave: String) {
        olvidarEspera()
        dipEntrando = dip
        lanzar {
            val cuerpo = JSONObject().put("paso", "entrar").put("dip", dip).put("claveCifrada", cifrarParaPlacetaID(clave))
                .put("aparato", caja.leer("aparato-$dip").orEmpty())
            respuestaJunior(pedir("/api/app/junior", cuerpo, espera = 30000))
        }
    }

    fun codigoDelAdulto(codigo: String) {
        val actual = espera.ifEmpty { return }
        lanzar { respuestaJunior(pedir("/api/app/junior", JSONObject().put("paso", "codigo").put("espera", actual).put("codigo", codigo), espera = 30000)) }
    }

    /** Se llama cada pocos segundos mientras se espera a que el adulto apruebe en su móvil. */
    suspend fun consultarAdulto() {
        val actual = espera.ifEmpty { return }
        try {
            respuestaJunior(pedir("/api/app/junior", JSONObject().put("paso", "consultar").put("espera", actual)))
        } catch (e: ErrorApi) {
            if (e.estado == 410) { olvidarEspera(); aviso = mensaje(e.codigo) }
        } catch (e: java.io.IOException) {
            // Sin conexión un momento: se vuelve a preguntar
        }
    }

    private fun respuestaJunior(j: JSONObject) {
        when (j.optString("estado")) {
            "confirmar" -> { espera = j.getString("espera"); codigoAdulto = j.getString("codigo") }
            "rechazado" -> { olvidarEspera(); aviso = "Tu persona adulta no lo ha aprobado." }
            "dentro" -> {
                if (pantalla != Pantalla.JUNIOR) return
                olvidarEspera()
                j.optString("aparato").takeIf { it.isNotEmpty() }?.let { caja.guardar("aparato-$dipEntrando", it) }
                val nueva = Sesion(j.getString("sesion"), "junior", j.optString("nombre"), j.optString("perfil"))
                caja.guardar("sesion", JSONObject().put("sesion", nueva.vale).put("rol", "junior").put("nombre", nueva.nombre).put("perfil", nueva.perfil).toString())
                pantalla = antesDeJunior
                abrirSesion(nueva)
            }
        }
    }

    fun jugarSinCuenta() {
        aviso = null
        soltarPerfil()
        pestana = 0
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
                .map { Solicitud(it.optString("name"), it.optString("status"), it.optString("dip"), it.optString("perfil")) }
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
            val id = hecho.optString("perfil")
            if (jugaraAqui && id.isNotBlank()) guardarPerfil(nuevoPerfil(id, menor, letrasNuevo ?: (edad(nacimiento) < 7), edad(nacimiento)))
            letrasNuevo = null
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
        if (cambiarPerfil { it.copy(avatar = foto, fondo = fondo) }) return
        caja.guardar("avatar", foto.toString())
        caja.guardar("fondoAvatar", fondo.toString())
    }

    val jugador: String? get() = sesion?.takeIf { it.rol == "junior" }?.nombre ?: perfiles.firstOrNull { it.id == perfil }?.nombre

    fun guardarPerfil(p: Perfil) {
        perfiles = if (perfiles.any { it.id == p.id }) perfiles.map { if (it.id == p.id) p else it }
        else (perfiles + p).takeLast(MAX_PERFILES)
        caja.guardar("perfiles", perfilesATexto(perfiles))
    }

    /** Cada hermano empieza con un animal distinto. */
    private fun nuevoPerfil(id: String, nombre: String, mayusculas: Boolean, edad: Int = 0): Perfil {
        val p = perfiles.firstOrNull { it.id == id }?.copy(mayusculas = mayusculas)
            ?: Perfil(id, nombre, perfiles.size % AVATARES.size, perfiles.size % Paleta.size, mayusculas, Ajustes.idioma)
        // En el alta ya se sabe cuándo nació: el nivel queda puesto
        return if (edad <= 0) p else p.copy(etapa = if (edad < 6) INFANTIL else PRIMARIA, anios = edad)
    }

    /** El tutor, desde «Mi familia»: pone o cambia las letras de un hijo en este dispositivo. */
    fun letrasDe(solicitud: Solicitud, mayusculas: Boolean) = guardarPerfil(nuevoPerfil(solicitud.perfil, solicitud.nombre, mayusculas))

    fun quitarPerfil(id: String) {
        perfiles = perfiles.filter { it.id != id }
        caja.guardar("perfiles", perfilesATexto(perfiles))
        listOf("estrellas-$id", "pendientes-$id").forEach { caja.guardar(it, null) }
    }

    private fun cambiarPerfil(cambio: (Perfil) -> Perfil): Boolean {
        val actual = perfiles.firstOrNull { it.id == perfil } ?: return false
        guardarPerfil(cambio(actual))
        return true
    }

    private fun usar(p: Perfil) {
        perfil = p.id
        leerProgreso()
        avatar = p.avatar
        etapa = p.etapa
        anios = p.anios
        fondoAvatar = p.fondo
        leerComo(p.idioma, p.mayusculas)
    }

    /** Sin perfil, mandan los ajustes del dispositivo. */
    private fun soltarPerfil() {
        perfil = null
        leerProgreso()
        etapa = caja.leer("etapa").orEmpty()
        anios = caja.leer("anios")?.toIntOrNull() ?: 0
        avatar = caja.leer("avatar")?.toIntOrNull() ?: 0
        fondoAvatar = caja.leer("fondoAvatar")?.toIntOrNull() ?: 3
        leerComo(caja.leer("idioma") ?: idiomaDelMovil(), caja.leer("mayus") == "1")
    }

    private fun leerComo(idioma: String, mayusculas: Boolean) {
        Ajustes.mayusculas = mayusculas
        if (idioma == Ajustes.idioma) return
        Ajustes.idioma = idioma
        recargar()
    }

    fun jugarComo(p: Perfil) {
        aviso = null
        usar(p)
        pestana = 0
        pantalla = Pantalla.INICIO
        if (catalogo.isEmpty()) recargar()
    }

    private fun edad(fecha: String): Int = runCatching { java.time.Period.between(java.time.LocalDate.parse(fecha), java.time.LocalDate.now()).years }.getOrDefault(0)

    private fun entrada() = if (perfiles.isEmpty()) Pantalla.BIENVENIDA else Pantalla.PERFILES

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

    override fun onPause() {
        Sonido.pausar()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        Sonido.alPrimerPlano()
        refrescar()
        enviarPendientes()
        if (faltan && !cargando) recargar() else sincronizarDiapositivas()
    }

    private fun recibir(m: Monedero) {
        monedero = m
        sumarEstrellas(m.estrellas)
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
            piezas = emptyList()
            hoja = "enviado"
            Sonido.efecto("victoria")
            recibir(leerMonedero(pedir("/api/app/pz", sesion = actual.vale)))
        }
    }

    fun cerrarSesion() {
        monedero = null
        if (sesion?.rol == "junior") olvidarAvisos()
        hoja = null
        falloSolicitudes = false
        claveEnvio = null
        piezas = emptyList()
        if (sesion?.rol == "tutor") olvidarMenor()
        sesion = null
        soltarPerfil()
        solicitudes = emptyList()
        caja.guardar("sesion", null)
        pantalla = entrada()
    }

    fun atras() {
        aviso = null
        if (paso > 1) { paso--; return }
        if (paso == 1) { cerrarAjustes(); return }
        if (fallo != null) { fallo = null; return }
        if (hoja != null) { hoja = null; return }
        pantalla = when (pantalla) {
            Pantalla.WEB -> antesDeWeb
            Pantalla.JUEGO -> { pidiendo?.cancel(); partida = null; Pantalla.INICIO }
            Pantalla.TUTOR -> Pantalla.MENOR
            Pantalla.INFANTIL, Pantalla.CODE -> Pantalla.INICIO
            Pantalla.INFANTIL_JUEGO -> Pantalla.INFANTIL
            Pantalla.JUNIOR -> { olvidarEspera(); antesDeJunior }
            Pantalla.AVISOS -> Pantalla.INICIO
            Pantalla.CONFIRMAR -> Pantalla.MENOR
            Pantalla.MENOR -> if (sesion?.rol == "tutor") { verFamilia(); Pantalla.SOLICITUDES } else entrada()
            else -> { if (sesion?.rol == "tutor") cerrarSesion() else soltarPerfil(); entrada() }
        }
    }
}
