"use client";
import { useCallback, useEffect, useState } from "react";
import { PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { CBBTC_MINT, REFRESH_MS } from "./config";

export type Balance = {
  solAmount: number;
  btcAmount: number;
  solUsd: number;
  btcUsd: number;
  totalUsd: number;
  updatedAt: number;
};

export function useBalance() {
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [data, setData] = useState<Balance | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    try {
      const [lamports, tokens, priceRes] = await Promise.all([
        connection.getBalance(publicKey),
        connection.getParsedTokenAccountsByOwner(publicKey, {
          mint: new PublicKey(CBBTC_MINT),
        }),
        fetch("/api/prices"),
      ]);
      const prices = await priceRes.json();
      if (!priceRes.ok) throw new Error(prices.error ?? "Price lookup failed");

      const solAmount = lamports / LAMPORTS_PER_SOL;
      const btcAmount = tokens.value.reduce(
        (sum, a) => sum + (a.account.data.parsed.info.tokenAmount.uiAmount ?? 0),
        0
      );
      const solUsd = solAmount * prices.sol;
      const btcUsd = btcAmount * prices.btc;
      setData({
        solAmount, btcAmount, solUsd, btcUsd,
        totalUsd: solUsd + btcUsd,
        updatedAt: prices.updatedAt,
      });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your balance");
    } finally {
      setLoading(false);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    if (!publicKey) { setData(null); setError(null); return; }
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [publicKey, load]);

  return { data, error, loading, refresh: load };
}
