# Kerveno

Plataforma de servicios digitales: desarrollo web, automatización de procesos y software a medida, con evolución prevista hacia productos SaaS.

> **Estado:** en desarrollo temprano (pre-MVP). El nombre y la identidad visual son provisionales.

## Qué es

El MVP es un **sitio comercial público** y un **CRM interno mínimo** que cubren el recorrido completo de una oportunidad:

```
visitante → solicitud de diagnóstico (lead) → calificación → cotización → proyecto
```

### Alcance del MVP

- Sitio corporativo responsive: inicio, servicios, trabajo, nosotros y contacto.
- Formulario de diagnóstico con validación, consentimiento de privacidad y protección anti-spam.
- Panel privado para el administrador: bandeja de oportunidades, ficha de lead, notas, estados e historial.
- Registro básico de clientes, cotizaciones versionadas y proyectos.
- Portafolio público administrable desde el panel (textos, enlaces e imagen por proyecto). La sección completa se muestra u oculta con un botón, y solo aparece si hay al menos un proyecto publicado.
- SEO técnico, accesibilidad y analítica respetuosa de la privacidad.

### Fuera del MVP

Pagos y suscripciones automáticas, portal de clientes, multiempresa (multi-tenant), CMS, funciones de IA y aplicaciones nativas.

## Stack

| Capa | Tecnología |
| --- | --- |
| Web y panel | Next.js 16 (App Router), React 19, TypeScript |
| Estilos | Tailwind CSS 4 con tokens de marca propios |
| Tipografía | Manrope (títulos) e Inter (cuerpo) |
| Datos y autenticación | PostgreSQL con Supabase (Auth, RLS, migraciones en `supabase/migrations`) |
| Hosting | Vercel o equivalente *(por definir)* |

## Requisitos

- Node.js 22.18 o superior
- npm

## Puesta en marcha

```bash
git clone https://github.com/wDEVil5/kerveno-platform.git
cd kerveno-platform/web
npm install
npm run dev
```

La aplicación queda disponible en <http://localhost:3000>.

Copia `web/.env.example` a `web/.env.local` y completa las variables (ver [Despliegue](#despliegue)). Para una base de datos local: `npx supabase start` desde la raíz aplica las migraciones y el seed de desarrollo.

### Scripts (desde `web/`)

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run start` | Sirve la compilación de producción |
| `npm run lint` | Análisis estático con ESLint |
| `npm test` | Pruebas unitarias (`tests/unit`) |
| `npm run email:preview` | Genera las plantillas de correo con datos de ejemplo y las abre en el navegador (no envía nada) |
| `npm run email:test` | Envía un correo de prueba con Brevo usando `web/.env.local` |
| `npx tsc --noEmit` | Comprobación de tipos |

## Estructura del repositorio

```
.
├── web/                    Aplicación Next.js
│   ├── src/app/            Rutas
│   │   ├── (public)/       Sitio público
│   │   ├── (auth)/login/   Acceso
│   │   └── admin/          Panel privado
│   ├── src/features/       Lógica de dominio: leads, clients, quotes, projects, auth, notifications
│   ├── src/components/     Biblioteca de UI y layout
│   ├── src/lib/            Utilidades y proveedores
│   ├── src/styles/         Tokens de diseño
│   ├── public/             Recursos estáticos
│   ├── scripts/            Vista previa y prueba de correos
│   └── tests/              Pruebas unitarias y e2e
├── supabase/migrations/    Esquema y políticas de base de datos
├── supabase/tests/         Pruebas pgTAP de RLS y funciones
├── brand/                  Kit de marca (fuente de verdad)
├── docs/                   Decisiones (ADR) y contratos
└── .github/workflows/      CI y despliegue de migraciones
```

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Inicio |
| `/servicios` y subpáginas | Desarrollo web, automatización, software a medida |
| `/proyectos`, `/nosotros`, `/contacto` | Contenido corporativo y formulario |
| `/privacidad`, `/terminos` | Documentos legales |
| `/login` | Acceso del administrador |
| `/admin`, `/admin/leads/[id]`, `/admin/cotizaciones`, `/admin/proyectos`, `/admin/portafolio` | Panel privado |


## Despliegue

El sitio es una app Next.js estándar; funciona en Vercel o en cualquier hosting con Node 22.18 o superior.

1. **Base de datos (Supabase):** crea el proyecto, enlázalo y aplica las migraciones. No se sube `seed.sql`, que es solo para desarrollo local.
   ```bash
   npx supabase link --project-ref <referencia>
   npx supabase db push --remote
   ```
2. **Autenticación:** desactiva el registro público (*Authentication → Sign In / Providers → Allow new users to sign up*), crea el usuario administrador y da de alta su perfil:
   ```sql
   insert into public.admin_profiles (user_id, display_name)
   select id, 'Nombre' from auth.users where email = 'correo@dominio.cl';
   ```
3. **Variables de entorno del hosting** (ver `web/.env.example`):

   | Variable | Notas |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública |
   | `SUPABASE_SECRET_KEY` | Solo servidor; nunca con prefijo `NEXT_PUBLIC_` |
   | `NEXT_PUBLIC_SITE_URL` | URL pública canónica (sitemap, Open Graph) |
   | `NEXT_PUBLIC_CONTACT_EMAIL` | Opcional; correo para solicitudes de privacidad |
   | `BREVO_API_KEY` | Opcional; API key de Brevo, solo servidor. Sin ella no se envían avisos |
   | `BREVO_SENDER_EMAIL` / `BREVO_SENDER_NAME` | Remitente verificado en Brevo (y nombre visible) |
   | `LEAD_ACK_ENABLED` | Opcional; `true` activa el acuse de recibo al visitante (apagado por defecto: requiere actualizar antes el aviso de privacidad) |
   | `LEAD_NOTIFY_EMAIL` | Quién recibe el aviso de cada solicitud nueva. Para probar la configuración: `npm run email:test` (desde `web/`); `npm run email:preview` previsualiza las plantillas |

4. **Build:** directorio raíz `web`, comando `npm run build`.
5. Configura la URL del sitio en *Authentication → URL Configuration* de Supabase.

## Integración y despliegue continuos

Dos flujos en `.github/workflows`:

| Flujo | Cuándo corre | Qué hace |
| --- | --- | --- |
| `ci.yml` | En cada pull request y en cada push a `main` | Web: lint, tests, build y tipos. Base de datos: levanta Supabase local, aplica migraciones y seed y corre los tests pgTAP. No usa secretos. |
| `deploy-db.yml` | Al fusionar en `main` cambios en `supabase/migrations/**`, o a mano | Repite el CI y, si pasa, aplica las migraciones nuevas al proyecto de producción. |

Configuración única en GitHub:

1. **Entorno `production`** (*Settings → Environments → New environment*): el nombre debe ser exactamente `production`. Ahí van los valores de los pasos 2 y 3. Opcional: limita *Deployment branches* a `main` y, si tu plan lo permite, añade *Required reviewers* para aprobar cada migración antes de que toque producción.
2. **Secreto** del entorno: `SUPABASE_ACCESS_TOKEN`, token personal de Supabase (*Account → Access Tokens*).
3. **Variable** del entorno: `SUPABASE_PROJECT_ID`, referencia del proyecto de producción (no es sensible; también se acepta como secreto).
4. **Protección de `main`** (*Settings → Branches*): exige que pasen los checks «Web (lint, tipos, tests, build)» y «Base de datos (migraciones y tests)» antes de fusionar.

La versión de la CLI de Supabase está fijada (3.2.0) a propósito: en otras versiones `db push` apunta a un destino distinto por defecto. Si la actualizas, hazlo a la vez en ambos flujos y revisa `supabase db push --help`. El despliegue de la web lo gestiona el hosting con su integración de Git.

## Principios de diseño

- **Seguridad por defecto:** ninguna oportunidad es accesible sin sesión y autorización validadas en servidor.
- **Privacidad:** consentimiento de marketing separado del de contacto, y solo los datos necesarios.
- **Honestidad comercial:** sin clientes, métricas ni plazos inventados.
- **Simplicidad:** monolito modular; sin microservicios ni infraestructura prematura.
- **Accesibilidad y rendimiento** como requisitos del producto, no como retoques finales.

## Hoja de ruta inmediata

- [x] Estructura de rutas y sistema de marca
- [x] Integración con Supabase (autenticación y base de datos)
- [x] Modelo de datos de leads y formulario de diagnóstico
- [x] Contenido del sitio público (pendiente de revisión legal y de casos reales)
- [x] Panel de administración
- [x] Cotizaciones y proyectos
- [x] Notificación por correo al recibir una solicitud y plantillas (Brevo probado; acuse de recibo apagado hasta actualizar el aviso de privacidad)
- [x] Revisión móvil y tablet
- [ ] Aviso de privacidad actualizado (proveedor de correo y retención de datos)
- [ ] Dominio propio y autenticación del remitente (SPF, DKIM, DMARC)
- [x] Integración continua (CI) y migraciones automáticas
- [x] Protección de `main`: solo se integra por pull request con los checks en verde
- [ ] Pruebas e2e
- [ ] Despliegue en producción

## Datos curiosos

- Los correos usan tablas HTML y estilos en línea, como en 2005, porque así se ven bien en cualquier cliente de correo.
- Las flechas de botones y enlaces comparten una sola animación en CSS (`.kv-arrow`).
- La imagen de cada proyecto del portafolio se convierte a WebP (máximo 1600 px) al subirla.

## Contribución

Proyecto privado en etapa inicial; por ahora no acepta contribuciones externas.

## Licencia

Todos los derechos reservados.
