import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/supabase/database.types";

export type CurrentUser = {
  id: string;
  email: string;
  nome: string;
  ruolo: Profile["ruolo"] | null;
};

/**
 * Utente corrente con il suo profilo. Una sola lettura per richiesta (cache).
 * Se non c'è sessione rimanda a /login (proxy.ts lo fa già: è una seconda
 * barriera).
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/login");

  const email = typeof claims.email === "string" ? claims.email : "";
  const { data: profile } = await supabase
    .from("profiles")
    .select("nome, ruolo")
    .eq("id", claims.sub)
    .maybeSingle();

  return {
    id: claims.sub,
    email,
    nome: profile?.nome || email.split("@")[0] || "Utente",
    ruolo: profile?.ruolo ?? null,
  };
});
