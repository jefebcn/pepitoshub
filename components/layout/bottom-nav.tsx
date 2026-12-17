"use client";

import { ChevronRight, Ellipsis } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

import { MOBILE_PRIMARY, NAV_ITEMS, isActive } from "./nav";
import { SignOutButton } from "./sign-out-button";
import type { ShellUser } from "./types";

const primary = NAV_ITEMS.filter((i) => MOBILE_PRIMARY.includes(i.href));
const secondary = NAV_ITEMS.filter((i) => !MOBILE_PRIMARY.includes(i.href));

/** Barra in basso da telefono: Home, Contatti, Ricerca, Altro. */
export function BottomNav({
  user,
  daContattare,
}: {
  user: ShellUser;
  daContattare: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const altroActive = secondary.some((i) => isActive(pathname, i.href));

  return (
    <>
      <nav
        aria-label="Sezioni"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur md:hidden"
      >
        <ul className="grid grid-cols-4">
          {primary.map((item) => {
            const active = isActive(pathname, item.href);
            const count = item.badge === "daContattare" ? daContattare : 0;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground",
                    active && "text-foreground",
                  )}
                >
                  <span className="relative">
                    <span
                      className={cn(
                        "flex h-8 w-14 items-center justify-center rounded-full transition-colors",
                        active && "bg-pepitos-yellow text-pepitos-black",
                      )}
                    >
                      <item.icon className="size-5" />
                    </span>
                    {count > 0 && (
                      <span className="absolute -top-1 right-1 min-w-5 rounded-full bg-pepitos-black px-1 text-center text-[11px] leading-5 font-bold text-pepitos-yellow ring-2 ring-card dark:bg-pepitos-yellow dark:text-pepitos-black">
                        {count > 99 ? "99+" : count}
                      </span>
                    )}
                  </span>
                  {item.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              className={cn(
                "flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground",
                altroActive && "text-foreground",
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-14 items-center justify-center rounded-full",
                  altroActive && "bg-pepitos-yellow text-pepitos-black",
                )}
              >
                <Ellipsis className="size-5" />
              </span>
              Altro
            </button>
          </li>
        </ul>
      </nav>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="pb-safe rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>Altro</SheetTitle>
            <SheetDescription>
              {user.nome} · {user.ruolo === "admin" ? "Admin" : "Operatore"}
            </SheetDescription>
          </SheetHeader>
          <ul className="space-y-1 px-4">
            {secondary.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center gap-3 rounded-lg px-3 text-base font-medium hover:bg-muted"
                >
                  <item.icon className="size-5 text-muted-foreground" />
                  <span className="flex-1">{item.label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="space-y-3 px-4 pt-2 pb-4">
            <ThemeToggle className="w-full" />
            <SignOutButton className="h-12 w-full justify-center rounded-lg border border-border text-base font-medium">
              Esci
            </SignOutButton>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
