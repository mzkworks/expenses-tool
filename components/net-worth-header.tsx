"use client";
import { motion } from "framer-motion";
import { CountUpEur } from "./count-up";
import { formatEur } from "@/lib/format";
import { ease, fast } from "@/lib/motion";

export function NetWorthHeader({
  net,
  assets,
  liabilities,
}: {
  net: number;
  assets: number;
  liabilities: number;
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
      className="px-6 pt-2 pb-6 text-center"
    >
      <div className="tracked-label mb-3">Net worth</div>
      <CountUpEur
        value={net}
        className="block text-[72px] font-semibold leading-none text-accent glow-accent"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: fast, delay: 0.2, ease }}
        className="mt-4 flex items-center justify-center gap-3 text-[13px] text-fg-secondary tabular"
      >
        <span>
          <span className="text-fg-tertiary">Assets </span>
          <span className="text-fg-primary">{formatEur(assets)}</span>
        </span>
        <span className="text-fg-tertiary">·</span>
        <span>
          <span className="text-fg-tertiary">Liabilities </span>
          <span className="text-danger">{formatEur(liabilities)}</span>
        </span>
      </motion.div>
    </motion.header>
  );
}
