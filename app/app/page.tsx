import Link from "next/link";
import BalanceCard from "@/components/BalanceCard";
import ConnectButton from "@/components/ConnectButton";

export default function Dashboard() {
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
        <h1>Your spending balance</h1>
        <p>Your SOL and Bitcoin-backed assets, valued together.</p>
        <Link href="/app/checkout" className="btn orange">Shop with ChuPay</Link>
      </section>
      <BalanceCard />
    </main>
  );
}
