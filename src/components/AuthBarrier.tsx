import { useState } from "react";
import { signInWithPopup, signInWithRedirect } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase";
import { ShieldCheck, Loader2, Sparkles, AlertCircle } from "lucide-react";

export default function AuthBarrier({ onAuthSuccess }: { onAuthSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onAuthSuccess();
    } catch (err: any) {
      console.error("Auth popup failed, trying redirect fallback:", err);
      try {
        await signInWithRedirect(auth, googleProvider);
      } catch (redirectErr: any) {
        setError(redirectErr.message || "Authentication failed. Please try again.");
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-gray-100 flex items-center justify-center relative p-6">
      {/* BACKGROUND DECORATIONS */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-500/5 blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyber-green/5 blur-[120px] animate-pulse-slow" />
      </div>

      <div className="w-full max-w-md glass border border-white/5 rounded-3xl p-8 space-y-8 text-center relative z-10 shadow-2xl">
        <div className="space-y-3">
          {/* Brand Logo */}
          <div className="flex justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-bold text-2xl shadow-xl shadow-brand-500/20">
              ⚡
            </span>
          </div>
          <div>
            <h1 className="font-display font-black text-white text-2xl tracking-tight">
              ArenaOps AI
            </h1>
            <span className="text-xs font-mono font-medium tracking-widest text-brand-500 uppercase block mt-1">
              COOP-V3.5 PROTOCOL
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-xs text-slate-400 font-sans leading-relaxed">
            Welcome to Metropolis National Arena's AI Chief Operations Officer Portal.
            Authorized access is required to view live telemetry grids, schedule match rosters, and dispatch incidents.
          </p>

          <div className="p-4 rounded-xl bg-[#050507] border border-white/5 space-y-2 text-left">
            <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold font-display">
              <ShieldCheck className="h-4 w-4 text-cyber-green" />
              Secure Terminal Verification
            </div>
            <p className="text-[10px] text-slate-500 font-sans">
              Authentication is processed securely via Google OAuth. Session states are synchronized in real-time.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-sans flex items-center gap-2 justify-center">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        <button
          onClick={handleSignIn}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 text-sm font-semibold text-white shadow-lg transition-all duration-300 cursor-pointer disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin font-mono" />
              Verifying Authorization...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Sign in with Google
            </>
          )}
        </button>

        <div className="text-[10px] text-slate-500 font-mono">
          System Auditing • 100% Ready
        </div>
      </div>
    </div>
  );
}
