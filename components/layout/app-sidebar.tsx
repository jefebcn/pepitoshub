"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

import { NAV_ITEMS, isActive } from "./nav";
import { SignOutButton } from "./sign-out-button";
import type { ShellUser } from "./types";

/** Menu laterale scuro, solo da desktop (md e oltre). */
export function AppSidebar({
  user,
  daContattare,
}: {
  user: ShellUser;
  daContattare: number;
}) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex h-16 items-center px-5">
        <Link href="/" className="rounded-md focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none">
          <Logo />
        </Link>
      </div>

      <nav aria-label="Sezioni" className="flex-1 space-y-1 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const count = item.badge === "daContattare" ? daContattare : 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/70 transition-colors hover:bg-sidebar-accent hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
                active && "bg-sidebar-accent text-white",
              )}
            >
              {active && (
                <span
                  aria-hidden
                  className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-pepitos-yellow"
                />
              )}
              <item.icon className={cn("size-[18px]", active && "text-pepitos-yellow")} />
              <span className="flex-1">{item.label}</span>
              {count > 0 && (
                <span
                  className="min-w-6 rounded-full bg-pepitos-yellow px-1.5 text-center text-xs leading-5 font-bold text-pepitos-black"
                  aria-label={`${count} da contattare`}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-sidebar-border p-4">
        <ThemeToggle tone="sidebar" className="w-full" />
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold uppercase">
            {user.nome.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.nome}</p>
            <p className="truncate text-xs text-white/55">
              {user.ruolo === "admin" ? "Admin" : "Operatore"} · {user.email}
            </p>
          </div>
          <SignOutButton className="size-9 justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white" />
        </div>
      </div>
    </aside>
  );
}
