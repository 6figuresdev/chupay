import { NextRequest, NextResponse } from "next/server";
import { CBBTC_MINT, SLIPPAGE_BPS, USDC_MINT, WSOL_MINT } from "@/lib/config";

// Free endpoint by default. If you have a Jupiter API key, set JUPITER_API_KEY to use api.jup.ag.
const KEY = (process.env.JUPITER_API_KEY ?? "").trim();
const BASE = KEY ? "https://api.jup.ag/swap/v1" : "https://lite-api.jup.ag/swap/v1";

export async function GET(req: NextRequest) {
  const inputMint = req.nextUrl.searchParams.get("inputMint") ?? "";
  const amount = req.nextUrl.searchParams.get("amount") ?? "";

  if (![WSOL_MINT, CBBTC_MINT].includes(inputMint)) {
    return NextResponse.json({ error: "Unsupported input token" }, { status: 400 });
  }
  if (!/^\d+$/.test(amount) || Number(amount) <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  // ExactOut: the merchant receives exactly `amount` USDC units; the input amount floats.
  const url =
    `${BASE}/quote?inputMint=${inputMint}&outputMint=${USDC_MINT}&amount=${amount}` +
    `&swapMode=ExactOut&slippageBps=${SLIPPAGE_BPS}&restrictIntermediateTokens=true`;

  try {
    const res = await fetch(url, { headers: KEY ? { "x-api-key": KEY } : {}, cache: "no-store" });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: `Jupiter quote failed (${res.status}): ${String(body?.error ?? "").slice(0, 160)}` },
        { status: 502 }
      );
    }
    return NextResponse.json(body);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Quote failed" }, { status: 502 });
  }
}
