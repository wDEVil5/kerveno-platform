# Kerveno

Plataforma de servicios digitales: desarrollo web, automatización de procesos y software a medida, con evolución prevista hacia productos SaaS.

> **Estado:** MVP en producción en <https://kerveno.cl>. El nombre y la identidad visual son provisionales.

## Qué es

El MVP es un **sitio comercial público** y un **CRM interno mínimo** que cubren el recorrido completo de una oportunidad:

```
visitante → solicitud de diagnóstico (lead) → calificación → cotización → proyecto
```

### Alcance del MVP

- Sitio corporativo responsive: inicio, servicios, nosotros, proyectos, contacto y documentos legales.
- Formulario de diagnóstico con validación, consentimiento de privacidad y protección anti-spam.
- Correos: aviso al equipo por cada solicitud y acuse de recibo a quien la envía.
- Panel privado para el administrador: bandeja de oportunidades, ficha de lead, notas, estados e historial.
- Registro básico de clientes, cotizaciones versionadas y proyectos.
- Portafolio administrable desde el panel (textos, enlaces e imagen por proyecto), con la sección activable.
- SEO técnico y accesibilidad.

### Fuera del MVP

Pagos y suscripciones automáticas, portal de clientes, multiempresa (multi-tenant), CMS, funciones de IA y aplicaciones nativas.

## Stack

| Capa | Tecnología |
| --- | --- |
| Web y panel | Next.js 16 (App Router), React 19, TypeScript |
| Estilos | Tailwind CSS 4 con tokens de marca propios |
| Tipografía | Manrope (títulos) e Inter (cuerpo) |
| Datos y autenticación | PostgreSQL con Supabase (Auth, RLS, migraciones en `supabase/migrations`) |
| Correo | Brevo (envío transaccional) |
| Hosting y DNS | Vercel (web) y Cloudflare (DNS y recepción de correo) |

## Requisitos

- Node.js 22.18 o superior y npm
- Docker (para la base de datos local)

## Puesta en marcha

```bash
git clone https://github.com/wDEVil5/kerveno-platform.git
cd kerveno-platform
npx supabase@3.2.0 start                             # base local: migraciones y datos de ejemplo
supabase/set-admin-password.sh 'una-clave-local'     # acceso al panel como admin@kerveno.test
cd web
npm install
cp .env.example .env.local                           # completa con la URL y las claves que mostró `supabase start`
npm run dev
```

La aplicación queda disponible en <http://localhost:3000> y el panel en <http://localhost:3000/login>.

Sin las variables de Supabase el sitio compila y muestra las páginas públicas (sin proyectos), pero el formulario y el panel no funcionan. Sin las de Brevo no se envía ningún correo.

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
| `npx tsc --noEmit` | Comprobación de tipos (después de `npm run build`, que genera los tipos de rutas) |

Base de datos (desde la raíz):

| Comando | Descripción |
| --- | --- |
| `npx supabase@3.2.0 migration up` | Aplica las migraciones nuevas sin borrar datos locales |
| `npx supabase@3.2.0 test db` | Pruebas pgTAP |
| `npx supabase@3.2.0 db reset` | Recrea la base local (hay que volver a fijar la clave del admin) |

## Estructura del repositorio

```
.
├── web/                    Aplicación Next.js
│   ├── src/app/            Rutas
│   │   ├── (public)/       Sitio público
│   │   ├── (auth)/login/   Acceso
│   │   └── admin/          Panel privado
│   ├── src/features/       Dominio (leads, clients, quotes, projects, portfolio, notifications, auth,
│   │                       dashboard, legal) y secciones del sitio (home, services)
│   ├── src/components/     UI, layout, sitio y panel
│   ├── src/lib/            Utilidades y proveedores
│   ├── src/styles/         Tokens de diseño
│   ├── public/             Recursos estáticos
│   ├── scripts/            Vista previa y prueba de correos
│   └── tests/              Pruebas unitarias (e2e pendientes)
├── supabase/migrations/    Esquema y políticas de base de datos
├── supabase/tests/         Pruebas pgTAP de RLS y funciones
└── .github/workflows/      CI y despliegue de migraciones
```

El kit de marca (`brand/`) se mantiene fuera del repositorio; la web usa las copias de `web/public/brand` y `web/src/styles/kerveno-tokens.css`.

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Inicio |
| `/servicios` y subpáginas | Desarrollo web, automatización, software a medida |
| `/nosotros`, `/contacto` | Contenido corporativo y formulario |
| `/proyectos` | Portafolio (responde 404 mientras la sección esté oculta) |
| `/privacidad`, `/terminos` | Documentos legales |
| `/login` | Acceso del administrador |
| `/admin` | Panel privado: inicio con lo que necesita atención |
| `/admin/leads`, `/admin/clientes`, `/admin/cotizaciones`, `/admin/proyectos`, `/admin/portafolio` | Secciones del panel |

## Portafolio

La sección «Proyectos» está oculta por defecto. Para mostrarla: en *Panel → Portafolio* crea y publica al menos un proyecto y pulsa **Mostrar sección**. Aparece entonces en el menú, el pie, la portada, `/proyectos` y el sitemap. Un caso de cliente solo se puede publicar con su autorización marcada.

## Despliegue

Producción usa Vercel; el sitio es una app Next.js estándar y funciona en cualquier hosting con Node 22.18 o superior.

1. **Base de datos (Supabase):** crea el proyecto, enlázalo y aplica las migraciones. No se sube `seed.sql`, que es solo para desarrollo local.
   ```bash
   npx supabase@3.2.0 link --project-ref <referencia>
   npx supabase@3.2.0 db push --remote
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
   | `LEAD_NOTIFY_EMAIL` | Quién recibe el aviso de cada solicitud nueva |
   | `LEAD_ACK_ENABLED` | `true` activa el acuse de recibo al visitante (apagado si falta). El aviso de privacidad debe nombrar al proveedor de correo |

   Los cambios de variables solo se aplican a despliegues nuevos: hay que redesplegar.
4. **Build:** directorio raíz `web`, comando `npm run build`.
5. **Dominio:** agrégalo en el hosting, crea en el DNS los registros que indique y redirige `www` al dominio principal. Después define `NEXT_PUBLIC_SITE_URL`, redespliega y pon la misma URL en *Authentication → URL Configuration* de Supabase.
6. **Correo:** en Brevo autentica el dominio (verificación, DKIM y DMARC) y crea el remitente. El bloqueo por IP de la API no es compatible con un hosting sin IP fija. Prueba con `npm run email:test` y revisa los registros de envío.
7. **Buscadores:** verifica el dominio en Google Search Console y envía `/sitemap.xml`.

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
- [x] Contenido del sitio público
- [x] Panel de administración, cotizaciones, proyectos y portafolio
- [x] Aviso por correo y acuse de recibo
- [x] Integración continua, migraciones automáticas y protección de `main`
- [x] Despliegue en producción con dominio propio
- [x] Correo del dominio autenticado (SPF, DKIM, DMARC)
- [x] Sitemap enviado a Google Search Console
- [ ] Cargar proyectos reales y activar el portafolio
- [ ] Revisión legal del aviso de privacidad y los términos
- [ ] Política de retención aplicada (hoy el borrado es manual)
- [ ] Completar la revisión móvil en dispositivos reales
- [ ] Pruebas e2e
- [ ] CSP, monitoreo de errores y analítica respetuosa de la privacidad

## Datos curiosos

- Los correos usan tablas HTML y estilos en línea, como en 2005, porque así se ven bien en cualquier cliente de correo.
- Las flechas de botones y enlaces comparten una sola animación en CSS (`.kv-arrow`).
- La imagen de cada proyecto del portafolio se convierte a WebP (máximo 1600 px) al subirla.

## Contribución

Proyecto privado en etapa inicial; por ahora no acepta contribuciones externas.

## Licencia

Todos los derechos reservados.
