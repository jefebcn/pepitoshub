import Link from "next/link";

import { Logo } from "@/components/logo";

/** Barra in alto da telefono, scura come il menu laterale. */
export function MobileTopBar() {
  return (
    <header className="pt-safe sticky top-0 z-20 bg-sidebar text-sidebar-foreground md:hidden">
      <div className="flex h-14 items-center px-4">
        <Link href="/" aria-label="Home">
          <Logo className="[&>span:first-child]:size-8" />
        </Link>
      </div>
    </header>
  );
}
