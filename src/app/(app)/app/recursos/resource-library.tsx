"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { useState } from "react";
import Image from "next/image";
import { Download, ExternalLink, FileText, Play, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { categoryLabels, resourceCategories, secureLink, youtubeId, type ResourceCardData } from "@/lib/resources";
import { cn } from "@/lib/utils";

const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export function ResourceLibrary({ resources }: { resources: ResourceCardData[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof resourceCategories)[number]>();
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const visible = resources.filter((resource) => {
    const text = normalize(`${resource.title} ${resource.description}`);
    return (!category || resource.category === category) && terms.every((term) => text.includes(term));
  });

  return (
    <div className="mt-7">
      <label className="relative block max-w-lg">
        <span className="sr-only">Buscar recursos</span>
        <Search className="absolute top-3.5 left-3 text-muted-foreground" size={17} aria-hidden />
        <input className="field pl-10" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar recursos…" />
      </label>
      <div className="my-5 flex flex-wrap gap-2" aria-label="Categorías">
        {[undefined, ...resourceCategories].map((value) => (
          <button key={value ?? "all"} type="button" aria-pressed={category === value} onClick={() => setCategory(value)}
            className={cn("rounded-full border border-white/10 px-4 py-2 text-sm hover:bg-white/10",
              category === value && "border-primary/40 bg-primary/10 font-semibold text-primary")}>
            {value ? categoryLabels[value] : "Todos"}
          </button>
        ))}
      </div>
      {visible.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((resource) => <ResourceCard key={resource.id} resource={resource} />)}
        </div>
      ) : <EmptyState>No hay recursos que coincidan con esta búsqueda.</EmptyState>}
    </div>
  );
}

function ResourceCard({ resource }: { resource: ResourceCardData }) {
  const video = resource.type === "video" ? youtubeId(resource.external_url ?? "") : null;
  const externalUrl = secureLink(resource.external_url ?? "");

  return (
    <article className="glass flex min-w-0 flex-col overflow-hidden">
      {video && externalUrl && (
        <a href={externalUrl} target="_blank" rel="noopener noreferrer" aria-label={`Ver ${resource.title} en YouTube`}
          className="relative block aspect-video bg-background">
          <Image unoptimized src={`https://i.ytimg.com/vi/${video}/hqdefault.jpg`} fill sizes="(min-width: 1280px) 25vw, 95vw"
            alt="" className="object-cover" referrerPolicy="no-referrer" />
          <span className="absolute inset-0 grid place-items-center bg-black/20 text-white hover:bg-black/35">
            <Play size={36} className="rounded-full bg-black/65 p-2" aria-hidden />
          </span>
        </a>
      )}
      <div className="flex flex-1 flex-col items-start gap-4 p-5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          {resource.type === "file" && <FileText size={14} aria-hidden />}{categoryLabels[resource.category]}
        </span>
        <div>
          <h2 className="font-heading text-xl font-bold [overflow-wrap:anywhere]">{resource.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">{resource.description}</p>
        </div>
        {resource.type === "file" ? (
          <Button asChild className="mt-auto gap-2"><a href={`/api/resources/${resource.id}/download`}><Download size={16} aria-hidden /> Descargar</a></Button>
        ) : externalUrl && (
          <Button asChild variant="outline" className="mt-auto gap-2">
            <a href={externalUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden /> {video ? "Ver en YouTube" : "Abrir enlace"}</a>
          </Button>
        )}
      </div>
    </article>
  );
}
