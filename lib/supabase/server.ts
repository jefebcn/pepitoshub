import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { supabasePublishableKey, supabaseUrl } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";

/**
 * Client Supabase per Server Components, Server Actions e Route Handlers.
 * Va creato a ogni richiesta: non salvarlo in una variabile globale.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Chiamato da un Server Component: i cookie non si possono scrivere
          // qui. Ci pensa proxy.ts a rinnovare la sessione a ogni richiesta.
        }
      },
    },
  });
}
