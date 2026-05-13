"use client";
import { motion } from "framer-motion";
import { PlusIcon } from "./icons";
import { type EntryKind, KIND_LABELS, isLiability } from "@/lib/state";
import { formatEur } from "@/lib/format";
import { cn } from "@/lib/cn";

export function Section({
  kind,
  subtotal,
  onAdd,
  children,
  isEmpty,
}: {
  kind: EntryKind;
  subtotal: number;
  onAdd: () => void;
  children: React.ReactNode;
  isEmpty: boolean;
}) {
  const liability = isLiability(kind);
  return (
    <section className="px-4">
      <div className="mb-2 flex items-end justify-between px-2">
        <h2 className="tracked-label">{KIND_LABELS[kind]}</h2>
        <div
          className={cn(
            "tabular text-[15px] font-semibold",
            liability ? "text-danger" : "text-fg-primary",
          )}
        >
          {formatEur(subtotal)}
        </div>
      </div>
      <div className="card overflow-hidden">
        {isEmpty ? (
          <div className="px-4 py-5 text-[15px] text-fg-tertiary">
            No entries yet — tap + to add.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.04]">{children}</div>
        )}
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onAdd}
          className={cn(
            "flex w-full items-center justify-center gap-2 px-4 py-3 text-[14px] font-medium text-fg-secondary",
            !isEmpty && "row-divider",
          )}
        >
          <PlusIcon size={16} />
          Add
        </motion.button>
      </div>
    </section>
  );
}
