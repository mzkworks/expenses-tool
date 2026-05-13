export type CurrencyType = "fiat" | "crypto";

export type CurrencyDef = {
  code: string;
  name: string;
  type: CurrencyType;
  coingeckoId?: string;
  decimals: number;
};

export const FIATS: CurrencyDef[] = [
  { code: "EUR", name: "Euro", type: "fiat", decimals: 2 },
  { code: "USD", name: "US Dollar", type: "fiat", decimals: 2 },
  { code: "GBP", name: "British Pound", type: "fiat", decimals: 2 },
  { code: "CHF", name: "Swiss Franc", type: "fiat", decimals: 2 },
  { code: "BGN", name: "Bulgarian Lev", type: "fiat", decimals: 2 },
  { code: "RON", name: "Romanian Leu", type: "fiat", decimals: 2 },
  { code: "PLN", name: "Polish Złoty", type: "fiat", decimals: 2 },
  { code: "CZK", name: "Czech Koruna", type: "fiat", decimals: 2 },
  { code: "SEK", name: "Swedish Krona", type: "fiat", decimals: 2 },
  { code: "NOK", name: "Norwegian Krone", type: "fiat", decimals: 2 },
  { code: "DKK", name: "Danish Krone", type: "fiat", decimals: 2 },
  { code: "JPY", name: "Japanese Yen", type: "fiat", decimals: 0 },
  { code: "CAD", name: "Canadian Dollar", type: "fiat", decimals: 2 },
  { code: "AUD", name: "Australian Dollar", type: "fiat", decimals: 2 },
];

export const CRYPTOS: CurrencyDef[] = [
  { code: "BTC", name: "Bitcoin", type: "crypto", coingeckoId: "bitcoin", decimals: 8 },
  { code: "ETH", name: "Ethereum", type: "crypto", coingeckoId: "ethereum", decimals: 6 },
  { code: "USDT", name: "Tether", type: "crypto", coingeckoId: "tether", decimals: 2 },
  { code: "USDC", name: "USD Coin", type: "crypto", coingeckoId: "usd-coin", decimals: 2 },
  { code: "SOL", name: "Solana", type: "crypto", coingeckoId: "solana", decimals: 4 },
  { code: "BNB", name: "BNB", type: "crypto", coingeckoId: "binancecoin", decimals: 4 },
  { code: "XRP", name: "XRP", type: "crypto", coingeckoId: "ripple", decimals: 4 },
  { code: "ADA", name: "Cardano", type: "crypto", coingeckoId: "cardano", decimals: 4 },
  { code: "DOGE", name: "Dogecoin", type: "crypto", coingeckoId: "dogecoin", decimals: 2 },
  { code: "DOT", name: "Polkadot", type: "crypto", coingeckoId: "polkadot", decimals: 4 },
  { code: "LTC", name: "Litecoin", type: "crypto", coingeckoId: "litecoin", decimals: 4 },
  { code: "MATIC", name: "Polygon", type: "crypto", coingeckoId: "matic-network", decimals: 4 },
];

export const ALL_CURRENCIES: CurrencyDef[] = [...FIATS, ...CRYPTOS];

export const BY_CODE: Record<string, CurrencyDef> = Object.fromEntries(
  ALL_CURRENCIES.map((c) => [c.code, c]),
);

export function getCurrency(code: string): CurrencyDef | undefined {
  return BY_CODE[code];
}
