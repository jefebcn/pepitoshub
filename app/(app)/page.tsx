import {
  Activity,
  CalendarCheck,
  MessageSquareReply,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { SectionCard } from "@/components/section-card";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { UsageMeter } from "@/components/usage-meter";
import { GOOGLE_FREE_SEARCHES_PER_MONTH } from "@/lib/constants";
import { getCurrentUser } from "@/lib/data/session";
import { countSearchesThisMonth, getHomeStats } from "@/lib/data/stats";
import { formatNumber, formatToday } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const [user, stats, searches, lists] = await Promise.all([
    getCurrentUser(),
    getHomeStats(),
    countSearchesThisMonth(),
    supabase.from("lists").select("id, nome, iscritti").order("nome", { ascending: false }),
  ]);

  return (
    <>
      <PageHeader
        title={`Ciao ${user.nome}`}
        description={formatToday()}
        actions={
          <Button asChild>
            <Link href="/ricerca">
              <Search /> Nuova ricerca
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard label="Nuovi questa settimana" value={stats.nuovi} icon={Sparkles} />
        <StatCard label="Da contattare" value={stats.daContattare} icon={CalendarCheck} highlight />
        <StatCard label="Risposte" value={stats.risposte} icon={MessageSquareReply} />
        <StatCard label="Consensi attivi" value={stats.consensi} icon={ShieldCheck} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <SectionCard
          title="Da contattare oggi"
          description="Un'email alla volta, dalla scheda del contatto."
          className="lg:col-span-2"
        >
          <EmptyState
            icon={CalendarCheck}
            title="Coda vuota"
            className="border-0 py-8"
            action={
              <Button variant="outline" asChild>
                <Link href="/ricerca">Trova i primi contatti</Link>
              </Button>
            }
          >
            Quando importi attività dalla Ricerca e le segni «da contattare»,
            compaiono qui con un&apos;azione rapida per riga.
          </EmptyState>
        </SectionCard>

        <div className="space-y-4">
          <SectionCard title="Ricerche Google" description="Questo mese">
            <UsageMeter used={searches} total={GOOGLE_FREE_SEARCHES_PER_MONTH} />
          </SectionCard>

          <SectionCard
            title="Liste Brevo"
            action={
              <Link href="/liste" className="text-sm font-medium underline underline-offset-4">
                Apri
              </Link>
            }
          >
            <ul className="divide-y divide-border-subtle">
              {(lists.data ?? []).map((l) => (
                <li key={l.id} className="flex items-center justify-between py-2 first:pt-0 last:pb-0">
                  <span>{l.nome}</span>
                  <span className="font-semibold tabular-nums">
                    {formatNumber(l.iscritti)} iscritti
                  </span>
                </li>
              ))}
              {!lists.data?.length && (
                <li className="text-muted-foreground">Nessuna lista configurata.</li>
              )}
            </ul>
          </SectionCard>
        </div>

        <SectionCard title="Ultime attività" className="lg:col-span-3">
          <EmptyState icon={Activity} title="Ancora nessuna attività" className="border-0 py-8">
            Email inviate, risposte, cambi di stato e consensi di tutto il team
            appariranno qui.
          </EmptyState>
        </SectionCard>
      </div>
    </>
  );
}
