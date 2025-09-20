import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

export default function SpendingChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<Chart | null>(null);

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["/api/transactions"],
  });

  useEffect(() => {
    if (!transactions || !canvasRef.current) return;

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Destroy existing chart
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    // Get last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date;
    }).reverse();

    const dailyExpenses = last7Days.map(date => {
      const dayExpenses = (transactions || [])
        .filter((t: any) => t.type === "expense")
        .filter((t: any) => {
          const transactionDate = new Date(t.date);
          return transactionDate.toDateString() === date.toDateString();
        })
        .reduce((sum: number, t: any) => sum + parseFloat(t.amount), 0);
      return dayExpenses;
    });

    const labels = last7Days.map(date => 
      date.toLocaleDateString('en-US', { weekday: 'short' })
    );

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Daily Spending',
          data: dailyExpenses,
          borderColor: 'hsl(210, 100%, 50%)',
          backgroundColor: 'hsl(210, 100%, 50%, 0.1)',
          tension: 0.4,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            display: false
          },
          x: {
            display: true,
            grid: {
              display: false
            }
          }
        }
      }
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [transactions]);

  if (isLoading) {
    return (
      <section className="px-4 mb-6">
        <Card className="p-4">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-48 w-full" />
        </Card>
      </section>
    );
  }

  return (
    <section className="px-4 mb-6">
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" data-testid="title-spending-chart">Spending Overview</h3>
          <Select defaultValue="week">
            <SelectTrigger className="w-auto text-sm bg-transparent border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="h-48">
          <canvas ref={canvasRef} data-testid="chart-spending" />
        </div>
      </Card>
    </section>
  );
}
