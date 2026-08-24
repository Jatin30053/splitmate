import { Wallet2 } from "lucide-react";

export function Splash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-indigo-600 via-indigo-500 to-blue-500 text-white">
      <div className="animate-scale-in flex h-24 w-24 items-center justify-center rounded-3xl bg-white/15 backdrop-blur-sm">
        <Wallet2 className="h-12 w-12" />
      </div>
      <h1 className="mt-6 animate-fade-in text-3xl font-bold tracking-tight">SplitMate</h1>
      <p className="mt-1.5 animate-fade-in text-sm text-white/80">Split Smart. Pay Fair.</p>
      <div className="mt-10 h-1 w-24 overflow-hidden rounded-full bg-white/20">
        <div className="h-full w-1/2 animate-[slide-up_0.9s_ease-in-out_infinite] rounded-full bg-white" />
      </div>
    </div>
  );
}
