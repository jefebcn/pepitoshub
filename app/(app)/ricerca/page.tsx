import { MapPinned, SearchCheck } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { UsageMeter } from "@/components/usage-meter";
import { GOOGLE_FREE_SEARCHES_PER_MONTH } from "@/lib/constants";
import { countSearchesThisMonth } from "@/lib/data/stats";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ricerca" };

export default async function RicercaPage() {
  const supabase = await createClient();
  const [used, sectors] = await Promise.all([
    countSearchesThisMonth(),
    supabase.from("sectors").select("id, nome, linea_prodotto").order("nome"),
  ]);

  return (
    <>
      <PageHeader
        title="Ricerca"
        description="Trova attività su Google Places e importa solo quelle nuove."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <EmptyState icon={MapPinned} title="Ricerca con Google Places" sprint={1}>
            Scegli settore, paese, regione o città e aggiungi parole in più.
            Vedrai il testo esatto inviato a Google e i risultati con le
            caselle da spuntare: chi è già nell&apos;Hub viene escluso da solo.
          </EmptyState>

          <SectionCard title="Settori disponibili" description="Ognuno con la sua linea Pepitos consigliata.">
            <ul className="grid gap-2 sm:grid-cols-2">
              {(sectors.data ?? []).map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle px-3 py-2.5"
                >
                  <span className="truncate">{s.nome}</span>
                  <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">
                    {s.linea_prodotto}
                  </span>
                </li>
              ))}
              {!sectors.data?.length && (
                <li className="text-muted-foreground">
                  Nessun settore: applica la migrazione iniziale (vedi README).
                </li>
              )}
            </ul>
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title="Ricerche del mese">
            <UsageMeter used={used} total={GOOGLE_FREE_SEARCHES_PER_MONTH} />
          </SectionCard>
          <SectionCard title="Ricerche recenti">
            <div className="flex items-center gap-3 text-muted-foreground">
              <SearchCheck className="size-5 shrink-0" />
              <p>Le ultime ricerche compariranno qui, pronte da ripetere.</p>
            </div>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
