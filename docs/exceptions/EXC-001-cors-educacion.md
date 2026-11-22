# EXC-001 · CORS abierto en la API de Education (preexistente)
- Hallazgo: DEV-005 (Art. 13) · `lib/education/core/handler.js` responde `Access-Control-Allow-Origin: *` con `Authorization` permitido.
- Motivo: no se conoce qué clientes (dispositivos de aula, apps) llaman desde orígenes distintos; restringirlo sin inventario podría romper producción. Es código anterior a v6 y fuera de su alcance.
- Riesgo: la autenticación es por token en cabecera (no cookies), por lo que un origen ajeno no puede usar credenciales ambientales; el riesgo es bajo pero no nulo.
- Medidas compensatorias: rutas sensibles exigen token verificado y pertenencia al centro; sin cookies de sesión.
- Plan de cierre: inventariar orígenes legítimos y sustituir `*` por lista blanca.
- Aprobación humana: **PENDIENTE** (persona responsable de seguridad).
- Caducidad: 2027-02-18.
