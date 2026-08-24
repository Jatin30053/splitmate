import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/utils/cn";

interface FabProps {
  to: string;
  label?: string;
  className?: string;
}

export function Fab({ to, label = "Add", className }: FabProps) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(to)}
      aria-label={label}
      className={cn(
        "fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95",
        className
      )}
    >
      <Plus className="h-6 w-6" />
    </button>
  );
}
