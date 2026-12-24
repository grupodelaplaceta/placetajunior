# Placeta Junior MCP

Servidor MCP (Streamable HTTP, sin estado) en `https://junior.laplaceta.org/api/mcp`.

## Activarlo
1. En Vercel, crea la variable de entorno `MCP_TOKEN` con una clave aleatoria de 32 caracteres o más (`openssl rand -hex 32`) y vuelve a desplegar. Sin ella, responde 503.
2. Conéctalo, por ejemplo en Claude Code: `claude mcp add --transport http placeta-junior https://junior.laplaceta.org/api/mcp --header "Authorization: Bearer $MCP_TOKEN"`.

La clave da permiso para editar el catálogo: no la compartas ni la subas al repositorio. Para revocarla, cámbiala en Vercel.

## Qué puede hacer
- Consultar actividades, asignaturas y estado del catálogo.
- Cambiar títulos y descripciones por idioma, asignatura y edad; retirar y recuperar actividades. Se publica al momento y queda como `actualizada_por = mcp`.
- Preparar miniaturas: quedan pendientes hasta que una persona las publica en `/edu/contenidos`.
- Publicar una miniatura ya dibujada (data URL).

No crea actividades nuevas ni borra datos. No accede a cuentas, alumnado ni progreso.
