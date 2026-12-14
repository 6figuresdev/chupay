import Link from "next/link";

const steps = [
  ["1", "Connect", "Link your Phantom wallet. ChuPay reads your SOL and BTC-backed tokens and shows one combined balance."],
  ["2", "Choose", "Pick a product. ChuPay quotes how much SOL and BTC to use, locked for a short window so prices don't move on you."],
  ["3", "Pay", "Jupiter swaps the needed amounts into USDC. The merchant gets USDC and you get a receipt in your history."],
];
const features = [
  ["One combined balance", "SOL and BTC-backed tokens, valued with live CoinGecko prices. You keep your assets until a purchase needs them."],
  ["Smart allocation", "Spend proportionally by default, or choose SOL first. Every checkout shows exactly what is used."],
  ["Quote protection", "Your price is locked for a short checkout window, so volatility doesn't change the total."],
  ["Merchants get USDC", "Sellers see a normal stablecoin payment. ChuPay handles the swaps behind the scenes."],
];

function Logo() {
  return (
    <Link href="/" className="logo">
      <span className="coins"><i /><i /></span>
      <span className="word">ChuPay</span>
    </Link>
  );
}

export default function Landing() {
  return (
    <div className="lp">
      <div className="lp-wrap lp-nav">
        <Logo />
        <nav>
          <a href="#how">How it works</a>
          <a href="#reserve">Reserve Mode</a>
          <a href="#features">Features</a>
          <Link href="/app" className="btn dark">Launch app</Link>
        </nav>
      </div>

      <section className="lp-wrap lp-hero">
        <div className="lp-hero-text">
          <span className="pill">BUILT ON SOLANA</span>
          <h1>Two assets.<br />One balance.<br />Everyday spending.</h1>
          <p>ChuPay combines your SOL and Bitcoin-backed assets into one spendable balance. Shop, set your own rules, and pay merchants in USDC without selling anything first.</p>
          <div className="btns">
            <Link href="/app" className="btn orange">Connect wallet</Link>
            <a href="#how" className="btn outline">See how it works</a>
          </div>
        </div>
        <div className="card lp-demo">
          <p className="label">YOUR CHUPAY SPENDING BALANCE</p>
          <p className="total">$480.00</p>
          <div className="bar"><span className="sol" style={{ width: "62.5%" }} /><span className="btc" style={{ width: "37.5%" }} /></div>
          <div className="row"><span><i className="dot sol" />SOL</span><b>$300.00</b></div>
          <div className="row"><span><i className="dot btc" />BTC</span><b>$180.00</b></div>
          <div className="split">Buying a $100 item: <b>$60 SOL</b> + <b>$40 BTC</b>, merchant receives USDC.</div>
          <p className="note">Illustrative balances, not live prices.</p>
        </div>
      </section>

      <section id="how" className="lp-white">
        <div className="lp-wrap">
          <h2>How ChuPay works</h2>
          <p className="lead">Three steps from your wallet to the checkout.</p>
          <div className="grid3">
            {steps.map(([n, t, d]) => (
              <div key={n} className="tile"><div className="num">{n}</div><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="reserve" className="lp-dark">
        <div className="lp-wrap lp-reserve">
          <div className="lp-hero-text">
            <span className="kicker">SIGNATURE FEATURE</span>
            <h2>Reserve Mode.<br />Spend without selling your Bitcoin strategy.</h2>
            <p>Tell ChuPay how much of your BTC to protect. Purchases use your SOL and the BTC you've left spendable, and never touch the reserve.</p>
          </div>
          <div className="panel">
            <div className="row nb"><span>BTC reserve</span><b className="orange-t">70%</b></div>
            <div className="bar res"><span className="btc" style={{ width: "70%" }} /><span className="gray" style={{ width: "30%" }} /></div>
            <div className="row nb small"><span>Protected</span><span>Spendable</span></div>
            <div className="row"><span>Total balance</span><b>$1,000</b></div>
            <div className="row"><span>Spendable BTC</span><b>30%</b></div>
            <div className="row"><span>SOL</span><b>Available to spend</b></div>
          </div>
        </div>
      </section>

      <section id="features" className="lp-wrap lp-feat">
        <h2>A wallet that spends the way you want</h2>
        <div className="grid4">
          {features.map(([t, d]) => (
            <div key={t} className="outline-tile"><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      <section className="lp-wrap lp-cta">
        <h2>Your crypto. One spending balance.</h2>
        <Link href="/app" className="btn orange">Launch app</Link>
        <p className="fine">Balances shown are illustrative. BTC-backed tokens such as cbBTC carry issuer and bridge risk. ChuPay is a hackathon prototype and not financial advice.</p>
      </section>
    </div>
  );
}
