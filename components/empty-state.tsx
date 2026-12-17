import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

/** Stato vuoto: icona, titolo, testo breve e un'azione facoltativa. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  sprint,
  className,
}: {
  icon: LucideIcon;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  /** Sprint in cui arriva la funzione, mostrato come etichetta. */
  sprint?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center",
        className,
      )}
    >
      <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted">
        <Icon className="size-6 text-muted-foreground" />
      </span>
      {sprint !== undefined && (
        <span className="mb-3 rounded-full bg-pepitos-yellow px-2.5 py-0.5 text-xs font-bold tracking-wide text-pepitos-black uppercase">
          In arrivo · Sprint {sprint}
        </span>
      )}
      <h2 className="text-lg font-semibold">{title}</h2>
      {children && (
        <p className="mt-1.5 max-w-md text-base text-muted-foreground md:text-sm">
          {children}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
