import { Download, ExternalLink, FileCheck2, RefreshCw, Store, UserRound } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatNumber } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Liste e DEM" };

const INFO: Record<string, { icon: typeof Store; origine: string }> = {
  Rivenditori: {
    icon: Store,
    origine: "Negozi che hanno dato il consenso dal modulo «Diventa Rivenditore».",
  },
  Privati: {
    icon: UserRound,
    origine: "Persone che hanno dato il consenso a ricevere le DEM Pepitos.",
  },
};

export default async function ListePage() {
  const supabase = await createClient();
  const { data: lists } = await supabase
    .from("lists")
    .select("id, nome, iscritti, ultima_sync, brevo_list_id")
    .order("nome", { ascending: false });

  return (
    <>
      <PageHeader
        title="Liste e DEM"
        description="L'Hub decide chi entra in quale lista. Le DEM si disegnano e si inviano in Brevo."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {(lists ?? []).map((l) => {
          const info = INFO[l.nome] ?? { icon: Store, origine: "" };
          return (
            <section key={l.id} className="rounded-xl border border-border bg-card p-4 md:p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-pepitos-yellow text-pepitos-black">
                  <info.icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold">{l.nome}</h2>
                  <p className="text-sm text-muted-foreground">{info.origine}</p>
                </div>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-muted px-3 py-2.5">
                  <dt className="text-sm text-muted-foreground">Iscritti</dt>
                  <dd className="text-2xl font-bold tabular-nums">{formatNumber(l.iscritti)}</dd>
                </div>
                <div className="rounded-lg bg-muted px-3 py-2.5">
                  <dt className="text-sm text-muted-foreground">Ultima sincronizzazione</dt>
                  <dd className="mt-1 font-semibold">{formatDateTime(l.ultima_sync)}</dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Button disabled title="Disponibile dallo Sprint 4" className="sm:flex-1">
                  <RefreshCw /> Sincronizza ora
                </Button>
                <Button variant="outline" asChild className="sm:flex-1">
                  <a href="https://app.brevo.com/camp/lists/email" target="_blank" rel="noreferrer">
                    <ExternalLink /> Apri campagne in Brevo
                  </a>
                </Button>
              </div>
              {!l.brevo_list_id && (
                <p className="mt-3 text-sm text-muted-foreground">
                  Lista Brevo non ancora collegata.
                </p>
              )}
            </section>
          );
        })}
      </div>

      <SectionCard
        title="Registro consensi"
        description="Canale, data, fonte e prova di ogni consenso. Anche le revoche."
        className="mt-6"
        action={
          <Button variant="outline" size="sm" disabled title="Disponibile dallo Sprint 4">
            <Download /> Esporta
          </Button>
        }
      >
        <EmptyState icon={FileCheck2} title="Nessun consenso registrato" sprint={4} className="border-0 py-8">
          Senza consenso un contatto non entra nelle liste Brevo e il pulsante
          WhatsApp resta disattivato.
        </EmptyState>
      </SectionCard>
    </>
  );
}
