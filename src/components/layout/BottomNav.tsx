import { NavLink } from "react-router-dom";
import { LayoutGrid, Users, Zap, PieChart, User } from "lucide-react";
import { cn } from "@/utils/cn";

const items = [
  { to: "/dashboard", label: "Home", icon: LayoutGrid },
  { to: "/groups", label: "Groups", icon: Users },
  { to: "/instant-split", label: "Split", icon: Zap },
  { to: "/analytics", label: "Analytics", icon: PieChart },
  { to: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  return (
    <nav className="glass fixed bottom-0 left-0 right-0 z-40 border-t border-border pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md items-center justify-between px-2">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={cn(
                    "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                    isActive && "bg-primary/10"
                  )}
                >
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 2} />
                </div>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
