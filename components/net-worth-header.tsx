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
  const negative = net < 0;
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
        className={`block whitespace-nowrap font-semibold leading-none ${
          negative ? "text-danger glow-danger" : "text-accent glow-accent"
        }`}
        style={{
          fontSize: "clamp(2.25rem, 11vw, 4.25rem)",
          letterSpacing: "-0.04em",
        }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: fast, delay: 0.2, ease }}
        className="mt-4 flex items-center justify-center gap-2 text-[13px] tabular"
      >
        <span className="text-fg-primary">+{formatEur(assets)}</span>
        <span className="text-fg-tertiary">assets</span>
        <span className="text-fg-tertiary">·</span>
        <span className="text-danger">−{formatEur(liabilities)}</span>
        <span className="text-fg-tertiary">loans</span>
      </motion.div>
    </motion.header>
  );
}
