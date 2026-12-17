import { LogOut } from "lucide-react";

import { cn } from "@/lib/utils";

/** Esci: POST a /auth/signout (funziona anche senza JavaScript). */
export function SignOutButton({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <form action="/auth/signout" method="post">
      <button
        type="submit"
        className={cn("inline-flex items-center gap-2", className)}
        aria-label="Esci"
        title="Esci"
      >
        <LogOut className="size-4" />
        {children}
      </button>
    </form>
  );
}
