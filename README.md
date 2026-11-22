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
- SEO técnico, accesibilidad y analítica respetuosa de la privacidad.

### Fuera del MVP

Pagos y suscripciones automáticas, portal de clientes, multiempresa (multi-tenant), CMS, funciones de IA y aplicaciones nativas.

## Stack

| Capa | Tecnología |
| --- | --- |
| Web y panel | Next.js 16 (App Router), React 19, TypeScript |
| Estilos | Tailwind CSS 4 con tokens de marca propios |
| Tipografía | Manrope (títulos) e Inter (cuerpo) |
| Datos y autenticación | PostgreSQL con Supabase *(propuesto, aún sin integrar)* |
| Hosting | Vercel o equivalente *(por definir)* |

## Requisitos

- Node.js 20 o superior
- npm

## Puesta en marcha

```bash
git clone https://github.com/wDEVil5/kerveno-platform.git
cd kerveno-platform/web
npm install
npm run dev
```

La aplicación queda disponible en <http://localhost:3000>.

### Scripts (desde `web/`)

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run start` | Sirve la compilación de producción |
| `npm run lint` | Análisis estático con ESLint |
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
│   └── tests/              Pruebas unitarias y e2e
└── supabase/migrations/    Esquema y políticas de base de datos
```

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Inicio |
| `/servicios` y subpáginas | Desarrollo web, automatización, software a medida |
| `/proyectos`, `/nosotros`, `/contacto` | Contenido corporativo y formulario |
| `/privacidad`, `/terminos` | Documentos legales |
| `/login` | Acceso del administrador |
| `/admin`, `/admin/leads/[id]`, `/admin/cotizaciones`, `/admin/proyectos` | Panel privado |

> Hoy las páginas son marcadores de posición; el contenido y la lógica se irán incorporando por etapas.

## Principios de diseño

- **Seguridad por defecto:** ninguna oportunidad es accesible sin sesión y autorización validadas en servidor.
- **Privacidad:** consentimiento de marketing separado del de contacto, y solo los datos necesarios.
- **Honestidad comercial:** sin clientes, métricas ni plazos inventados.
- **Simplicidad:** monolito modular; sin microservicios ni infraestructura prematura.
- **Accesibilidad y rendimiento** como requisitos del producto, no como retoques finales.

## Hoja de ruta inmediata

- [x] Estructura de rutas y sistema de marca
- [ ] Integración con Supabase (autenticación y base de datos)
- [ ] Modelo de datos de leads y formulario de diagnóstico
- [ ] Contenido real del sitio público
- [ ] Panel de administración
- [ ] Cotizaciones y proyectos
- [ ] Pruebas, CI y despliegue

## Contribución

Proyecto privado en etapa inicial; por ahora no acepta contribuciones externas.

## Licencia

Todos los derechos reservados.
