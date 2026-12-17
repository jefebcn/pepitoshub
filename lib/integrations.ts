import "server-only";

import { isSupabaseConfigured } from "@/lib/env";

/**
 * Stato delle chiavi API (solo presenza, mai il valore).
 * Le chiavi segrete si leggono solo lato server.
 */
export function getIntegrationsStatus() {
  return [
    { nome: "Supabase", attiva: isSupabaseConfigured, sprint: 0 },
    { nome: "Google Places", attiva: Boolean(process.env.GOOGLE_PLACES_API_KEY), sprint: 1 },
    { nome: "Brevo", attiva: Boolean(process.env.BREVO_API_KEY), sprint: 3 },
    { nome: "WhatsApp Cloud API", attiva: Boolean(process.env.WHATSAPP_TOKEN), sprint: 4 },
  ];
}
