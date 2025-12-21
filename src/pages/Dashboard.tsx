import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CalendarDays,
  TrendingUp,
  TrendingDown,
  Scale,
  ArrowRight,
  CheckCircle,
  Circle,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { useDashboard } from '@/lib/queries/dashboard';
import { useDailyPlan } from '@/lib/queries/daily-plan';
import { useTasks } from '@/lib/queries/tasks';

const Dashboard: React.FC = () => {
  // Get current date info
  const today = useMemo(() => {
    const now = new Date();
    return {
      dateString: now.toISOString().split('T')[0],
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    };
  }, []);

  // Fetch real data from API
  const { data: dashboardData, isLoading: isDashboardLoading } = useDashboard(
    today.month,
    today.year
  );
  const { data: dailyPlan, isLoading: isDailyPlanLoading } = useDailyPlan(today.dateString);
  const { data: tasks, isLoading: isTasksLoading } = useTasks();

  // Process daily plan items
  const todayPlanItems = useMemo(() => {
    if (!dailyPlan?.items) return [];
    return dailyPlan.items.slice(0, 6);
  }, [dailyPlan]);

  // Process upcoming tasks
  const upcomingTasks = useMemo(() => {
    if (!tasks) return [];
    return tasks
      .filter(t => t.dueDate && t.status !== 'done')
      .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
      .slice(0, 4);
  }, [tasks]);

  // Extract dashboard values with defaults
  const monthlyIncome = dashboardData?.totalIncome ?? 0;
  const monthlyExpense = dashboardData?.totalExpense ?? 0;
  const balance = dashboardData?.balance ?? 0;
  const topCategories = dashboardData?.topCategories ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Przegląd Twojego dnia i finansów"
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Plan */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              Plan dnia (dzisiaj)
            </CardTitle>
            <Link to="/day-plan">
              <Button variant="ghost" size="sm" className="gap-1">
                Otwórz plan
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {isDailyPlanLoading ? (
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : todayPlanItems.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                Brak planu na dzisiaj. Zaplanuj swój dzień!
              </div>
            ) : (
              <div className="space-y-2">
                {todayPlanItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors"
                  >
                    {item.done ? (
                      <CheckCircle className="h-4 w-4 text-success" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className={item.done ? 'line-through text-muted-foreground' : ''}>
                      {item.title}
                    </span>
                    {item.taskId && (
                      <Badge variant="outline" className="ml-auto text-xs">
                        Zadanie
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Finance Summary */}
        <div className="space-y-4">
          {isDashboardLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-20 sm:h-24 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <StatCard
                title="Przychody"
                value={formatCurrency(monthlyIncome)}
                icon={TrendingUp}
                variant="income"
              />
              <StatCard
                title="Wydatki"
                value={formatCurrency(monthlyExpense)}
                icon={TrendingDown}
                variant="expense"
              />
              <StatCard
                title="Bilans"
                value={formatCurrency(balance)}
                icon={Scale}
                variant={balance >= 0 ? 'income' : 'expense'}
              />
            </div>
          )}

          {/* Month Summary */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {dashboardData?.monthName || 'Podsumowanie miesiąca'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isDashboardLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : (
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold">
                    {formatCurrency(balance)}
                  </div>
                  <Badge variant={balance >= 0 ? 'default' : 'destructive'}>
                    {balance >= 0 ? 'Na plusie' : 'Na minusie'}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <Clock className="h-5 w-5 text-warning" />
              Najbliższe terminy
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isTasksLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : upcomingTasks.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                Brak nadchodzących terminów
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingTasks.map((task) => {
                  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
                  const isToday = task.dueDate === today.dateString;
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        {isOverdue && <AlertTriangle className="h-4 w-4 text-expense" />}
                        <span className="text-sm">{task.title}</span>
                      </div>
                      <Badge
                        variant={isOverdue ? 'destructive' : isToday ? 'default' : 'secondary'}
                      >
                        {task.dueDate}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Expense Categories */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium">Top kategorie wydatków</CardTitle>
          </CardHeader>
          <CardContent>
            {isDashboardLoading ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : topCategories.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">
                Brak danych o wydatkach
              </div>
            ) : (
              <div className="space-y-4">
                {topCategories.map((cat) => {
                  const percentage = monthlyExpense > 0 ? (cat.amount / monthlyExpense) * 100 : 0;
                  return (
                    <div key={cat.categoryId} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>{cat.categoryName}</span>
                        <span className="font-medium">{formatCurrency(cat.amount)}</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
