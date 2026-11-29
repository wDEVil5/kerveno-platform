"use client";

import { useActionState, useEffect, useState, type FormEvent, type KeyboardEvent } from "react";
import { btnPrimary, field, Panel } from "@/components/admin/ui";
import { ProjectCard, ProjectDetail } from "@/features/home/projects";
import type { PortfolioProject } from "@/features/projects/portfolio";
import { savePortfolioAction, type PortfolioActionState } from "./actions";
import { PORTFOLIO_CATEGORIES } from "./validation";

type Project = {
  id: string; name: string; summary: string; category_label: string; categories: string[]; kind: string;
  client_name: string | null; year: number | null; challenge: string; solution: string; outcome: string | null;
  website_url: string | null; image_path: string | null; image_alt: string; tone: string;
  publish_authorized: boolean; status: string; sort_order: number;
};

type Draft = Record<string, string> & { categories: string };

// Arma el proyecto tal como lo vería el sitio público, con lo que hay escrito en el formulario.
function toPreview(d: Draft, image: string | undefined): PortfolioProject {
  const base = {
    id: "vista-previa",
    name: d.name || "Nombre del proyecto",
    summary: d.summary || "El resumen aparecerá aquí.",
    categoryLabel: d.category_label,
    categories: [],
    artwork: { src: image ?? "", alt: d.image_alt || d.name, tone: d.tone === "dark" ? ("dark" as const) : ("light" as const) },
    challenge: d.challenge,
    solution: d.solution,
  };
  const work = { ...base, year: Number(d.year) || undefined, outcome: d.outcome || undefined, website: /^https:\/\/\S+$/.test(d.website_url) ? (d.website_url as `https://${string}`) : undefined };
  if (d.kind === "client") return { ...work, kind: "client", client: d.client_name || undefined };
  if (d.kind === "own") return { ...work, kind: "own" };
  return { ...base, kind: "concept" };
}

function readDraft(form: HTMLFormElement): Draft {
  const fd = new FormData(form);
  const d: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string" && k !== "categories") d[k] = v;
  return { ...d, categories: fd.getAll("categories").join(",") } as Draft;
}

const SEP = " · ";
const MAX_TAGS = 6;
const MAX_TAG_LENGTH = 30;
const MAX_LABEL = 80; // largo total permitido por la base de datos

// Etiquetas: Enter o coma las fija y deja escribir otra; Retroceso borra la última; la × quita una.
// Se guardan juntas en un solo texto separado por « · » (así se muestran en el sitio).
function TagInput({ id, tags, onChange, error }: { id: string; tags: string[]; onChange: (tags: string[]) => void; error?: string }) {
  const [text, setText] = useState("");
  const [tooLong, setTooLong] = useState(false);
  const full = tags.length >= MAX_TAGS;

  const commit = (raw: string) => {
    const tag = raw.replaceAll("·", " ").replace(/\s+/g, " ").trim().slice(0, MAX_TAG_LENGTH);
    const next = [...tags, tag];
    const fits = next.join(SEP).length <= MAX_LABEL;
    if (tag && !full && !tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      if (fits) onChange(next);
      setTooLong(!fits);
    }
    setText("");
  };
  const onKeyDown = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === "Enter" || ev.key === ",") {
      ev.preventDefault(); // Enter no debe enviar el formulario
      commit(text);
    } else if (ev.key === "Backspace" && !text && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name="category_label" value={tags.join(SEP)} />
      {tags.length > 0 && (
        <ul role="list" className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag} className="inline-flex items-center gap-1 rounded-full border border-border bg-foreground/5 py-0.5 pr-1 pl-3 text-sm">
              {tag}
              <button type="button" onClick={() => onChange(tags.filter((t) => t !== tag))} aria-label={`Quitar etiqueta ${tag}`}
                className="grid size-6 place-items-center rounded-full text-muted hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent">
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id={id} value={text} onChange={(ev) => { setText(ev.target.value); setTooLong(false); }} onKeyDown={onKeyDown} onBlur={() => commit(text)}
        disabled={full} maxLength={MAX_TAG_LENGTH} autoComplete="off"
        placeholder={full ? `Máximo ${MAX_TAGS} etiquetas` : "Escribe y presiona Enter"}
        aria-describedby={`${id}-hint`} aria-invalid={error ? true : undefined} className={field}
      />
      <p id={`${id}-hint`} className="text-xs text-muted">Ej.: Diseño web, Desarrollo. Enter o coma para agregar otra. Hasta {MAX_TAGS} y {MAX_LABEL} caracteres en total.</p>
      {tooLong && <p role="alert" className="text-xs text-danger">No cabe: las etiquetas juntas no pueden superar {MAX_LABEL} caracteres.</p>}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-xs text-danger">{error}</p>}
    </div>
  );
}

export function PortfolioForm({ project, imageUrl }: { project?: Project; imageUrl?: string }) {
  const [state, action, pending] = useActionState<PortfolioActionState, FormData>(savePortfolioAction, {});
  const e = state.errors ?? {};
  const val = (k: keyof Project, fallback = "") => state.values?.[k] ?? String(project?.[k] ?? fallback);
  const cats = state.categories ?? project?.categories ?? [];
  const a11y = (k: string) => ({ id: k, name: k, "aria-invalid": e[k] ? true : undefined, "aria-describedby": e[k] ? `${k}-error` : undefined });
  const kind = val("kind", "concept");

  const [draft, setDraft] = useState<Draft>(() => ({
    name: val("name"), summary: val("summary"), kind, client_name: val("client_name"), year: val("year"),
    category_label: val("category_label"), challenge: val("challenge"), solution: val("solution"),
    outcome: val("outcome"), website_url: val("website_url"), image_alt: val("image_alt"), tone: val("tone", "light"),
    categories: cats.join(","),
  }));
  const [tags, setTags] = useState<string[]>(() => val("category_label").split(SEP).map((t) => t.trim()).filter(Boolean));
  const [upload, setUpload] = useState<string>();
  useEffect(() => () => { if (upload) URL.revokeObjectURL(upload); }, [upload]);
  const onChange = (ev: FormEvent<HTMLFormElement>) => {
    const target = ev.target as HTMLInputElement;
    if (target.type === "file") setUpload(target.files?.[0] ? URL.createObjectURL(target.files[0]) : undefined);
    setDraft(readDraft(ev.currentTarget));
  };
  const preview = toPreview({ ...draft, category_label: tags.join(SEP) }, upload ?? imageUrl);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)]">
    <Panel title="Datos del proyecto">
    <form action={action} onChange={onChange} noValidate className="flex min-w-0 flex-col gap-6">
      {state.message && <p role="alert" className="rounded-kv-sm border border-danger p-3 text-sm text-danger">{state.message}</p>}
      {project && <input type="hidden" name="id" value={project.id} />}
      {project?.image_path && <input type="hidden" name="current_image" value={project.image_path} />}

      <fieldset className="grid gap-4">
        <legend className="mb-1 text-sm font-semibold">Contenido</legend>
        <Field id="name" label="Nombre" error={e.name}><input {...a11y("name")} required defaultValue={val("name")} className={field} /></Field>
        <Field id="summary" label="Resumen" hint="Una o dos frases (hasta 240 caracteres). Se ve en la tarjeta." error={e.summary}>
          <textarea {...a11y("summary")} required rows={2} defaultValue={val("summary")} className={field} />
        </Field>
        <Field id="challenge" label="El desafío" error={e.challenge}><textarea {...a11y("challenge")} rows={3} defaultValue={val("challenge")} className={field} /></Field>
        <Field id="solution" label="La solución" error={e.solution}><textarea {...a11y("solution")} rows={3} defaultValue={val("solution")} className={field} /></Field>
        <Field id="outcome" label="El resultado (opcional)" hint="Solo con datos verificables; no inventes métricas." error={e.outcome}>
          <textarea {...a11y("outcome")} rows={2} defaultValue={val("outcome")} className={field} />
        </Field>
        <Field id="website_url" label="Enlace al sitio (opcional)" hint="Empieza con https://" error={e.website_url}>
          <input {...a11y("website_url")} type="url" defaultValue={val("website_url")} className={field} />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-1 text-sm font-semibold">Imagen</legend>
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="aspect-video w-full max-w-sm rounded-kv-sm border border-border object-cover" />
        )}
        <Field id="image" label={imageUrl ? "Reemplazar imagen" : "Subir imagen"} hint="JPG, PNG o WebP, hasta 5 MB. Se reduce y optimiza sola. Mejor en formato 16:9." error={e.image}>
          <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" aria-invalid={e.image ? true : undefined} className={field} />
        </Field>
        <Field id="image_alt" label="Descripción de la imagen" hint="Para lectores de pantalla. Describe lo que se ve." error={e.image_alt}>
          <input {...a11y("image_alt")} defaultValue={val("image_alt")} className={field} />
        </Field>
        <Field id="tone" label="Fondo de la imagen">
          <select {...a11y("tone")} defaultValue={val("tone", "light")} className={field}>
            <option value="light">Claro</option>
            <option value="dark">Oscuro</option>
          </select>
        </Field>
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-1 text-sm font-semibold">Clasificación</legend>
        <Field id="kind" label="Tipo" error={e.kind}>
          <select {...a11y("kind")} defaultValue={kind} className={field}>
            <option value="concept">Concepto ilustrativo (no es un cliente real)</option>
            <option value="client">Caso de cliente</option>
            <option value="own">Proyecto propio</option>
          </select>
        </Field>
        {draft.kind === "client" && <Field id="client_name" label="Cliente" error={e.client_name}><input {...a11y("client_name")} defaultValue={val("client_name")} className={field} /></Field>}
        <Field id="year" label="Año (opcional)" error={e.year}><input {...a11y("year")} inputMode="numeric" defaultValue={val("year")} className={`${field} max-w-32`} /></Field>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="category_label" className="text-sm font-medium">Etiquetas (opcional)</label>
          <TagInput id="category_label" tags={tags} onChange={setTags} error={e.category_label} />
        </div>
        <div role="group" aria-labelledby="categories-label" className="flex flex-col gap-2">
          <span id="categories-label" className="text-sm font-medium">Categorías (para los filtros)</span>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {PORTFOLIO_CATEGORIES.map(([k, label]) => (
              <label key={k} className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" name="categories" value={k} defaultChecked={cats.includes(k)} className="size-4 accent-accent" /> {label}
              </label>
            ))}
          </div>
          {e.categories && <p className="text-xs text-danger">{e.categories}</p>}
        </div>
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-1 text-sm font-semibold">Publicación</legend>
        <Field id="status" label="Estado" hint="Solo los publicados aparecen en el sitio." error={e.status}>
          <select {...a11y("status")} defaultValue={val("status", "borrador")} className={field}>
            <option value="borrador">Borrador (oculto)</option>
            <option value="publicado">Publicado</option>
          </select>
        </Field>
        {draft.kind === "client" && <div className="flex flex-col gap-1.5">
          <label className="inline-flex items-start gap-2 text-sm">
            <input type="checkbox" name="authorized" defaultChecked={state.values ? state.values.authorized === "on" : project?.publish_authorized} aria-invalid={e.authorized ? true : undefined} className="mt-0.5 size-4 accent-accent" />
            <span>El cliente autorizó mostrar este caso. Obligatorio para publicar un caso de cliente.</span>
          </label>
          {e.authorized && <p className="text-xs text-danger">{e.authorized}</p>}
        </div>}
        <Field id="sort_order" label="Orden" hint="Menor número aparece primero. Si empatan, el más reciente primero." error={e.sort_order}>
          <input {...a11y("sort_order")} inputMode="numeric" defaultValue={val("sort_order", "0")} className={`${field} max-w-32`} />
        </Field>
      </fieldset>

      <button type="submit" disabled={pending} className={`${btnPrimary} self-start`}>{pending ? "Guardando…" : project ? "Guardar cambios" : "Crear proyecto"}</button>
    </form>
    </Panel>

    <aside aria-label="Vista previa" className="min-w-0 lg:sticky lg:top-6">
      <p className="text-sm font-semibold">Vista previa</p>
      <p className="mt-1 text-xs text-muted">Así se verá en el sitio. Se actualiza mientras escribes.</p>
      <div className="mt-4 rounded-kv-md border border-border bg-surface p-4 sm:p-5">
        <p className="mb-3 text-xs font-medium text-muted">Tarjeta</p>
        <ul role="list" className="max-w-165"><ProjectCard project={preview} /></ul>
        <p className="mt-6 mb-3 border-t border-border pt-5 text-xs font-medium text-muted">Detalle al abrir</p>
        <ProjectDetail project={preview} animate={false} stacked />
      </div>
    </aside>
    </div>
  );
}
