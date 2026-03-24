import { useState, useEffect } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import {
  PublicKey,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

const MEMO_PROGRAM_ID = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";

function App() {
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();

  const [message, setMessage] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [lastSignature, setLastSignature] = useState<string | null>(null);
  const [isLoadingRecent, setIsLoadingRecent] = useState(false);

  type MemoPost = { signature: string; text: string };
  const [recentPosts, setRecentPosts] = useState<MemoPost[]>([]);

  const onPost = async () => {
    const text = message.trim();
    if (!publicKey || !text) return;
    setPostError(null);
    setIsPosting(true);
    try {
      const memoIx = new TransactionInstruction({
        keys: [],
        programId: new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"),
        data: new TextEncoder().encode(text),
      });
      const tx = new Transaction().add(memoIx);
      const signature = await sendTransaction(tx, connection);
      await connection.confirmTransaction(signature, "confirmed");
      setLastSignature(signature);
      setMessage("");
    } catch (e) {
      setPostError(e instanceof Error ? e.message : "Failed to post");
    } finally {
      setIsPosting(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const loadRecent = async () => {
      if (!publicKey) {
        setRecentPosts([]);
        return;
      }
      setIsLoadingRecent(true);
      try {
        const sigs = await connection.getSignaturesForAddress(publicKey, {
          limit: 20,
        });
        const txs = await Promise.all(
          sigs.map((s) =>
            connection.getTransaction(s.signature, {
              commitment: "confirmed",
              maxSupportedTransactionVersion: 0,
            }),
          ),
        );
        const posts: MemoPost[] = [];
        for (const tx of txs) {
          if (!tx) continue;
          const memoIx = tx.transaction.message.compiledInstructions.find(
            (ix) => {
              const programId =
                tx.transaction.message.staticAccountKeys[ix.programIdIndex];
              return programId?.toBase58() === MEMO_PROGRAM_ID;
            },
          );
          if (!memoIx) continue;
          const text = new TextDecoder()
            .decode(Buffer.from(memoIx.data, "base64"))
            .trim();
          if (!text) continue;
          posts.push({
            signature: tx.transaction.signatures[0],
            text,
          });
        }

        if (!cancelled) {
          setRecentPosts(posts);
        }
      } finally {
        if (!cancelled) setIsLoadingRecent(false);
      }
    };
    loadRecent();
    return () => {
      cancelled = true;
    };
  }, [connection, publicKey, lastSignature]);

  return (
    <main className="mx-auto max-w-2xl p-4 md:p-8 space-y-6">
      <Card className="overflow-visible">
        <CardHeader className="space-y-3">
          <CardTitle className="text-2xl">My Bulletin</CardTitle>
          <WalletMultiButton />
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Wallet: </span>
            {publicKey ? publicKey.toBase58() : "Not connected"}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">New Post</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={120}
            placeholder="Write up to 120 chars..."
            rows={4}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{message.length}/120</span>
          </div>
          <Button
            onClick={onPost}
            disabled={!publicKey || isPosting || !message.trim()}
          >
            {isPosting ? "Posting..." : "Post"}
          </Button>
        </CardContent>
      </Card>
      {postError && (
        <Alert variant="destructive">
          <AlertTitle>Post failed</AlertTitle>
          <AlertDescription>{postError}</AlertDescription>
        </Alert>
      )}
      {lastSignature && (
        <AlertDescription className="break-all">
          <a
            href={`https://explorer.solana.com/tx/${lastSignature}?cluster=devnet`}
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            View transaction in Explorer
          </a>
        </AlertDescription>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">My recent posts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoadingRecent && (
            <p className="text-sm text-muted-foreground">Loading...</p>
          )}
          {!isLoadingRecent && recentPosts.length === 0 && (
            <p className="text-sm text-muted-foreground">No memo posts yet</p>
          )}
          {recentPosts.map((post) => (
            <div key={post.signature} className="rounded-md border p-3">
              <p className="text-sm">{post.text}</p>
              <a
                href={`https://explorer.solana.com/tx/${post.signature}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block break-all text-xs text-muted-foreground underline"
              >
                {post.signature}
              </a>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
}
export default App;
