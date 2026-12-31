package org.laplaceta.junior

import android.util.Base64
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.security.KeyFactory
import java.security.MessageDigest
import java.security.SecureRandom
import java.security.spec.MGF1ParameterSpec
import java.security.spec.X509EncodedKeySpec
import javax.crypto.Cipher
import javax.crypto.spec.OAEPParameterSpec
import javax.crypto.spec.PSource

const val WEB = "https://junior.laplaceta.org"
const val PLACETAID = "https://placetaid-web-plan2027.vercel.app"
const val ALTA_PLACETAID = "https://www.laplaceta.org/placetaid.html#alta"

class ErrorApi(val estado: Int, val codigo: String, val aviso: String = "") : Exception(codigo)

private const val BASE64 = Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING

/** Secreto de un solo acceso: solo su huella viaja por el navegador. */
fun nuevoSecreto(): String = Base64.encodeToString(ByteArray(32).also { SecureRandom().nextBytes(it) }, BASE64)
fun retoDe(secreto: String): String =
    Base64.encodeToString(MessageDigest.getInstance("SHA-256").digest(secreto.toByteArray()), BASE64)

suspend fun pedir(ruta: String, cuerpo: JSONObject? = null, sesion: String? = null, origen: String = WEB, espera: Int = 15000): JSONObject =
    withContext(Dispatchers.IO) {
        val conexion = URL(origen + ruta).openConnection() as HttpURLConnection
        try {
            conexion.connectTimeout = 15000
            conexion.readTimeout = espera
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
            if (estado >= 400) throw ErrorApi(estado, json.optString("error", "error_interno"), json.optString("aviso"))
            json
        } finally {
            conexion.disconnect()
        }
    }

/** Misma regla que PlacetaID: 8 o más, letras y números, sin símbolos. */
fun claveValida(clave: String) =
    clave.length in 8..64 && clave.all { it in 'a'..'z' || it in 'A'..'Z' || it in '0'..'9' } &&
        clave.any { it.isDigit() } && clave.any { it.isLetter() }

/** Cifra la contraseña para que solo PlacetaID pueda leerla. La clave pública se pide directamente a PlacetaID. */
suspend fun cifrarParaPlacetaID(clave: String): String {
    val publica = pedir("/api/public/register/key", origen = PLACETAID).getString("publicKey")
    val llave = KeyFactory.getInstance("RSA").generatePublic(X509EncodedKeySpec(Base64.decode(publica, Base64.DEFAULT)))
    val cifrador = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding")
    // MGF1 también con SHA-256: el valor por defecto de Android (SHA-1) no coincide con el servidor
    cifrador.init(Cipher.ENCRYPT_MODE, llave, OAEPParameterSpec("SHA-256", "MGF1", MGF1ParameterSpec.SHA256, PSource.PSpecified.DEFAULT))
    return Base64.encodeToString(cifrador.doFinal(clave.toByteArray()), Base64.NO_WRAP)
}

fun mensaje(codigo: String): String = when (codigo) {
    "cancelado" -> "No has terminado de entrar. Prueba otra vez."
    "acceso_incorrecto" -> "El DIP o la contraseña no son correctos."
    "dip_no_valido" -> "Tu DIP son 8 números y una letra."
    "demasiados_intentos" -> "Demasiados intentos. Espera 15 minutos."
    "sin_adulto" -> "A esta cuenta le falta su persona adulta. Pídele que cree tu cuenta."
    "codigo_incorrecto" -> "Ese código no es. Que mire el número de ahora."
    "espera_caducada" -> "Se ha acabado el tiempo. Vuelve a entrar."
    "solo_junior" -> "Esta entrada es para menores de 16 años. Si eres la persona tutora, usa «Crear cuenta»."
    "tutor_menor" -> "La persona tutora tiene que ser mayor de edad."
    "sin_identidad" -> "PlacetaID no ha enviado la identidad. Prueba otra vez."
    "vale_no_valido", "sesion_no_valida" -> "El acceso ha caducado. Vuelve a entrar."
    "app_no_configurada" -> "El acceso todavía no está abierto."
    "nombre_no_valido" -> "Revisa el nombre y los apellidos."
    "clave_no_valida" -> "La contraseña necesita 8 caracteres o más, con letras y números, sin símbolos."
    "fecha_no_valida" -> "Revisa la fecha de nacimiento."
    "ya_no_es_junior" -> "Con 16 años o más ya no es una cuenta Junior."
    "ya_solicitada" -> "Esta vinculación ya se había pedido."
    "placetas_no_configuradas" -> "El banco de las placetas no responde ahora. Tus puntos están guardados."
    "codigo_no_valido" -> "El código es como PZ-0000-0000."
    "importe_no_valido" -> "Revisa la cantidad."
    "demasiadas_solicitudes", "demasiadas_peticiones" -> "Demasiados intentos. Espera un poco."
    else -> "No se ha podido conectar. Inténtalo de nuevo."
}
