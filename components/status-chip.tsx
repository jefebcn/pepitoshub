import { LEAD_STATI, type ChipTone } from "@/lib/constants";
import type { LeadStato } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

const TONE_CLASS: Record<ChipTone, string> = {
  nuovo: "bg-(--chip-nuovo-bg) text-(--chip-nuovo-fg)",
  contattato: "bg-(--chip-contattato-bg) text-(--chip-contattato-fg)",
  interessato: "bg-(--chip-interessato-bg) text-(--chip-interessato-fg)",
  consenso: "bg-(--chip-consenso-bg) text-(--chip-consenso-fg)",
  "non-interessato": "bg-(--chip-non-interessato-bg) text-(--chip-non-interessato-fg)",
  rivenditore: "bg-(--chip-rivenditore-bg) text-(--chip-rivenditore-fg)",
};

export function StatusChip({
  stato,
  className,
}: {
  stato: LeadStato;
  className?: string;
}) {
  const { label, tone } = LEAD_STATI[stato];
  return <span className={cn("chip", TONE_CLASS[tone], className)}>{label}</span>;
}
