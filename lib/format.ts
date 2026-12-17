const numberFmt = new Intl.NumberFormat("it-IT");

export const formatNumber = (n: number) => numberFmt.format(n);

export function formatDateTime(iso: string | null) {
  if (!iso) return "Mai";
  return new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatToday() {
  const s = new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  return s.charAt(0).toUpperCase() + s.slice(1);
}
