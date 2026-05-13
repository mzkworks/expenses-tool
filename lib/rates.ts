import { FIATS, CRYPTOS } from "./currencies";
import { EMPTY_RATES, type Rates } from "./state";
import { readRates, writeRates } from "./blob";

// Rates are slow-moving relative to how often this app is opened; refresh at
// most every 6 hours. The "Rates updated Nm ago" footer is tappable for a
// manual refresh when the user wants live numbers.
const TTL_MS = 6 * 60 * 60 * 1000;

const FIAT_CODES = FIATS.map((c) => c.code).filter((c) => c !== "EUR");
const CRYPTO_IDS = CRYPTOS.map((c) => c.coingeckoId!).filter(Boolean);
const COINGECKO_ID_TO_CODE: Record<string, string> = Object.fromEntries(
  CRYPTOS.map((c) => [c.coingeckoId!, c.code]),
);

type FrankfurterResp = { rates: Record<string, number> };
type CoinGeckoResp = Record<string, { eur: number }>;

async function fetchFiat(): Promise<Record<string, number>> {
  const url = `https://api.frankfurter.app/latest?from=EUR&to=${FIAT_CODES.join(",")}`;
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`frankfurter ${r.status}`);
  const data = (await r.json()) as FrankfurterResp;
  const out: Record<string, number> = { EUR: 1 };
  for (const [code, rate] of Object.entries(data.rates ?? {})) {
    if (rate > 0) out[code] = 1 / rate;
  }
  return out;
}

async function fetchCrypto(): Promise<Record<string, number>> {
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${CRYPTO_IDS.join(",")}&vs_currencies=eur`;
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(`coingecko ${r.status}`);
  const data = (await r.json()) as CoinGeckoResp;
  const out: Record<string, number> = {};
  for (const [id, val] of Object.entries(data)) {
    const code = COINGECKO_ID_TO_CODE[id];
    if (code && val?.eur > 0) out[code] = val.eur;
  }
  return out;
}

export type RatesResult = { rates: Rates; stale: boolean };

export async function getRates(force = false): Promise<RatesResult> {
  const cached = await readRates();
  const age = Date.now() - new Date(cached.fetchedAt).getTime();
  const fresh = age < TTL_MS && Object.keys(cached.eurPer).length > 1;
  if (fresh && !force) return { rates: cached, stale: false };

  try {
    const [fiat, crypto] = await Promise.all([fetchFiat(), fetchCrypto()]);
    const next: Rates = {
      eurPer: { ...fiat, ...crypto },
      fetchedAt: new Date().toISOString(),
    };
    await writeRates(next);
    return { rates: next, stale: false };
  } catch {
    // Network failure: serve whatever we have, mark stale.
    if (Object.keys(cached.eurPer).length > 1) {
      return { rates: cached, stale: true };
    }
    return { rates: EMPTY_RATES, stale: true };
  }
}
