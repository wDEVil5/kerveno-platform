import type { Metadata } from "next";
import { services } from "@/features/services/catalog";
import { ServicePage } from "@/features/services/pages";

const service = services.automation;

export const metadata: Metadata = {
  title: service.title,
  description: service.description,
};

export default function Page() {
  return <ServicePage service={service} />;
}
