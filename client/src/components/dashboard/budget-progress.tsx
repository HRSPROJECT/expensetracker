import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/currency";
import { Skeleton } from "@/components/ui/skeleton";

export default function BudgetProgress() {
  const { data: budgets, isLoading: budgetsLoading } = useQuery({
    queryKey: ["/api/budgets"],
  });

  const { data: transactions } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  if (budgetsLoading) {
    return (
      <section className="px-4 mb-6">
        <Skeleton className="h-6 w-24 mb-3" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </section>
    );
  }

  if (!(budgets || []).length) {
    return (
      <section className="px-4 mb-6">
        <h3 className="text-lg font-semibold mb-3" data-testid="title-budget-progress">Budget Progress</h3>
        <Card className="p-6 text-center">
          <p className="text-muted-foreground" data-testid="text-no-budgets">
            No budgets set up yet. Create your first budget to track spending!
          </p>
        </Card>
      </section>
    );
  }

  const categoryMap = (categories || []).reduce((map: any, cat: any) => {
    map[cat.id] = cat;
    return map;
  }, {});

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const budgetProgress = (budgets || []).map((budget: any) => {
    const category = categoryMap[budget.categoryId];
    const spent = (transactions || [])
      .filter((t: any) => {
        const date = new Date(t.date);
        return (
          t.categoryId === budget.categoryId &&
          t.type === "expense" &&
          date.getMonth() === currentMonth &&
          date.getFullYear() === currentYear
        );
      })
      .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0) || 0;

    const budgetAmount = parseFloat(budget.amount);
    const percentage = (spent / budgetAmount) * 100;
    const isOverBudget = percentage > 100;

    return {
      ...budget,
      category,
      spent,
      budgetAmount,
      percentage: Math.min(percentage, 100),
      isOverBudget,
      overAmount: isOverBudget ? spent - budgetAmount : 0,
    };
  });

  return (
    <section className="px-4 mb-6">
      <h3 className="text-lg font-semibold mb-3" data-testid="title-budget-progress">Budget Progress</h3>
      
      <div className="space-y-4">
        {budgetProgress.map((budget: any) => (
          <Card key={budget.id} className="p-4" data-testid={`budget-${budget.id}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-foreground" data-testid={`text-budget-category-${budget.id}`}>
                {budget.category?.name || "Unknown Category"}
              </span>
              <span className={`text-sm ${budget.isOverBudget ? "text-destructive" : "text-muted-foreground"}`} data-testid={`text-budget-amount-${budget.id}`}>
                {formatCurrency(budget.spent)} / {formatCurrency(budget.budgetAmount)}
              </span>
            </div>
            <Progress 
              value={budget.percentage} 
              className="h-2 mb-1"
              data-testid={`progress-budget-${budget.id}`}
            />
            {budget.isOverBudget && (
              <p className="text-xs text-destructive mt-1" data-testid={`text-over-budget-${budget.id}`}>
                Over budget by {formatCurrency(budget.overAmount)}
              </p>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
