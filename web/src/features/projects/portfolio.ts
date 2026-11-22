import "server-only";

export type PortfolioCategory = "web" | "software" | "diseno" | "automatizacion";

export type PortfolioArtwork = {
  src: string;
  alt: string;
  tone?: "light" | "dark";
  crop?: { sourceWidth: number; x: number; y: number; width: number; height: number };
};

type PortfolioEntry = {
  id: string;
  name: string;
  summary: string;
  categoryLabel: string;
  categories: readonly PortfolioCategory[];
  artwork: PortfolioArtwork;
  challenge: string;
  solution: string;
};

type PortfolioConcept = PortfolioEntry & { kind: "concept" };

type PortfolioCase = PortfolioEntry & {
  kind: "client";
  client?: string;
  year?: number;
  outcome?: string;
  website?: `https://${string}`;
};

export type PortfolioProject = PortfolioConcept | PortfolioCase;

// Solo los casos con autorización de publicación se incorporan a este catálogo.
const publishedCases: readonly PortfolioCase[] = [];

const conceptCrop = { sourceWidth: 1536, y: 521, width: 638, height: 209 };
const concepts: readonly PortfolioConcept[] = [
  {
    id: "nexo",
    kind: "concept",
    name: "Nexo",
    summary: "Plataforma para conectar tareas, equipos y decisiones en un solo lugar.",
    categoryLabel: "Producto digital · Web app",
    categories: ["software"],
    artwork: {
      src: "/home/proj-visual.jpg",
      alt: "Ilustración arquitectónica en tonos lavanda para Nexo.",
      crop: { ...conceptCrop, x: 111 },
    },
    challenge: "Tareas y decisiones repartidas entre conversaciones y documentos.",
    solution: "Un espacio común para organizar proyectos, responsables y avances.",
  },
  {
    id: "forma",
    kind: "concept",
    name: "Forma",
    summary: "Sitio para un estudio creativo: narrativa clara, identidad propia y una experiencia cuidada.",
    categoryLabel: "Diseño web · Desarrollo",
    categories: ["web", "diseno"],
    artwork: {
      src: "/home/proj-visual.jpg",
      alt: "Horizonte oscuro con un arco de luz violeta para Forma.",
      tone: "dark",
      crop: { ...conceptCrop, x: 796 },
    },
    challenge: "Comunicar la identidad del estudio y presentar sus proyectos con claridad.",
    solution: "Un sitio editorial con narrativa visual y un recorrido de contacto directo.",
  },
];

export function getPublicPortfolio(): readonly PortfolioProject[] {
  return publishedCases.length > 0 ? publishedCases : concepts;
}
