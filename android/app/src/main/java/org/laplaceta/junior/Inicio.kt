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
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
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

private val PESTANAS = listOf(
    Triple("Inicio", "M3 11l9-8l9 8 M5 10v10h5v-6h4v6h5V10", Rosa),
    Triple("Actividades", "M7 4v16l13-8z", Naranja),
    Triple("Biblioteca", "M12 6.5C10 5 6.5 4.5 3 5.5v13c3.5-1 7-.5 9 1c2-1.5 5.5-2 9-1v-13c-3.500-1-7-.500-9 1z M12 6.5v13", Verde),
    Triple("Yo", "M12 3a4.500 4.500 0 1 0 0 9a4.500 4.500 0 1 0 0-9z M4 21c0-4 4-6 8-6s8 2 8 6", Violeta)
)

@Composable
fun Icono(trazo: String, color: Color, tam: Dp) {
    val camino = remember(trazo) { PathParser().parsePathString(trazo).toPath() }
    Canvas(Modifier.size(tam)) {
        val s = size.width / 24f
        scale(s, s, pivot = androidx.compose.ui.geometry.Offset.Zero) {
            drawPath(camino, color, style = Stroke(2.2f, cap = StrokeCap.Round, join = StrokeJoin.Round))
        }
    }
}

/** Las cuatro secciones con la barra de abajo. */
@Composable
fun Principal(app: MainActivity) {
    Column(Modifier.fillMaxSize().background(Fondo)) {
        Row(
            Modifier.fillMaxWidth().background(Morado).statusBarsPadding().height(70.dp).padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Image(painterResource(R.drawable.logo), "Placeta Junior", Modifier.height(48.dp))
            Spacer(Modifier.weight(1f))
            Box(
                Modifier.size(48.dp).pulsable { app.pestana = 3 }.clip(Roseta).background(Color.White),
                contentAlignment = Alignment.BottomCenter
            ) { Image(painterResource(R.drawable.candela_hola), "Mi perfil", Modifier.size(46.dp), contentScale = ContentScale.Crop) }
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
                2 -> Biblioteca(app)
                else -> Perfil(app)
            }
        }
        Row(Modifier.fillMaxWidth().background(Color.White).navigationBarsPadding().padding(vertical = 8.dp)) {
            PESTANAS.forEachIndexed { i, (nombre, trazo, color) ->
                val activa = app.pestana == i
                val alto by animateDpAsState(if (activa) 40.dp else 34.dp, label = "alto")
                Column(Modifier.weight(1f).pulsable { app.pestana = i }, horizontalAlignment = Alignment.CenterHorizontally) {
                    Box(
                        Modifier.size(alto).clip(Roseta).background(if (activa) color else Color.Transparent),
                        contentAlignment = Alignment.Center
                    ) { Icono(trazo, if (activa) Color.White else Color(0xFF8A86A0), 22.dp) }
                    Text(nombre, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = if (activa) Tinta else Color(0xFF8A86A0))
                }
            }
        }
    }
}

@Composable
private fun Portada(app: MainActivity) {
    val grupos = app.catalogo.groupBy { it.asignatura }.toList().sortedBy { it.first.ordinal }
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
        item { Cartel(app) }
        item {
            Column(Modifier.padding(horizontal = 20.dp).entra(1)) {
                Text(
                    app.sesion?.let { "¡Hola, ${it.nombre}!" } ?: "¿Qué aprenderás hoy?",
                    fontSize = 28.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold
                )
                Text("Elige y juega. Si te equivocas no pasa nada.", color = Color(0xFF5E5A74))
            }
        }
        if (app.cargando && grupos.isEmpty()) items(2) { Esqueleto() }
        if (!app.cargando && grupos.isEmpty()) item {
            Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("No se han podido cargar las actividades.")
                Boton("Probar otra vez") { app.recargar() }
            }
        }
        items(grupos, key = { it.first.name }) { (asignatura, lista) ->
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Cabeza(asignatura.titulo, asignatura.icono, asignatura.color) { app.filtro = asignatura; app.pestana = 1 }
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    items(lista.take(10), key = { it.id }) { Ficha(app, it, Modifier.width(228.dp)) }
                }
            }
        }
        // La biblioteca va siempre al final
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Cabeza("Biblioteca", PESTANAS[2].second, Violeta) { app.pestana = 2 }
                LazyRow(contentPadding = PaddingValues(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                    items(LIBROS) { libro ->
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
private fun Cartel(app: MainActivity) {
    val diapos = app.diapos
    if (diapos.isEmpty()) {
        Box(Modifier.fillMaxWidth().background(MoradoOscuro).padding(16.dp)) {
            CandelaEnRoseta(R.drawable.candela_asoma, 190.dp, Amarillo, Modifier.align(Alignment.Center))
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
    val fondo by animateColorAsState(diapos[pagina.currentPage.coerceIn(0, diapos.lastIndex)].color, tween(600), label = "fondo")
    Column(Modifier.fillMaxWidth().background(fondo).padding(vertical = 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        HorizontalPager(pagina, contentPadding = PaddingValues(horizontal = 18.dp), pageSpacing = 10.dp) { i ->
            ImagenWeb(diapos[i].imagen, diapos[i].color, Modifier.fillMaxWidth().aspectRatio(16f / 9f).clip(RoundedCornerShape(22.dp))) { Puntos(tam = 9.dp) }
        }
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
        modifier.pulsable { app.abrirWeb("$WEB/app/android/actividades/${actividad.id}", actividad.titulo) }
            .clip(RoundedCornerShape(22.dp)).background(Color.White)
    ) {
        val marco = Modifier.fillMaxWidth().aspectRatio(16f / 9f)
        if (actividad.imagen.isEmpty()) Portadilla(actividad, marco)
        else ImagenWeb(actividad.imagen, color, marco) { Portadilla(actividad, Modifier.fillMaxSize()) }
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(actividad.titulo, fontWeight = FontWeight.SemiBold, fontSize = 16.sp, lineHeight = 20.sp, minLines = 2, maxLines = 2, overflow = TextOverflow.Ellipsis)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(actividad.edad, Modifier.weight(1f), fontSize = 13.sp, color = Color(0xFF777487))
                Text("▶ Jugar", Modifier.clip(CircleShape).background(color).padding(horizontal = 12.dp, vertical = 5.dp), color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

/** Portada propia para las actividades sin miniatura: título grande, roseta e icono, cada una distinta. */
@Composable
private fun Portadilla(actividad: Actividad, modifier: Modifier) {
    val color = actividad.asignatura.color
    val semilla = actividad.id.hashCode()
    val acento = Paleta[Math.floorMod(semilla, Paleta.size)]
    val aLaIzquierda = Math.floorMod(semilla / 7, 2) == 0
    BoxWithConstraints(modifier.background(color)) {
        val lado = maxHeight
        Box(
            Modifier.size(lado * 1.1f).align(if (aLaIzquierda) Alignment.BottomStart else Alignment.BottomEnd)
                .offset(x = if (aLaIzquierda) -lado * 0.35f else lado * 0.35f, y = lado * 0.35f)
                .clip(Roseta).background(acento)
        )
        Box(Modifier.size(lado * 0.32f).align(if (aLaIzquierda) Alignment.TopEnd else Alignment.TopStart).padding(6.dp).clip(Roseta).background(Color.White), contentAlignment = Alignment.Center) {
            Icono(actividad.asignatura.icono, color, lado * 0.15f)
        }
        Text(
            actividad.titulo.substringBefore(":").trim(), Modifier.align(Alignment.Center).padding(horizontal = 18.dp),
            color = Color.White, fontWeight = FontWeight.Bold, fontSize = (lado.value / 7.2f).sp, lineHeight = (lado.value / 6.2f).sp,
            textAlign = TextAlign.Center, maxLines = 3, overflow = TextOverflow.Ellipsis,
            style = TextStyle(shadow = Shadow(Color(0x66000000), Offset(0f, 2f), 6f))
        )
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
    val lista = app.catalogo.filter { (app.filtro == null || it.asignatura == app.filtro) && it.titulo.contains(busca.trim(), ignoreCase = true) }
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
                else if (lista.isEmpty()) Text("No hay actividades con ese filtro.", Modifier.fillMaxWidth().padding(20.dp), textAlign = TextAlign.Center)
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

/** Una tarjeta grande por cuadernillo, con sus colores. */
@Composable
private fun Biblioteca(app: MainActivity) {
    val tintes = listOf(Amarillo, Naranja, Verde)
    val tipos = listOf("Patrones · Intruso · Parejas · Laberintos", "Patrones · Intruso · Cuadrículas · Laberintos", "Patrones · Intruso · Contar · Laberintos")
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(26.dp)).background(Violeta)) {
                Row(Modifier.padding(18.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Biblioteca", color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.Bold)
                        Text("Juega con lo que hay en tus cuadernillos.", color = Color.White)
                    }
                    CandelaEnRoseta(R.drawable.candela_piensa, 104.dp, Amarillo)
                }
            }
        }
        items(LIBROS.size) { i ->
            val libro = LIBROS[i]
            Column(
                Modifier.fillMaxWidth().entra(i).pulsable { app.abrirLibro(libro) }.clip(RoundedCornerShape(28.dp))
                    .background(Brush.verticalGradient(listOf(tintes[i], tintes[i], Color.White, Color.White)))
                    .padding(14.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Image(painterResource(libro.portada), libro.titulo, Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(20.dp)), contentScale = ContentScale.Crop)
                Text(libro.titulo, fontSize = 21.sp, fontWeight = FontWeight.Bold)
                Text(tipos[i], color = Color(0xFF5E5A74), fontSize = 14.sp)
                Boton("Abrir el cuadernillo") { app.abrirLibro(libro) }
            }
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
        item { CandelaEnRoseta(R.drawable.candela_hola, 200.dp, if (sesion == null) Azul else Verde, Modifier.entra(0)) }
        item { Text(sesion?.nombre ?: "Juegas sin cuenta", fontSize = 28.sp, fontWeight = FontWeight.Bold) }
        if (sesion == null) {
            item { Tarjeta { Text("Con tu cuenta Junior entras con tu DIP y tu contraseña. La crea una persona tutora.") } }
            item { Boton("Entrar con PlacetaID", ocupado = app.ocupado) { app.entrar(false) } }
            item { Boton("Crear cuenta", color = Amarillo) { app.pantalla = Pantalla.MENOR } }
        } else {
            item { Tarjeta { Text("Cuenta Junior", fontWeight = FontWeight.Bold); Text("La supervisa tu madre, padre o tutor.") } }
            item { Boton("Salir", color = Rosa) { app.cerrarSesion() } }
        }
        item { Boton("Privacidad", color = Color.White) { app.abrirWeb("$WEB/privacidad", "Privacidad") } }
        item { Boton("Términos", color = Color.White) { app.abrirWeb("$WEB/terminos", "Términos") } }
    }
}
