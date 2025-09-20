import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ui/theme-provider";
import BottomNavigation from "./bottom-navigation";
import ExpenseModal from "@/components/expense/expense-modal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface MobileLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export default function MobileLayout({ children, title = "ExpenseTracker", subtitle }: MobileLayoutProps) {
  const { theme, setTheme } = useTheme();
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative overflow-hidden">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="app-title">{title}</h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground" data-testid="app-subtitle">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              data-testid="button-theme-toggle"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </Button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center" data-testid="avatar-user">
              <span className="text-primary-foreground text-sm font-medium">JD</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20">
        {children}
      </main>

      {/* Floating Action Button */}
      <Button
        onClick={() => setIsExpenseModalOpen(true)}
        className="fixed bottom-20 right-4 w-14 h-14 bg-primary hover:bg-primary/90 rounded-full shadow-lg flex items-center justify-center z-20 transition-all duration-200 hover:scale-105"
        data-testid="button-add-expense"
      >
        <Plus className="w-6 h-6 text-primary-foreground" />
      </Button>

      {/* Bottom Navigation */}
      <BottomNavigation />

      {/* Expense Modal */}
      <ExpenseModal 
        isOpen={isExpenseModalOpen} 
        onClose={() => setIsExpenseModalOpen(false)} 
      />
    </div>
  );
}
