import { Mail, Plus } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Modelli email" };

const VARIABILI = [
  ["{nome_attività}", "Nome dell'attività"],
  ["{città}", "Città del contatto"],
  ["{linea_pepitos}", "Linea consigliata per il settore"],
  ["{link_rivenditore}", "Link al modulo «Diventa Rivenditore»"],
];

export default function ModelliPage() {
  return (
    <>
      <PageHeader
        title="Modelli email"
        description="Testi del primo contatto, per settore e lingua."
        actions={
          <Button disabled title="Disponibile dallo Sprint 3">
            <Plus /> Nuovo modello
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <EmptyState icon={Mail} title="Nessun modello ancora" sprint={3} className="lg:col-span-2">
          Scrivi oggetto e testo una volta, con le variabili, e vedi
          l&apos;anteprima con la firma Pepitos. Ogni email parte singolarmente
          dalla scheda del contatto: mai invii di massa.
        </EmptyState>
        <SectionCard title="Variabili">
          <dl className="space-y-3">
            {VARIABILI.map(([v, d]) => (
              <div key={v}>
                <dt>
                  <code className="rounded bg-muted px-1.5 py-0.5 text-sm font-semibold">{v}</code>
                </dt>
                <dd className="mt-1 text-sm text-muted-foreground">{d}</dd>
              </div>
            ))}
          </dl>
        </SectionCard>
      </div>
    </>
  );
}
