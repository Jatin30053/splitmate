import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface TopBarProps {
  title: string;
  showBack?: boolean;
  action?: ReactNode;
  className?: string;
}

export function TopBar({ title, showBack = false, action, className }: TopBarProps) {
  const navigate = useNavigate();
  return (
    <header
      className={cn(
        "glass sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border px-4 pt-[env(safe-area-inset-top)]",
        className
      )}
    >
      {showBack && (
        <button
          onClick={() => navigate(-1)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-accent"
          aria-label="Go back"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}
      <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>
      {action}
    </header>
  );
}
