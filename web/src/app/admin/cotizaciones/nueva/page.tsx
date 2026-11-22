import Link from "next/link";
import { requireAdmin } from "@/features/auth/session";
import { listClients } from "@/features/clients/queries";
import { createClientFromLead } from "@/features/clients/actions";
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
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin/cotizaciones" className="text-sm underline">← Cotizaciones</Link>
      <h1 className="mt-3 font-display text-3xl font-bold">Nueva cotización</h1>
      {lead && <p className="mt-1 text-sm text-muted">Desde la oportunidad de {lead.name}.</p>}

      {needsClient ? (
        <div className="mt-8 rounded-kv-md border border-border p-6">
          <p>Esta oportunidad aún no es un cliente. Crea el cliente a partir de sus datos para continuar.</p>
          <form action={createClientFromLead.bind(null, lead.id, "quote")} className="mt-4">
            <button className="rounded-kv-sm bg-action px-4 py-2 text-sm font-medium text-surface">Crear cliente y continuar</button>
          </form>
        </div>
      ) : (
        <div className="mt-8">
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
        </div>
      )}
    </main>
  );
}
