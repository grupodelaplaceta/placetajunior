package org.laplaceta.junior

import android.content.Intent
import android.util.Log
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** Solo en la versión de pruebas: abre una pantalla con datos inventados para poder fotografiarla. */
fun muestra(app: MainActivity, intent: Intent?) {
    val cual = intent?.getStringExtra("muestra") ?: return
    val idioma = intent.getStringExtra("idioma")
    fun texto(es: String, ca: String, eu: String, en: String) = when (idioma) { "ca" -> ca; "eu" -> eu; "en" -> en; else -> es }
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
            listOf(Movimiento(2, texto("Placetas para ti", "Placetes per a tu", "Zuretzako placetak", "Placetas for you"), "24/12/2026", false, 5.0), Movimiento(1, texto("Por tu cumple", "Pel teu aniversari", "Zure urtebetetzeagatik", "For your birthday"), "20/12/2026", true, 20.0)),
            listOf(Amigo("1", "Pau", "Pa***", "aprobado"), Amigo("2", "Jan", "Ja***", "pendiente")),
            PuntosGuardados(34, 12, 4)
        )
    }
    // Sin guardar: cada captura decide cómo se lee
    Ajustes.idioma = idioma ?: if (cual == "catala") "ca" else "es"
    Ajustes.mayusculas = cual == "catala"
    app.paso = 0
    app.totalPasos = 4
    app.perfiles = emptyList()
    if (app.pantalla == Pantalla.PERFILES) app.pantalla = Pantalla.BIENVENIDA
    if (cual == "intro") app.introFija = true else app.sinIntro = true
    if (cual.startsWith("juego:")) { probarJuego(app, cual.split(':')[1], cual.split(':')[2]); return }
    val juego = mapOf(
        "mapa" to ("0997f4b2-ff09-4ee8-ba1d-5b0caf12037a" to "Mapa"),
        "sopa" to ("act-1786221946302-a5f06d" to "Sopa"),
        "pizza" to ("d65b037e-516b-47e8-840e-892983c758ec" to "Pizza"),
        "tangram" to ("0a0ac136-77e0-4015-b51a-56ac37e32660" to "Elegir")
    )[cual]
    if (juego != null) { posar(app, juego.first, juego.second); return }
    when (cual) {
        "menor" -> app.pantalla = Pantalla.MENOR
        "tutor" -> app.pantalla = Pantalla.TUTOR
        "confirmar" -> { tutor(); app.pantalla = Pantalla.CONFIRMAR }
        "enviada" -> { app.dipNuevo = "48213907V"; app.nombreNuevo = "Laia"; app.pantalla = Pantalla.ENVIADA }
        "inicio", "actividades", "placetas", "biblioteca", "perfil" -> {
            app.pantalla = Pantalla.INICIO
            app.pestana = listOf("inicio", "actividades", "placetas", "biblioteca", "perfil").indexOf(cual)
            if (cual == "placetas") junior()
        }
        "enviar" -> { junior(); app.pantalla = Pantalla.INICIO; app.pestana = 2; app.hoja = "enviar" }
        "inicio-infantil" -> { junior(); app.etapa = INFANTIL; app.anios = 4; app.pantalla = Pantalla.INICIO }
        "inicio-primaria" -> { junior(); app.estrellas = mapOf("eda91e3e-f3f5-438d-9c82-ee9eb3373b1e" to 3, "2c4ab6fd-9e62-4920-9bf9-5d3a0b144c55" to 2); app.etapa = PRIMARIA; app.anios = 8; app.pantalla = Pantalla.INICIO }
        "infantil" -> { app.pantalla = Pantalla.INFANTIL }
        "infantil-trazos" -> app.abrirInfantil("Traça les vocals")
        "infantil-pintar" -> app.abrirInfantil("Pinta el gat")
        "entrar" -> { app.pantalla = Pantalla.JUNIOR }
        "adulto" -> { app.pantalla = Pantalla.JUNIOR; app.codigoAdulto = "7F3A92C1" }
        "cuantas", "confirma" -> { junior(); app.pantalla = Pantalla.INICIO; app.pestana = 2; app.hoja = "enviar"; app.destino = app.monedero?.amigos?.firstOrNull { it.estado == "aprobado" }?.id.orEmpty(); app.piezas = listOf(5, 2, 1); app.confirmando = cual == "confirma" }
        "familia" -> { tutor(); app.pantalla = Pantalla.SOLICITUDES; app.solicitudes = listOf(Solicitud("Laia", "approved", "48213907V", "a"), Solicitud("Pol", "approved", "51937264K", "b")) }
        "avisos" -> { junior(); app.avisos = listOf(Aviso("placetas", "Te han llegado 20 Pz: Por tu cumple"), Aviso("amigo", "Pau ya es tu amigo")); app.pantalla = Pantalla.AVISOS }
        "error" -> { app.pantalla = Pantalla.BIENVENIDA; app.fallo = mensaje("sin_conexion") }
        "paso1", "paso2", "paso4" -> app.paso = cual.last().digitToInt()
        "paso3" -> { app.etapa = INFANTIL; app.anios = 4; app.paso = 3 }
        "perfiles" -> { app.perfiles = listOf(Perfil("a", "Laia", 0, 3, false, "es"), Perfil("b", "Pol", 5, 1, true, "ca"), Perfil("c", "Nil", 3, 4, true, "es")); app.pantalla = Pantalla.PERFILES }
        "catala" -> { app.pantalla = Pantalla.INICIO; app.recargar() }
        "code" -> { app.nivelesHechos = setOf("pjw-paso-1", "pjw-paso-2"); app.abrirCode() }
        "nivel" -> app.abrirJuego("pjw-paso-4", "Rodea la roca")
        "si" -> app.abrirJuego("pjw-si-2", "Dos rocas")
        "pagina" -> app.abrirJuego("pjw-WEB-001", "Mi animal favorito")
        "preparada" -> app.abrirJuego("pja-puertas-logicas", "Puertas lógicas")
        "libro" -> app.abrirLibro(LIBROS[5])
        "placetaid" -> app.abrirWeb("$PLACETAID/", "PlacetaID")
    }
    // El catálogo trae los títulos en el idioma elegido
    if (idioma != null) app.recargar()
}

/** Abre una actividad publicada: "todo" recorre todas sus pantallas; si no, se queda en la primera que se juega. */
private fun probarJuego(app: MainActivity, id: String, como: String) {
    app.abrirJuego(id, "Prueba")
    app.lifecycleScope.launch {
        var vueltas = 0
        while (app.partida == null && app.pantalla == Pantalla.JUEGO && vueltas++ < 80) delay(250)
        val p = app.partida
        if (p == null) { Log.i("JUEGO", "$id sin partida, pantalla=${app.pantalla} fallo=${app.fallo}"); return@launch }
        app.tituloJuego = p.titulo
        Log.i("JUEGO", "$id retos=${p.retos.size} ${p.retos.map { it.javaClass.simpleName }.distinct()}")
        if (como == "todo") {
            for (i in 0..p.retos.size) { p.indice = i; delay(250) }
            Log.i("JUEGO", "$id recorrido")
        } else if (como == "final") p.indice = p.retos.size
        else {
            // "Esquema2": la tercera pantalla de ese tipo
            val tipo = como.trimEnd { it.isDigit() }
            val cual = como.removePrefix(tipo).toIntOrNull() ?: 0
            p.indice = p.retos.indices.filter { p.retos[it].javaClass.simpleName == tipo }.getOrElse(cual) { 0 }
        }
    }
}

/** Para las capturas de la tienda: una partida a medias, como la vería quien está jugando. */
private fun posar(app: MainActivity, id: String, tipo: String) {
    app.abrirJuego(id, "")
    app.lifecycleScope.launch {
        var vueltas = 0
        while (app.partida == null && vueltas++ < 120) delay(250)
        val p = app.partida ?: return@launch
        app.tituloJuego = p.titulo
        var cual = p.retos.indexOfFirst { it.javaClass.simpleName == tipo }.coerceAtLeast(0)
        when (val reto = p.retos[cual]) {
            is Mapa -> {
                val ya = listOf("Francia" to "France", "Italia" to "Italy", "España" to "Spain")
                cual = p.retos.indexOfFirst { r -> r is Mapa && ya.none { it.first == r.pais } }
                reto.hallados.nombres = ya.map { it.second }.toSet()
            }
            is Sopa -> {
                val n = reto.rejilla.size
                val lineas = (0 until n).map { f -> (0 until n).map { c -> Casilla2(f, c) } } + (0 until n).map { c -> (0 until n).map { f -> Casilla2(f, c) } }
                reto.halladas = reto.validas.take(3).mapIndexedNotNull { i, palabra ->
                    lineas.firstNotNullOfOrNull { l ->
                        val desde = l.joinToString("") { reto.rejilla[it.f][it.c].toString() }.indexOf(palabra)
                        if (desde < 0) null else i to l.subList(desde, desde + palabra.length)
                    }
                }.toMap()
            }
            is Pizza -> reto.servidas = (0 until reto.numerador).toSet()
            else -> {}
        }
        p.juez.verdes = 3
        p.indice = cual
    }
}
