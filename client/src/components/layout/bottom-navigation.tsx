import { Link, useLocation } from "wouter";
import { Home, FileText, BarChart3, Wallet, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/transactions", icon: FileText, label: "Transactions" },
  { path: "/reports", icon: BarChart3, label: "Reports" },
  { path: "/budget", icon: Wallet, label: "Budget" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export default function BottomNavigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-10">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-around py-2">
          {navigationItems.map(({ path, icon: Icon, label }) => {
            const isActive = location === path;
            
            return (
              <Link
                key={path}
                href={path}
                className={cn(
                  "flex flex-col items-center py-2 px-3 transition-colors",
                  isActive 
                    ? "text-primary" 
                    : "text-muted-foreground hover:text-foreground"
                )}
                data-testid={`nav-${label.toLowerCase()}`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs mt-1">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
