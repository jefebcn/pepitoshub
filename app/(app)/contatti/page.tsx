import { Download, Search, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { StatusChip } from "@/components/status-chip";
import { Button } from "@/components/ui/button";
import { LEAD_PERCORSO } from "@/lib/constants";

export const metadata: Metadata = { title: "Contatti" };

const FILTRI = ["Settore", "Paese", "Stato", "Consenso"];

export default function ContattiPage() {
  return (
    <>
      <PageHeader
        title="Contatti"
        description="Tutte le attività trovate, con il loro stato e i consensi."
        actions={
          <Button variant="outline" disabled title="Disponibile dallo Sprint 1">
            <Download /> Esporta CSV
          </Button>
        }
      />

      {/* Anteprima della barra filtri: su mobile i chip scorrono in orizzontale. */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative md:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            disabled
            placeholder="Cerca per nome, città, email…"
            aria-label="Cerca contatti"
            className="h-11 w-full rounded-lg border border-input bg-card pr-3 pl-9 text-base disabled:opacity-60 md:h-9 md:text-sm"
          />
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:px-0">
          {FILTRI.map((f) => (
            <span
              key={f}
              className="inline-flex h-10 shrink-0 items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-muted-foreground md:h-8"
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      <EmptyState
        icon={Users}
        title="Nessun contatto ancora"
        sprint={1}
        action={
          <Button asChild>
            <Link href="/ricerca">
              <Search /> Cerca attività su Google
            </Link>
          </Button>
        }
      >
        I contatti arrivano dalla Ricerca. Qui potrai filtrarli, selezionarne
        più di uno per cambiare stato ed esportarli in CSV.
      </EmptyState>

      <SectionCard
        title="Percorso di un contatto"
        description="Gli stati che ogni attività attraversa nell'Hub."
        className="mt-6"
      >
        <ol className="flex flex-wrap items-center gap-2">
          {LEAD_PERCORSO.map((s) => (
            <li key={s}>
              <StatusChip stato={s} />
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted-foreground">
          Un contatto passa a «Consenso dato» o «In lista» solo con un consenso
          registrato: lo impone anche il database.
        </p>
      </SectionCard>
    </>
  );
}
