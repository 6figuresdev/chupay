export const RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC ?? "https://api.mainnet-beta.solana.com";

// cbBTC on Solana. Check this address against Coinbase's official docs before real use.
export const CBBTC_MINT =
  process.env.NEXT_PUBLIC_CBBTC_MINT ?? "cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij";

// CoinGecko IDs used for valuation.
export const COINGECKO_IDS = { sol: "solana", btc: "coinbase-wrapped-btc" } as const;

export const REFRESH_MS = 30_000;
