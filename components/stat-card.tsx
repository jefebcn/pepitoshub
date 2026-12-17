import type { LucideIcon } from "lucide-react";

import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  highlight,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-4 md:p-5",
        highlight && "border-transparent bg-pepitos-yellow text-pepitos-black",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          className={cn(
            "text-sm font-medium text-muted-foreground",
            highlight && "text-pepitos-black/70",
          )}
        >
          {label}
        </p>
        <Icon className={cn("size-4 shrink-0 text-muted-foreground", highlight && "text-pepitos-black")} />
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums">{formatNumber(value)}</p>
    </div>
  );
}
