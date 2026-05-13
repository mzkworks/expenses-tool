"use client";
import { motion } from "framer-motion";
import {
  type Entry,
  type Rates,
  effectiveAmount,
  entryEurValue,
  isLiability,
} from "@/lib/state";
import { formatEur, formatNative, relativeTime } from "@/lib/format";
import { cn } from "@/lib/cn";

export function EntryRow({
  entry,
  rates,
  onClick,
  index,
}: {
  entry: Entry;
  rates: Rates;
  onClick: () => void;
  index: number;
}) {
  const liability = isLiability(entry.kind);
  const eur = entryEurValue(entry, rates);
  const shown = effectiveAmount(entry);
  const showConversion = entry.currency !== "EUR";
  const hasMonthly =
    entry.kind === "bank_loan" && (entry.monthlyPayment ?? 0) > 0;
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay: 0.03 * index, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.985 }}
      className="flex w-full items-center justify-between gap-3 rounded-row px-4 py-3 text-left active:bg-surface2"
    >
      <div className="min-w-0 flex-1">
        <div className="truncate text-[17px] font-medium text-fg-primary">
          {entry.name || "Untitled"}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-fg-tertiary">
          <span className="truncate">
            {relativeTime(entry.updatedAt)}
            {entry.note ? ` · ${entry.note}` : ""}
          </span>
          {hasMonthly && (
            <span className="tabular shrink-0 rounded-full bg-surface1 px-2 py-0.5 text-[11px] text-fg-secondary">
              −{formatNative(entry.monthlyPayment!, entry.currency)}/mo
            </span>
          )}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div
          className={cn(
            "tabular text-[17px] font-medium",
            liability ? "text-danger" : "text-fg-primary",
          )}
        >
          {formatNative(shown, entry.currency)}
        </div>
        {showConversion && (
          <div className="tabular mt-0.5 text-[13px] text-fg-tertiary">
            ≈ {formatEur(eur)}
          </div>
        )}
      </div>
    </motion.button>
  );
}
