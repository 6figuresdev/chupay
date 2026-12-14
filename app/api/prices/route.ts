import { NextResponse } from "next/server";
import { COINGECKO_IDS } from "@/lib/config";

// Server-side proxy so the CoinGecko key never reaches the browser.
export async function GET() {
  const ids = `${COINGECKO_IDS.sol},${COINGECKO_IDS.btc}`;
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`;
  const key = process.env.COINGECKO_API_KEY;

  try {
    const res = await fetch(url, {
      headers: key ? { "x-cg-demo-api-key": key } : {},
      next: { revalidate: 30 },
    });
    if (!res.ok) throw new Error(`CoinGecko responded ${res.status}`);
    const data = await res.json();
    const sol = data?.[COINGECKO_IDS.sol]?.usd;
    const btc = data?.[COINGECKO_IDS.btc]?.usd;
    if (typeof sol !== "number" || typeof btc !== "number") {
      throw new Error("CoinGecko returned no price for SOL or BTC");
    }
    return NextResponse.json({ sol, btc, updatedAt: Date.now() });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Price lookup failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
