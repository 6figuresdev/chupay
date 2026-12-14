import Link from "next/link";
import Checkout from "@/components/Checkout";
import ConnectButton from "@/components/ConnectButton";

export default function CheckoutPage() {
  return (
    <main className="page">
      <header className="top">
        <Link href="/" className="logo">
          <span className="coins"><i /><i /></span>
          <span className="word">ChuPay</span>
        </Link>
        <ConnectButton />
      </header>
      <section className="hero">
        <h1>Shop</h1>
        <p>Pick an item. ChuPay splits the price across your SOL and BTC, and the merchant gets USDC.</p>
        <Link href="/app" className="back">Back to balance</Link>
      </section>
      <Checkout />
    </main>
  );
}
