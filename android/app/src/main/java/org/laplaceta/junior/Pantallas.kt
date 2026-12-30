package org.laplaceta.junior

import androidx.compose.animation.animateColorAsState
import kotlinx.coroutines.delay
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Checkbox
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.OffsetMapping
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.TransformedText
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun App(app: MainActivity) {
    TemaJunior {
        // Tumbado, la cámara o los botones del móvil quedan a los lados: nada debe caer debajo
        Surface(Modifier.fillMaxSize().background(Tinta).windowInsetsPadding(WindowInsets.safeDrawing.only(WindowInsetsSides.Horizontal)), color = Fondo, contentColor = Tinta) {
            Box {
                AnimatedContent(
                    targetState = app.pantalla,
                    transitionSpec = {
                        val sentido = if (targetState.ordinal >= initialState.ordinal) 1 else -1
                        (slideInHorizontally(tween(320)) { sentido * it / 5 } + fadeIn(tween(320))) togetherWith
                            (slideOutHorizontally(tween(220)) { -sentido * it / 8 } + fadeOut(tween(160)))
                    },
                    label = "pantallas"
                ) { pantalla ->
                    when (pantalla) {
                        Pantalla.BIENVENIDA -> Bienvenida(app)
                        Pantalla.JUNIOR -> EntradaJunior(app)
                        Pantalla.MENOR -> Formulario(app, 1) { DatosMenor(app) }
                        Pantalla.TUTOR -> Formulario(app, 2) { Tutor(app) }
                        Pantalla.CONFIRMAR -> Formulario(app, 3) { Confirmar(app) }
                        Pantalla.ENVIADA -> Enviada(app)
                        Pantalla.SOLICITUDES -> Formulario(app, 0) { Solicitudes(app) }
                        Pantalla.AVISOS -> Avisos(app)
                        Pantalla.PERFILES -> QuienJuega(app)
                        Pantalla.INICIO -> Principal(app)
                        Pantalla.INFANTIL -> GaleriaInfantil(app)
                        Pantalla.CODE -> CaminoCode(app)
                        Pantalla.INFANTIL_JUEGO -> JuegoDeInfantil(app)
                        Pantalla.JUEGO -> Column(Modifier.fillMaxSize()) {
                            Barra(app, app.tituloJuego)
                            Box(Modifier.weight(1f).navigationBarsPadding()) { Jugando(app) }
                        }
                        Pantalla.WEB -> Column(Modifier.fillMaxSize().imePadding()) {
                            // Las actividades y los niveles traen su propia barra con salida: dos seguidas quitaban sitio al juego
                            if (app.webSinBarra) Box(Modifier.fillMaxWidth().background(Tinta).statusBarsPadding()) else Barra(app, app.tituloWeb)
                            Box(Modifier.weight(1f).navigationBarsPadding()) { VistaWeb(app) }
                        }
                    }
                }
                if (app.paso > 0) Configuracion(app)
                app.cobro?.let { DialogoCompra(app, it) }
                app.fallo?.let { texto ->
                    Column(Modifier.fillMaxSize().background(Morado).statusBarsPadding().background(Fondo).navigationBarsPadding()) {
                        Fallo(R.drawable.d_llave, "No has podido entrar", texto, "Volver", Modifier.fillMaxSize()) { app.fallo = null }
                    }
                }
                // Aviso discreto: una píldora que se va sola
                LaunchedEffect(app.aviso) {
                    if (app.aviso != null) { delay(3800); app.aviso = null }
                }
                AnimatedVisibility(
                    visible = app.aviso != null,
                    modifier = Modifier.align(Alignment.BottomCenter),
                    enter = slideInVertically(spring(dampingRatio = Spring.DampingRatioNoBouncy)) { it } + fadeIn(),
                    exit = fadeOut()
                ) {
                    var texto by remember { mutableStateOf("") }
                    app.aviso?.let { texto = it }
                    Row(
                        Modifier.navigationBarsPadding().padding(start = 16.dp, end = 16.dp, bottom = 86.dp).clip(RoundedCornerShape(26.dp))
                            .background(Tinta).pulsable { app.aviso = null }.padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Box(Modifier.size(14.dp).clip(Roseta).background(Amarillo))
                        Text(texto, color = Color.White, fontSize = 15.sp)
                    }
                }
                AnimatedVisibility(visible = app.intro, enter = fadeIn(tween(0)), exit = fadeOut(tween(450))) { Intro() }
            }
        }
    }
}

/** Barra morada con el logotipo (o un título) y la flecha de volver. */
@Composable
fun Barra(app: MainActivity, titulo: String = "") {
    Column(Modifier.fillMaxWidth().background(Tinta).statusBarsPadding().background(Color.White)) {
    Row(
        Modifier.fillMaxWidth().height(if (esBaja()) 46.dp else 54.dp).padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            Modifier.size(40.dp).pulsable { app.atras() }.clip(CircleShape).background(Fondo),
            contentAlignment = Alignment.Center
        ) { Text("←", color = Tinta, fontSize = 22.sp, fontWeight = FontWeight.Bold) }
        Text(titulo, Modifier.weight(1f).padding(horizontal = 12.dp), color = Tinta, fontSize = if (titulo.length > 32) 15.sp else 18.sp, lineHeight = if (titulo.length > 32) 18.sp else 21.sp,
            fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis)
        Image(painterResource(R.drawable.logo_color), "Placeta Junior", Modifier.height(30.dp))
    }
    CintaMarca()
    }
}

@Composable
private fun Bienvenida(app: MainActivity) {
    // Como en la web: el fondo toma el color de la diapositiva que se ve
    var color by remember { mutableStateOf(Morado) }
    val fondo by animateColorAsState(color, tween(600), label = "entrada")
    BoxWithConstraints(Modifier.fillMaxSize().background(fondo).statusBarsPadding()) {
        val alto = maxHeight
        val ancho = maxWidth
        Confeti(Modifier.fillMaxSize(), cuantas = 16)
        Column(
            Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).heightIn(min = alto),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            LogoEnPlaca(minOf(120.dp, alto * 0.14f), Modifier.padding(top = 30.dp).entra(0))
            Spacer(Modifier.height(10.dp))
            // Las diapositivas de la web; si aún no han llegado, Candela
            if (app.diapos.isNotEmpty()) Box(Modifier.widthIn(max = minOf(560.dp, alto * 0.7f)).entra(1)) {
                Cartel(app, conFondo = false) { color = it }
            }
            else CandelaEnRoseta(R.drawable.candela_navidad, minOf(ancho * 0.72f, alto * 0.34f, 340.dp), Color(0xFFE28F78), Modifier.entra(1), Alignment.TopCenter)
            Spacer(Modifier.height(10.dp))
            Column(
                Modifier.weight(1f).widthIn(max = 560.dp).fillMaxWidth().clip(RoundedCornerShape(topStart = 34.dp, topEnd = 34.dp))
                    .background(Color.White).padding(horizontal = 24.dp, vertical = 22.dp).navigationBarsPadding(),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("¡Hola! ¿Jugamos?", fontSize = 30.sp, fontWeight = FontWeight.Bold, modifier = Modifier.entra(2))
                Boton("Entrar con PlacetaID", Modifier.entra(3), ocupado = app.ocupado) { app.entrar(false) }
                Boton("Crear cuenta", Modifier.entra(4), color = Amarillo) { app.aviso = null; app.pantalla = Pantalla.MENOR }
                Boton("Jugar sin cuenta", Modifier.entra(5), color = Verde) { app.jugarSinCuenta() }
                TextButton(onClick = { app.entrar(true, verSolicitudes = true) }) { Text("Soy madre, padre o tutor", fontSize = 16.sp) }
                TextButton(onClick = { app.abrirAjustes() }) { Text("Configuración", fontSize = 16.sp, color = Tinta) }
            }
        }
    }
}

/** Pantallas del alta: barra, paso en el que estás y contenido centrado. */
@Composable
private fun Formulario(app: MainActivity, paso: Int, contenido: @Composable ColumnScope.() -> Unit) {
    Column(Modifier.fillMaxSize().imePadding()) {
        Barra(app, when { paso == 0 -> "Mi familia"; else -> "Crear cuenta" })
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp).navigationBarsPadding(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Column(Modifier.widthIn(max = 520.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                if (paso > 0) Pasos(paso)
                contenido()
            }
        }
    }
}

@Composable
fun Pasos(paso: Int, nombres: List<String> = listOf("Menor", "Tutor", "Confirmar")) {
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        nombres.forEachIndexed { i, nombre ->
            val hecho = i < paso
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Box(Modifier.fillMaxWidth().height(9.dp).clip(CircleShape).background(if (hecho) Paleta[i * 2 % Paleta.size] else Color(0xFFE3DEF5)))
                Text(nombre, fontSize = 13.sp, color = if (hecho) Tinta else Color(0xFF777487), fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

@Composable
private fun Saludo(titulo: String, dibujo: Int, color: Color) {
    Row(Modifier.fillMaxWidth().entra(0), verticalAlignment = Alignment.CenterVertically) {
        Text(titulo, Modifier.weight(1f).padding(end = 12.dp), fontSize = 27.sp, lineHeight = 31.sp, fontWeight = FontWeight.Bold)
        Medalla(dibujo, color, 104.dp)
    }
}

@Composable
private fun Campo(
    valor: String, etiqueta: String, alCambiar: (String) -> Unit, orden: Int,
    teclado: KeyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words),
    forma: VisualTransformation = VisualTransformation.None, ayuda: String? = null, error: Boolean = false
) {
    OutlinedTextField(
        valor, alCambiar, Modifier.fillMaxWidth().entra(orden), label = { Text(etiqueta) }, singleLine = true,
        shape = RoundedCornerShape(18.dp), keyboardOptions = teclado, visualTransformation = forma, isError = error,
        supportingText = ayuda?.let { { Text(it) } }
    )
}

/** Enseña 12032018 como 12/03/2018 mientras se escribe. */
private val Barras = VisualTransformation { texto ->
    val t = texto.text
    val salida = buildString { t.forEachIndexed { i, c -> if (i == 2 || i == 4) append('/'); append(c) } }
    TransformedText(AnnotatedString(salida), object : OffsetMapping {
        override fun originalToTransformed(offset: Int) = offset + (if (offset > 2) 1 else 0) + (if (offset > 4) 1 else 0)
        override fun transformedToOriginal(offset: Int) = (offset - (if (offset > 2) 1 else 0) - (if (offset > 5) 1 else 0)).coerceIn(0, t.length)
    })
}

/** La entrada del menor: DIP y contraseña, y en un aparato nuevo la confirmación del adulto. */
@Composable
private fun EntradaJunior(app: MainActivity) {
    var dip by rememberSaveable { mutableStateOf("") }
    var clave by remember { mutableStateOf("") }
    var codigo by remember { mutableStateOf("") }
    val confirmando = app.codigoAdulto.isNotEmpty()
    LaunchedEffect(app.codigoAdulto) {
        while (app.codigoAdulto.isNotEmpty()) { kotlinx.coroutines.delay(3_000); app.consultarAdulto() }
    }
    Column(Modifier.fillMaxSize().imePadding()) {
        Barra(app, "Entrar")
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(20.dp).navigationBarsPadding(), horizontalAlignment = Alignment.CenterHorizontally) {
            Column(Modifier.widthIn(max = 520.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                if (!confirmando) {
                    Saludo("¡Hola! ¿Quién eres?", R.drawable.d_estrella, Amarillo)
                    Campo(dip, "Tu DIP", { dip = it.uppercase().filter { c -> c.isLetterOrDigit() }.take(9) }, 1,
                        KeyboardOptions(capitalization = KeyboardCapitalization.Characters), ayuda = "8 números y una letra")
                    Campo(clave, "Tu contraseña", { clave = it.take(64) }, 2, KeyboardOptions(keyboardType = KeyboardType.Password), PasswordVisualTransformation())
                } else {
                    Saludo("Llama a tu persona adulta", R.drawable.d_llave, Azul)
                    Text("En su PlacetaID verá este código y pulsará Aprobar.", textAlign = TextAlign.Center)
                    androidx.compose.material3.Text(app.codigoAdulto, fontSize = 36.sp, fontWeight = FontWeight.Bold, color = Tinta, letterSpacing = 3.sp)
                    Campo(codigo, "O sus 6 cifras del Autentificador", { codigo = it.filter { c -> c.isDigit() }.take(6) }, 1, KeyboardOptions(keyboardType = KeyboardType.NumberPassword))
                }
                app.aviso?.let { Text(it, color = Color(0xFFC62850), textAlign = TextAlign.Center, fontWeight = FontWeight.SemiBold) }
                if (!confirmando) Boton("Entrar", activo = dip.length == 9 && clave.isNotEmpty(), ocupado = app.ocupado) { app.entrarJunior(dip, clave) }
                else {
                    Boton("Confirmar", activo = codigo.length == 6, ocupado = app.ocupado) { app.codigoDelAdulto(codigo); codigo = "" }
                    Boton("Volver a empezar", color = Color.White) { app.olvidarEspera(); clave = "" }
                }
            }
        }
    }
}

@Composable
private fun DatosMenor(app: MainActivity) {
    var nombre by rememberSaveable { mutableStateOf(app.menor) }
    var apellidos by rememberSaveable { mutableStateOf(app.apellidos) }
    // La fecha se escribe como día/mes/año y se guarda como año-mes-día
    var fecha by rememberSaveable { mutableStateOf(app.nacimiento.split("-").reversed().joinToString("")) }
    Saludo("¿Quién va a jugar?", R.drawable.d_cometa, Amarillo)
    Campo(nombre, "Nombre", { nombre = it.take(40) }, 1)
    Campo(apellidos, "Apellidos", { apellidos = it.take(60) }, 2)
    Campo(
        fecha, "Fecha de nacimiento", { fecha = it.filter { c -> c.isDigit() }.take(8) }, 3,
        teclado = KeyboardOptions(keyboardType = KeyboardType.Number), forma = Barras, ayuda = "Día, mes y año. No hace falta DNI."
    )
    Boton("Seguir", Modifier.entra(4), activo = nombre.isNotBlank() && apellidos.isNotBlank() && fecha.length == 8) {
        app.guardarMenor(nombre.trim(), apellidos.trim(), "${fecha.drop(4)}-${fecha.substring(2, 4)}-${fecha.take(2)}")
    }
}

@Composable
private fun Tutor(app: MainActivity) {
    var sinCuenta by rememberSaveable { mutableStateOf(false) }
    Saludo("Ahora, tu madre, padre o tutor", R.drawable.d_buho, Azul)
    Text("¿Ya tiene PlacetaID?", fontSize = 21.sp, fontWeight = FontWeight.SemiBold)
    if (!sinCuenta) {
        Boton("Sí, entrar", Modifier.entra(1), ocupado = app.ocupado) { app.entrar(true) }
        Boton("No, todavía no", Modifier.entra(2), color = Amarillo) { sinCuenta = true }
    } else {
        Paso("1", "Crea tu PlacetaID como persona tutora. Hay que ser mayor de edad.", Rosa)
        Boton("Crear mi PlacetaID", color = Amarillo) { app.abrirWeb(ALTA_PLACETAID, "Crear PlacetaID") }
        Paso("2", "Con tu DIP y tu contraseña, entra para vincular.", Verde)
        Boton("Ya la tengo, entrar", ocupado = app.ocupado) { app.entrar(true) }
    }
}

@Composable
private fun Paso(numero: String, texto: String, color: Color) {
    Tarjeta {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(44.dp).clip(Roseta).background(color), contentAlignment = Alignment.Center) {
                Text(numero, color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)
            }
            Text(texto, Modifier.padding(start = 14.dp))
        }
    }
}

@Composable
fun Tarjeta(modifier: Modifier = Modifier, contenido: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Color.White).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(6.dp), content = contenido
    )
}

@Composable
private fun Aceptar(texto: String, marcado: Boolean, alCambiar: (Boolean) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Checkbox(marcado, alCambiar)
        Text(texto, Modifier.weight(1f))
    }
}

@Composable
private fun Confirmar(app: MainActivity) {
    var terminos by rememberSaveable { mutableStateOf(false) }
    var privacidad by rememberSaveable { mutableStateOf(false) }
    var tutela by rememberSaveable { mutableStateOf(false) }
    // La contraseña no se guarda en disco ni en el estado restaurable
    var clave by remember { mutableStateOf("") }
    var repetida by remember { mutableStateOf("") }
    var ver by remember { mutableStateOf(false) }
    val tapado = if (ver) VisualTransformation.None else PasswordVisualTransformation()
    val teclado = KeyboardOptions(keyboardType = KeyboardType.Password)
    val fecha = remember(app.nacimiento) { app.nacimiento.split("-").reversed().joinToString("/") }
    Saludo("Confirma la vinculación", R.drawable.d_llave, Verde)
    Tarjeta {
        Text("${app.menor} ${app.apellidos}", fontSize = 21.sp, fontWeight = FontWeight.Bold)
        Text(tr("Nacimiento: %s", fecha))
        Text(tr("Persona tutora: %s", app.sesion?.nombre.orEmpty()), color = Color(0xFF5E5A74))
    }
    Text(tr("Pon una contraseña para %s", app.menor), fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
    Campo(clave, "Contraseña", { clave = it.take(64) }, 1, teclado, tapado, "8 o más, con letras y números, sin símbolos")
    Campo(repetida, "Repite la contraseña", { repetida = it.take(64) }, 2, teclado, tapado, error = repetida.isNotEmpty() && clave != repetida)
    Aceptar("Mostrar la contraseña", ver) { ver = it }
    Tarjeta {
        Text("¿Cómo verá las letras?", fontWeight = FontWeight.Bold)
        ElegirLetras(app.letrasNuevo) { app.letrasNuevo = it }
    }
    Aceptar("Jugará en este dispositivo", app.jugaraAqui) { app.jugaraAqui = it }
    TextButton(onClick = { app.abrirWeb("$WEB/terminos", "Términos") }) { Text("Leer los términos") }
    Aceptar("Acepto los términos de Placeta Junior", terminos) { terminos = it }
    TextButton(onClick = { app.abrirWeb("$WEB/privacidad", "Privacidad") }) { Text("Leer la política de privacidad") }
    Aceptar("Acepto la política de privacidad y el tratamiento de los datos del menor", privacidad) { privacidad = it }
    Aceptar("Declaro que soy su madre, padre o tutor legal", tutela) { tutela = it }
    Boton(
        "Confirmar vinculación",
        activo = claveValida(clave) && clave == repetida && terminos && privacidad && tutela, ocupado = app.ocupado
    ) { app.vincular(clave) }
    TextButton(onClick = { app.pantalla = Pantalla.MENOR }) { Text("Cambiar los datos del menor") }
}

@Composable
private fun Enviada(app: MainActivity) {
    Box(Modifier.fillMaxSize().background(Verde)) {
        Confeti(Modifier.fillMaxSize(), cuantas = 34, semilla = 3)
        Column(
            Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding().padding(28.dp).verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(18.dp)
        ) {
            Escena(R.drawable.d_unicornio, Amarillo, 180.dp, Modifier.entra(0), R.drawable.d_globo, R.drawable.d_estrella)
            Tarjeta(Modifier.entra(2)) {
                Text(tr("¡Cuenta de %s creada!", app.nombreNuevo), Modifier.fillMaxWidth(), fontSize = 28.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                if (app.dipNuevo.isNotBlank()) Text("DIP ${app.dipNuevo}", Modifier.fillMaxWidth(), fontSize = 26.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                Text("Ya puede entrar con su DIP y la contraseña que has puesto. El control parental lo tienes en PlacetaID, en «Familia».")
            }
            Boton("Añadir otro hijo o hija", Modifier.entra(3), color = Amarillo) { app.otroMenor() }
            Boton("Ver mi familia", Modifier.entra(4), color = Color.White) { app.verFamilia() }
            Boton("Terminar", Modifier.entra(5), color = Color.White) { app.cerrarSesion() }
        }
    }
}

@Composable
private fun Solicitudes(app: MainActivity) {
    if (app.ocupado) Box(Modifier.fillMaxWidth().heightIn(min = 120.dp), contentAlignment = Alignment.Center) { Puntos() }
    else if (app.falloSolicitudes) Fallo(R.drawable.d_nube, "No se ha podido cargar", "Revisa la conexión y vuelve a probar.", "Probar otra vez") { app.cargarSolicitudes() }
    else if (app.solicitudes.isEmpty()) Saludo("Todavía no hay menores a tu cargo", R.drawable.d_conejo, Violeta)
    app.solicitudes.forEachIndexed { i, solicitud ->
        Tarjeta(Modifier.entra(i)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Medalla(listOf(R.drawable.d_zorro, R.drawable.d_rana, R.drawable.d_ballena)[i % 3], Paleta[i % Paleta.size], 58.dp)
                Column {
                    Text(solicitud.nombre.ifBlank { "Solicitud rechazada" }, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                    Text(if (solicitud.dip.isNotBlank()) "DIP ${solicitud.dip}" else "Sin DIP")
                }
            }
            if (solicitud.perfil.isNotBlank()) {
                val aqui = app.perfiles.firstOrNull { it.id == solicitud.perfil }
                Text(if (aqui == null) "Añadir a este dispositivo, con letras:" else "Letras en este dispositivo:", fontSize = 14.sp, color = Color(0xFF5E5A74))
                ElegirLetras(aqui?.mayusculas) { app.letrasDe(solicitud, it) }
                if (aqui != null) TextButton(onClick = { app.quitarPerfil(aqui.id) }) { Text("Quitar de este dispositivo") }
            }
        }
    }
    if (!app.ocupado && !app.falloSolicitudes && app.solicitudes.size < 6) Boton("Añadir hijo o hija") { app.otroMenor() }
    Boton("Control parental en PlacetaID", color = Naranja) { app.abrirWeb("$PLACETAID/#familia", "Control parental") }
    Boton("Eliminar cuenta", color = Color.White) { app.abrirWeb("$WEB/eliminar-cuenta", "Eliminar cuenta") }
    Boton("Salir", color = Color.White) { app.cerrarSesion() }
}
