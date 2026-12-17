import { formatNumber } from "@/lib/format";

/** Barra «usate / disponibili» (es. ricerche Google del mese). */
export function UsageMeter({ used, total }: { used: number; total: number }) {
  const pct = Math.min(100, Math.round((used / total) * 100));
  return (
    <div>
      <p className="text-base md:text-sm">
        <span className="text-2xl font-bold tabular-nums">{formatNumber(used)}</span>
        <span className="text-muted-foreground"> / {formatNumber(total)} gratuite</span>
      </p>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={used}
        aria-label="Ricerche usate questo mese"
      >
        <div className="h-full rounded-full bg-pepitos-black dark:bg-pepitos-yellow" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
