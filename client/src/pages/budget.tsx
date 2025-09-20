import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import MobileLayout from "@/components/layout/mobile-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/lib/currency";
import { insertBudgetSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { Skeleton } from "@/components/ui/skeleton";

const formSchema = insertBudgetSchema.extend({
  amount: z.string().min(1, "Amount is required"),
  startDate: z.string(),
  endDate: z.string(),
});

type FormData = z.infer<typeof formSchema>;

export default function Budget() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: budgets, isLoading } = useQuery({
    queryKey: ["/api/budgets"],
  });

  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
  });

  const { data: transactions } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: "",
      categoryId: "",
      period: "monthly",
      alertThreshold: 80,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0],
    },
  });

  const createBudgetMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/budgets", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/budgets"] });
      toast({ title: "Success", description: "Budget created successfully" });
      form.reset();
      setIsCreateModalOpen(false);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create budget", variant: "destructive" });
    },
  });

  const deleteBudgetMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/budgets/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/budgets"] });
      toast({ title: "Success", description: "Budget deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete budget", variant: "destructive" });
    },
  });

  const onSubmit = (data: FormData) => {
    createBudgetMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <MobileLayout title="Budget">
        <div className="p-4 space-y-4">
          <Skeleton className="h-10 w-full" />
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </MobileLayout>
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

  const availableCategories = (categories || []).filter((cat: any) => 
    cat.name !== "Income" && !(budgets || []).some((budget: any) => budget.categoryId === cat.id)
  );

  return (
    <MobileLayout title="Budget">
      <div className="p-4">
        {/* Create Budget Button */}
        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button className="w-full mb-4" data-testid="button-create-budget">
              <Plus className="w-4 h-4 mr-2" />
              Create Budget
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Budget</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="categoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-budget-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {(availableCategories || []).map((category: any) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Budget Amount</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          data-testid="input-budget-amount"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="period"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Period</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-budget-period">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="yearly">Yearly</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createBudgetMutation.isPending}
                  data-testid="button-save-budget"
                >
                  {createBudgetMutation.isPending ? "Creating..." : "Create Budget"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Budget List */}
        {budgetProgress.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground" data-testid="text-no-budgets">
              No budgets created yet. Create your first budget to start tracking your spending!
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {budgetProgress.map((budget: any) => (
              <Card key={budget.id} className="p-4" data-testid={`budget-card-${budget.id}`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-foreground" data-testid={`text-budget-category-${budget.id}`}>
                    {budget.category?.name || "Unknown Category"}
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteBudgetMutation.mutate(budget.id)}
                    className="text-destructive hover:text-destructive"
                    data-testid={`button-delete-budget-${budget.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className={budget.isOverBudget ? "text-destructive" : "text-muted-foreground"} data-testid={`text-budget-spent-${budget.id}`}>
                      {formatCurrency(budget.spent)} / {formatCurrency(budget.budgetAmount)}
                    </span>
                    <span className={budget.isOverBudget ? "text-destructive" : "text-foreground"} data-testid={`text-budget-percentage-${budget.id}`}>
                      {Math.round(budget.percentage)}%
                    </span>
                  </div>
                  
                  <Progress 
                    value={budget.percentage} 
                    className="h-2"
                    data-testid={`progress-budget-${budget.id}`}
                  />
                  
                  {budget.isOverBudget && (
                    <p className="text-xs text-destructive" data-testid={`text-over-budget-${budget.id}`}>
                      Over budget by {formatCurrency(budget.overAmount)}
                    </p>
                  )}
                  
                  <p className="text-xs text-muted-foreground capitalize" data-testid={`text-budget-period-${budget.id}`}>
                    {budget.period} budget
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MobileLayout>
  );
}
