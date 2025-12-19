import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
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
import {
  mockDayPlanItems,
  mockTasks,
  mockTransactions,
  mockCategories,
  formatCurrency,
} from '@/lib/mock-data';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';

const trendData = [
  { name: 'Tydzień 1', wydatki: 1200 },
  { name: 'Tydzień 2', wydatki: 980 },
  { name: 'Tydzień 3', wydatki: 1450 },
  { name: 'Tydzień 4', wydatki: 870 },
];

const Dashboard: React.FC = () => {
  const todayPlan = mockDayPlanItems.slice(0, 6);
  const upcomingTasks = mockTasks
    .filter(t => t.dueDate && t.status !== 'done')
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 4);

  const monthlyIncome = mockTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = mockTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = monthlyIncome - monthlyExpense;

  // Top expense categories
  const expenseByCategory = mockTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.categoryId] = (acc[t.categoryId] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const topCategories = Object.entries(expenseByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4)
    .map(([catId, amount]) => {
      const category = mockCategories.find(c => c.id === catId);
      return { category, amount };
    });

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
            <div className="space-y-2">
              {todayPlan.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors"
                >
                  {item.completed ? (
                    <CheckCircle className="h-4 w-4 text-success" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className={item.completed ? 'line-through text-muted-foreground' : ''}>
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
          </CardContent>
        </Card>

        {/* Finance Summary */}
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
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

          {/* Mini Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Trend wydatków (grudzień)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11 }}
                      className="text-muted-foreground"
                    />
                    <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                    <RechartsTooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: 'var(--radius)',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="wydatki"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary) / 0.2)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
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
            <div className="space-y-3">
              {upcomingTasks.map((task) => {
                const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
                const isToday = task.dueDate === new Date().toISOString().split('T')[0];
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
          </CardContent>
        </Card>

        {/* Top Expense Categories */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium">Top kategorie wydatków</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topCategories.map(({ category, amount }) => {
                if (!category) return null;
                const percentage = (amount / monthlyExpense) * 100;
                return (
                  <div key={category.id} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span>{category.name}</span>
                      <span className="font-medium">{formatCurrency(amount)}</span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
