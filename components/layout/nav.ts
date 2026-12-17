import {
  House,
  ListChecks,
  Mail,
  Search,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Mostra il badge «da contattare». */
  badge?: "daContattare";
};

/** Le 6 sezioni dell'Hub, nell'ordine del menu laterale. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/contatti", label: "Contatti", icon: Users, badge: "daContattare" },
  { href: "/ricerca", label: "Ricerca", icon: Search },
  { href: "/modelli", label: "Modelli email", icon: Mail },
  { href: "/liste", label: "Liste e DEM", icon: ListChecks },
  { href: "/impostazioni", label: "Impostazioni", icon: Settings },
];

/** Voci fisse della barra in basso su mobile; le altre vanno in «Altro». */
export const MOBILE_PRIMARY = ["/", "/contatti", "/ricerca"];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
