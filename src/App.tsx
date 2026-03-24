import { useState } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useWallet } from "@solana/wallet-adapter-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
function App() {
  const { publicKey } = useWallet();
  const [message, setMessage] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [lastSignature, setLastSignature] = useState<string | null>(null);
  // На наступному кроці підключимо реальний memo tx
  const onPost = async () => {
    setPostError(null);
    setIsPosting(true);
    try {
      // TODO: memo transaction
      await new Promise((r) => setTimeout(r, 500));
      setLastSignature("demo-signature");
      setMessage("");
    } catch (e) {
      setPostError(e instanceof Error ? e.message : "Failed to post");
    } finally {
      setIsPosting(false);
    }
  };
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
        <Alert>
          <AlertTitle>Posted</AlertTitle>
          <AlertDescription className="break-all">
            Tx: {lastSignature}
          </AlertDescription>
        </Alert>
      )}
    </main>
  );
}
export default App;
