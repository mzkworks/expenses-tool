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
};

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
  return entry.amount * rate;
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
