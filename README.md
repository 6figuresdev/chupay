# ChuPay

**Two assets. One balance. Everyday spending.**

ChuPay is a Solana consumer wallet app that combines your SOL and Bitcoin-backed assets (cbBTC) into one spending balance. You shop, set your own spending rules, and the merchant is paid in USDC. You never have to sell or swap anything by hand first.

Built for the Long Tail hackathon, Consumer Apps track.

**Live app:** https://chupay.vercel.app
**Repo:** https://github.com/6figuresdev/chupay

## The idea

Most crypto holders keep several assets and have to pick one, swap it, then pay. ChuPay treats SOL and BTC as a single pool:

- One balance: your SOL and cbBTC are valued together with live CoinGecko prices.
- Reserve Mode: choose how much of your BTC to protect. Purchases only use your SOL and the BTC you left spendable.
- Smart split: each purchase is split across your spendable assets in proportion to what you hold.
- Merchant gets USDC: sellers receive a normal stablecoin payment. Jupiter handles the swaps.

## How a payment works

1. Connect a Solana wallet (Phantom or any Wallet Standard wallet).
2. ChuPay reads your SOL and cbBTC balances and prices them with CoinGecko.
3. Pick an item. ChuPay splits the price across your spendable SOL and BTC, using your Reserve Mode setting and keeping a small SOL buffer for network fees.
4. For each asset, Jupiter quotes the exact USDC amount the merchant must receive (exact-output swaps, slippage capped at 0.5%). The quote is locked for 30 seconds.
5. You approve one wallet prompt. Each swap sends USDC straight to the merchant's USDC account.
6. You get a receipt with Solscan links, and the purchase is saved in your history.

## Tech stack

- Next.js 15 (App Router), React 19, TypeScript
- Solana: `@solana/web3.js`, Wallet Adapter, `@solana/spl-token`
- Prices: CoinGecko API, called server-side so the API key never reaches the browser
- Swaps: Jupiter Swap API (quote and swap endpoints), proxied through Next.js API routes
- Settlement: USDC on Solana mainnet
- Hosting: Vercel

## Run it locally

```bash
git clone https://github.com/6figuresdev/chupay.git
cd chupay
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000, then go to `/app` and connect your wallet.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SOLANA_RPC` | Solana RPC URL. Use a dedicated provider (Helius, QuickNode). The public endpoint is rate limited. |
| `COINGECKO_API_KEY` | Optional CoinGecko demo key. Server-side only. |
| `NEXT_PUBLIC_CBBTC_MINT` | cbBTC mint address on Solana (8 decimals). Defaults to the address in `lib/config.ts`. |
| `NEXT_PUBLIC_MERCHANT_WALLET` | The wallet that receives the USDC. It must already hold a USDC token account. |
| `JUPITER_API_KEY` | Optional. Uses `api.jup.ag` if set, otherwise the free `lite-api.jup.ag` endpoint. |

## Project layout

```
app/page.tsx                 Landing page
app/app/page.tsx             Balance dashboard and Reserve Mode
app/app/checkout/page.tsx    Shop, quote, payment, receipt
app/api/prices/route.ts      CoinGecko price proxy
app/api/jup/quote|swap       Jupiter proxies
components/Checkout.tsx      Quote lock, signing, receipts
lib/split.ts                 SOL/BTC split logic
lib/useBalance.ts            Balance and valuation hook
```

## Honest limitations

This is a hackathon prototype. Please read these before trusting it with real funds.

- **Sample catalog.** The shop lists sample items and the merchant is a single wallet set by the app owner. Payments are real, but nothing ships. A production version needs real merchants or a fulfillment partner.
- **Two swaps are not atomic.** A purchase that uses both SOL and BTC sends two transactions. If one fails, the merchant is partly paid, and the receipt shows which leg failed. A single-asset purchase avoids this.
- **Reserve Mode is a client-side setting.** It shapes the quote and is stored in your browser. It is not enforced on-chain.
- **cbBTC carries issuer and bridge risk.** ChuPay supports one BTC-backed token and does not create a new bridge. Verify the token address against Coinbase's official documentation.
- **The RPC URL is public.** Any `NEXT_PUBLIC_` variable is visible in the browser. Use a free, restricted key.
- **Mainnet only, tiny amounts recommended.** Test with the cheap items first.

## Roadmap

- On-chain spending rules and receipts (Anchor program) so Reserve Mode is enforced on-chain
- Atomic multi-asset payments
- Real merchant onboarding with per-merchant wallets and product uploads
- Additional BTC-backed assets and a spending history chart powered by CoinGecko data
- Server-side RPC proxy so no key reaches the browser

## Credits

- Product photos: Unsplash and Pexels contributors (add the photographers' names here)
- Prices: CoinGecko
- Swap routing: Jupiter

## Disclaimer

ChuPay is an experimental prototype and not financial advice. Crypto assets are volatile and wrapped tokens carry additional risk.
