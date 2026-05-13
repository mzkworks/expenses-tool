"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { BackspaceIcon } from "./icons";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"];

export function PinPad({
  onSubmit,
}: {
  onSubmit: (pin: string) => Promise<"ok" | "bad">;
}) {
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "bad">("idle");
  const [shake, setShake] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (pin.length !== 4 || status === "checking") return;
    let cancelled = false;
    setStatus("checking");
    (async () => {
      let res: "ok" | "bad" = "bad";
      try {
        res = await onSubmit(pin);
      } catch (err) {
        console.error("PIN submit threw", err);
      }
      if (cancelled) return;
      if (res === "bad") {
        setStatus("bad");
        setShake((s) => s + 1);
        setTimeout(() => {
          if (!cancelled) {
            setPin("");
            setStatus("idle");
          }
        }, 500);
      }
      // on "ok" the page navigates; nothing to reset
    })();
    return () => {
      cancelled = true;
    };
  }, [pin, status, onSubmit]);

  function press(key: string) {
    if (status === "checking") return;
    if (key === "back") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    if (!key) return;
    setPin((p) => (p.length < 4 ? p + key : p));
  }

  return (
    <div className="flex flex-col items-center gap-10">
      <motion.div
        key={shake}
        animate={
          status === "bad" && !reduce
            ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.45, ease: "easeInOut" }}
        className="flex items-center gap-4"
      >
        {Array.from({ length: 4 }).map((_, i) => {
          const filled = i < pin.length;
          const bad = status === "bad";
          return (
            <motion.div
              key={i}
              animate={{
                scale: filled ? 1 : 0.85,
                backgroundColor: filled
                  ? bad
                    ? "var(--danger)"
                    : "var(--fg-primary)"
                  : "transparent",
              }}
              transition={{ type: "spring", stiffness: 500, damping: 26 }}
              className="h-4 w-4 rounded-full border border-hairline"
              style={{ borderColor: bad ? "var(--danger)" : undefined }}
            />
          );
        })}
      </motion.div>

      <div className="grid grid-cols-3 gap-5">
        {KEYS.map((key, i) => {
          if (!key) return <div key={i} />;
          const isBack = key === "back";
          return (
            <motion.button
              key={i}
              type="button"
              whileTap={{ scale: 0.92, backgroundColor: "var(--surface-2)" }}
              transition={{ type: "spring", stiffness: 500, damping: 28 }}
              onClick={() => press(key)}
              className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-surface1 text-[28px] font-medium text-fg-primary"
              aria-label={isBack ? "Delete" : `Digit ${key}`}
            >
              {isBack ? <BackspaceIcon /> : key}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {status === "bad" && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-[14px] text-danger"
          >
            Wrong PIN
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
