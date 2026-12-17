import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { safeNextPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * Arrivo dal link nell'email. Gestisce i due formati di Supabase:
 * - ?token_hash=...&type=email  (consigliato: funziona anche aprendo il link
 *   su un altro browser o dispositivo; vedi README, modello email)
 * - ?code=...                   (flusso PKCE predefinito)
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  const supabase = await createClient();
  let error: string | null = "Link non valido";

  if (tokenHash && type) {
    const res = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    error = res.error?.message ?? null;
  } else if (code) {
    const res = await supabase.auth.exchangeCodeForSession(code);
    error = res.error?.message ?? null;
  }

  if (error) {
    const url = new URL("/login", origin);
    url.searchParams.set("error", "link");
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL(next, origin));
}
