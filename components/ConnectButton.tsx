"use client";
import dynamic from "next/dynamic";

// Rendered client-side only to avoid a hydration mismatch with the wallet state.
const WalletMultiButton = dynamic(
  async () => (await import("@solana/wallet-adapter-react-ui")).WalletMultiButton,
  { ssr: false }
);

export default function ConnectButton() {
  return <WalletMultiButton />;
}
