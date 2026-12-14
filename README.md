# ChuPay

Two assets. One balance. Everyday spending.

Step 1: wallet connect plus a combined SOL + cbBTC balance valued with CoinGecko.

## Run it
```bash
npm install
cp .env.example .env.local   # then set a dedicated RPC URL
npm run dev
```
Open http://localhost:3000 and connect Phantom (mainnet). A wallet with SOL and a little cbBTC shows both rows.

## How it works
- `lib/useBalance.ts` reads SOL and cbBTC balances through the Solana RPC and combines them with prices.
- `app/api/prices/route.ts` fetches prices from CoinGecko on the server, so your API key stays private.
- `components/BalanceCard.tsx` shows the single spending balance.

## Next
Reserve Mode setting, checkout quote, Jupiter swap to USDC, receipt history (Supabase).
