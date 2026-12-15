# Kerveno

**Diseño, desarrollo y tecnología para resolver problemas reales de negocio.**

Kerveno combina un sitio público de servicios digitales con un CRM privado para gestionar oportunidades desde el primer contacto hasta la cotización y el proyecto.

[Visitar kerveno.cl](https://kerveno.cl) · [Explorar el código](https://github.com/wDEVil5/kerveno-platform)

## El producto

La plataforma cubre este flujo de trabajo:

```text
consulta → lead → seguimiento → cliente → cotización → proyecto
```

El sitio explica los servicios, muestra proyectos y recibe solicitudes mediante un formulario validado. El panel de administración permite hacer seguimiento de cada oportunidad y mantener la información comercial en un solo lugar.

### Sitio público

- Inicio, servicios de desarrollo web, software a medida y automatización, información de Kerveno, proyectos y contacto.
- Formulario de proyecto con validación, consentimiento de privacidad y protección contra envíos automatizados.
- Correos transaccionales: aviso al equipo y acuse de recibo configurable.
- Páginas de privacidad y términos, metadatos y sitemap.
- Analítica con consentimiento: Google Tag Manager solo se carga si la persona acepta en el aviso de cookies; por defecto todo queda denegado y puede cambiar su elección desde el pie de página.

### Panel de administración

- Bandeja de leads con estados, notas e historial de actividad.
- Registro de clientes y conversión de una oportunidad en cliente.
- Cotizaciones con ítems, totales, estados y revisiones versionadas.
- Seguimiento de proyectos con estados, fechas y eventos.
- Portafolio administrable para casos de cliente, proyectos propios y conceptos ilustrativos. Publicar un caso de cliente requiere autorización.

## Cómo está construido

```mermaid
flowchart LR
    V[Visitante] -->|Formulario| A[Next.js · Server Actions]
    A -->|Valida y registra| DB[(Supabase · PostgreSQL)]
    A -->|Aviso y acuse| B[Brevo]
    U[Administrador] -->|Sesión| N[Panel privado]
    N -->|Consultas y acciones| DB
    DB --> R[Políticas RLS y funciones SQL]
```

La aplicación es un **monolito modular**: las rutas viven en Next.js y las funcionalidades se organizan por dominio. Las reglas de negocio importantes también se aplican en PostgreSQL, no solo en la interfaz.

## Tecnologías

| Área | Tecnologías |
| --- | --- |
| Aplicación | Next.js 16, React 19, TypeScript |
| Interfaz | Tailwind CSS 4, Manrope e Inter |
| Datos y autenticación | PostgreSQL, Supabase Auth, Row Level Security (RLS) |
| Correo | Brevo, con plantillas HTML compatibles con clientes de correo |
| Analítica | Google Tag Manager, cargado solo con consentimiento |
| Despliegue | Vercel, Supabase y Cloudflare DNS |
| Calidad y base de datos | ESLint, pruebas unitarias, pgTAP y GitHub Actions |

## Desarrollo local

### Requisitos

- Node.js 22.18 o superior y npm.
- Docker, para ejecutar Supabase localmente.

### Iniciar

Desde la raíz del repositorio:

```bash
npx supabase@3.2.0 start
./supabase/set-admin-password.sh 'una-clave-local'
cd web
npm ci
cp .env.example .env.local
npm run dev
```

Completa `web/.env.local` con la URL y la clave pública que mostró Supabase al iniciar. El proyecto local incluye el usuario `admin@kerveno.test` y datos de demostración; configura su contraseña con el script anterior.

- Sitio: <http://localhost:3000>
- Panel: <http://localhost:3000/login>

El sitio público puede mostrarse sin credenciales, pero las funciones que guardan o consultan información requieren Supabase. Los correos solo se envían al configurar Brevo.

### Variables de entorno

La plantilla completa está en [`web/.env.example`](web/.env.example). Las claves secretas deben permanecer en el servidor y fuera del repositorio.

| Variable | Uso |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública de Supabase |
| `SUPABASE_SECRET_KEY` | Operaciones privilegiadas del servidor; nunca exponer al navegador |
| `NEXT_PUBLIC_SITE_URL` | URL canónica del sitio, sitemap y metadatos |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Correo de contacto para solicitudes de privacidad y respuestas |
| `BREVO_API_KEY` | API de Brevo, solo servidor |
| `BREVO_SENDER_EMAIL` | Remitente verificado en Brevo |
| `BREVO_SENDER_NAME` | Nombre visible del remitente |
| `LEAD_NOTIFY_EMAIL` | Destinatario de las nuevas solicitudes |
| `LEAD_ACK_ENABLED` | Usa `true` para activar el acuse de recibo; por defecto está desactivado |

### Comandos

Desde `web/`:

| Comando | Acción |
| --- | --- |
| `npm run dev` | Inicia Next.js en modo desarrollo |
| `npm run lint` | Ejecuta ESLint |
| `npm test` | Ejecuta las pruebas unitarias |
| `npm run build` | Genera la compilación de producción |
| `npm run start` | Sirve la compilación de producción |
| `npx tsc --noEmit` | Comprueba tipos; ejecutar después del build para generar tipos de rutas |
| `npm run email:preview` | Previsualiza las plantillas con datos de ejemplo, sin enviar correo |
| `npm run email:test` | Envía un correo de prueba usando `web/.env.local` |

Desde la raíz, para la base de datos:

```bash
npx supabase@3.2.0 migration up  # aplicar migraciones pendientes en local
npx supabase@3.2.0 test db       # ejecutar pruebas pgTAP
npx supabase@3.2.0 db reset      # recrear la base local y cargar datos de ejemplo
```

`db reset` recrea el usuario local sin contraseña; vuelve a ejecutar `set-admin-password.sh` después.

## Despliegue

La web se despliega en Vercel desde el directorio `web`. La base de datos y la autenticación usan Supabase; el correo transaccional usa Brevo.

El flujo `CI` corre en pull requests y cambios a `main`: instala dependencias, ejecuta lint, pruebas unitarias, build, comprobación de tipos, migraciones locales y pruebas pgTAP. El flujo `Deploy DB` aplica migraciones a producción después de que CI pase. Requiere el entorno `production` de GitHub con `SUPABASE_ACCESS_TOKEN` y `SUPABASE_PROJECT_ID` configurados.

Para configurar una instalación nueva, consulta [`web/.env.example`](web/.env.example), el flujo [`ci.yml`](.github/workflows/ci.yml) y [`deploy-db.yml`](.github/workflows/deploy-db.yml). En producción, desactiva el registro público de usuarios de Supabase y crea el perfil administrador explícitamente.

## Seguridad y decisiones

- Las páginas y acciones del panel verifican sesión y perfil de administrador en el servidor.
- Las tablas privadas usan RLS; la clave secreta de Supabase se limita a código de servidor.
- Las operaciones comerciales se realizan mediante funciones de base de datos que centralizan las reglas de escritura.
- El consentimiento de contacto se registra por separado del consentimiento de marketing.
- La analítica no se carga sin aceptación expresa; la preferencia se guarda en el navegador (`localStorage`). El identificador del contenedor de Tag Manager está en [`analytics-consent.tsx`](web/src/features/analytics/analytics-consent.tsx), no en una variable de entorno.
- Si cambias el texto de `/privacidad`, sube `POLICY_VERSION` en [`policy.ts`](web/src/features/legal/policy.ts).
- No hay pagos, portal de clientes, registro público ni arquitectura multiempresa en este MVP.

## Estructura

```text
web/
  src/app/                 Rutas públicas, acceso y administración
  src/features/            Funcionalidades agrupadas por dominio
  src/components/           Componentes y layouts compartidos
  src/lib/                  Clientes de Supabase y utilidades
  src/styles/               Estilos y tokens de marca
  tests/unit/               Pruebas unitarias
supabase/
  migrations/               Esquema, funciones y políticas
  tests/                    Pruebas SQL con pgTAP
  seed.sql                  Usuario y datos demo solo para desarrollo local
.github/workflows/          CI y despliegue de migraciones
```

## Próximos pasos

- Completar la revisión de privacidad, términos y retención de datos.
- Verificar la experiencia móvil en dispositivos reales.
- Añadir pruebas de extremo a extremo y monitoreo de errores.
- Seguir incorporando proyectos al portafolio con información y permisos confirmados.

## Licencia

Todos los derechos reservados. Este repositorio es privado y no acepta contribuciones externas por ahora.
