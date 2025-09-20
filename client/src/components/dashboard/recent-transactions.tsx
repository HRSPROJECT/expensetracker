import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/currency";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Utensils, 
  Car, 
  Film, 
  ShoppingBag, 
  Zap, 
  Heart, 
  DollarSign, 
  MoreHorizontal 
} from "lucide-react";

const categoryIcons: Record<string, any> = {
  "Food & Dining": Utensils,
  "Transportation": Car,
  "Entertainment": Film,
  "Shopping": ShoppingBag,
  "Bills & Utilities": Zap,
  "Healthcare": Heart,
  "Income": DollarSign,
  "Other": MoreHorizontal,
};

export default function RecentTransactions() {
  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  if (isLoading) {
    return (
      <section className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-6 w-16" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </section>
    );
  }

  const recentTransactions = (transactions || []).slice(0, 5);
  const categoryMap = (categories || []).reduce((map: any, cat: any) => {
    map[cat.id] = cat;
    return map;
  }, {});

  const formatTransactionDate = (date: string) => {
    const transactionDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (transactionDate.toDateString() === today.toDateString()) {
      return `Today, ${format(transactionDate, 'h:mm a')}`;
    } else if (transactionDate.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${format(transactionDate, 'h:mm a')}`;
    } else {
      return format(transactionDate, 'MMM d, h:mm a');
    }
  };

  if (recentTransactions.length === 0) {
    return (
      <section className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold" data-testid="title-recent-transactions">Recent Transactions</h3>
        </div>
        <Card className="p-6 text-center">
          <p className="text-muted-foreground" data-testid="text-no-transactions">
            No transactions yet. Add your first expense!
          </p>
        </Card>
      </section>
    );
  }

  return (
    <section className="px-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold" data-testid="title-recent-transactions">Recent Transactions</h3>
        <Button variant="ghost" className="text-primary text-sm font-medium p-0" data-testid="button-view-all">
          View All
        </Button>
      </div>
      
      <div className="space-y-3">
        {recentTransactions.map((transaction: any) => {
          const category = categoryMap[transaction.categoryId];
          const IconComponent = categoryIcons[category?.name] || MoreHorizontal;
          
          return (
            <Card key={transaction.id} className="p-3" data-testid={`transaction-${transaction.id}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    transaction.type === "income" 
                      ? "bg-accent/10" 
                      : "bg-destructive/10"
                  }`}>
                    <IconComponent className={`w-5 h-5 ${
                      transaction.type === "income" 
                        ? "text-accent" 
                        : "text-destructive"
                    }`} />
                  </div>
                  <div>
                    <p className="font-medium text-foreground" data-testid={`text-description-${transaction.id}`}>
                      {transaction.description}
                    </p>
                    <p className="text-xs text-muted-foreground" data-testid={`text-category-${transaction.id}`}>
                      {category?.name || "Unknown"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    transaction.type === "income" ? "text-accent" : "text-destructive"
                  }`} data-testid={`text-amount-${transaction.id}`}>
                    {transaction.type === "income" ? "+" : "-"}{formatCurrency(parseFloat(transaction.amount))}
                  </p>
                  <p className="text-xs text-muted-foreground" data-testid={`text-date-${transaction.id}`}>
                    {formatTransactionDate(transaction.date)}
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
