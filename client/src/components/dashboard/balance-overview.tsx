import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/currency";
import { Skeleton } from "@/components/ui/skeleton";

export default function BalanceOverview() {
  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions"],
  });

  if (isLoading) {
    return (
      <section className="p-4">
        <Card className="p-6">
          <Skeleton className="h-8 w-32 mx-auto mb-4" />
          <Skeleton className="h-10 w-40 mx-auto mb-4" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </Card>
      </section>
    );
  }

  const income = (transactions || []).filter((t: any) => t.type === "income")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);
  
  const expenses = (transactions || []).filter((t: any) => t.type === "expense")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);
  
  const balance = income - expenses;

  return (
    <section className="p-4">
      <Card className="p-6 shadow-sm">
        <div className="text-center mb-4">
          <p className="text-muted-foreground text-sm mb-1" data-testid="text-balance-label">Current Balance</p>
          <h2 className="text-3xl font-bold text-foreground" data-testid="text-current-balance">
            {formatCurrency(balance)}
          </h2>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-muted-foreground text-xs mb-1" data-testid="text-income-label">Income</p>
            <p className="text-accent font-semibold" data-testid="text-total-income">
              +{formatCurrency(income)}
            </p>
          </div>
          <div className="text-center">
            <p className="text-muted-foreground text-xs mb-1" data-testid="text-expenses-label">Expenses</p>
            <p className="text-destructive font-semibold" data-testid="text-total-expenses">
              -{formatCurrency(expenses)}
            </p>
          </div>
        </div>
      </Card>
    </section>
  );
}
