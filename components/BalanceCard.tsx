"use client";
import { useWallet } from "@solana/wallet-adapter-react";
import { useBalance } from "@/lib/useBalance";

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function BalanceCard() {
  const { connected } = useWallet();
  const { data, error, loading, refresh } = useBalance();

  if (!connected) {
    return (
      <div className="card">
        <p className="label">Your ChuPay spending balance</p>
        <p className="empty">Connect your wallet to see your SOL and BTC combined into one balance.</p>
      </div>
    );
  }

  const solPct = data && data.totalUsd > 0 ? (data.solUsd / data.totalUsd) * 100 : 0;

  return (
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
  );
}
