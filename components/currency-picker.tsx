"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Sheet } from "./sheet";
import { CheckIcon } from "./icons";
import { FIATS, CRYPTOS, type CurrencyDef } from "@/lib/currencies";
import { type Rates } from "@/lib/state";
import { formatEur } from "@/lib/format";
import { cn } from "@/lib/cn";

export function CurrencyPicker({
  open,
  onClose,
  selected,
  onSelect,
  rates,
}: {
  open: boolean;
  onClose: () => void;
  selected: string;
  onSelect: (code: string) => void;
  rates: Rates;
}) {
  const [tab, setTab] = useState<"fiat" | "crypto">(
    CRYPTOS.some((c) => c.code === selected) ? "crypto" : "fiat",
  );

  const list = tab === "fiat" ? FIATS : CRYPTOS;

  return (
    <Sheet open={open} onClose={onClose} title="Currency">
      <div className="mb-3 flex gap-1 rounded-full bg-surface1 p-1">
        {(["fiat", "crypto"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-full py-2 text-[14px] font-medium capitalize transition-colors",
              tab === t
                ? "bg-white/10 text-fg-primary"
                : "text-fg-secondary",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <ul className="flex flex-col">
        {list.map((c) => (
          <Row
            key={c.code}
            def={c}
            rates={rates}
            selected={c.code === selected}
            onSelect={() => {
              onSelect(c.code);
              onClose();
            }}
          />
        ))}
      </ul>
    </Sheet>
  );
}

function Row({
  def,
  rates,
  selected,
  onSelect,
}: {
  def: CurrencyDef;
  rates: Rates;
  selected: boolean;
  onSelect: () => void;
}) {
  const rate = rates.eurPer[def.code];
  const rateLabel =
    def.code === "EUR"
      ? "Base"
      : rate
        ? `1 ${def.code} ≈ ${formatEur(rate, rate >= 100)}`
        : "—";
  return (
    <motion.li whileTap={{ scale: 0.99 }}>
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full items-center justify-between gap-3 rounded-row px-2 py-3 text-left active:bg-surface2"
      >
        <div className="min-w-0">
          <div className="text-[17px] font-medium text-fg-primary">{def.code}</div>
          <div className="text-[13px] text-fg-tertiary">{def.name}</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="tabular text-[13px] text-fg-tertiary">{rateLabel}</div>
          {selected && (
            <span className="text-accent">
              <CheckIcon />
            </span>
          )}
        </div>
      </button>
    </motion.li>
  );
}
