import { FEE_BUFFER_SOL } from "./config";

export type SplitPlan =
  | { ok: true; solUnits: number; btcUnits: number; spendableUsd: number }
  | { ok: false; reason: string; spendableUsd: number };

const DUST_UNITS = 10_000; // 0.01 USDC: legs smaller than this are folded into the other leg

/** Splits a USDC price (6-decimal units) across SOL and BTC, proportional to what is spendable. */
export function planSplit(args: {
  priceUsd: number;
  solUsd: number;
  btcUsd: number;
  solPrice: number;
  reservePct: number;
}): SplitPlan {
  const { priceUsd, solUsd, btcUsd, solPrice, reservePct } = args;
  const solUsable = Math.max(0, solUsd - FEE_BUFFER_SOL * solPrice);
  const btcUsable = Math.max(0, btcUsd * (1 - reservePct / 100));
  const spendableUsd = solUsable + btcUsable;

  // 2% headroom so slippage does not push a leg past what is spendable.
  if (spendableUsd < priceUsd * 1.02) {
    return {
      ok: false,
      spendableUsd,
      reason: `Not enough spendable balance. You can spend about $${spendableUsd.toFixed(2)} with a ${reservePct}% BTC reserve and a small SOL fee buffer.`,
    };
  }

  const priceUnits = Math.round(priceUsd * 1_000_000);
  let solUnits = Math.floor((priceUnits * solUsable) / spendableUsd);
  let btcUnits = priceUnits - solUnits;

  const canSolCoverAll = solUsable >= priceUsd * 1.02;
  const canBtcCoverAll = btcUsable >= priceUsd * 1.02;
  if (solUnits > 0 && solUnits < DUST_UNITS && canBtcCoverAll) { btcUnits += solUnits; solUnits = 0; }
  if (btcUnits > 0 && btcUnits < DUST_UNITS && canSolCoverAll) { solUnits += btcUnits; btcUnits = 0; }

  return { ok: true, solUnits, btcUnits, spendableUsd };
}
