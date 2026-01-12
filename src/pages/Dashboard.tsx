import React, { useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { listen } from '@tauri-apps/api/event';
import { useQueryClient } from '@tanstack/react-query';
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
  ListTodo,
  Loader2,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { useDashboard } from '@/lib/queries/dashboard';
import { useDailyPlan } from '@/lib/queries/daily-plan';
import { useTasks, useUpdateTask, taskKeys, TASKS_CHANGED_EVENT } from '@/lib/queries/tasks';

const Dashboard: React.FC = () => {
  const { t } = useTranslation('dashboard');
  const { t: tTasks } = useTranslation('tasks');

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
  const queryClient = useQueryClient();
  const { data: dashboardData, isLoading: isDashboardLoading } = useDashboard(
    today.month,
    today.year
  );
  const { data: dailyPlan, isLoading: isDailyPlanLoading } = useDailyPlan(today.dateString);
  const { data: tasks, isLoading: isTasksLoading } = useTasks();
  const updateTask = useUpdateTask();

  // Listen for task changes from widget window
  useEffect(() => {
    const unlisten = listen(TASKS_CHANGED_EVENT, () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    });

    return () => {
      unlisten.then(fn => fn());
    };
  }, [queryClient]);

  // Process tasks to do (not done, sorted by priority and due date)
  const todoTasks = useMemo(() => {
    if (!tasks) return [];
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return tasks
      .filter(t => t.status !== 'done')
      .sort((a, b) => {
        // First by priority (high -> medium -> low)
        const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
        if (priorityDiff !== 0) return priorityDiff;
        // Then by due date (tasks with due date first)
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        return 0;
      })
      .slice(0, 8);
  }, [tasks]);

  // Handler for marking task as done
  const handleMarkTaskDone = async (taskId: string) => {
    try {
      await updateTask.mutateAsync({
        id: taskId,
        dto: { status: 'done' }
      });
      toast({
        title: t('toast.taskCompleted'),
        duration: 2000,
      });
    } catch {
      toast({
        title: t('toast.markFailed'),
        variant: 'destructive',
      });
    }
  };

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

  const priorityLabels = {
    high: tTasks('priority.high'),
    medium: tTasks('priority.medium'),
    low: tTasks('priority.low'),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('page.title')}
        description={t('page.description')}
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Plan */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              {t('dayPlan.title')}
            </CardTitle>
            <Link to="/day-plan">
              <Button variant="ghost" size="sm" className="gap-1">
                {t('dayPlan.openPlan')}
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
                {t('dayPlan.empty')}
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
                        {t('dayPlan.task')}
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
                title={t('finance.income')}
                value={formatCurrency(monthlyIncome)}
                icon={TrendingUp}
                variant="income"
              />
              <StatCard
                title={t('finance.expense')}
                value={formatCurrency(monthlyExpense)}
                icon={TrendingDown}
                variant="expense"
              />
              <StatCard
                title={t('finance.balance')}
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
                {dashboardData?.monthName || t('finance.monthSummary')}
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
                    {balance >= 0 ? t('finance.positive') : t('finance.negative')}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tasks To Do Widget */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <ListTodo className="h-5 w-5 text-primary" />
            {t('tasks.title')}
          </CardTitle>
          <Link to="/tasks">
            <Button variant="ghost" size="sm" className="gap-1">
              {t('tasks.viewAll')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isTasksLoading ? (
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : todoTasks.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              {t('tasks.empty')}
            </div>
          ) : (
            <div className="space-y-2">
              {todoTasks.map((task) => {
                const priorityColors = {
                  high: 'destructive',
                  medium: 'default',
                  low: 'secondary',
                } as const;
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();

                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors group"
                  >
                    <button
                      onClick={() => handleMarkTaskDone(task.id)}
                      className="flex-shrink-0 text-muted-foreground hover:text-primary transition-colors"
                      disabled={updateTask.isPending}
                      aria-label={task.title}
                    >
                      {updateTask.isPending ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <Badge variant={priorityColors[task.priority]} className="flex-shrink-0 text-xs">
                      {priorityLabels[task.priority]}
                    </Badge>
                    <span className="flex-1 text-sm truncate">{task.title}</span>
                    {task.dueDate && (
                      <Badge
                        variant={isOverdue ? 'destructive' : 'outline'}
                        className="flex-shrink-0 text-xs"
                      >
                        {task.dueDate}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center gap-2">
              <Clock className="h-5 w-5 text-warning" />
              {t('deadlines.title')}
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
                {t('deadlines.empty')}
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
            <CardTitle className="text-lg font-medium">{t('topCategories.title')}</CardTitle>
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
                {t('topCategories.empty')}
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
