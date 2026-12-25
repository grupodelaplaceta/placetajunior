package org.laplaceta.junior

import android.content.Intent

/** Solo en la versión de pruebas: abre una pantalla con datos inventados para poder fotografiarla. */
fun muestra(app: MainActivity, intent: Intent?) {
    val cual = intent?.getStringExtra("muestra") ?: return
    fun tutor() {
        app.menor = "Laia"
        app.apellidos = "Puig Vidal"
        app.nacimiento = "2018-03-12"
        app.sesion = Sesion("muestra", "tutor", "Marta")
    }
    if (cual == "intro") app.introFija = true else app.sinIntro = true
    when (cual) {
        "menor" -> app.pantalla = Pantalla.MENOR
        "tutor" -> app.pantalla = Pantalla.TUTOR
        "confirmar" -> { tutor(); app.pantalla = Pantalla.CONFIRMAR }
        "enviada" -> app.pantalla = Pantalla.ENVIADA
        "inicio", "actividades", "biblioteca", "perfil" -> {
            app.pantalla = Pantalla.INICIO
            app.pestana = listOf("inicio", "actividades", "biblioteca", "perfil").indexOf(cual)
        }
        "placetaid" -> app.abrirWeb("$PLACETAID/", "PlacetaID")
    }
}
