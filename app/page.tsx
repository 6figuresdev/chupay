import BalanceCard from "@/components/BalanceCard";
import ConnectButton from "@/components/ConnectButton";

export default function Home() {
  return (
    <main className="page">
      <header className="top">
        <div className="logo">
          <span className="coins"><i /><i /></span>
          <span className="word">ChuPay</span>
        </div>
        <ConnectButton />
      </header>
      <section className="hero">
        <h1>Two assets. One balance. Everyday spending.</h1>
        <p>Your SOL and Bitcoin-backed assets, valued together.</p>
      </section>
      <BalanceCard />
    </main>
  );
}
