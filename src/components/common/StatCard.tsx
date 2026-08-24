import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface StatCardProps {
  label: string;
  value: string;
  icon: ReactNode;
  tone?: "default" | "positive" | "negative";
  className?: string;
  onClick?: () => void;
}

export function StatCard({ label, value, icon, tone = "default", className, onClick }: StatCardProps) {
  const toneClass =
    tone === "positive" ? "text-success" : tone === "negative" ? "text-destructive" : "text-foreground";

  const content = (
    <>
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-0.5 text-lg font-semibold tabular-nums", toneClass)}>{value}</p>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          "w-full rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-transform active:scale-[0.98]",
          className
        )}
      >
        {content}
      </button>
    );
  }

  return <div className={cn("rounded-2xl border border-border bg-card p-4 shadow-sm", className)}>{content}</div>;
}
