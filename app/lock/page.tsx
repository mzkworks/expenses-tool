"use client";
import { motion } from "framer-motion";
import { PinPad } from "@/components/pin-pad";

export default function LockPage() {
  async function submit(pin: string): Promise<"ok" | "bad"> {
    try {
      const r = await fetch("/api/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
        cache: "no-store",
      });
      if (r.ok) {
        // Hard navigation guarantees the freshly-set cookie is sent on the
        // next request, avoiding any SPA-routing edge cases where the
        // dashboard immediately bounces back to /lock.
        window.location.replace("/");
        return "ok";
      }
      return "bad";
    } catch (err) {
      console.error("unlock failed", err);
      return "bad";
    }
  }

  return (
    <main className="safe-top safe-bottom flex min-h-dvh flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 text-center"
      >
        <div className="tracked-label mb-2">Worth</div>
        <div className="text-[18px] text-fg-secondary">Enter your PIN</div>
      </motion.div>
      <PinPad onSubmit={submit} />
    </main>
  );
}
