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
    fun junior() {
        app.sesion = Sesion("muestra", "junior", "Laia")
        app.monedero = Monedero(
            "PZ-0002-0001", 35.0,
            listOf(Movimiento("Placetas para ti", "24/12/2026", false, 5.0), Movimiento("Por tu cumple", "20/12/2026", true, 20.0)),
            listOf(Amigo("1", "Pau", "Pa***", "aprobado"), Amigo("2", "Jan", "Ja***", "pendiente"))
        )
    }
    if (cual == "intro") app.introFija = true else app.sinIntro = true
    when (cual) {
        "menor" -> app.pantalla = Pantalla.MENOR
        "tutor" -> app.pantalla = Pantalla.TUTOR
        "confirmar" -> { tutor(); app.pantalla = Pantalla.CONFIRMAR }
        "enviada" -> app.pantalla = Pantalla.ENVIADA
        "inicio", "actividades", "placetas", "biblioteca", "perfil" -> {
            app.pantalla = Pantalla.INICIO
            app.pestana = listOf("inicio", "actividades", "placetas", "biblioteca", "perfil").indexOf(cual)
            if (cual == "placetas") junior()
        }
        "enviar" -> { junior(); app.pantalla = Pantalla.INICIO; app.pestana = 2; app.hoja = "enviar" }
        "control" -> { tutor(); app.pantalla = Pantalla.CONTROL; app.cuentas = listOf(
            CuentaTutelada("PZ-0002-0001", "Laia Puig Vidal", 35.0, false, 10.0, 15.0, null, 0.0, "active", listOf(Amigo("2", "Jan", "Ja***", "pendiente")))
        ) }
        "placetaid" -> app.abrirWeb("$PLACETAID/", "PlacetaID")
    }
}
