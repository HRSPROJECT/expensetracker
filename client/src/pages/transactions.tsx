import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2, Filter } from "lucide-react";
import MobileLayout from "@/components/layout/mobile-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/lib/currency";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Transactions() {
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/transactions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({ title: "Success", description: "Transaction deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete transaction", variant: "destructive" });
    },
  });

  const filteredTransactions = (transactions || []).filter((t: any) => 
    categoryFilter === "all" || t.categoryId === categoryFilter
  );

  const categoryMap = (categories || []).reduce((map: any, cat: any) => {
    map[cat.id] = cat;
    return map;
  }, {});

  if (isLoading) {
    return (
      <MobileLayout title="Transactions">
        <div className="p-4 space-y-4">
          <Skeleton className="h-10 w-full" />
          {[1, 2, 3, 4, 5].map(i => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout title="Transactions">
      <div className="p-4">
        {/* Filter */}
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full" data-testid="select-category-filter">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {(categories || []).map((category: any) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Transactions List */}
        {filteredTransactions.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground" data-testid="text-no-transactions">
              No transactions found. Add your first transaction!
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredTransactions.map((transaction: any) => {
              const category = categoryMap[transaction.categoryId];
              
              return (
                <Card key={transaction.id} className="p-4" data-testid={`transaction-${transaction.id}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-medium text-foreground" data-testid={`text-description-${transaction.id}`}>
                          {transaction.description}
                        </h3>
                        <span className={`font-semibold ${
                          transaction.type === "income" ? "text-accent" : "text-destructive"
                        }`} data-testid={`text-amount-${transaction.id}`}>
                          {transaction.type === "income" ? "+" : "-"}{formatCurrency(parseFloat(transaction.amount))}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span data-testid={`text-category-${transaction.id}`}>{category?.name || "Unknown"}</span>
                        <span data-testid={`text-date-${transaction.id}`}>
                          {format(new Date(transaction.date), "MMM d, yyyy")}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteTransactionMutation.mutate(transaction.id)}
                      className="ml-2 text-destructive hover:text-destructive"
                      data-testid={`button-delete-${transaction.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
