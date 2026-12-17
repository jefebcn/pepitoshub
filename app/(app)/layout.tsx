import { ShieldAlert } from "lucide-react";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { BottomNav } from "@/components/layout/bottom-nav";
import { MobileTopBar } from "@/components/layout/mobile-top-bar";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { EmptyState } from "@/components/empty-state";
import { getCurrentUser } from "@/lib/data/session";
import { countDaContattare } from "@/lib/data/stats";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();

  // Loggato ma senza profilo: non è un membro, le regole RLS non gli mostrano
  // nulla. Succede se l'utente è stato creato prima della migrazione o se il
  // trigger non è attivo.
  if (!user.ruolo) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg items-center p-6">
        <EmptyState
          icon={ShieldAlert}
          title="Accesso non abilitato"
          action={
            <SignOutButton className="h-11 rounded-lg border border-border px-4 font-medium">
              Esci
            </SignOutButton>
          }
        >
          L&apos;account {user.email} non ha un profilo nell&apos;Hub. Chiedi a
          un admin di invitarti. Se sei l&apos;admin, controlla che la migrazione
          del database sia stata applicata (README, sezione 4).
        </EmptyState>
      </main>
    );
  }

  const daContattare = await countDaContattare();
  const shellUser = { nome: user.nome, email: user.email, ruolo: user.ruolo };

  return (
    <div className="min-h-dvh">
      <AppSidebar user={shellUser} daContattare={daContattare} />
      <MobileTopBar />
      <main className="pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-10 md:pl-64">
        <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10">
          {children}
        </div>
      </main>
      <BottomNav user={shellUser} daContattare={daContattare} />
    </div>
  );
}
