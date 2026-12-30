package org.laplaceta.junior

import androidx.compose.ui.graphics.Color
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Asignaturas, colores e iconos: las mismas reglas que la web. */
enum class Asignatura(val titulo: String, val color: Color, val patron: String, val icono: String) {
    MATES("Matemáticas", Color(0xFF2563EB), "mate|calc|n[uú]mer|aritm", "M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M8.5 8h7 M9 12h.1 M12 12h.1 M15 12h.1 M9 16h.1 M12 16h.1 M15 16h.1"),
    CIENCIAS("Ciencias", Color(0xFF15803D), "cien|natur|medio|bio|f[ií]sic|qu[ií]mic", "M9 3h6 M10 3v6L5 19a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3 M7.5 15h9"),
    LENGUA("Lengua", Color(0xFFC2560A), "leng|lect|idiom|ingl|castell|valenc|catal|literat", "M4 5h16v11H9l-5 4z M8 9h8 M8 12h5"),
    MUNDO("Geografía e historia", Color(0xFFC42A6E), "geo|hist|social|mundo|cultur", "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18"),
    LOGICA("Lógica", Color(0xFF7C3AED), "l[oó]gic", "M4 4h6v3a2 2 0 1 0 4 0V4h6v6h-3a2 2 0 1 0 0 4h3v6h-6v-3a2 2 0 1 0-4 0v3H4v-6h3a2 2 0 1 0 0-4H4z"),
    TECNO("Tecnología", Color(0xFF6D28D9), "comput|botxifra|stem|tecn|code|program|inform|digital|rob[oó]t", "M8 7l-5 5l5 5 M16 7l5 5l-5 5 M14 4l-4 16"),
    ARTE("Arte y música", Color(0xFFDB2777), "arte|pl[aá]st|dibuj|m[uú]sic", "M9 18V5l11-2v13 M6 21a3 3 0 1 0 0-6a3 3 0 1 0 0 6z M17 19a3 3 0 1 0 0-6a3 3 0 1 0 0 6z"),
    OTRAS("Más actividades", Color(0xFF0E7490), "$^", "M12 3l2.6 5.6l6 .7l-4.5 4.2l1.2 6l-5.3-3l-5.3 3l1.2-6L3.4 9.3l6-.7z")
}

fun asignatura(categoria: String): Asignatura =
    Asignatura.entries.firstOrNull { Regex(it.patron, RegexOption.IGNORE_CASE).containsMatchIn(categoria) } ?: Asignatura.OTRAS

data class Actividad(val id: String, val titulo: String, val asignatura: Asignatura, val edad: String, val imagen: String)

data class Diapositiva(val imagen: String, val descripcion: String, val color: Color)

data class Libro(val id: String, val titulo: String, val portada: Int)

val LIBROS = listOf(
    Libro("logica-3", "Lógica y patrones · 3 años", R.drawable.libro_logica_3),
    Libro("logica-4", "Lógica y patrones · 4 años", R.drawable.libro_logica_4),
    Libro("logica-5", "Lógica y patrones · 5 años", R.drawable.libro_logica_5),
    Libro("letra-1", "Mi Letra Mola · 1.º de Primaria", R.drawable.libro_letra_1),
    Libro("botxifra-inicial", "BOTXIFRA. Cervell On · 6 a 8 años", R.drawable.libro_botxifra_inicial),
    Libro("botxifra-mitja", "BOTXIFRA. Cervell Turbo · 8 a 10 años", R.drawable.libro_botxifra_mitja),
    Libro("botxifra-superior", "BOTXIFRA. Cervell Pro · 10 a 12 años", R.drawable.libro_botxifra_superior)
)

/** Los que ya se pueden comprar en papel. La app solo lo dice: no lleva a la tienda. */
val A_LA_VENTA = setOf("logica-3", "logica-4", "botxifra-inicial", "botxifra-mitja")

private fun direccionImagen(x: String): String = when {
    x.isEmpty() || x.startsWith("data:") || x.startsWith("https://") -> x
    x.startsWith("http:") -> ""
    else -> "$WEB/" + x.trimStart('/')
}

private fun JSONObject.primera(vararg claves: String): String =
    claves.firstNotNullOfOrNull { k -> optString(k).takeIf { it.isNotBlank() && it != "null" } }.orEmpty()

/**
 * Lo que el equipo publica en /edu/contenidos: miniaturas, textos y actividades retiradas. La primera
 * respuesta puede tardar bastante, así que se guarda en el móvil. Devuelve si ha cambiado algo.
 */
suspend fun refrescarAjustes(copia: File): Boolean = runCatching {
    val nuevo = pedir("/api/contenido/ajustes", espera = 60000).getJSONArray("ajustes").toString()
    withContext(Dispatchers.IO) {
        val cambia = !copia.exists() || copia.readText() != nuevo
        if (cambia) copia.writeText(nuevo)
        cambia
    }
}.getOrDefault(false)

private suspend fun ajustesGuardados(copia: File): Map<String, JSONObject> = withContext(Dispatchers.IO) {
    runCatching {
        val lista = JSONArray(copia.readText())
        (0 until lista.length()).mapNotNull { lista.optJSONObject(it) }.associateBy { it.optString("id") }
    }.getOrDefault(emptyMap())
}

/** La imagen publicada de ese idioma o, si no la hay, la castellana. La app no crea miniaturas. */
private fun miniaturaPublicada(id: String, ajuste: JSONObject?): String {
    val versiones = ajuste?.optJSONObject("miniaturas") ?: return ""
    val idioma = listOf(Ajustes.idioma, "es").firstOrNull { versiones.has(it) }
        ?: versiones.keys().asSequence().firstOrNull() ?: return ""
    return "/api/contenido/miniatura?id=$id&l=$idioma&v=${versiones.optString(idioma)}"
}

/** Las actividades publicadas en el servidor, o null si no responde. */
suspend fun delServidor(copia: File): List<JSONObject>? {
    val lista = try { pedir("/api/junior/actividades?solo_publicas=1").optJSONArray("actividades") }
        catch (e: kotlinx.coroutines.CancellationException) { throw e }
        catch (e: Exception) { null } ?: return null
    if (!copia.exists()) refrescarAjustes(copia)
    return (0 until lista.length()).mapNotNull { lista.optJSONObject(it) }
}

/** Las del servidor más las que van dentro de la app: preparadas y niveles de Code. */
suspend fun actividades(copia: File, servidor: List<JSONObject>): List<Actividad> {
    val incluidas = withContext(Dispatchers.IO) {
        listOf("actividades-preparadas", "niveles-code").flatMap { archivo ->
            Incluido.json(archivo)?.optJSONArray("actividades")?.let { x -> (0 until x.length()).mapNotNull { x.optJSONObject(it) } }.orEmpty()
        }
    }
    val ajustes = ajustesGuardados(copia)
    return (servidor + incluidas).distinctBy { it.optString("id") }.mapNotNull { a ->
        val id = a.primera("id")
        val ajuste = ajustes[id]
        if (ajuste?.optBoolean("eliminada") == true) return@mapNotNull null
        // Como en la web: manda lo publicado por el equipo y después la traducción de la actividad
        val traducciones = a.optJSONObject("traducciones") ?: a.optJSONObject("contenido")?.optJSONObject("traducciones")
        val traducida = traducciones?.optJSONObject(Ajustes.idioma)
        val titulo = ajuste?.optJSONObject("titulos")?.primera(Ajustes.idioma).orEmpty()
            .ifEmpty { traducida?.primera("titulo").orEmpty() }
            .ifEmpty { ajuste?.optJSONObject("titulos")?.primera("es").orEmpty() }
            .ifEmpty { a.primera("titulo") }
        if (!Regex("[A-Za-z0-9_.-]{1,100}").matches(id) || titulo.isEmpty()) return@mapNotNull null
        val imagen = miniaturaPublicada(id, ajuste)
            .ifEmpty { traducida?.primera("miniaturaUrl", "miniatura_url", "portadaUrl", "portada_url").orEmpty() }
            .ifEmpty { a.primera("miniatura_url", "miniaturaUrl", "portada_url", "portadaUrl") }
            .ifEmpty { a.optJSONObject("contenido")?.primera("__rspPortadaUrl", "__rsp_portada_url").orEmpty() }
        val categoria = ajuste?.primera("categoria").orEmpty().ifEmpty { a.primera("categoria") }
        val cifras = Regex("\\d+").findAll(ajuste?.primera("edad").orEmpty().ifEmpty { a.primera("edad_recomendada") }).map { it.value }.toList()
        // Ninguna se queda sin edad: la que no la trae se clasifica como el resto de Primaria (igual que en la web)
        val edad = when (cifras.size) { 0 -> "6-12 años"; 1 -> "${cifras[0]}+ años"; else -> "${cifras[0]}-${cifras[1]} años" }
        Actividad(id, titulo, asignatura(categoria), edad, direccionImagen(imagen))
    }
}

/** Las diapositivas de la web, respetando sus fechas y su puesto. */
suspend fun diapositivas(): List<Diapositiva> {
    val lista = pedir("/carousel.json").optJSONArray("slides") ?: return emptyList()
    val hoy = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
    val todas = (0 until lista.length()).mapNotNull { lista.optJSONObject(it) }
    val fijas = todas.filter { !it.has("calendario") }.toMutableList()
    todas.mapNotNull { s ->
        val calendario = s.optJSONArray("calendario") ?: return@mapNotNull null
        (0 until calendario.length()).map { calendario.getJSONObject(it) }
            .firstOrNull { hoy >= it.optString("desde", "0") && hoy <= it.optString("hasta", "9999") }
            ?.let { s to it.optInt("puesto", 1) }
    }.sortedBy { it.second }.forEach { (s, puesto) -> fijas.add((puesto - 1).coerceIn(0, fijas.size), s) }
    return fijas.mapNotNull { s ->
        val imagen = direccionImagen(s.optString("image"))
        if (imagen.isEmpty()) return@mapNotNull null
        val color = try { Color(android.graphics.Color.parseColor(s.optString("color", "#5B21B6"))) } catch (e: IllegalArgumentException) { MoradoOscuro }
        Diapositiva(imagen, s.optString("alt"), color)
    }
}
