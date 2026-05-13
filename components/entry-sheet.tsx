"use client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Sheet } from "./sheet";
import { CurrencyPicker } from "./currency-picker";
import { ChevronDownIcon } from "./icons";
import {
  type Entry,
  type EntryKind,
  type Rates,
  DEFAULT_PAYMENT_DAY,
  effectiveAmount,
  ENTRY_KINDS,
  KIND_LABELS,
} from "@/lib/state";
import { formatEur } from "@/lib/format";
import { cn } from "@/lib/cn";
import { nanoid } from "nanoid";

type Draft = {
  id: string;
  kind: EntryKind;
  name: string;
  amount: string;
  currency: string;
  note: string;
  monthlyPayment: string;
  paymentDay: string;
};

function entryToDraft(e: Entry): Draft {
  // When editing a loan with auto-deductions, pre-fill the *current effective*
  // balance so the user sees today's number — saving will reset the baseline.
  const shownAmount =
    e.kind === "bank_loan" && (e.monthlyPayment ?? 0) > 0
      ? effectiveAmount(e)
      : e.amount;
  return {
    id: e.id,
    kind: e.kind,
    name: e.name,
    amount: shownAmount.toString(),
    currency: e.currency,
    note: e.note ?? "",
    monthlyPayment: e.monthlyPayment ? e.monthlyPayment.toString() : "",
    paymentDay: (e.paymentDay ?? DEFAULT_PAYMENT_DAY).toString(),
  };
}

function emptyDraft(kind: EntryKind): Draft {
  return {
    id: nanoid(10),
    kind,
    name: "",
    amount: "",
    currency: kind === "crypto" ? "BTC" : "EUR",
    note: "",
    monthlyPayment: "",
    paymentDay: DEFAULT_PAYMENT_DAY.toString(),
  };
}

export function EntrySheet({
  open,
  onClose,
  initialKind,
  entry,
  rates,
  onSave,
  onDelete,
}: {
  open: boolean;
  onClose: () => void;
  initialKind: EntryKind;
  entry: Entry | null;
  rates: Rates;
  onSave: (entry: Entry) => void;
  onDelete: (id: string) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() =>
    entry ? entryToDraft(entry) : emptyDraft(initialKind),
  );
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(entry ? entryToDraft(entry) : emptyDraft(initialKind));
    }
  }, [open, entry, initialKind]);

  const numeric = useMemo(() => parseFloat(draft.amount), [draft.amount]);
  const monthly = useMemo(
    () => parseFloat(draft.monthlyPayment),
    [draft.monthlyPayment],
  );
  const paymentDayNum = useMemo(() => {
    const n = parseInt(draft.paymentDay, 10);
    if (!Number.isFinite(n)) return DEFAULT_PAYMENT_DAY;
    return Math.min(28, Math.max(1, n));
  }, [draft.paymentDay]);

  const previewEur = useMemo(() => {
    if (!Number.isFinite(numeric)) return null;
    const rate = rates.eurPer[draft.currency];
    if (!rate) return null;
    return numeric * rate;
  }, [numeric, draft.currency, rates]);

  const canSave =
    draft.name.trim().length > 0 &&
    Number.isFinite(numeric) &&
    numeric > 0 &&
    !!rates.eurPer[draft.currency];

  const showLoanFields = draft.kind === "bank_loan";

  function commit() {
    if (!canSave) return;
    const out: Entry = {
      id: draft.id,
      kind: draft.kind,
      name: draft.name.trim(),
      amount: numeric,
      currency: draft.currency,
      note: draft.note.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };
    if (showLoanFields && Number.isFinite(monthly) && monthly > 0) {
      out.monthlyPayment = monthly;
      out.paymentDay = paymentDayNum;
    }
    onSave(out);
    onClose();
  }

  return (
    <Sheet open={open} onClose={onClose} title={entry ? "Edit entry" : "New entry"}>
      <div className="flex flex-col gap-5">
        <Field label="Type">
          <div className="-mx-1 flex gap-1 overflow-x-auto pb-1">
            {ENTRY_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setDraft((d) => ({ ...d, kind: k }))}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                  draft.kind === k
                    ? "bg-white/10 text-fg-primary"
                    : "bg-surface1 text-fg-secondary",
                )}
              >
                {KIND_LABELS[k]}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Name">
          <input
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
            placeholder="e.g. Revolut, Mom's loan, BTC wallet"
            className="w-full rounded-button bg-surface1 px-4 py-3 text-[17px] text-fg-primary placeholder:text-fg-tertiary outline-none focus:bg-surface2"
          />
        </Field>

        <Field
          label={
            showLoanFields ? "Current balance" : "Amount"
          }
        >
          <div className="flex items-stretch gap-2">
            <input
              value={draft.amount}
              onChange={(e) =>
                setDraft((d) => ({ ...d, amount: sanitizeNumber(e.target.value) }))
              }
              inputMode="decimal"
              placeholder="0.00"
              className="tabular flex-1 rounded-button bg-surface1 px-4 py-3 text-[20px] font-medium text-fg-primary placeholder:text-fg-tertiary outline-none focus:bg-surface2"
            />
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setPickerOpen(true)}
              className="flex items-center gap-1.5 rounded-button bg-surface1 px-4 text-[15px] font-semibold text-fg-primary active:bg-surface2"
            >
              {draft.currency}
              <span className="text-fg-tertiary">
                <ChevronDownIcon size={14} />
              </span>
            </motion.button>
          </div>
          {draft.currency !== "EUR" && previewEur !== null && (
            <div className="tabular mt-2 px-1 text-[13px] text-fg-tertiary">
              ≈ {formatEur(previewEur)}
            </div>
          )}
        </Field>

        {showLoanFields && (
          <>
            <Field label="Monthly payment">
              <input
                value={draft.monthlyPayment}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    monthlyPayment: sanitizeNumber(e.target.value),
                  }))
                }
                inputMode="decimal"
                placeholder="0.00"
                className="tabular w-full rounded-button bg-surface1 px-4 py-3 text-[17px] text-fg-primary placeholder:text-fg-tertiary outline-none focus:bg-surface2"
              />
              <div className="mt-2 px-1 text-[12px] text-fg-tertiary">
                Deducted automatically on the {paymentDayNum}
                {ordinalSuffix(paymentDayNum)} of every month, in {draft.currency}.
              </div>
            </Field>
            <Field label="Payment day">
              <input
                value={draft.paymentDay}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    paymentDay: e.target.value.replace(/[^\d]/g, "").slice(0, 2),
                  }))
                }
                inputMode="numeric"
                placeholder="5"
                className="tabular w-20 rounded-button bg-surface1 px-4 py-3 text-[17px] text-fg-primary placeholder:text-fg-tertiary outline-none focus:bg-surface2"
              />
            </Field>
          </>
        )}

        <Field label="Note">
          <input
            value={draft.note}
            onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))}
            placeholder="Optional"
            className="w-full rounded-button bg-surface1 px-4 py-3 text-[15px] text-fg-primary placeholder:text-fg-tertiary outline-none focus:bg-surface2"
          />
        </Field>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={commit}
          disabled={!canSave}
          className={cn(
            "mt-2 rounded-button py-3.5 text-[16px] font-semibold transition-colors",
            canSave
              ? "bg-accent text-black"
              : "bg-surface1 text-fg-tertiary",
          )}
        >
          Save
        </motion.button>

        {entry && (
          <button
            type="button"
            onClick={() => {
              onDelete(entry.id);
              onClose();
            }}
            className="self-center pb-2 text-[14px] font-medium text-danger"
          >
            Delete entry
          </button>
        )}
      </div>

      <CurrencyPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selected={draft.currency}
        onSelect={(code) => setDraft((d) => ({ ...d, currency: code }))}
        rates={rates}
      />
    </Sheet>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="tracked-label mb-2 px-1">{label}</div>
      {children}
    </div>
  );
}

function sanitizeNumber(input: string): string {
  let s = input.replace(",", ".").replace(/[^\d.]/g, "");
  const firstDot = s.indexOf(".");
  if (firstDot !== -1) {
    s = s.slice(0, firstDot + 1) + s.slice(firstDot + 1).replace(/\./g, "");
  }
  return s;
}

function ordinalSuffix(n: number): string {
  const v = n % 100;
  if (v >= 11 && v <= 13) return "th";
  switch (n % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}
