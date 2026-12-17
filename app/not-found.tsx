import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-6xl font-bold">404</p>
      <p className="text-muted-foreground">Questa pagina non esiste.</p>
      <Button asChild>
        <Link href="/">Torna alla Home</Link>
      </Button>
    </main>
  );
}
