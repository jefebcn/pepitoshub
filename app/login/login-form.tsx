"use client";

import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

type Step = "email" | "code";

/**
 * Accesso con magic link + codice. Il codice serve soprattutto alla PWA su
 * iPhone: il link dell'email si apre in Safari, che non condivide la
 * sessione con l'app installata; il codice invece si incolla nell'app.
 */
export function LoginForm({ next, linkError }: { next: string; linkError: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const supabase = createClient();
    const redirectTo = new URL("/auth/confirm", window.location.origin);
    redirectTo.searchParams.set("next", next);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: redirectTo.toString(),
        // Accesso solo su invito: nessun nuovo utente da qui.
        shouldCreateUser: false,
      },
    });
    setPending(false);
    if (error) {
      toast.error(
        error.status === 429
          ? "Troppe richieste: riprova tra un minuto."
          : "Impossibile inviare l'email. Controlla l'indirizzo o chiedi un invito.",
      );
      return;
    }
    setStep("code");
    toast.success("Email inviata");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    if (error) {
      setPending(false);
      toast.error("Codice non valido o scaduto.");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  if (step === "code") {
    return (
      <form onSubmit={verifyCode} className="mt-6 space-y-4">
        <div className="rounded-xl border border-border bg-card p-4 text-base md:text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Mail className="size-4" /> Controlla la posta
          </p>
          <p className="mt-1 text-muted-foreground">
            Abbiamo scritto a <strong className="text-foreground">{email}</strong>.
            Tocca il link oppure inserisci qui il codice.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="code">Codice</Label>
          <Input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6,10}"
            maxLength={10}
            required
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="text-center text-lg tracking-[0.4em]"
            placeholder="••••••"
          />
        </div>
        <Button type="submit" className="w-full" disabled={pending || code.length < 6}>
          {pending && <Loader2 className="animate-spin" />}
          Entra
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          onClick={() => {
            setStep("email");
            setCode("");
          }}
        >
          <ArrowLeft /> Cambia email
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={sendLink} className="mt-6 space-y-4">
      {linkError && (
        <p role="alert" className="rounded-lg bg-(--chip-non-interessato-bg) px-3 py-2 text-base text-(--chip-non-interessato-fg) md:text-sm">
          Il link non è valido o è scaduto. Chiedine uno nuovo.
        </p>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@pepitoseyewear.com"
        />
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending && <Loader2 className="animate-spin" />}
        Inviami il link
      </Button>
    </form>
  );
}
