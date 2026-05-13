"use client";
import { motion, useReducedMotion } from "framer-motion";

export function Aurora() {
  const reduce = useReducedMotion();
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        className="absolute -top-1/3 -left-1/4 h-[80vh] w-[80vh] rounded-full"
        style={{
          background:
            "radial-gradient(circle at center, rgba(124,58,237,0.30), transparent 60%)",
          filter: "blur(60px)",
        }}
        animate={
          reduce
            ? undefined
            : { x: [0, 30, -10, 0], y: [0, -20, 20, 0] }
        }
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute -bottom-1/3 -right-1/4 h-[80vh] w-[80vh] rounded-full"
        style={{
          background:
            "radial-gradient(circle at center, rgba(59,130,246,0.25), transparent 60%)",
          filter: "blur(60px)",
        }}
        animate={
          reduce
            ? undefined
            : { x: [0, -30, 10, 0], y: [0, 20, -20, 0] }
        }
        transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, transparent 40%, rgba(0,0,0,0.6) 100%)",
        }}
      />
    </div>
  );
}
