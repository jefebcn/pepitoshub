import type { LeadStato } from "@/lib/supabase/database.types";

export const APP_NAME = "Pepitos Lead Hub";

/** Ricerche Google Places gratuite al mese (Text Search). */
export const GOOGLE_FREE_SEARCHES_PER_MONTH = 5000;

/** Stile dei chip di stato: classi definite in app/globals.css. */
export type ChipTone =
  | "nuovo"
  | "contattato"
  | "interessato"
  | "consenso"
  | "non-interessato"
  | "rivenditore";

export const LEAD_STATI: Record<LeadStato, { label: string; tone: ChipTone }> = {
  trovato: { label: "Trovato", tone: "nuovo" },
  arricchito: { label: "Arricchito", tone: "nuovo" },
  da_contattare: { label: "Da contattare", tone: "nuovo" },
  contattato: { label: "Contattato", tone: "contattato" },
  interessato: { label: "Interessato", tone: "interessato" },
  non_interessato: { label: "Non interessato", tone: "non-interessato" },
  consenso_dato: { label: "Consenso dato", tone: "consenso" },
  in_lista: { label: "In lista", tone: "consenso" },
  rivenditore: { label: "Rivenditore", tone: "rivenditore" },
};

/** Ordine del percorso di un contatto. */
export const LEAD_PERCORSO: LeadStato[] = [
  "trovato",
  "arricchito",
  "da_contattare",
  "contattato",
  "interessato",
  "non_interessato",
  "consenso_dato",
  "in_lista",
  "rivenditore",
];

export const LINEE_PEPITOS = ["Sport", "Ski", "Icon", "Kids", "Vision"] as const;
