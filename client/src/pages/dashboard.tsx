import { format } from "date-fns";
import MobileLayout from "@/components/layout/mobile-layout";
import BalanceOverview from "@/components/dashboard/balance-overview";
import QuickStats from "@/components/dashboard/quick-stats";
import SpendingChart from "@/components/dashboard/spending-chart";
import RecentTransactions from "@/components/dashboard/recent-transactions";
import BudgetProgress from "@/components/dashboard/budget-progress";

export default function Dashboard() {
  const currentMonth = format(new Date(), "MMMM yyyy");

  return (
    <MobileLayout title="ExpenseTracker" subtitle={currentMonth}>
      <div className="space-y-6">
        <BalanceOverview />
        <QuickStats />
        <SpendingChart />
        <RecentTransactions />
        <BudgetProgress />
      </div>
    </MobileLayout>
  );
}
