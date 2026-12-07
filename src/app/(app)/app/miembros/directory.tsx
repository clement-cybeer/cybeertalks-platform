"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { useState } from "react";
import { Search } from "lucide-react";
import { MemberCard } from "@/components/members/member-card";
import type { DirectoryMember } from "@/lib/member-profile";

const normalize = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

export function Directory({ members }: { members: DirectoryMember[] }) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [sector, setSector] = useState("");

  function options(field: "city" | "sector") {
    const values = new Map<string, string>();
    for (const member of members) {
      const value = member[field].trim();
      if (value) values.set(normalize(value), value);
    }
    return [...values].sort(([, a], [, b]) => a.localeCompare(b, "es"));
  }

  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const visible = members.filter((member) => {
    const text = normalize([member.full_name, member.headline, member.city, member.sector, member.can_help_with].join(" "));
    return (!city || normalize(member.city) === city) &&
      (!sector || normalize(member.sector) === sector) &&
      terms.every((term) => text.includes(term));
  });

  return (
    <div className="mt-7">
      <div className="glass grid gap-3 p-4 sm:grid-cols-[minmax(0,2fr)_1fr_1fr]">
        <label className="grid gap-1.5 text-sm font-medium">Buscar
          <span className="relative"><Search className="absolute top-3.5 left-3 text-muted-foreground" size={17} aria-hidden />
            <input className="field pl-10" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre, oficio, habilidad…" />
          </span>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Ciudad
          <select className="field" value={city} onChange={(event) => setCity(event.target.value)}>
            <option value="">Todas las ciudades</option>
            {options("city").map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">Sector
          <select className="field" value={sector} onChange={(event) => setSector(event.target.value)}>
            <option value="">Todos los sectores</option>
            {options("sector").map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>
      <p className="my-4 text-sm text-muted-foreground" role="status">{visible.length} {visible.length === 1 ? "miembro" : "miembros"}</p>
      {visible.length
        ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{visible.map((member) => <MemberCard key={member.id} member={member} />)}</div>
        : <EmptyState>No hay perfiles que coincidan con esta búsqueda.</EmptyState>}
    </div>
  );
}
