# Placeta Junior MCP

Servidor MCP (Streamable HTTP, sin estado) en `https://junior.laplaceta.org/api/mcp`.

## Conectarlo
1. Entra en `/edu/contenidos` con una cuenta administradora y abre **Asistente (MCP)**.
2. Pulsa **Crear mi clave** y copia el comando para Claude Code (o usa la dirección y la cabecera `Authorization: Bearer <clave>` en otro cliente MCP).

La clave es personal, dura 30 días y los cambios quedan como `mcp:<correo>`. Deja de valer al pulsar **Anular mis claves** o al quitar el correo de `ADMIN_USER`. Se firma con un secreto derivado del servidor, así que no hay que configurar nada. Opcionalmente, `MCP_TOKEN` (32 caracteres o más) sigue valiendo como clave fija.

## Qué puede hacer
- Consultar actividades, asignaturas y estado del catálogo.
- Cambiar títulos y descripciones por idioma, asignatura y edad; retirar y recuperar actividades. Se publica al momento y queda como `actualizada_por = mcp:<correo>`.
- Preparar miniaturas: quedan pendientes hasta que una persona las publica en `/edu/contenidos`.
- Publicar una miniatura ya dibujada (data URL).

No crea actividades nuevas ni borra datos. No accede a cuentas, alumnado ni progreso.
