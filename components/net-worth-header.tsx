"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CountUpEur } from "./count-up";
import { formatEur } from "@/lib/format";
import { ease, fast } from "@/lib/motion";

type Mode = "net" | "gross";
const STORAGE_KEY = "worth.mode";

export function NetWorthHeader({
  net,
  assets,
  liabilities,
}: {
  net: number;
  assets: number;
  liabilities: number;
}) {
  const [mode, setMode] = useState<Mode>("net");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "net" || stored === "gross") setMode(stored);
    } catch {}
  }, []);

  function toggle() {
    setMode((m) => {
      const next: Mode = m === "net" ? "gross" : "net";
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {}
      return next;
    });
  }

  const isNet = mode === "net";
  const displayed = isNet ? net : assets;
  const negative = displayed < 0;
  const colorClass = negative
    ? "text-danger glow-danger"
    : isNet
      ? "text-accent glow-accent"
      : "text-info glow-info";

  const label = isNet ? "Net worth" : "Total assets";
  const sublineKey = isNet ? "net" : "gross";

  return (
    <motion.header
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
      className="px-6 pt-2 pb-6 text-center"
    >
      <motion.button
        type="button"
        onClick={toggle}
        whileTap={{ scale: 0.98 }}
        className="w-full select-none rounded-card px-2 py-3 outline-none"
        aria-label={
          isNet
            ? "Showing net worth. Tap to show total assets without loans."
            : "Showing total assets. Tap to show net worth with loans deducted."
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`label-${mode}`}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.18, ease }}
            className="tracked-label mb-3"
          >
            {label}
          </motion.div>
        </AnimatePresence>

        <CountUpEur
          value={displayed}
          className={`block whitespace-nowrap font-semibold leading-none transition-colors duration-300 ${colorClass}`}
          style={{
            fontSize: "clamp(2.25rem, 11vw, 4.25rem)",
            letterSpacing: "-0.04em",
          }}
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`sub-${sublineKey}`}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: fast, ease }}
            className="mt-4 flex items-center justify-center gap-2 text-[13px] tabular"
          >
            {isNet ? (
              <>
                <span className="text-fg-primary">+{formatEur(assets)}</span>
                <span className="text-fg-tertiary">assets</span>
                <span className="text-fg-tertiary">·</span>
                <span className="text-danger">−{formatEur(liabilities)}</span>
                <span className="text-fg-tertiary">loans</span>
              </>
            ) : (
              <>
                <span className="text-fg-tertiary">loans not deducted</span>
                <span className="text-fg-tertiary">·</span>
                <span className="text-danger">{formatEur(liabilities)}</span>
                <span className="text-fg-tertiary">owed</span>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.button>
    </motion.header>
  );
}
