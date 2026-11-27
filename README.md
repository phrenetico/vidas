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

`npm run db:setup` carga `db/seed-data.json`, el mismo contenido que la demo:

- 14 momentos y temas, con sus avisos y sus preguntas de «Contar mi historia».
- 29 hospitales de la Comunidad de Madrid, con su fuente oficial.
- 68 datos del inventario de foros, estudios y fuentes oficiales, cada uno con su origen.
- 41 dudas (38 con respuesta de paciente o de profesional), 49 preguntas para la consulta, 63 consejos y 24 términos del glosario.
- 850 historias, que alimentan «Qué esperar» y «Lo que a otras les ayudó».

Todo se muestra como contenido normal. En la base de datos, lo cargado así lleva `seed = 1`, para poder localizarlo o borrarlo antes de abrir al público (por ejemplo, `DELETE FROM stories WHERE seed = 1`). Lo que aporta la gente lleva `seed = 0`.

`npm run db:setup` se puede ejecutar varias veces: vuelve a cargar ese contenido, añade las columnas nuevas si la base de datos es de una versión anterior y no toca lo que haya aportado la gente.

## Estructura

- `lib/views.ts`: el HTML de cada página, igual que en la demo, con los datos de la base de datos.
- `app/`: páginas y rutas de la API (`/api/agent/*` para el agente, `/api/submit` para aportar, `/api/admin/*` para moderar).
- `lib/agent.ts`: búsqueda en la base de datos y reglas del modelo.
- `components/agent-core.ts`: el panel del agente en el navegador.
- `db/client.mjs`: conexión a SQLite o Postgres.
- `db/schema.sqlite.sql`, `db/schema.postgres.sql` y `db/seed.mjs`: esquemas y carga inicial.

## Base de datos: SQLite hoy, Supabase mañana

Todas las consultas pasan por `db/client.mjs`, que elige el motor según `DATABASE_URL`:

| `DATABASE_URL` | Motor |
|---|---|
| `file:./db/vidas.db` | SQLite local (por defecto) |
| `libsql://…` + `DATABASE_AUTH_TOKEN` | SQLite en la nube (Turso) |
| `postgresql://…` | Postgres: Supabase, Neon… |

Para pasar a Supabase: crea el proyecto, pon su cadena de conexión en `DATABASE_URL` y ejecuta `npm run db:setup`. Usa `db/schema.postgres.sql` automáticamente. Probado con SQLite y con Postgres 18.

Reglas para que el SQL valga en los dos:
- Escribe los parámetros con `?`. En Postgres se traducen solos a `$1, $2…`.
- Los `INSERT` devuelven el `id` en ambos casos con `run()`.
- Las fechas se pasan desde el código con `now()`; no uses funciones propias de un motor (`datetime('now')`, `now()` de SQL).
- Envuelve los recuentos en `CAST(COUNT(*) AS INTEGER)`: Postgres devuelve `COUNT` como texto.
- Si cambias el esquema, cambia los dos archivos `db/schema.*.sql`.

Los datos que ya haya en SQLite no se pasan solos a Postgres: habría que exportarlos e importarlos.

En Vercel no sirve SQLite local, porque no guarda archivos: hace falta Turso o Postgres.

## Pendiente antes de abrirlo al público

- Revisión legal (datos de salud, consentimiento, evaluación de impacto, proveedores).
- Inicio de sesión por enlace al correo: ahora el correo identifica a quien aporta pero no se verifica. Responder «como profesional» solo exige que el correo coincida con un profesional verificado.
- Envío real de correos de aviso.
- Límite de uso por persona en las rutas del agente.
