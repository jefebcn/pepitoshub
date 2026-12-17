import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

/** Inizio della settimana corrente (lunedì 00:00, ora del server). */
function startOfWeek() {
  const d = new Date();
  const day = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d.toISOString();
}

function startOfMonth() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString();
}

/** Conteggio «da contattare»: badge del menu Contatti. */
export const countDaContattare = cache(async () => {
  const supabase = await createClient();
  const { count } = await supabase
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("stato", "da_contattare");
  return count ?? 0;
});

/** Ricerche Google fatte nel mese corrente. */
export const countSearchesThisMonth = cache(async () => {
  const supabase = await createClient();
  const { count } = await supabase
    .from("searches")
    .select("id", { count: "exact", head: true })
    .gte("created_at", startOfMonth());
  return count ?? 0;
});

/** I quattro numeri della Home. Se una query fallisce mostra 0. */
export async function getHomeStats() {
  const supabase = await createClient();
  const settimana = startOfWeek();

  const [nuovi, daContattare, risposte, consensi] = await Promise.all([
    supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .gte("created_at", settimana),
    countDaContattare(),
    supabase
      .from("lead_events")
      .select("id", { count: "exact", head: true })
      .eq("tipo", "risposta")
      .gte("created_at", settimana),
    supabase
      .from("consents")
      .select("id", { count: "exact", head: true })
      .is("revoked_at", null),
  ]);

  return {
    nuovi: nuovi.count ?? 0,
    daContattare,
    risposte: risposte.count ?? 0,
    consensi: consensi.count ?? 0,
  };
}
