# VIDAS · cáncer de mama

Web de experiencias de pacientes con cáncer de mama, con un agente («Pregúntale a VIDAS») para preguntar y para aportar.

- **Navegar:** la web (momentos, dudas, hospitales).
- **Preguntar y aportar:** el agente. Busca en la base de datos de VIDAS y el modelo de IA solo redacta con lo que encuentra, citando de dónde sale. Las historias, dudas, respuestas y experiencias en hospitales se cuentan conversando, no con formularios.
- **Moderación:** todo lo que aporta la gente entra como pendiente y solo se publica tras revisarlo en `/admin`.

Titular: ACCYSI, S.L. (NIF B87300489).

## Arrancar en local

Requisitos: Node.js 20 o superior.

```bash
npm install
cp .env.example .env        # y rellena ADMIN_PASSWORD; ANTHROPIC_API_KEY es opcional
npm run db:setup            # crea db/vidas.db y carga el contenido real
npm run dev                 # http://localhost:3000
```

Sin `ANTHROPIC_API_KEY` el agente funciona sin IA: enseña los datos encontrados tal cual y hace las preguntas de «Contar mi historia» con opciones para tocar.

## Qué contenido se carga

Solo contenido real (`db/seed-data.json`):

- 14 momentos y temas, con sus preguntas de «Contar mi historia».
- 29 hospitales de la Comunidad de Madrid, con su fuente oficial.
- 68 datos del inventario de foros, estudios y fuentes oficiales, cada uno con su origen.
- 24 términos del glosario, como **pendientes**: un profesional los revisa en `/admin` antes de publicarlos.

No hay respuestas, historias ni porcentajes inventados. «Qué esperar» y «Lo que a otras les ayudó» se muestran a partir de 10 historias aprobadas por momento.

## Estructura

- `app/`: páginas y rutas de la API (`/api/agent/*` para el agente, `/api/submit` para aportar, `/api/admin/*` para moderar).
- `lib/agent.ts`: búsqueda en la base de datos y reglas del modelo.
- `components/agent-core.ts`: el panel del agente en el navegador.
- `db/schema.sql` y `db/seed.mjs`: esquema y carga inicial.

## Publicar en Vercel (más adelante)

Vercel no guarda archivos, así que hace falta una base de datos en la nube. El código usa libSQL: basta con apuntar `DATABASE_URL` a una base libSQL alojada (por ejemplo Turso, `libsql://…`) y poner `DATABASE_AUTH_TOKEN`. Cambiar a Postgres exigiría reescribir `lib/db.ts` y las consultas.

## Pendiente antes de abrirlo al público

- Revisión legal (datos de salud, consentimiento, evaluación de impacto, proveedores).
- Inicio de sesión por enlace al correo: ahora el correo identifica a quien aporta pero no se verifica. Responder «como profesional» solo exige que el correo coincida con un profesional verificado.
- Envío real de correos de aviso.
- Límite de uso por persona en las rutas del agente.
