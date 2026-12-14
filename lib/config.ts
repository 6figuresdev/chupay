const DEFAULT_RPC = "https://api.mainnet-beta.solana.com";

// Falls back to the public endpoint if the env var is empty or not an http(s) URL.
const rawRpc = (process.env.NEXT_PUBLIC_SOLANA_RPC ?? "").trim().replace(/^["']|["']$/g, "");
export const RPC_URL = /^https?:\/\//.test(rawRpc) ? rawRpc : DEFAULT_RPC;

// cbBTC on Solana (8 decimals). Check this address against Coinbase's official docs before real use.
export const CBBTC_MINT =
  (process.env.NEXT_PUBLIC_CBBTC_MINT ?? "").trim() || "cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij";
export const CBBTC_DECIMALS = 8;

export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"; // 6 decimals
export const WSOL_MINT = "So11111111111111111111111111111111111111112";

// The wallet that receives the USDC. Must already hold a USDC token account.
export const MERCHANT_WALLET = (process.env.NEXT_PUBLIC_MERCHANT_WALLET ?? "").trim();

export const COINGECKO_IDS = { sol: "solana", btc: "coinbase-wrapped-btc" } as const;

export const REFRESH_MS = 30_000;
export const FEE_BUFFER_SOL = 0.01; // always left in the wallet for network fees
export const SLIPPAGE_BPS = 50;
export const QUOTE_TTL_MS = 30_000;
export const RESERVE_KEY = "chupay:btcReserve";
export const HISTORY_KEY = "chupay:history";
