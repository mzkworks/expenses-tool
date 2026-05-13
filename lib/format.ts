import { getCurrency } from "./currencies";

const eurFormatter = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const eurCompactFormatter = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatEur(value: number, compact = false): string {
  if (!Number.isFinite(value)) return "—";
  return (compact ? eurCompactFormatter : eurFormatter).format(value);
}

export function formatNative(amount: number, code: string): string {
  const def = getCurrency(code);
  const decimals = def?.decimals ?? 2;
  // Trim trailing zeros after the decimal but keep at least 0
  const maxFrac = Math.min(decimals, 8);
  const formatted = new Intl.NumberFormat("en-IE", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFrac,
  }).format(amount);
  if (def?.type === "fiat") {
    // Currency symbol before for major fiats handled by Intl elsewhere; keep simple here.
    return `${formatted} ${code}`;
  }
  return `${formatted} ${code}`;
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then) || then <= 0) return "never";
  const diff = Date.now() - then;
  const s = Math.max(0, Math.floor(diff / 1000));
  if (s < 45) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo ago`;
  const y = Math.floor(mo / 12);
  return `${y}y ago`;
}
