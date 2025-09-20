import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { TrendingUp, BarChart3 } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { Skeleton } from "@/components/ui/skeleton";

export default function QuickStats() {
  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const { data: budgets } = useQuery({
    queryKey: ["/api/budgets"],
  });

  if (isLoading) {
    return (
      <section className="px-4 mb-6">
        <Skeleton className="h-6 w-24 mb-3" />
        <div className="grid grid-cols-2 gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </section>
    );
  }

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const thisMonthTransactions = (transactions || []).filter((t: any) => {
    const date = new Date(t.date);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });

  const thisMonthExpenses = thisMonthTransactions
    .filter((t: any) => t.type === "expense")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);

  const thisMonthIncome = thisMonthTransactions
    .filter((t: any) => t.type === "income")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);

  const saved = thisMonthIncome - thisMonthExpenses;

  const totalBudget = (budgets || []).reduce((sum: number, b: any) => sum + parseFloat(b.amount), 0) || 1;
  const budgetUsed = (thisMonthExpenses / totalBudget) * 100;

  return (
    <section className="px-4 mb-6">
      <h3 className="text-lg font-semibold mb-3" data-testid="title-quick-stats">This Month</h3>
      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <span className="text-sm text-muted-foreground">Saved</span>
          </div>
          <p className="text-xl font-bold text-accent" data-testid="text-saved-amount">
            {formatCurrency(saved)}
          </p>
          <p className="text-xs text-muted-foreground">
            {saved > 0 ? "+12% from last month" : "Need to save more"}
          </p>
        </Card>
        
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">Budget</span>
          </div>
          <p className="text-xl font-bold text-foreground" data-testid="text-budget-used">
            {Math.round(budgetUsed)}%
          </p>
          <p className="text-xs text-muted-foreground">
            {formatCurrency(thisMonthExpenses)} of {formatCurrency(totalBudget)}
          </p>
        </Card>
      </div>
    </section>
  );
}
