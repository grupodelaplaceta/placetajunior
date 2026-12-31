package org.laplaceta.junior

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.OutlinedTextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay

val AVATARES = listOf(
    R.drawable.d_zorro, R.drawable.d_buho, R.drawable.d_conejo, R.drawable.d_dinosaurio,
    R.drawable.d_unicornio, R.drawable.d_rana, R.drawable.d_leon, R.drawable.d_ballena
)

private val PESTANAS = listOf(
    Triple("Inicio", "M3 11l9-8l9 8 M5 10v10h5v-6h4v6h5V10", Rosa),
    Triple("Actividades", "M7 4v16l13-8z", Naranja),
    Triple("Placetas", "M12 3l2.2 2.1 3-.3.9 2.9 2.6 1.6-1.2 2.7 1.2 2.7-2.6 1.6-.9 2.9-3-.3-2.200 2.100-2.200-2.100-3 .3-.9-2.900-2.600-1.600 1.200-2.700-1.200-2.700 2.600-1.600.9-2.900 3 .3z M9.500 15V9h3a2 2 0 0 1 0 4h-3", Amarillo),
    Triple("Biblioteca", "M12 6.5C10 5 6.5 4.5 3 5.5v13c3.5-1 7-.5 9 1c2-1.5 5.5-2 9-1v-13c-3.500-1-7-.500-9 1z M12 6.5v13", Verde),
    Triple("Yo", "M12 3a4.500 4.500 0 1 0 0 9a4.500 4.500 0 1 0 0-9z M4 21c0-4 4-6 8-6s8 2 8 6", Violeta)
)

@Composable
fun Icono(trazo: String, color: Color, tam: Dp) {
    val camino = remember(trazo) { PathParser().parsePathString(trazo).toPath() }
    Canvas(Modifier.size(tam)) {
        val s = size.width / 24f
        scale(s, s, pivot = androidx.compose.ui.geometry.Offset.Zero) {
            drawPath(camino, color, style = Stroke(3.1f, cap = StrokeCap.Round, join = StrokeJoin.Round))
        }
    }
}

/** Las cuatro secciones con la barra de abajo. */
@Composable
fun Principal(app: MainActivity) {
    // Con el móvil tumbado el menú va a un lado: abajo se comería la poca altura que hay
    val baja = esBaja()
    Row(Modifier.fillMaxSize().background(Fondo)) {
    if (baja) Column(Modifier.fillMaxHeight().width(82.dp).background(Color.White).statusBarsPadding().navigationBarsPadding()) {
        PESTANAS.indices.forEach { Pestana(app, it, 28.dp, Modifier.weight(1f)) }
    }
    Column(Modifier.weight(1f).fillMaxHeight()) {
        Column(Modifier.fillMaxWidth().background(Tinta).statusBarsPadding().background(Color.White)) {
        Row(
            Modifier.fillMaxWidth().height(if (baja) 46.dp else 62.dp).padding(horizontal = 18.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Image(painterResource(R.drawable.logo_color), "Placeta Junior", Modifier.height(if (baja) 32.dp else 40.dp))
            Spacer(Modifier.weight(1f))
            if (app.sesion?.rol == "junior") Box(Modifier.padding(end = 10.dp).size(44.dp).pulsable { app.pantalla = Pantalla.AVISOS }) {
                Box(Modifier.size(40.dp).align(Alignment.Center).clip(Roseta).background(Azul), contentAlignment = Alignment.Center) {
                    Icono("M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z M10 21h4", Color.White, 22.dp)
                }
                if (app.sinLeer > 0) Box(Modifier.size(14.dp).align(Alignment.TopEnd).clip(CircleShape).background(Rosa))
            }
            Box(
                Modifier.size(44.dp).pulsable { app.pestana = 4 }.clip(Roseta).background(Amarillo),
                contentAlignment = Alignment.BottomCenter
            ) { Image(painterResource(AVATARES[app.avatar % AVATARES.size]), "Mi perfil", Modifier.size(29.dp).align(Alignment.Center)) }
        }
        CintaMarca()
        }
        AnimatedContent(
            app.pestana,
            Modifier.weight(1f),
            transitionSpec = { (fadeIn(tween(260)) + scaleIn(tween(260), initialScale = 0.97f)) togetherWith fadeOut(tween(140)) },
            label = "pestañas"
        ) { pestana ->
            when (pestana) {
                0 -> Portada(app)
                1 -> Catalogo(app)
                2 -> Centrado { Placetas(app) }
                3 -> Biblioteca(app)
                else -> Centrado(480.dp) { Perfil(app) }
            }
        }
        if (!baja) Row(Modifier.fillMaxWidth().background(Color.White).navigationBarsPadding().padding(vertical = 8.dp)) {
            PESTANAS.indices.forEach { Pestana(app, it, 34.dp, Modifier.weight(1f)) }
        }
    }
    }
}

@Composable
private fun Pestana(app: MainActivity, i: Int, tam: Dp, modifier: Modifier) {
    val (nombre, trazo, color) = PESTANAS[i]
    val activa = app.pestana == i
    val alto by animateDpAsState(if (activa) tam + 6.dp else tam, label = "alto")
    Column(modifier.fillMaxWidth().pulsable { app.pestana = i }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Box(
            Modifier.size(alto).clip(Roseta).background(if (activa) color else Color.Transparent),
            contentAlignment = Alignment.Center
        ) { Icono(trazo, if (activa) Color.White else Color(0xFF8A86A0), 22.dp) }
        Text(nombre, fontSize = 12.sp, lineHeight = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, color = if (activa) Tinta else Color(0xFF8A86A0))
    }
}

@Composable
private fun Portada(app: MainActivity) {
    val anios = app.anios
    val infantil = app.etapa == INFANTIL
    val ancha = esAncha()
    // Dentro de cada asignatura y entre asignaturas, primero lo de su edad
    val grupos = app.catalogo.groupBy { it.asignatura }.toList().sortedBy { it.first.ordinal }
        .map { it.first to paraSuEdad(it.second, anios) }.sortedBy { encaje(it.second.first().edad, anios) >= 100 }
    val paraTi = if (anios > 0) paraSuEdad(app.catalogo, anios).filter { encaje(it.edad, anios) < 100 }.take(10) else emptyList()
    val libros = LIBROS.sortedBy { it.id != "logica-$anios" }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
        item { Cartel(app) }
        item {
            Column(Modifier.padding(horizontal = 20.dp).entra(1)) {
                Text(
                    app.jugador?.let { tr("¡Hola, %s!", it) } ?: "¿Qué aprenderás hoy?",
                    fontSize = 28.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold
                )
                Text("Elige y juega. Si te equivocas no pasa nada.", color = Color(0xFF5E5A74))
            }
        }
        if (infantil) item { FilaInfantil(app, anios) }
        else if (ancha) item {
            // En tableta las dos puertas van juntas y dejan ver las actividades
            Row(Modifier.padding(horizontal = 20.dp).entra(2), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                PuertaInfantil(app, Modifier.weight(1f))
                PuertaCode(app, Modifier.weight(1f))
            }
        }
        else if (app.etapa != PRIMARIA) item { PuertaInfantil(app, Modifier.padding(horizontal = 20.dp).entra(2)) }
        if (paraTi.isNotEmpty()) item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Cabeza(tr("Para tus %s años", anios), "M12 3l2.6 5.6l6 .7l-4.5 4.2l1.2 6l-5.3-3l-5.3 3l1.2-6L3.4 9.3l6-.7z", Morado) { app.pestana = 1 }
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    items(paraTi, key = { it.id }) { Ficha(app, it, Modifier.width(228.dp)) }
                }
            }
        }
        if (!infantil && !ancha) item { PuertaCode(app, Modifier.padding(horizontal = 20.dp)) }
        if (app.cargando && grupos.isEmpty()) items(2) { Esqueleto() }
        if (!app.cargando && grupos.isEmpty()) item {
            Fallo(R.drawable.d_nube, "No llegan las actividades", "Revisa la conexión y vuelve a probar.", "Probar otra vez") { app.recargar() }
        }
        items(grupos, key = { it.first.name }) { (asignatura, lista) ->
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Cabeza(asignatura.titulo, asignatura.icono, asignatura.color) { app.filtro = asignatura; app.pestana = 1 }
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    items(lista.take(10), key = { it.id }) { Ficha(app, it, Modifier.width(228.dp)) }
                }
            }
        }
        if (!app.cargando && app.faltan) item {
            Fallo(R.drawable.d_nube, "Faltan actividades por llegar", "Sin conexión puedes jugar a las que ya van en la app.", "Probar otra vez") { app.recargar() }
        }
        // En primaria, infantil queda a mano pero después de lo suyo
        if (app.etapa == PRIMARIA && !ancha) item { PuertaInfantil(app, Modifier.padding(horizontal = 20.dp)) }
        // La biblioteca va siempre al final
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Cabeza("Biblioteca", PESTANAS[3].second, Violeta) { app.pestana = 3 }
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    items(libros) { libro ->
                        Image(
                            painterResource(libro.portada), libro.titulo,
                            Modifier.width(190.dp).aspectRatio(1f).pulsable { app.abrirLibro(libro) }.clip(RoundedCornerShape(20.dp))
                        )
                    }
                }
            }
        }
    }
}

/** Las diapositivas de la web: el fondo toma el color de cada imagen. */
@Composable
fun Cartel(app: MainActivity, conFondo: Boolean = true, alCambiar: (Color) -> Unit = {}) {
    val diapos = app.diapos
    if (diapos.isEmpty()) {
        Box(Modifier.fillMaxWidth().background(MoradoOscuro).padding(16.dp)) {
            Escena(R.drawable.d_estrella, Amarillo, 130.dp, Modifier.align(Alignment.Center))
        }
        return
    }
    val pagina = rememberPagerState(pageCount = { diapos.size })
    LaunchedEffect(diapos.size) {
        while (diapos.size > 1) {
            delay(5000)
            pagina.animateScrollToPage((pagina.currentPage + 1) % diapos.size, animationSpec = tween(700))
        }
    }
    val color = diapos[pagina.currentPage.coerceIn(0, diapos.lastIndex)].color
    LaunchedEffect(color) { alCambiar(color) }
    val fondo by animateColorAsState(color, tween(600), label = "fondo")
    Column(Modifier.fillMaxWidth().background(if (conFondo) fondo else Color.Transparent).padding(vertical = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        val medida = if (esBaja()) 270.dp else 460.dp
        BoxWithConstraints { HorizontalPager(pagina, contentPadding = PaddingValues(horizontal = if (conFondo) margenPara(maxWidth, medida, 18.dp) else 18.dp), pageSpacing = 10.dp) { i ->
            ImagenWeb(diapos[i].imagen, diapos[i].color, Modifier.fillMaxWidth().aspectRatio(16f / 9f).clip(RoundedCornerShape(22.dp))) { Puntos(tam = 9.dp) }
        } }
        Row(Modifier.padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
            diapos.indices.forEach { i ->
                val ancho by animateDpAsState(if (i == pagina.currentPage) 26.dp else 9.dp, label = "punto")
                Box(Modifier.width(ancho).height(9.dp).clip(CircleShape).background(Color.White.copy(alpha = if (i == pagina.currentPage) 1f else 0.5f)))
            }
        }
    }
}

@Composable
private fun Cabeza(titulo: String, icono: String, color: Color, alVer: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(42.dp).clip(Roseta).background(color), contentAlignment = Alignment.Center) { Icono(icono, Color.White, 23.dp) }
        Text(titulo, Modifier.weight(1f).padding(horizontal = 12.dp), fontSize = 21.sp, lineHeight = 24.sp, fontWeight = FontWeight.SemiBold)
        Text(
            "Ver todo", Modifier.pulsable(alPulsar = alVer).clip(CircleShape).background(Color.White).padding(horizontal = 14.dp, vertical = 8.dp),
            color = color, fontWeight = FontWeight.SemiBold, fontSize = 14.sp
        )
    }
}

@Composable
private fun Ficha(app: MainActivity, actividad: Actividad, modifier: Modifier) {
    val color = actividad.asignatura.color
    Column(
        modifier.pulsable { Sonido.efecto("abrir"); app.abrirJuego(actividad.id, actividad.titulo) }
            .clip(RoundedCornerShape(22.dp)).background(Color.White)
    ) {
        val marco = Modifier.fillMaxWidth().aspectRatio(16f / 9f)
        if (actividad.imagen.isEmpty()) Box(marco.background(color), contentAlignment = Alignment.Center) { Icono(actividad.asignatura.icono, Color.White, 40.dp) }
        else ImagenWeb(actividad.imagen, color, marco) { Puntos(colores = listOf(Color.White, Color.White, Color.White)) }
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(actividad.titulo, fontWeight = FontWeight.SemiBold, fontSize = 16.sp, lineHeight = 20.sp, minLines = 2, maxLines = 2, overflow = TextOverflow.Ellipsis)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(actividad.edad, Modifier.weight(1f), fontSize = 13.sp, color = Color(0xFF777487))
                app.estrellas[actividad.id]?.takeIf { it > 0 }?.let { n ->
                    Row(Modifier.padding(end = 6.dp).semantics { contentDescription = tr("%s estrellas", n) }) { repeat(n) { Icono(ESTRELLA, Color(0xFFE6A800), 16.dp) } }
                }
                Text("▶ Jugar", Modifier.clip(CircleShape).background(color).padding(horizontal = 12.dp, vertical = 5.dp), color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

/** El camino de Code: una sola puerta a la pantalla con todos los niveles. */
@Composable
private fun PuertaCode(app: MainActivity, modifier: Modifier) {
    Column(
        modifier.fillMaxWidth().pulsable { app.abrirCode() }.clip(RoundedCornerShape(26.dp)).background(Morado).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("Code", fontSize = 26.sp, lineHeight = 30.sp, fontWeight = FontWeight.Bold, color = Color.White)
                Text("Programa con Candela, paso a paso", color = Color.White)
            }
            Box(Modifier.size(52.dp).clip(Roseta).background(Amarillo), contentAlignment = Alignment.Center) { Icono("M9 6l8 6-8 6z", Tinta, 24.dp) }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            listOf("paso-4", "web-001").forEach {
                ImagenWeb("$WEB/img/code/$it.webp?v=1", Morado, Modifier.weight(1f).aspectRatio(16f / 9f).clip(RoundedCornerShape(16.dp))) { Puntos(tam = 9.dp) }
            }
        }
    }
}

/** Huecos que laten mientras llegan las actividades. */
@Composable
private fun Esqueleto() {
    val a by rememberInfiniteTransition(label = "latido").animateFloat(0.35f, 1f, infiniteRepeatable(tween(800), RepeatMode.Reverse), label = "alfa")
    Row(Modifier.padding(start = 20.dp).graphicsLayer { alpha = a }, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        repeat(2) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.width(228.dp).height(128.dp).clip(RoundedCornerShape(22.dp)).background(Color(0xFFE3DEF5)))
                Box(Modifier.width(160.dp).height(16.dp).clip(CircleShape).background(Color(0xFFE3DEF5)))
            }
        }
    }
}

@Composable
private fun Catalogo(app: MainActivity) {
    var busca by rememberSaveable { mutableStateOf("") }
    val presentes = app.catalogo.map { it.asignatura }.distinct().sortedBy { it.ordinal }
    val lista = paraSuEdad(app.catalogo.filter { (app.filtro == null || it.asignatura == app.filtro) && it.titulo.contains(busca.trim(), ignoreCase = true) }, app.anios)
    LazyVerticalGrid(
        GridCells.Adaptive(164.dp), Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item(span = { GridItemSpan(maxLineSpan) }) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                OutlinedTextField(busca, { busca = it }, Modifier.fillMaxWidth(), placeholder = { Text("Busca una actividad") }, singleLine = true, shape = CircleShape)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    item { Chip("Todas", Morado, app.filtro == null) { app.filtro = null } }
                    items(presentes) { Chip(it.titulo, it.color, app.filtro == it) { app.filtro = it } }
                }
                if (app.cargando) Box(Modifier.fillMaxWidth().padding(20.dp), contentAlignment = Alignment.Center) { Puntos() }
                else if (app.catalogo.isEmpty()) Fallo(R.drawable.d_nube, "No llegan las actividades", "Revisa la conexión y vuelve a probar.", "Probar otra vez") { app.recargar() }
                else if (lista.isEmpty()) Fallo(R.drawable.d_buho, "Aquí no hay nada", "Prueba con otra palabra u otra asignatura.", "Ver todas") { busca = ""; app.filtro = null }
            }
        }
        items(lista, key = { it.id }) { Ficha(app, it, Modifier) }
    }
}

@Composable
private fun Chip(texto: String, color: Color, activo: Boolean, alPulsar: () -> Unit) {
    val fondo by animateColorAsState(if (activo) color else Color.White, label = "chip")
    Text(
        texto, Modifier.pulsable(alPulsar = alPulsar).clip(CircleShape).background(fondo).padding(horizontal = 16.dp, vertical = 10.dp),
        color = if (activo) Color.White else Tinta, fontWeight = FontWeight.SemiBold
    )
}

/** Estantería: se pasa de cuadernillo deslizando y el fondo toma su color. */
@Composable
private fun Biblioteca(app: MainActivity) {
    val tintes = listOf(Amarillo, Naranja, Verde, Rosa, Azul, Violeta, Verde)
    val juegos = listOf(
        listOf("Patrones" to Violeta, "Intruso" to Rosa, "Parejas" to Azul, "Laberintos" to Verde),
        listOf("Patrones" to Violeta, "Intruso" to Rosa, "Cuadrículas" to Azul, "Laberintos" to Verde),
        listOf("Patrones" to Violeta, "Intruso" to Rosa, "Contar" to Azul, "Laberintos" to Verde),
        listOf("Trazos" to Violeta, "Letras" to Rosa, "Palabras" to Azul, "Frases" to Verde),
        listOf("Patrones" to Violeta, "Robots" to Rosa, "Códigos" to Azul, "Datos" to Verde),
        listOf("Bucles" to Violeta, "Binario" to Rosa, "Noticias" to Azul, "Máquinas" to Verde),
        listOf("Variables" to Violeta, "Lógica" to Rosa, "Secretos" to Azul, "Internet" to Verde)
    )
    val pagina = rememberPagerState(pageCount = { LIBROS.size })
    val actual = pagina.currentPage.coerceIn(0, LIBROS.lastIndex)
    val fondo by animateColorAsState(tintes[actual], tween(450), label = "tinte")
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Column(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(bottomStart = 36.dp, bottomEnd = 36.dp)).background(fondo).padding(vertical = 18.dp),
                horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Text("Biblioteca", color = Tinta, fontSize = 30.sp, fontWeight = FontWeight.Bold)
                Text("Desliza y elige tu cuadernillo", color = Tinta)
                val medida = if (esBaja()) 170.dp else 300.dp
                BoxWithConstraints { HorizontalPager(pagina, contentPadding = PaddingValues(horizontal = margenPara(maxWidth, medida, 56.dp)), pageSpacing = 8.dp) { i ->
                    val lejos = kotlin.math.abs(pagina.currentPage - i + pagina.currentPageOffsetFraction).coerceIn(0f, 1f)
                    Image(
                        painterResource(LIBROS[i].portada), LIBROS[i].titulo,
                        Modifier.fillMaxWidth().aspectRatio(1f).graphicsLayer {
                            scaleX = 1f - 0.12f * lejos
                            scaleY = 1f - 0.12f * lejos
                            rotationZ = (if (i < pagina.currentPage) -4f else 4f) * lejos
                        }.pulsable { app.abrirLibro(LIBROS[i]) }.clip(RoundedCornerShape(24.dp)),
                        contentScale = ContentScale.Crop
                    )
                } }
                Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                    LIBROS.indices.forEach { i ->
                        val ancho by animateDpAsState(if (i == actual) 26.dp else 9.dp, label = "punto")
                        Box(Modifier.width(ancho).height(9.dp).clip(CircleShape).background(Color.White.copy(alpha = if (i == actual) 1f else 0.55f)))
                    }
                }
            }
        }
        item {
            BoxWithConstraints { Column(Modifier.padding(horizontal = margenPara(maxWidth, 520.dp, 20.dp)), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Text(LIBROS[actual].titulo, fontSize = 23.sp, lineHeight = 27.sp, fontWeight = FontWeight.Bold)
                Row(Modifier.fillMaxWidth()) {
                    juegos[actual].forEach { (nombre, color) ->
                        Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(Modifier.size(52.dp).clip(Roseta).background(color), contentAlignment = Alignment.Center) {
                                Text(tr(nombre).take(1), color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                            }
                            Text(nombre, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
                        }
                    }
                }
                Boton("Jugar con este cuadernillo") { app.abrirLibro(LIBROS[actual]) }
                Tarjeta { Text("El cuadernillo en papel", fontWeight = FontWeight.Bold); Text(if (LIBROS[actual].id in A_LA_VENTA) "A la venta en Amazon." else "Próximamente a la venta.", color = Color(0xFF5E5A74)) }
            } }
        }
    }
}

@Composable
private fun Perfil(app: MainActivity) {
    val sesion = app.sesion
    LazyColumn(
        Modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item { Medalla(AVATARES[app.avatar % AVATARES.size], Paleta[app.fondoAvatar % Paleta.size], 180.dp, Modifier.entra(0)) }
        item { Text(app.jugador ?: "Juegas sin cuenta", fontSize = 28.sp, fontWeight = FontWeight.Bold) }
        if (app.anios > 0) {
            item { Text(if (app.etapa == INFANTIL) "Infantil" else "Primaria", fontSize = 18.sp, fontWeight = FontWeight.SemiBold, color = Morado) }
            item { Text("${app.anios} años", color = Color(0xFF5E5A74)) }
        }
        item { Boton("Configuración", color = Amarillo) { app.abrirAjustes() } }
        item { Boton(if (Sonido.musica) "Música: sí" else "Música: no", color = Color.White) { app.elegirMusica(!Sonido.musica) } }
        item { Boton(if (Sonido.efectos) "Sonidos: sí" else "Sonidos: no", color = Color.White) { app.elegirEfectos(!Sonido.efectos) } }
        if (sesion == null) {
            item { Tarjeta { Text("Con tu cuenta Junior entras con tu DIP y tu contraseña. La crea una persona tutora.") } }
            item { Boton("Entrar con PlacetaID", ocupado = app.ocupado) { app.entrar(false) } }
            item { Boton("Crear cuenta", color = Amarillo) { app.pantalla = Pantalla.MENOR } }
            if (app.perfiles.isNotEmpty()) item { Boton("Cambiar de jugador", color = Verde) { app.cerrarSesion() } }
        } else {
            item { Tarjeta { Text("Cuenta Junior", fontWeight = FontWeight.Bold); Text("La supervisa tu madre, padre o tutor.") } }
            item { Boton("Cambiar de jugador", color = Verde) { app.cerrarSesion() } }
        }
        item { Boton("Privacidad", color = Color.White) { app.abrirWeb("$WEB/privacidad", "Privacidad") } }
        item { Boton("Términos", color = Color.White) { app.abrirWeb("$WEB/terminos", "Términos") } }
        item { Boton("Eliminar cuenta", color = Color.White) { app.abrirWeb("$WEB/eliminar-cuenta", "Eliminar cuenta") } }
    }
}
