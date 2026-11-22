import type { Metadata } from "next";
import { ServicesPage } from "@/features/services/pages";

export const metadata: Metadata = {
  title: "Servicios",
  description: "Desarrollo web, automatización de procesos y software a medida.",
};

export default function Page() {
  return <ServicesPage />;
}
