import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { Download, Calendar } from "lucide-react";
import MobileLayout from "@/components/layout/mobile-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/lib/currency";
import { exportToCSV } from "@/lib/export";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState<string>("current-month");
  const { toast } = useToast();

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const getPeriodDates = (period: string) => {
    const now = new Date();
    switch (period) {
      case "current-month":
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case "last-month":
        const lastMonth = subMonths(now, 1);
        return { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) };
      case "last-3-months":
        return { start: startOfMonth(subMonths(now, 2)), end: endOfMonth(now) };
      case "year-to-date":
        return { start: new Date(now.getFullYear(), 0, 1), end: now };
      default:
        return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  };

  const { start, end } = getPeriodDates(selectedPeriod);
  
  const filteredTransactions = (transactions || []).filter((t: any) => {
    const date = new Date(t.date);
    return date >= start && date <= end;
  });

  const handleExport = () => {
    if (!filteredTransactions.length) {
      toast({ title: "No data", description: "No transactions to export for this period" });
      return;
    }

    const categoryMap = (categories || []).reduce((map: any, cat: any) => {
      map[cat.id] = cat.name;
      return map;
    }, {});

    const exportData = filteredTransactions.map((t: any) => ({
      Date: format(new Date(t.date), "yyyy-MM-dd"),
      Description: t.description,
      Category: categoryMap[t.categoryId] || "Unknown",
      Type: t.type,
      Amount: parseFloat(t.amount),
    }));

    exportToCSV(exportData, `transactions-${format(start, "yyyy-MM-dd")}-to-${format(end, "yyyy-MM-dd")}.csv`);
    toast({ title: "Success", description: "Transactions exported successfully" });
  };

  if (isLoading) {
    return (
      <MobileLayout title="Reports">
        <div className="p-4 space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </MobileLayout>
    );
  }

  const categoryMap = (categories || []).reduce((map: any, cat: any) => {
    map[cat.id] = cat;
    return map;
  }, {});

  const income = filteredTransactions
    .filter((t: any) => t.type === "income")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);

  const expenses = filteredTransactions
    .filter((t: any) => t.type === "expense")
    .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);

  const netIncome = income - expenses;

  // Category breakdown
  const categoryTotals = filteredTransactions
    .filter((t: any) => t.type === "expense")
    .reduce((acc: any, t: any) => {
      const categoryId = t.categoryId;
      acc[categoryId] = (acc[categoryId] || 0) + parseFloat(t.amount);
      return acc;
    }, {});

  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([categoryId, amount]) => ({
      categoryId,
      category: categoryMap[categoryId]?.name || "Unknown",
      amount: amount as number,
      percentage: ((amount as number) / expenses) * 100,
    }))
    .sort((a, b) => b.amount - a.amount);

  const getPeriodLabel = (period: string) => {
    switch (period) {
      case "current-month": return format(new Date(), "MMMM yyyy");
      case "last-month": return format(subMonths(new Date(), 1), "MMMM yyyy");
      case "last-3-months": return "Last 3 Months";
      case "year-to-date": return `Year ${new Date().getFullYear()}`;
      default: return "Current Month";
    }
  };

  return (
    <MobileLayout title="Reports">
      <div className="p-4 space-y-4">
        {/* Period Selection */}
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="flex-1" data-testid="select-period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current-month">Current Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="last-3-months">Last 3 Months</SelectItem>
              <SelectItem value="year-to-date">Year to Date</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleExport}
            data-testid="button-export"
          >
            <Download className="w-4 h-4" />
          </Button>
        </div>

        {/* Summary */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3" data-testid="title-summary">
            Summary for {getPeriodLabel(selectedPeriod)}
          </h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-muted-foreground">Income</p>
              <p className="text-lg font-semibold text-accent" data-testid="text-total-income">
                {formatCurrency(income)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Expenses</p>
              <p className="text-lg font-semibold text-destructive" data-testid="text-total-expenses">
                {formatCurrency(expenses)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Net</p>
              <p className={`text-lg font-semibold ${netIncome >= 0 ? "text-accent" : "text-destructive"}`} data-testid="text-net-income">
                {formatCurrency(netIncome)}
              </p>
            </div>
          </div>
        </Card>

        {/* Category Breakdown */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3" data-testid="title-category-breakdown">Category Breakdown</h3>
          {categoryBreakdown.length === 0 ? (
            <p className="text-muted-foreground text-center py-4" data-testid="text-no-expenses">
              No expenses for this period
            </p>
          ) : (
            <div className="space-y-3">
              {categoryBreakdown.map(({ categoryId, category, amount, percentage }) => (
                <div key={categoryId} className="flex items-center justify-between" data-testid={`category-${categoryId}`}>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium" data-testid={`text-category-name-${categoryId}`}>{category}</span>
                      <span className="text-sm font-semibold" data-testid={`text-category-amount-${categoryId}`}>
                        {formatCurrency(amount)}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${percentage}%` }}
                        data-testid={`progress-category-${categoryId}`}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1" data-testid={`text-category-percentage-${categoryId}`}>
                      {percentage.toFixed(1)}% of total expenses
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Transaction Count */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3" data-testid="title-transaction-stats">Transaction Statistics</h3>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-sm text-muted-foreground">Total Transactions</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-total-transactions">
                {filteredTransactions.length}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Average per Day</p>
              <p className="text-2xl font-bold text-foreground" data-testid="text-avg-per-day">
                {Math.round(filteredTransactions.length / Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))))}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </MobileLayout>
  );
}
