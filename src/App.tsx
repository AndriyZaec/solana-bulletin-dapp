import { useState, useEffect } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import reactLogo from "./assets/react.svg";
import viteLogo from "./assets/vite.svg";
import heroImg from "./assets/hero.png";
import "./App.css";

function App() {
  const [balance, setBalance] = useState<number | null>(null);
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const [message, setMessage] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [lastSignature, setLastSignature] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadBalance = async () => {
      if (!publicKey) {
        setBalance(null);
        return;
      }

      const lamports = await connection.getBalance(publicKey, "confirmed");
      if (!cancelled) setBalance(lamports / LAMPORTS_PER_SOL);
    };

    loadBalance();

    return () => {
      cancelled = true;
    };
  }, [connection, publicKey]);

  return (
    <>
      <section id="spacer"></section>
      <div className="ticks"></div>
      <section id="spacer"></section>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Solana dapp</h1>
          <WalletMultiButton />
        </div>
        <div style={{ marginTop: 24 }}>
          <p>
            <strong>Wallet:</strong>{" "}
            {publicKey ? publicKey.toBase58() : "Not connected"}
          </p>
          <p>
            <strong>Balance:</strong>{" "}
            {balance === null ? "-" : `${balance.toFixed(4)} SOL`}
          </p>
        </div>
        <div style={{ marginTop: 24 }}>
          <h2>New Post</h2>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={120}
            placeholder="Write up to 120 chars..."
            rows={4}
            style={{ width: "100%" }}
          />
          <div style={{ marginTop: 8 }}>
            <button disabled={!publicKey || isPosting || !message.trim()}>
              {isPosting ? "Posting..." : "Post"}
            </button>
          </div>
          {postError && <p style={{ color: "crimson" }}>{postError}</p>}
          {lastSignature && <p>Last tx: {lastSignature}</p>}
        </div>
      </section>
      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  );
}

export default App;
