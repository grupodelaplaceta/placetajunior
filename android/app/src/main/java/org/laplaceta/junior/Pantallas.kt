package org.laplaceta.junior

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

// Colores planos de la paleta del logotipo
private val Morado = Color(0xFF5B21B6)
private val Tinta = Color(0xFF1D1744)
private val Naranja = Color(0xFFFF8A00)
private val Amarillo = Color(0xFFFFC400)
private val Fondo = Color(0xFFF7F6FD)

@Composable
fun App(app: MainActivity) {
    MaterialTheme(colorScheme = lightColorScheme(primary = Morado, secondary = Naranja, background = Fondo, surface = Color.White)) {
        Surface(Modifier.fillMaxSize(), color = Fondo, contentColor = Tinta) {
            Column(Modifier.fillMaxSize().imePadding()) {
                Cabecera(app)
                app.aviso?.let {
                    Text(it, Modifier.fillMaxWidth().background(Amarillo).padding(16.dp), color = Tinta, fontWeight = FontWeight.Bold)
                }
                when (app.pantalla) {
                    Pantalla.BIENVENIDA -> Bienvenida(app)
                    Pantalla.MENOR -> DatosMenor(app)
                    Pantalla.TUTOR -> Tutor(app)
                    Pantalla.CONFIRMAR -> Confirmar(app)
                    Pantalla.ENVIADA -> Enviada(app)
                    Pantalla.SOLICITUDES -> Solicitudes(app)
                    Pantalla.INICIO -> Inicio(app)
                }
            }
        }
    }
}

@Composable
private fun Cabecera(app: MainActivity) {
    Row(
        Modifier.fillMaxWidth().background(Morado).padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Image(painterResource(R.drawable.logo), "Placeta Junior", Modifier.width(120.dp).heightIn(max = 56.dp))
        Column(Modifier.weight(1f), horizontalAlignment = Alignment.End) {
            if (app.ocupado) CircularProgressIndicator(Modifier.size(28.dp), color = Color.White)
            else if (app.pantalla == Pantalla.INICIO) TextButton(onClick = { app.cerrarSesion() }) { Text("Salir", color = Color.White) }
            else if (app.pantalla != Pantalla.BIENVENIDA) TextButton(onClick = { app.atras() }) { Text("Atrás", color = Color.White) }
        }
    }
}

@Composable
private fun Hoja(contenido: @Composable ColumnScope.() -> Unit) {
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Column(
            Modifier.widthIn(max = 520.dp).fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(16.dp),
            content = contenido
        )
    }
}

@Composable
private fun Titulo(texto: String) = Text(texto, fontSize = 28.sp, lineHeight = 34.sp, fontWeight = FontWeight.ExtraBold)

@Composable
private fun Boton(texto: String, activo: Boolean = true, color: Color = Morado, alPulsar: () -> Unit) {
    Button(
        onClick = alPulsar,
        enabled = activo,
        modifier = Modifier.fillMaxWidth().heightIn(min = 56.dp),
        shape = RoundedCornerShape(18.dp),
        colors = ButtonDefaults.buttonColors(containerColor = color, contentColor = if (color == Naranja) Tinta else Color.White)
    ) { Text(texto, fontSize = 18.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center) }
}

@Composable
private fun Bienvenida(app: MainActivity) = Hoja {
    Titulo("¡Hola! ¿Jugamos?")
    Boton("Entrar con PlacetaID", activo = !app.ocupado) { app.entrar(false) }
    Boton("Crear cuenta", activo = !app.ocupado, color = Naranja) { app.aviso = null; app.pantalla = Pantalla.MENOR }
    TextButton(onClick = { app.abrirWeb("$WEB/app/android/actividades") }, Modifier.fillMaxWidth()) { Text("Jugar sin cuenta") }
    TextButton(onClick = { app.entrar(true, verSolicitudes = true) }, Modifier.fillMaxWidth()) { Text("Soy tutor: ver mis solicitudes") }
}

@Composable
private fun DatosMenor(app: MainActivity) = Hoja {
    var nombre by rememberSaveable { mutableStateOf(app.menor) }
    var apellidos by rememberSaveable { mutableStateOf(app.apellidos) }
    // La fecha se escribe como día/mes/año y se guarda como año-mes-día
    var fecha by rememberSaveable { mutableStateOf(app.nacimiento.split("-").reversed().joinToString("")) }
    val cifras = fecha.filter { it.isDigit() }.take(8)
    Titulo("Datos de la niña o el niño")
    OutlinedTextField(nombre, { nombre = it.take(40) }, Modifier.fillMaxWidth(), label = { Text("Nombre") }, singleLine = true)
    OutlinedTextField(apellidos, { apellidos = it.take(60) }, Modifier.fillMaxWidth(), label = { Text("Apellidos") }, singleLine = true)
    OutlinedTextField(
        fecha, { fecha = it.filter { c -> c.isDigit() }.take(8) }, Modifier.fillMaxWidth(),
        label = { Text("Fecha de nacimiento (DDMMAAAA)") }, singleLine = true,
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
        supportingText = { if (cifras.length == 8) Text("${cifras.take(2)}/${cifras.substring(2, 4)}/${cifras.drop(4)}") }
    )
    Text("Estos datos se quedan en este móvil hasta que la persona tutora confirme.")
    Boton("Seguir", activo = nombre.isNotBlank() && apellidos.isNotBlank() && cifras.length == 8) {
        app.guardarMenor(nombre.trim(), apellidos.trim(), "${cifras.drop(4)}-${cifras.substring(2, 4)}-${cifras.take(2)}")
    }
}

@Composable
private fun Tutor(app: MainActivity) = Hoja {
    var sinCuenta by rememberSaveable { mutableStateOf(false) }
    Titulo("Ahora, tu madre, padre o tutor")
    Text("¿Ya tiene PlacetaID?", fontSize = 20.sp, fontWeight = FontWeight.Bold)
    if (!sinCuenta) {
        Boton("Sí, entrar", activo = !app.ocupado) { app.entrar(true) }
        Boton("No, todavía no", color = Naranja) { sinCuenta = true }
    } else {
        Text("1. Crea tu PlacetaID como persona tutora. Hay que ser mayor de edad.")
        Boton("Crear mi PlacetaID", color = Naranja) { app.abrirWeb(ALTA_PLACETAID) }
        Text("2. Cuando tengas tu DIP y tu contraseña, vuelve aquí y entra.")
        Boton("Ya la tengo, entrar", activo = !app.ocupado) { app.entrar(true) }
    }
}

@Composable
private fun Aceptar(texto: String, marcado: Boolean, alCambiar: (Boolean) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Checkbox(marcado, alCambiar)
        Text(texto, Modifier.weight(1f))
    }
}

@Composable
private fun Confirmar(app: MainActivity) = Hoja {
    var terminos by rememberSaveable { mutableStateOf(false) }
    var privacidad by rememberSaveable { mutableStateOf(false) }
    var tutela by rememberSaveable { mutableStateOf(false) }
    var clave by remember { mutableStateOf("") }
    var repetida by remember { mutableStateOf("") }
    var ver by remember { mutableStateOf(false) }
    val tapado = if (ver) VisualTransformation.None else PasswordVisualTransformation()
    val teclado = KeyboardOptions(keyboardType = KeyboardType.Password)
    val claveLista = claveValida(clave) && clave == repetida
    val fecha = remember(app.nacimiento) { app.nacimiento.split("-").reversed().joinToString("/") }
    Titulo("Confirma la vinculación")
    Card(colors = CardDefaults.cardColors(containerColor = Color.White), modifier = Modifier.fillMaxWidth()) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text("Persona tutora: ${app.sesion?.nombre.orEmpty()}", fontWeight = FontWeight.Bold)
            Text("Menor: ${app.menor} ${app.apellidos}")
            Text("Nacimiento: $fecha")
        }
    }
    Text("Pon una contraseña para ${app.menor}", fontSize = 20.sp, fontWeight = FontWeight.Bold)
    OutlinedTextField(
        clave, { clave = it.take(64) }, Modifier.fillMaxWidth(), label = { Text("Contraseña") }, singleLine = true,
        visualTransformation = tapado, keyboardOptions = teclado,
        supportingText = { Text("8 o más, con letras y números, sin símbolos") }
    )
    OutlinedTextField(
        repetida, { repetida = it.take(64) }, Modifier.fillMaxWidth(), label = { Text("Repite la contraseña") }, singleLine = true,
        visualTransformation = tapado, keyboardOptions = teclado, isError = repetida.isNotEmpty() && clave != repetida
    )
    Aceptar("Mostrar la contraseña", ver) { ver = it }
    TextButton(onClick = { app.abrirWeb("$WEB/terminos") }) { Text("Leer los términos") }
    Aceptar("Acepto los términos de Placeta Junior", terminos) { terminos = it }
    TextButton(onClick = { app.abrirWeb("$WEB/privacidad") }) { Text("Leer la política de privacidad") }
    Aceptar("Acepto la política de privacidad y el tratamiento de los datos del menor", privacidad) { privacidad = it }
    Aceptar("Declaro que soy su madre, padre o tutor legal", tutela) { tutela = it }
    Boton("Confirmar vinculación", activo = claveLista && terminos && privacidad && tutela && !app.ocupado) { app.vincular(clave) }
    TextButton(onClick = { app.pantalla = Pantalla.MENOR }) { Text("Cambiar los datos del menor") }
}

@Composable
private fun Enviada(app: MainActivity) = Hoja {
    Titulo("Solicitud enviada")
    Text("Administración la revisará. Cuando la apruebe, tendrá su DIP y entrará con él y con la contraseña que has puesto. El DIP lo verás en «Ver mis solicitudes».")
    Boton("Volver al inicio") { app.pantalla = Pantalla.BIENVENIDA }
}

@Composable
private fun Solicitudes(app: MainActivity) = Hoja {
    Titulo("Mis solicitudes")
    if (app.solicitudes.isEmpty() && !app.ocupado) Text("No hay solicitudes.")
    app.solicitudes.forEach { solicitud ->
        Card(colors = CardDefaults.cardColors(containerColor = Color.White), modifier = Modifier.fillMaxWidth()) {
            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(solicitud.nombre.ifBlank { "Solicitud rechazada" }, fontWeight = FontWeight.Bold)
                Text(when (solicitud.estado) { "approved" -> "Aprobada"; "rejected" -> "Rechazada"; else -> "Pendiente de revisión" })
                if (solicitud.dip.isNotBlank()) Text("DIP: ${solicitud.dip}", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
            }
        }
    }
    Boton("Salir") { app.cerrarSesion() }
}

@Composable
private fun Inicio(app: MainActivity) {
    val grupos = app.catalogo.groupBy { it.categoria }.toList()
    LazyColumn(Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { Column(Modifier.padding(start = 20.dp, top = 20.dp, end = 20.dp)) { Titulo("¡Hola, ${app.sesion?.nombre.orEmpty()}!") } }
        if (grupos.isEmpty() && !app.ocupado) item {
            Column(Modifier.padding(20.dp)) { Boton("Cargar actividades") { app.recargar() } }
        }
        items(grupos) { (categoria, lista) ->
            Text(categoria, Modifier.padding(horizontal = 20.dp), fontSize = 20.sp, fontWeight = FontWeight.Bold)
            LazyRow(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                items(lista) { actividad ->
                    Card(
                        onClick = { app.abrirWeb("$WEB/app/android/actividades/${actividad.id}") },
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        modifier = Modifier.padding(start = 4.dp).width(180.dp).heightIn(min = 120.dp)
                    ) {
                        Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text(actividad.titulo, fontWeight = FontWeight.Bold, maxLines = 3)
                            Text("Jugar", color = Morado, fontWeight = FontWeight.ExtraBold)
                        }
                    }
                }
            }
        }
    }
}
