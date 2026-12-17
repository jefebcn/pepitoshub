import { cn } from "@/lib/utils";

/** Logo segnaposto: quadrato giallo fluo con la «P» nera. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-pepitos-yellow text-pepitos-black",
        className,
      )}
    >
      <svg viewBox="0 0 100 100" className="size-[62%]" fill="currentColor">
        <path
          fillRule="evenodd"
          d="M22 10h34c16.5 0 28 10.5 28 26s-11.5 26-28 26H40v28H22V10zm18 16v20h15c6.5 0 11-4 11-10s-4.5-10-11-10H40z"
        />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-bold tracking-[0.14em]">PEPITOS</span>
        <span className="mt-1 text-xs font-medium tracking-[0.08em] opacity-70">
          LEAD HUB
        </span>
      </span>
    </span>
  );
}
