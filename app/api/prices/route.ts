import { NextResponse } from "next/server";
import { COINGECKO_IDS } from "@/lib/config";

const ids = `${COINGECKO_IDS.sol},${COINGECKO_IDS.btc}`;
const URL_ = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`;

async function fetchPrices(key?: string) {
  return fetch(URL_, {
    headers: key ? { "x-cg-demo-api-key": key } : {},
    next: { revalidate: 30 },
  });
}

// Server-side proxy so the CoinGecko key never reaches the browser.
export async function GET() {
  const key = (process.env.COINGECKO_API_KEY ?? "").trim().replace(/^["']|["']$/g, "");

  try {
    let res = await fetchPrices(key || undefined);
    // A rejected key should not break the app: retry without it.
    if (!res.ok && key) res = await fetchPrices();

    if (!res.ok) {
      const body = await res.text();
      throw new Error(`CoinGecko responded ${res.status}: ${body.slice(0, 160)}`);
    }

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
