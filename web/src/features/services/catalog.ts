export type Service = {
  slug: "desarrollo-web" | "software" | "automatizacion";
  title: string;
  description: string;
  intro: string;
  summary: string;
  examples: string;
  image: { src: string; width: number; height: number };
  action: string;
  audience: readonly string[];
  outcomes: readonly (readonly [title: string, description: string])[];
  deliverables: readonly string[];
  scope: string;
};

export const services = {
  web: {
    slug: "desarrollo-web",
    title: "Desarrollo web",
    description: "Sitios y aplicaciones web claros, rápidos y accesibles.",
    intro: "Sitios y aplicaciones web pensados para que quien te visite entienda qué haces y pueda escribirte.",
    summary: "Presenta tu negocio con claridad y recibe consultas en un solo lugar.",
    examples: "Sitios corporativos · Catálogos · Formularios",
    image: { src: "/home/exp-visual-4k.png", width: 3840, height: 2160 },
    action: "Cotizar un sitio web",
    audience: [
      "Negocios que necesitan una presencia web clara o quieren renovar su sitio.",
      "Equipos que quieren organizar las consultas que reciben por distintos canales.",
    ],
    outcomes: [
      ["Una oferta fácil de entender", "Organizamos el contenido para explicar qué haces y ayudar a quien te visita a encontrar lo que busca."],
      ["Un contacto directo", "Enviamos las consultas del sitio a la persona indicada mediante un formulario validado."],
      ["Una experiencia rápida", "Diseñamos un sitio accesible que se pueda usar con comodidad en el celular, la tablet y el escritorio."],
      ["Una base mantenible", "Trabajamos sobre una estructura técnica ordenada, con SEO técnico básico."],
    ],
    deliverables: [
      "Diseño de las pantallas clave.",
      "Desarrollo adaptable a celular, tablet y escritorio.",
      "Formulario de contacto con validación y protección contra spam.",
      "Puesta en línea y traspaso.",
    ],
    scope: "La redacción extensa de contenidos, la fotografía y la gestión de campañas se incorporan cuando se acuerdan por escrito en la cotización.",
  },
  software: {
    slug: "software",
    title: "Software a medida",
    description: "Sistemas internos a medida para operar mejor.",
    intro: "Diseñamos sistemas internos que se adaptan a tu forma de trabajar y te ayudan a ordenar información, tareas y responsables.",
    summary: "Centraliza la información y el seguimiento de los procesos de tu equipo.",
    examples: "Paneles internos · Inventario · Seguimiento",
    image: { src: "/home/exp-software-4k.png", width: 3840, height: 2560 },
    action: "Conversar sobre tu sistema",
    audience: [
      "Negocios con procesos propios difíciles de gestionar con herramientas existentes.",
      "Equipos que necesitan más control del que ofrecen sus planillas compartidas.",
    ],
    outcomes: [
      ["Seguimiento en un solo lugar", "Reúne registros, búsquedas y avances en un panel pensado para tu equipo."],
      ["Estados y responsables claros", "Define qué sigue en cada proceso y quién se hace cargo."],
      ["Acceso por roles", "Organiza quién puede ver y editar la información del sistema."],
      ["Datos ordenados", "Centraliza los registros en una base confiable."],
    ],
    deliverables: [
      "Definición del problema y del alcance por escrito.",
      "Desarrollo por etapas con avances visibles.",
      "Pruebas, puesta en marcha y acompañamiento inicial.",
    ],
    scope: "Si una herramienta existente resuelve el problema, te la recomendamos. Conversamos desde el inicio sobre la mantención posterior de un sistema a medida.",
  },
  automation: {
    slug: "automatizacion",
    title: "Automatización",
    description: "Automatización de procesos manuales y repetitivos.",
    intro: "Conectamos tus herramientas para que los datos, avisos y reportes circulen sin que tu equipo tenga que moverlos a mano.",
    summary: "Conecta tus herramientas y reduce el trabajo manual que se repite cada día.",
    examples: "Registros · Notificaciones · Reportes",
    image: { src: "/home/exp-automation-4k.png", width: 3840, height: 2560 },
    action: "Describir un proceso",
    audience: [
      "Equipos que copian datos entre planillas, correos y sistemas.",
      "Negocios que necesitan que sus avisos, registros o reportes salgan a tiempo.",
    ],
    outcomes: [
      ["Datos entre herramientas", "Trasladamos la información entre los sistemas que ya usas."],
      ["Avisos oportunos", "Enviamos recordatorios cuando ocurre algo importante."],
      ["Reportes periódicos", "Programamos su preparación y envío."],
      ["Registros ordenados", "Convertimos las respuestas de formularios en información fácil de consultar."],
    ],
    deliverables: [
      "Levantamiento del proceso actual y de dónde se pierde tiempo.",
      "Automatización implementada y probada con tus datos reales.",
      "Documentación de cómo funciona y qué hacer si falla.",
    ],
    scope: "Primero evaluamos si automatizar el proceso aporta valor. Las decisiones que requieren criterio humano quedan a cargo de tu equipo.",
  },
} as const satisfies Record<string, Service>;

export const serviceList: readonly Service[] = Object.values(services);

export function serviceHref(service: Service) {
  return `/servicios/${service.slug}`;
}
