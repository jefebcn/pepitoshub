import { CircleCheck, CircleDashed, FileCheck2, Lock, PenLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { getIntegrationsStatus } from "@/lib/integrations";
import { getCurrentUser } from "@/lib/data/session";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Impostazioni" };

export default async function ImpostazioniPage() {
  const supabase = await createClient();
  const [user, profiles, sectors] = await Promise.all([
    getCurrentUser(),
    supabase.from("profiles").select("id, nome, email, ruolo").order("created_at"),
    supabase.from("sectors").select("id, nome, linea_prodotto, lingua").order("nome"),
  ]);
  const isAdmin = user.ruolo === "admin";
  const integrations = getIntegrationsStatus();

  return (
    <>
      <PageHeader title="Impostazioni" description="Mittente, firma, utenti, settori e chiavi API." />

      {!isAdmin && (
        <p className="mb-4 flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          <Lock className="size-4 shrink-0" /> Solo un admin può modificare utenti e impostazioni.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Mittente e firma" description="Chi firma il primo contatto.">
          <div className="flex items-center gap-3 text-muted-foreground">
            <PenLine className="size-5 shrink-0" />
            <p>Nome mittente, indirizzo e firma con logo si configurano nello Sprint 3, insieme all&apos;invio via Brevo.</p>
          </div>
        </SectionCard>

        <SectionCard title="Chiavi API" description="Solo lo stato: i valori restano nelle variabili d'ambiente.">
          <ul className="space-y-2">
            {integrations.map((i) => (
              <li key={i.nome} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  {i.attiva ? (
                    <CircleCheck className="size-4 text-(--chip-consenso-fg)" />
                  ) : (
                    <CircleDashed className="size-4 text-muted-foreground" />
                  )}
                  {i.nome}
                </span>
                <span
                  className={cn(
                    "chip",
                    i.attiva
                      ? "bg-(--chip-consenso-bg) text-(--chip-consenso-fg)"
                      : "bg-(--chip-nuovo-bg) text-(--chip-nuovo-fg)",
                  )}
                >
                  {i.attiva ? "Collegata" : `Sprint ${i.sprint}`}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Utenti e ruoli" description="Accesso solo su invito, da Supabase.">
          <ul className="divide-y divide-border-subtle">
            {(profiles.data ?? []).map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold uppercase">
                  {(p.nome ?? p.email ?? "?").slice(0, 1)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{p.nome}</span>
                  <span className="block truncate text-sm text-muted-foreground">{p.email}</span>
                </span>
                <span
                  className={cn(
                    "chip",
                    p.ruolo === "admin"
                      ? "bg-pepitos-yellow text-pepitos-black"
                      : "bg-(--chip-nuovo-bg) text-(--chip-nuovo-fg)",
                  )}
                >
                  {p.ruolo === "admin" ? "Admin" : "Operatore"}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Settori e linee prodotto" description="Linea Pepitos consigliata per ogni settore.">
          <ul className="divide-y divide-border-subtle">
            {(sectors.data ?? []).map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                <span className="truncate">{s.nome}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="text-xs text-muted-foreground uppercase">{s.lingua}</span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">
                    {s.linea_prodotto}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Registro consensi" className="lg:col-span-2">
          <Link href="/liste" className="flex items-center gap-3 font-medium underline-offset-4 hover:underline">
            <FileCheck2 className="size-5 shrink-0" />
            Vai al registro consensi in Liste e DEM
          </Link>
        </SectionCard>
      </div>
    </>
  );
}
