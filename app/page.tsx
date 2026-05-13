"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { NetWorthHeader } from "@/components/net-worth-header";
import { Section } from "@/components/section";
import { EntryRow } from "@/components/entry-row";
import { EntrySheet } from "@/components/entry-sheet";
import { RefreshIcon } from "@/components/icons";
import {
  type Entry,
  type EntryKind,
  type Rates,
  type State,
  ENTRY_KINDS,
  EMPTY_RATES,
  EMPTY_STATE,
  totals,
} from "@/lib/state";
import { relativeTime } from "@/lib/format";

type ServerData = { state: State; rates: Rates; ratesStale: boolean };

export default function Dashboard() {
  const router = useRouter();
  const [state, setState] = useState<State>(EMPTY_STATE);
  const [rates, setRates] = useState<Rates>(EMPTY_RATES);
  const [ratesStale, setRatesStale] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetKind, setSheetKind] = useState<EntryKind>("bank");
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);

  const handle401 = useCallback(
    (r: Response): boolean => {
      if (r.status === 401) {
        router.replace("/lock");
        return true;
      }
      return false;
    },
    [router],
  );

  const load = useCallback(async () => {
    const r = await fetch("/api/data", { cache: "no-store" });
    if (handle401(r)) return;
    if (!r.ok) return;
    const data: ServerData = await r.json();
    setState(data.state);
    setRates(data.rates);
    setRatesStale(data.ratesStale);
    setLoaded(true);
  }, [handle401]);

  useEffect(() => {
    load();
  }, [load]);

  // Refocus → reload so an idle-expired session bounces to /lock immediately.
  useEffect(() => {
    function onFocus() {
      load();
    }
    function onVisibility() {
      if (document.visibilityState === "visible") load();
    }
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [load]);

  async function persist(next: State) {
    setState(next);
    const r = await fetch("/api/data", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    handle401(r);
  }

  async function refreshRates() {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const r = await fetch("/api/rates/refresh", { method: "POST" });
      if (handle401(r)) return;
      if (r.ok) {
        const data: { rates: Rates; stale: boolean } = await r.json();
        setRates(data.rates);
        setRatesStale(data.stale);
      }
    } finally {
      setRefreshing(false);
    }
  }

  const t = useMemo(() => totals(state, rates), [state, rates]);

  const grouped = useMemo(() => {
    const map: Record<EntryKind, Entry[]> = {
      crypto: [],
      bank: [],
      cash: [],
      bank_loan: [],
      friend_loan: [],
    };
    for (const e of state.entries) map[e.kind].push(e);
    for (const k of ENTRY_KINDS) {
      map[k].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
    }
    return map;
  }, [state]);

  function openAdd(kind: EntryKind) {
    setSheetKind(kind);
    setEditingEntry(null);
    setSheetOpen(true);
  }

  function openEdit(entry: Entry) {
    setSheetKind(entry.kind);
    setEditingEntry(entry);
    setSheetOpen(true);
  }

  function handleSave(entry: Entry) {
    const existing = state.entries.findIndex((e) => e.id === entry.id);
    const entries = [...state.entries];
    if (existing >= 0) entries[existing] = entry;
    else entries.push(entry);
    void persist({ entries, updatedAt: new Date().toISOString() });
  }

  function handleDelete(id: string) {
    const entries = state.entries.filter((e) => e.id !== id);
    void persist({ entries, updatedAt: new Date().toISOString() });
  }

  return (
    <main className="safe-top safe-bottom mx-auto max-w-md">
      <NetWorthHeader
        net={t.net}
        assets={t.assets}
        liabilities={t.liabilities}
      />

      <div className="mt-2 flex flex-col gap-6">
        {ENTRY_KINDS.map((kind) => (
          <Section
            key={kind}
            kind={kind}
            subtotal={t.byKind[kind]}
            onAdd={() => openAdd(kind)}
            isEmpty={grouped[kind].length === 0}
          >
            <AnimatePresence initial={false}>
              {grouped[kind].map((e, i) => (
                <EntryRow
                  key={e.id}
                  entry={e}
                  rates={rates}
                  onClick={() => openEdit(e)}
                  index={i}
                />
              ))}
            </AnimatePresence>
          </Section>
        ))}
      </div>

      <footer className="mt-8 mb-4 flex items-center justify-center gap-2 text-[12px] text-fg-tertiary">
        {loaded && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={refreshRates}
            disabled={refreshing}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 active:bg-surface1"
          >
            <motion.span
              animate={refreshing ? { rotate: 360 } : { rotate: 0 }}
              transition={
                refreshing
                  ? { duration: 0.9, repeat: Infinity, ease: "linear" }
                  : { duration: 0.2 }
              }
            >
              <RefreshIcon />
            </motion.span>
            <span>
              Rates updated {relativeTime(rates.fetchedAt)}
              {ratesStale ? " · offline" : ""}
            </span>
          </motion.button>
        )}
      </footer>

      <EntrySheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        initialKind={sheetKind}
        entry={editingEntry}
        rates={rates}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </main>
  );
}
