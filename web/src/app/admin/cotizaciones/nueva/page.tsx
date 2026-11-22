import { PageHeader, Panel, btnPrimary } from "@/components/admin/ui";
import { requireAdmin } from "@/features/auth/session";
import { createClientFromLead } from "@/features/clients/actions";
import { listClients } from "@/features/clients/queries";
import { getLeadSummary } from "@/features/leads/queries";
import { QuoteForm } from "@/features/quotes/quote-form";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

// Página autenticada: lee la sesión en cada petición, no puede ser instantánea.
export const instant = false;

export default async function Page({ searchParams }: PageProps<"/admin/cotizaciones/nueva">) {
  await requireAdmin();
  const sp = await searchParams;
  const leadParam = one(sp.lead);
  const clientParam = one(sp.client);

  const lead = UUID.test(leadParam) ? await getLeadSummary(leadParam) : null;
  const clients = await listClients("");
  const clientId = UUID.test(clientParam) ? clientParam : (lead?.client_id ?? "");
  const needsClient = lead && !clientId;

  return (
    <main className="max-w-3xl">
      <PageHeader
        crumbs={[{ label: "Cotizaciones", href: "/admin/cotizaciones" }, { label: "Nueva" }]}
        title="Nueva cotización"
        description={lead ? `Desde la oportunidad de ${lead.name}.` : "Se guarda como borrador; puedes editarla hasta enviarla."}
      />

      {needsClient ? (
        <Panel title="Falta el cliente">
          <p className="text-sm text-muted">Esta oportunidad aún no es un cliente. Crea el cliente a partir de sus datos para continuar.</p>
          <form action={createClientFromLead.bind(null, lead.id, "quote")} className="mt-4">
            <button className={btnPrimary}>Crear cliente y continuar</button>
          </form>
        </Panel>
      ) : (
        <QuoteForm
          mode="create"
          clients={clients.map((c) => ({ id: c.id, name: c.name }))}
          clientId={clientId}
          leadId={lead?.id}
          defaults={{
            title: lead ? `Propuesta para ${lead.organization_name ?? lead.name}` : "",
            currency: "CLP", tax_rate: 19, valid_until: "", scope: "", exclusions: "", items: [],
          }}
        />
      )}
    </main>
  );
}
