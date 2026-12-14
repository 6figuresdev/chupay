"use client";
import { useCallback, useEffect, useState } from "react";
import { PublicKey, VersionedTransaction } from "@solana/web3.js";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useBalance } from "@/lib/useBalance";
import { PRODUCTS, Product } from "@/lib/products";
import { planSplit } from "@/lib/split";
import { fetchQuote, fetchSwapTx, JupQuote } from "@/lib/jupiter";
import {
  CBBTC_DECIMALS, CBBTC_MINT, FEE_BUFFER_SOL, HISTORY_KEY, MERCHANT_WALLET,
  QUOTE_TTL_MS, RESERVE_KEY, USDC_MINT, WSOL_MINT,
} from "@/lib/config";

type Leg = {
  asset: "SOL" | "cbBTC";
  decimals: number;
  usdcUnits: number;
  quote: JupQuote;
  estIn: number;
  maxIn: number;
};
type Quote = { product: Product; legs: Leg[]; createdAt: number; destination: string };
type Receipt = {
  id: string;
  product: string;
  priceUsd: number;
  at: number;
  legs: { asset: string; usdc: number; sig?: string; ok: boolean; error?: string }[];
};

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const short = (s: string) => `${s.slice(0, 4)}...${s.slice(-4)}`;

export default function Checkout() {
  const { connection } = useConnection();
  const { connected, publicKey, signTransaction, signAllTransactions } = useWallet();
  const { data, error: balanceError, refresh } = useBalance();

  const [reserve, setReserve] = useState(70);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState<"quote" | "pay" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [history, setHistory] = useState<Receipt[]>([]);

  useEffect(() => {
    try {
      const r = localStorage.getItem(RESERVE_KEY);
      if (r !== null) setReserve(Math.min(100, Math.max(0, Number(r) || 0)));
      const h = localStorage.getItem(HISTORY_KEY);
      if (h) setHistory(JSON.parse(h));
    } catch {}
  }, []);

  useEffect(() => {
    if (!quote) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [quote]);

  const remainingMs = quote ? Math.max(0, QUOTE_TTL_MS - (now - quote.createdAt)) : 0;
  const expired = !!quote && remainingMs === 0;

  const requestQuote = useCallback(
    async (product: Product) => {
      if (!data) return;
      setError(null);
      setReceipt(null);
      setQuote(null);
      setBusy("quote");
      try {
        if (!MERCHANT_WALLET) {
          throw new Error("Merchant wallet is not configured. Set NEXT_PUBLIC_MERCHANT_WALLET.");
        }
        let merchant: PublicKey;
        try {
          merchant = new PublicKey(MERCHANT_WALLET);
        } catch {
          throw new Error(
            "NEXT_PUBLIC_MERCHANT_WALLET is not a valid Solana address. Paste the real address from your wallet into .env.local and restart."
          );
        }
        const destination = getAssociatedTokenAddressSync(new PublicKey(USDC_MINT), merchant, true);
        if (!(await connection.getAccountInfo(destination))) {
          throw new Error("The merchant wallet has no USDC account yet. Send it a small amount of USDC first.");
        }

        const solPrice = data.solAmount > 0 ? data.solUsd / data.solAmount : 0;
        const plan = planSplit({
          priceUsd: product.priceUsd,
          solUsd: data.solUsd,
          btcUsd: data.btcUsd,
          solPrice,
          reservePct: reserve,
        });
        if (!plan.ok) throw new Error(plan.reason);

        const jobs: Promise<Leg>[] = [];
        if (plan.solUnits > 0) {
          jobs.push(
            fetchQuote(WSOL_MINT, plan.solUnits).then((q) => ({
              asset: "SOL" as const, decimals: 9, usdcUnits: plan.solUnits, quote: q,
              estIn: Number(q.inAmount) / 1e9, maxIn: Number(q.otherAmountThreshold) / 1e9,
            }))
          );
        }
        if (plan.btcUnits > 0) {
          jobs.push(
            fetchQuote(CBBTC_MINT, plan.btcUnits).then((q) => ({
              asset: "cbBTC" as const, decimals: CBBTC_DECIMALS, usdcUnits: plan.btcUnits, quote: q,
              estIn: Number(q.inAmount) / 10 ** CBBTC_DECIMALS,
              maxIn: Number(q.otherAmountThreshold) / 10 ** CBBTC_DECIMALS,
            }))
          );
        }
        const legs = await Promise.all(jobs);

        // Re-check feasibility against the real quoted input amounts (including slippage).
        for (const leg of legs) {
          if (leg.asset === "SOL" && leg.maxIn > data.solAmount - FEE_BUFFER_SOL) {
            throw new Error("Not enough SOL after fees and slippage. Try a cheaper item.");
          }
          if (leg.asset === "cbBTC" && leg.maxIn > data.btcAmount * (1 - reserve / 100)) {
            throw new Error("Not enough spendable BTC after slippage. Lower your reserve or try a cheaper item.");
          }
        }

        const createdAt = Date.now();
        setNow(createdAt);
        setQuote({ product, legs, createdAt, destination: destination.toBase58() });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not get a quote");
      } finally {
        setBusy(null);
      }
    },
    [connection, data, reserve]
  );

  const pay = async () => {
    if (!quote || !publicKey || !signTransaction) return;
    if (Date.now() - quote.createdAt >= QUOTE_TTL_MS) {
      setError("This quote expired. Get a fresh one.");
      return;
    }
    setBusy("pay");
    setError(null);
    try {
      const built = await Promise.all(
        quote.legs.map((l) =>
          fetchSwapTx({
            quote: l.quote,
            userPublicKey: publicKey.toBase58(),
            destinationTokenAccount: quote.destination,
          })
        )
      );
      const txs = built.map((b) => b.tx);

      let signed: VersionedTransaction[];
      if (signAllTransactions) {
        signed = await signAllTransactions(txs);
      } else {
        signed = [];
        for (const tx of txs) signed.push(await signTransaction(tx));
      }

      const results = await Promise.allSettled(
        signed.map(async (tx, i) => {
          const sig = await connection.sendRawTransaction(tx.serialize(), { maxRetries: 3 });
          const conf = await connection.confirmTransaction(
            {
              signature: sig,
              blockhash: tx.message.recentBlockhash,
              lastValidBlockHeight: built[i].lastValidBlockHeight,
            },
            "confirmed"
          );
          if (conf.value.err) throw new Error("The transaction failed on-chain");
          return sig;
        })
      );

      const r: Receipt = {
        id: `${Date.now()}`,
        product: quote.product.name,
        priceUsd: quote.product.priceUsd,
        at: Date.now(),
        legs: quote.legs.map((l, i) => {
          const res = results[i];
          return res.status === "fulfilled"
            ? { asset: l.asset, usdc: l.usdcUnits / 1e6, sig: res.value, ok: true }
            : { asset: l.asset, usdc: l.usdcUnits / 1e6, ok: false, error: String(res.reason?.message ?? res.reason) };
        }),
      };
      setReceipt(r);
      setQuote(null);
      if (r.legs.some((l) => l.ok)) {
        const next = [r, ...history].slice(0, 20);
        setHistory(next);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch {}
      }
      if (r.legs.some((l) => !l.ok)) {
        setError("Part of the payment did not go through. Check the receipt below before trying again.");
      }
      refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
    } finally {
      setBusy(null);
    }
  };

  if (!connected) {
    return (
      <div className="card">
        <p className="label">Checkout</p>
        <p className="empty">Connect your wallet to shop with your combined SOL and BTC balance.</p>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="card">
        <p className="label">Checkout</p>
        <p className="empty">{balanceError ? `${balanceError}.` : "Loading your balance..."}</p>
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <p className="label">Available to spend (reserve {reserve}% of BTC)</p>
        <p className="total small">
          {usd(Math.max(0, data.solUsd - FEE_BUFFER_SOL * (data.solAmount > 0 ? data.solUsd / data.solAmount : 0)) + data.btcUsd * (1 - reserve / 100))}
        </p>
      </div>

      <h2 className="shop-title">Shop</h2>
      <div className="grid-products">
        {PRODUCTS.map((p) => (
          <div key={p.id} className="pcard">
            <div className="pimg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt={p.name} loading="lazy" />
              <span className="ptag">{p.category}</span>
            </div>
            <div className="pbody">
              <b>{p.name}</b>
              <small>{p.blurb}</small>
              <div className="pbuy">
                <span className="pprice">{p.priceUsd.toFixed(2)} <i>USDC</i></span>
                <button className="mini dark" disabled={busy !== null} onClick={() => requestQuote(p)}>
                  {busy === "quote" ? "Quoting..." : "Get quote"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {error && <p className="error banner" role="alert">{error}</p>}

      {quote && (
        <div className="card quote-card">
          <p className="label">Your quote: {quote.product.name}</p>
          <p className="total small">{usd(quote.product.priceUsd)}</p>
          {quote.legs.map((l) => (
            <div key={l.asset} className="row">
              <span><i className={`dot ${l.asset === "SOL" ? "sol" : "btc"}`} />{l.asset}</span>
              <span className="right">
                about {l.estIn.toFixed(l.decimals === 9 ? 5 : 7)} {l.asset}
                <small> max {l.maxIn.toFixed(l.decimals === 9 ? 5 : 7)}</small>
                <br /><small>= {usd(l.usdcUnits / 1e6)} USDC</small>
              </span>
            </div>
          ))}
          <p className="note">
            The merchant receives exactly {usd(quote.product.priceUsd)} in USDC. Your wallet pays the swap amount, and
            slippage is capped at 0.5%. Network fees are paid in SOL.
          </p>
          <p className={`countdown ${expired ? "bad" : ""}`}>
            {expired ? "Quote expired" : `Price locked for ${Math.ceil(remainingMs / 1000)}s`}
          </p>
          <div className="btn-row">
            <button className="mini orange" disabled={busy !== null || expired} onClick={pay}>
              {busy === "pay" ? "Confirm in your wallet..." : `Pay ${usd(quote.product.priceUsd)}`}
            </button>
            <button className="mini ghost" disabled={busy !== null} onClick={() => requestQuote(quote.product)}>
              Refresh quote
            </button>
          </div>
        </div>
      )}

      {receipt && (
        <div className="card">
          <p className="label">Receipt</p>
          <p className="reserve-title">{receipt.product}: {usd(receipt.priceUsd)}</p>
          {receipt.legs.map((l, i) => (
            <div key={i} className="row">
              <span>{l.asset} leg: {usd(l.usdc)} USDC</span>
              {l.ok && l.sig ? (
                <a className="tx" href={`https://solscan.io/tx/${l.sig}`} target="_blank" rel="noreferrer">
                  {short(l.sig)}
                </a>
              ) : (
                <span className="bad-t">Failed</span>
              )}
            </div>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <div className="card">
          <p className="label">Purchase history</p>
          {history.map((h) => (
            <div key={h.id} className="row">
              <span>{h.product} <small>{new Date(h.at).toLocaleString()}</small></span>
              <b>{usd(h.priceUsd)}</b>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
