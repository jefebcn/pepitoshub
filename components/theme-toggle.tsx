"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Chiaro", icon: Sun },
  { value: "dark", label: "Scuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
] as const;

const subscribe = () => () => {};

/** Selettore tema a tre opzioni (chiaro / scuro / sistema). */
export function ThemeToggle({
  className,
  tone = "default",
}: {
  className?: string;
  tone?: "default" | "sidebar";
}) {
  const { theme, setTheme } = useTheme();
  // Il tema salvato si conosce solo nel browser: evita differenze di idratazione.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const current = mounted ? theme : undefined;

  return (
    <div
      role="radiogroup"
      aria-label="Tema"
      className={cn(
        "inline-flex rounded-lg p-1",
        tone === "sidebar" ? "bg-white/8" : "bg-muted",
        className,
      )}
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const selected = current === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              "inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-sm transition-colors md:h-8",
              tone === "sidebar"
                ? "text-white/60 hover:text-white"
                : "text-muted-foreground hover:text-foreground",
              selected &&
                (tone === "sidebar"
                  ? "bg-white/12 text-white"
                  : "bg-card text-foreground shadow-sm"),
            )}
          >
            <Icon className="size-4" />
            <span className={cn(tone === "sidebar" && "sr-only")}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
