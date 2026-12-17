/**
 * Tipi del database, scritti a mano sulla migrazione 20261217000000_init.sql.
 * Quando il progetto Supabase è collegato, rigenerali con:
 *   npx supabase gen types typescript --project-id <ref> > lib/supabase/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Timestamps = { created_at: string; updated_at: string };

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Partial<Row> & Pick<Row, Required>;
  Update: Partial<Row>;
  Relationships: [];
};

export type RuoloUtente = "admin" | "operatore";
export type LeadStato =
  | "trovato"
  | "arricchito"
  | "da_contattare"
  | "contattato"
  | "interessato"
  | "non_interessato"
  | "consenso_dato"
  | "in_lista"
  | "rivenditore";
export type EventoTipo =
  | "trovato"
  | "email_inviata"
  | "risposta"
  | "nota"
  | "cambio_stato"
  | "consenso";
export type ConsensoCanale = "email" | "whatsapp" | "sms";

export type Profile = {
  id: string;
  nome: string | null;
  email: string | null;
  ruolo: RuoloUtente;
} & Timestamps;

export type Sector = {
  id: string;
  nome: string;
  linea_prodotto: string;
  lingua: string;
} & Timestamps;

export type List = {
  id: string;
  nome: string;
  brevo_list_id: number | null;
  iscritti: number;
  ultima_sync: string | null;
} & Timestamps;

export type Search = {
  id: string;
  query: string;
  settore_id: string | null;
  paese: string | null;
  zona: string | null;
  risultati: number;
  importati: number;
  autore_id: string | null;
  created_at: string;
};

export type Lead = {
  id: string;
  place_id: string | null;
  nome: string;
  indirizzo: string | null;
  citta: string | null;
  paese: string | null;
  telefono: string | null;
  sito: string | null;
  email: string | null;
  instagram: string | null;
  sector_id: string | null;
  linea_prodotto: string | null;
  stato: LeadStato;
  rating: number | null;
  fonte: string;
} & Timestamps;

export type LeadEvent = {
  id: string;
  lead_id: string;
  tipo: EventoTipo;
  testo: string | null;
  autore_id: string | null;
  created_at: string;
};

export type Consent = {
  id: string;
  lead_id: string;
  canale: ConsensoCanale;
  list_id: string | null;
  granted_at: string;
  fonte: string;
  prova: string;
  revoked_at: string | null;
  revoca_fonte: string | null;
  autore_id: string | null;
  created_at: string;
};

export type EmailTemplate = {
  id: string;
  sector_id: string | null;
  lingua: string;
  oggetto: string;
  corpo: string;
} & Timestamps;

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, "id">;
      sectors: Table<Sector, "nome" | "linea_prodotto">;
      lists: Table<List, "nome">;
      searches: Table<Search, "query">;
      leads: Table<Lead, "nome">;
      lead_events: Table<LeadEvent, "lead_id" | "tipo">;
      consents: Table<Consent, "lead_id" | "canale" | "fonte" | "prova">;
      email_templates: Table<EmailTemplate, "oggetto" | "corpo">;
    };
    Views: { [_ in never]: never };
    Functions: {
      is_member: { Args: Record<string, never>; Returns: boolean };
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: {
      ruolo_utente: RuoloUtente;
      lead_stato: LeadStato;
      evento_tipo: EventoTipo;
      consenso_canale: ConsensoCanale;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
