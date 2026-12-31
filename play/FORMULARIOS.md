# Play Console: respuestas propuestas

Borrador para quien publica. Lo marcado con **(DPO)** necesita su visto bueno antes de enviarlo.

## Ficha
- Nombre: Placeta Junior. Tipo: aplicación. Categoría: Educación. Precio: gratis.
- Contacto: junior@laplaceta.org. Web: https://junior.laplaceta.org
- Política de privacidad: https://junior.laplaceta.org/privacidad (cubre la web y la app).
- Eliminación de cuenta: dirección pública con los pasos (https://junior.laplaceta.org/eliminar-cuenta).

## Contenido de la aplicación
- Anuncios: no contiene anuncios. La biblioteca anuncia cuadernillos propios «próximamente»: **(DPO)** confirmar si cuenta como promoción propia dirigida a menores.
- Acceso a la app: parte funciona sin cuenta. Para revisar el resto hay que dar a Google una cuenta tutora y una Junior **de prueba** y explicar los pasos.
- Público objetivo: 5 años o menos, 6-8 y 9-12. Entra en la política de Familias. **(DPO)** decidir si se añade 13-15.
- App de noticias, salud, finanzas o gobierno: no.

## Clasificación de contenido (IARC)
- Categoría: todas las demás aplicaciones.
- Violencia, sexo, lenguaje, drogas, apuestas: no.
- Los usuarios interactúan o intercambian contenido: **sí** (placetas con un mensaje corto, solo entre amigos).
- Comparte ubicación: no. Compras digitales: no (las placetas no se compran).

## Seguridad de los datos **(DPO)**
- Se recogen datos: sí. Se cifran en tránsito: sí. Se puede pedir su borrado: sí.
- Se comparten con terceros: no (Vercel y Supabase actúan como encargados).

| Dato | Para qué | Obligatorio |
|---|---|---|
| Nombre (tutor y menor) | Funciones de la app, gestión de la cuenta | Solo con cuenta |
| Fecha de nacimiento del menor | Gestión de la cuenta | Solo con cuenta |
| Identificador de usuario (DIP) | Gestión de la cuenta, seguridad | Solo con cuenta |
| Otra información financiera (movimientos de placetas) | Funciones de la app | Solo con cuenta |
| Otros mensajes en la app (mensaje del envío) | Funciones de la app | No |
| Actividad en la app (puntos y estrellas de cada actividad, con un identificador opaco) | Funciones de la app | Solo con cuenta |
| Actividad en la app (aperturas de actividades, sin identificar) | Analíticas propias | Sí |

La contraseña se cifra en el móvil y solo la puede leer PlacetaID.

## Antes de subir la primera versión
- [ ] Visto bueno del DPO.
- [ ] Publicar la política de privacidad de la app y la página de eliminación de cuenta.
- [x] Añadir en la app un acceso a la eliminación de cuenta (Google lo exige si se pueden crear cuentas).
- [ ] Crear la clave de subida y firmar el paquete `.aab` (`tools/firmar-app.mjs`; CI genera el paquete sin firmar).
- [x] Poner la versión definitiva (26.12.8, 261211).
- [ ] Probar la app en un móvil real con la configuración de producción.
- [ ] Revisar las traducciones, sobre todo el euskera.
