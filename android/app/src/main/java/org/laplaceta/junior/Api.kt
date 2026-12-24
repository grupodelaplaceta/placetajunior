package org.laplaceta.junior

import android.util.Base64
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.security.SecureRandom

const val WEB = "https://junior.laplaceta.org"
const val ALTA_PLACETAID = "https://www.laplaceta.org/placetaid.html#alta"

class ErrorApi(val estado: Int, val codigo: String) : Exception(codigo)

data class Actividad(val id: String, val titulo: String, val categoria: String)

private const val BASE64 = Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING

/** Secreto de un solo acceso: solo su huella viaja por el navegador. */
fun nuevoSecreto(): String = Base64.encodeToString(ByteArray(32).also { SecureRandom().nextBytes(it) }, BASE64)
fun retoDe(secreto: String): String =
    Base64.encodeToString(MessageDigest.getInstance("SHA-256").digest(secreto.toByteArray()), BASE64)

suspend fun pedir(ruta: String, cuerpo: JSONObject? = null, sesion: String? = null): JSONObject =
    withContext(Dispatchers.IO) {
        val conexion = URL(WEB + ruta).openConnection() as HttpURLConnection
        try {
            conexion.connectTimeout = 15000
            conexion.readTimeout = 15000
            conexion.setRequestProperty("Accept", "application/json")
            if (sesion != null) conexion.setRequestProperty("Authorization", "Bearer $sesion")
            if (cuerpo != null) {
                conexion.requestMethod = "POST"
                conexion.doOutput = true
                conexion.setRequestProperty("Content-Type", "application/json")
                conexion.outputStream.use { it.write(cuerpo.toString().toByteArray()) }
            }
            val estado = conexion.responseCode
            val flujo = if (estado < 400) conexion.inputStream else conexion.errorStream
            val texto = flujo?.bufferedReader()?.use { it.readText() }.orEmpty()
            val json = try { JSONObject(texto) } catch (e: Exception) { JSONObject() }
            if (estado >= 400) throw ErrorApi(estado, json.optString("error", "error_interno"))
            json
        } finally {
            conexion.disconnect()
        }
    }

suspend fun actividades(): List<Actividad> {
    val lista = pedir("/api/junior/actividades?solo_publicas=1").optJSONArray("actividades") ?: return emptyList()
    return (0 until lista.length()).mapNotNull { i ->
        val a = lista.optJSONObject(i) ?: return@mapNotNull null
        val id = a.optString("id")
        val titulo = a.optString("titulo")
        if (id.isEmpty() || titulo.isEmpty()) null else Actividad(id, titulo, a.optString("categoria", "Actividades"))
    }
}

fun mensaje(codigo: String): String = when (codigo) {
    "cancelado" -> "No has terminado de entrar. Prueba otra vez."
    "solo_junior" -> "Esta entrada es para menores de 16 años. Si eres la persona tutora, usa «Crear cuenta»."
    "tutor_menor" -> "La persona tutora tiene que ser mayor de edad."
    "sin_identidad" -> "PlacetaID no ha enviado la identidad. Prueba otra vez."
    "vale_no_valido", "sesion_no_valida" -> "El acceso ha caducado. Vuelve a entrar."
    "app_no_configurada" -> "El acceso todavía no está abierto."
    "nombre_no_valido" -> "Revisa el nombre."
    "fecha_no_valida" -> "Revisa la fecha de nacimiento."
    "ya_no_es_junior" -> "Con 16 años o más ya no es una cuenta Junior."
    "ya_solicitada" -> "Esta vinculación ya se había pedido."
    "demasiadas_solicitudes", "demasiadas_peticiones" -> "Demasiados intentos. Espera un poco."
    else -> "No se ha podido conectar. Inténtalo de nuevo."
}
