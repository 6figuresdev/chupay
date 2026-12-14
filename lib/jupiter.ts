import { VersionedTransaction } from "@solana/web3.js";

export type JupQuote = Record<string, unknown> & {
  inAmount: string;
  outAmount: string;
  otherAmountThreshold: string;
};

export async function fetchQuote(inputMint: string, outUnits: number): Promise<JupQuote> {
  const res = await fetch(`/api/jup/quote?inputMint=${inputMint}&amount=${outUnits}`);
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? "Could not get a swap quote");
  return body as JupQuote;
}

export async function fetchSwapTx(args: {
  quote: JupQuote;
  userPublicKey: string;
  destinationTokenAccount: string;
}): Promise<{ tx: VersionedTransaction; lastValidBlockHeight: number }> {
  const res = await fetch("/api/jup/swap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      quoteResponse: args.quote,
      userPublicKey: args.userPublicKey,
      destinationTokenAccount: args.destinationTokenAccount,
    }),
  });
  const body = await res.json();
  if (!res.ok || !body.swapTransaction) throw new Error(body.error ?? "Could not build the swap");
  const bin = atob(body.swapTransaction as string);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return {
    tx: VersionedTransaction.deserialize(bytes),
    lastValidBlockHeight: Number(body.lastValidBlockHeight),
  };
}
