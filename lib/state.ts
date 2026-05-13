export type EntryKind =
  | "crypto"
  | "bank"
  | "cash"
  | "bank_loan"
  | "friend_loan";

export const ENTRY_KINDS: EntryKind[] = [
  "crypto",
  "bank",
  "cash",
  "bank_loan",
  "friend_loan",
];

export const KIND_LABELS: Record<EntryKind, string> = {
  crypto: "Crypto",
  bank: "Bank",
  cash: "Cash",
  bank_loan: "Bank loan",
  friend_loan: "Friend loans",
};

export const ASSET_KINDS: EntryKind[] = ["crypto", "bank", "cash"];
export const LIABILITY_KINDS: EntryKind[] = ["bank_loan", "friend_loan"];

export function isLiability(kind: EntryKind): boolean {
  return LIABILITY_KINDS.includes(kind);
}

export type Entry = {
  id: string;
  kind: EntryKind;
  name: string;
  amount: number;
  currency: string;
  note?: string;
  updatedAt: string;
  /** Bank loan only: amount auto-deducted each month on `paymentDay`. */
  monthlyPayment?: number;
  /** Day of month a payment is applied (1–28). Defaults to 5. */
  paymentDay?: number;
};

export const DEFAULT_PAYMENT_DAY = 5;

/**
 * Count how many `paymentDay`-of-month dates have occurred strictly between
 * `fromIso` and now. Used to derive the current loan balance from the
 * last-known balance.
 */
export function paymentsSince(fromIso: string, paymentDay: number): number {
  const from = new Date(fromIso);
  if (Number.isNaN(from.getTime())) return 0;
  const now = new Date();
  if (now <= from) return 0;
  let y = from.getFullYear();
  let m = from.getMonth();
  // First candidate is this month's paymentDay if it hasn't happened yet;
  // otherwise next month.
  if (from.getDate() >= paymentDay) {
    m += 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
  }
  let count = 0;
  for (let i = 0; i < 600; i++) {
    const candidate = new Date(y, m, paymentDay);
    if (candidate > now) break;
    count++;
    m += 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
  }
  return count;
}

/** Native-currency balance after auto-deductions (bank loans only). */
export function effectiveAmount(entry: Entry): number {
  if (entry.kind !== "bank_loan") return entry.amount;
  const monthly = entry.monthlyPayment ?? 0;
  if (monthly <= 0) return entry.amount;
  const day = entry.paymentDay ?? DEFAULT_PAYMENT_DAY;
  const paid = paymentsSince(entry.updatedAt, day);
  return Math.max(0, entry.amount - paid * monthly);
}

export type State = {
  entries: Entry[];
  updatedAt: string;
};

export const EMPTY_STATE: State = {
  entries: [],
  updatedAt: new Date(0).toISOString(),
};

export type Rates = {
  eurPer: Record<string, number>;
  fetchedAt: string;
};

export const EMPTY_RATES: Rates = {
  eurPer: { EUR: 1 },
  fetchedAt: new Date(0).toISOString(),
};

export function entryEurValue(entry: Entry, rates: Rates): number {
  const rate = rates.eurPer[entry.currency];
  if (!rate || !Number.isFinite(rate)) return 0;
  return effectiveAmount(entry) * rate;
}

export function totals(state: State, rates: Rates) {
  let assets = 0;
  let liabilities = 0;
  const byKind: Record<EntryKind, number> = {
    crypto: 0,
    bank: 0,
    cash: 0,
    bank_loan: 0,
    friend_loan: 0,
  };
  for (const e of state.entries) {
    const eur = entryEurValue(e, rates);
    byKind[e.kind] += eur;
    if (isLiability(e.kind)) liabilities += eur;
    else assets += eur;
  }
  return { assets, liabilities, net: assets - liabilities, byKind };
}
