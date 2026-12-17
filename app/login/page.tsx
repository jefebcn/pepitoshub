import type { Metadata } from "next";

import { Logo } from "@/components/logo";
import { isSupabaseConfigured } from "@/lib/env";
import { safeNextPath } from "@/lib/safe-redirect";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Accedi" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safeNextPath(typeof params.next === "string" ? params.next : null);
  const linkError = params.error === "link";

  return (
    <div className="flex min-h-dvh flex-col bg-sidebar md:flex-row">
      <div className="flex items-center px-6 pt-[calc(env(safe-area-inset-top)+2rem)] pb-8 text-sidebar-foreground md:w-[44%] md:flex-col md:items-start md:justify-between md:p-12">
        <Logo />
        <div className="hidden md:block">
          <p className="max-w-sm text-3xl leading-tight font-bold text-white">
            Trova i negozi giusti.{" "}
            <span className="text-pepitos-yellow">Contattali uno a uno.</span>
          </p>
          <p className="mt-4 max-w-sm text-sm text-white/60">
            Strumento interno Pepitos Eyewear. Accesso solo su invito.
          </p>
        </div>
      </div>

      <main className="flex flex-1 items-start justify-center rounded-t-3xl bg-background px-5 pt-10 pb-12 md:items-center md:rounded-none md:px-12">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold tracking-tight">Accedi</h1>
          <p className="mt-1 text-base text-muted-foreground md:text-sm">
            Ti mandiamo un link e un codice via email. Niente password.
          </p>

          {!isSupabaseConfigured ? (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-border bg-card p-4 text-base md:text-sm"
            >
              <p className="font-semibold">Supabase non è ancora collegato</p>
              <p className="mt-1 break-all text-muted-foreground">
                Mancano le variabili <code>NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
                <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>. Vedi README.md.
              </p>
            </div>
          ) : (
            <LoginForm next={next} linkError={linkError} />
          )}
        </div>
      </main>
    </div>
  );
}
