"use client";
import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useBalance } from "@/lib/useBalance";

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

const KEY = "chupay:btcReserve";

export default function BalanceCard() {
  const { connected } = useWallet();
  const { data, error, loading, refresh } = useBalance();
  const [reserve, setReserve] = useState(70);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved !== null) setReserve(Math.min(100, Math.max(0, Number(saved) || 0)));
    } catch {}
  }, []);

  const changeReserve = (v: number) => {
    setReserve(v);
    try { localStorage.setItem(KEY, String(v)); } catch {}
  };

  if (!connected) {
    return (
      <div className="card">
        <p className="label">Your ChuPay spending balance</p>
        <p className="empty">Connect your wallet to see your SOL and BTC combined into one balance.</p>
      </div>
    );
  }

  const solPct = data && data.totalUsd > 0 ? (data.solUsd / data.totalUsd) * 100 : 0;
  const protectedBtc = data ? data.btcUsd * (reserve / 100) : 0;
  const spendableBtc = data ? data.btcUsd - protectedBtc : 0;
  const spendable = data ? data.solUsd + spendableBtc : 0;
  const solShare = spendable > 0 && data ? (data.solUsd / spendable) * 100 : 0;

  return (
    <>
      <div className="card">
        <p className="label">Your ChuPay spending balance</p>
        <p className="total">{data ? usd(data.totalUsd) : loading ? "Loading..." : "--"}</p>

        {error && (
          <p className="error" role="alert">
            {error}. <button className="link" onClick={refresh}>Try again</button>
          </p>
        )}

        {data && (
          <>
            <div className="bar" aria-hidden="true">
              <span className="sol" style={{ width: `${solPct}%` }} />
              <span className="btc" style={{ width: `${100 - solPct}%` }} />
            </div>
            <div className="row">
              <span><i className="dot sol" />SOL <small>{data.solAmount.toFixed(4)}</small></span>
              <b>{usd(data.solUsd)}</b>
            </div>
            <div className="row">
              <span><i className="dot btc" />cbBTC <small>{data.btcAmount.toFixed(6)}</small></span>
              <b>{usd(data.btcUsd)}</b>
            </div>
            <p className="note">
              Prices from CoinGecko, refreshed every 30 seconds. cbBTC is a wrapped asset with issuer and bridge risk.
            </p>
          </>
        )}
      </div>

      {data && (
        <div className="card reserve-card">
          <p className="label">Reserve Mode</p>
          <p className="reserve-title">Protect <b>{reserve}%</b> of your BTC</p>
          <input
            type="range" min={0} max={100} step={5} value={reserve}
            onChange={(e) => changeReserve(Number(e.target.value))}
            aria-label="BTC reserve percentage" className="slider"
          />
          <div className="row"><span>Protected BTC</span><b>{usd(protectedBtc)}</b></div>
          <div className="row"><span>Spendable BTC</span><b>{usd(spendableBtc)}</b></div>
          <div className="row"><span>Spendable SOL</span><b>{usd(data.solUsd)}</b></div>
          <div className="row strong"><span>Available to spend</span><b>{usd(spendable)}</b></div>
          <p className="note">
            A $100 purchase would use about {usd(solShare)} from SOL and {usd(100 - solShare)} from BTC. The reserve is never touched.
          </p>
        </div>
      )}
    </>
  );
}
