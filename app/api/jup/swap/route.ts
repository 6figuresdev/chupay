import { NextRequest, NextResponse } from "next/server";

const KEY = (process.env.JUPITER_API_KEY ?? "").trim();
const BASE = KEY ? "https://api.jup.ag/swap/v1" : "https://lite-api.jup.ag/swap/v1";

export async function POST(req: NextRequest) {
  const { quoteResponse, userPublicKey, destinationTokenAccount } = await req.json();
  if (!quoteResponse || !userPublicKey || !destinationTokenAccount) {
    return NextResponse.json({ error: "Missing swap parameters" }, { status: 400 });
  }

  try {
    const res = await fetch(`${BASE}/swap`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(KEY ? { "x-api-key": KEY } : {}) },
      body: JSON.stringify({
        quoteResponse,
        userPublicKey,
        destinationTokenAccount, // merchant's USDC account receives the output directly
        wrapAndUnwrapSol: true,
        dynamicComputeUnitLimit: true,
        prioritizationFeeLamports: {
          priorityLevelWithMaxLamports: { maxLamports: 500_000, priorityLevel: "high" },
        },
      }),
      cache: "no-store",
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: `Jupiter swap failed (${res.status}): ${String(body?.error ?? "").slice(0, 160)}` },
        { status: 502 }
      );
    }
    return NextResponse.json(body);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Swap build failed" }, { status: 502 });
  }
}
