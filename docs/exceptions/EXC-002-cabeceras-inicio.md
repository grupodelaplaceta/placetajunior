# EXC-002 · Cabeceras de seguridad en la portada `/` (SPA con scripts y estilos en línea)
- Hallazgo: DEV-002 (Art. 17), parte no cubierta: `/` y las páginas estáticas heredadas. `/code`, `/edu/*` y `/centros` sí tienen CSP.
- Motivo: `public/index.html` (183 KB) contiene scripts y estilos en línea; una CSP estricta requiere extraerlos y probar toda la SPA.
- Riesgo: sin CSP la portada depende solo del escapado de contenido; no maneja sesiones ni datos de cuentas.
- Medidas compensatorias: la portada no recibe entrada de alumnado ni de centros; se mantienen `X-Content-Type-Options` y `Referrer-Policy` si ya están definidos en el borde.
- Plan de cierre: migrar scripts y estilos de la portada a archivos y aplicar la misma CSP que `/code`.
- Aprobación humana: **PENDIENTE**.
- Caducidad: 2027-02-18.
