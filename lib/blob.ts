import { getStore, type Store } from "@netlify/blobs";
import { EMPTY_STATE, EMPTY_RATES, type State, type Rates } from "./state";

function store(): Store {
  return getStore({ name: "tracker", consistency: "strong" });
}

export async function readState(): Promise<State> {
  try {
    const data = await store().get("state", { type: "json" });
    if (!data) return EMPTY_STATE;
    return data as State;
  } catch {
    return EMPTY_STATE;
  }
}

export async function writeState(state: State): Promise<void> {
  await store().setJSON("state", state);
}

export async function readRates(): Promise<Rates> {
  try {
    const data = await store().get("rates", { type: "json" });
    if (!data) return EMPTY_RATES;
    return data as Rates;
  } catch {
    return EMPTY_RATES;
  }
}

export async function writeRates(rates: Rates): Promise<void> {
  await store().setJSON("rates", rates);
}
