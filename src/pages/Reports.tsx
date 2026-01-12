import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/PageHeader';
import { useTransactions } from '@/lib/queries/transactions';
import { useCategories } from '@/lib/queries/categories';
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCurrency, formatMonth } from '@/lib/utils';

const COLORS = [
  'hsl(158, 64%, 51%)',
  'hsl(220, 70%, 55%)',
  'hsl(25, 95%, 53%)',
  'hsl(280, 65%, 55%)',
  'hsl(38, 92%, 50%)',
  'hsl(0, 72%, 50%)',
  'hsl(330, 65%, 50%)',
];

const Reports: React.FC = () => {
  const { t } = useTranslation('reports');

  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [dateRange, setDateRange] = useState({
    start: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`,
    end: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()}`,
  });
  const [rangeGenerated, setRangeGenerated] = useState(false);

  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions({
    month: selectedMonth,
    year: selectedYear,
  });

  const { data: rangeTransactions = [], isLoading: rangeLoading } = useTransactions({
    dateFrom: rangeGenerated ? dateRange.start : undefined,
    dateTo: rangeGenerated ? dateRange.end : undefined,
  });

  const { data: categories = [], isLoading: categoriesLoading } = useCategories();

  const currentMonthFormatted = formatMonth(selectedMonth, selectedYear);

  // Calculate expense by category for monthly view
  const expenseByCategory = useMemo(() => {
    return transactions
      .filter(tr => tr.type === 'expense')
      .reduce((acc, tr) => {
        const category = categories.find(c => c.id === tr.categoryId);
        const name = category?.name || t('other');
        acc[name] = (acc[name] || 0) + tr.amount;
        return acc;
      }, {} as Record<string, number>);
  }, [transactions, categories, t]);

  const pieData = useMemo(() => {
    return Object.entries(expenseByCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [expenseByCategory]);

  // Generate weekly trend data from transactions
  const trendData = useMemo(() => {
    const weeks: Record<number, { income: number; expense: number }> = {};

    transactions.forEach(tr => {
      const date = new Date(tr.date);
      const weekNum = Math.ceil(date.getDate() / 7);
      if (!weeks[weekNum]) {
        weeks[weekNum] = { income: 0, expense: 0 };
      }
      if (tr.type === 'income') {
        weeks[weekNum].income += tr.amount;
      } else {
        weeks[weekNum].expense += tr.amount;
      }
    });

    return Object.entries(weeks)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([week, data]) => ({
        name: t('charts.week', { number: week }),
        income: data.income,
        expense: data.expense,
        balance: data.income - data.expense,
      }));
  }, [transactions, t]);

  // Summary calculations
  const totalIncome = useMemo(() => {
    return transactions
      .filter(tr => tr.type === 'income')
      .reduce((sum, tr) => sum + tr.amount, 0);
  }, [transactions]);

  const totalExpense = useMemo(() => {
    return transactions
      .filter(tr => tr.type === 'expense')
      .reduce((sum, tr) => sum + tr.amount, 0);
  }, [transactions]);

  // Range report calculations
  const rangeExpenseByCategory = useMemo(() => {
    if (!rangeGenerated) return {};
    return rangeTransactions
      .filter(tr => tr.type === 'expense')
      .reduce((acc, tr) => {
        const category = categories.find(c => c.id === tr.categoryId);
        const name = category?.name || t('other');
        acc[name] = (acc[name] || 0) + tr.amount;
        return acc;
      }, {} as Record<string, number>);
  }, [rangeTransactions, categories, rangeGenerated, t]);

  const rangePieData = useMemo(() => {
    return Object.entries(rangeExpenseByCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [rangeExpenseByCategory]);

  const rangeTotalIncome = useMemo(() => {
    if (!rangeGenerated) return 0;
    return rangeTransactions
      .filter(tr => tr.type === 'income')
      .reduce((sum, tr) => sum + tr.amount, 0);
  }, [rangeTransactions, rangeGenerated]);

  const rangeTotalExpense = useMemo(() => {
    if (!rangeGenerated) return 0;
    return rangeTransactions
      .filter(tr => tr.type === 'expense')
      .reduce((sum, tr) => sum + tr.amount, 0);
  }, [rangeTransactions, rangeGenerated]);

  const handleGenerateReport = () => {
    setRangeGenerated(true);
  };

  const isLoading = transactionsLoading || categoriesLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={t('page.title')}
          description={t('page.description')}
        />
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('page.title')}
        description={t('page.description')}
      />

      <Tabs defaultValue="monthly">
        <TabsList>
          <TabsTrigger value="monthly">{t('tabs.monthly')}</TabsTrigger>
          <TabsTrigger value="range">{t('tabs.range')}</TabsTrigger>
        </TabsList>

        <TabsContent value="monthly" className="mt-4 space-y-6">
          {/* Month selector */}
          <Card>
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
                <div className="space-y-2 w-full sm:w-auto">
                  <Label htmlFor="month">{t('period.month')}</Label>
                  <Input
                    id="month"
                    type="month"
                    className="w-full sm:w-48"
                    value={`${selectedYear}-${String(selectedMonth).padStart(2, '0')}`}
                    onChange={(e) => {
                      const [year, month] = e.target.value.split('-');
                      setSelectedYear(parseInt(year));
                      setSelectedMonth(parseInt(month));
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground capitalize">
                {currentMonthFormatted}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <div className="text-center text-muted-foreground py-12">
                  {t('empty.noTransactions')}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Pie Chart */}
                  <div>
                    <h3 className="text-sm font-medium mb-4">{t('charts.byCategory')}</h3>
                    {pieData.length === 0 ? (
                      <div className="h-64 flex items-center justify-center text-muted-foreground">
                        {t('empty.noExpenses')}
                      </div>
                    ) : (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={2}
                              dataKey="value"
                              label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                              labelLine={false}
                            >
                              {pieData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value: number) => formatCurrency(value)}
                              contentStyle={{
                                backgroundColor: 'hsl(var(--card))',
                                border: '1px solid hsl(var(--border))',
                                borderRadius: 'var(--radius)',
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  {/* Trend Chart */}
                  <div>
                    <h3 className="text-sm font-medium mb-4">{t('charts.trendBalance')}</h3>
                    {trendData.length === 0 ? (
                      <div className="h-64 flex items-center justify-center text-muted-foreground">
                        {t('empty.noData')}
                      </div>
                    ) : (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={trendData}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip
                              formatter={(value: number) => formatCurrency(value)}
                              contentStyle={{
                                backgroundColor: 'hsl(var(--card))',
                                border: '1px solid hsl(var(--border))',
                                borderRadius: 'var(--radius)',
                              }}
                            />
                            <Legend />
                            <Area
                              type="monotone"
                              dataKey="income"
                              name={t('summary.income')}
                              stackId="1"
                              stroke="hsl(var(--income))"
                              fill="hsl(var(--income) / 0.3)"
                            />
                            <Area
                              type="monotone"
                              dataKey="expense"
                              name={t('summary.expenses')}
                              stackId="2"
                              stroke="hsl(var(--expense))"
                              fill="hsl(var(--expense) / 0.3)"
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Summary Table */}
          {transactions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t('summary.title')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('categoryBreakdown.category')}</TableHead>
                      <TableHead className="text-right">{t('categoryBreakdown.amount')}</TableHead>
                      <TableHead className="text-right">{t('categoryBreakdown.percentage')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pieData.map((item, index) => (
                      <TableRow key={item.name}>
                        <TableCell className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          {item.name}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {formatCurrency(item.value)}
                        </TableCell>
                        <TableCell className="text-right">
                          {totalExpense > 0 ? ((item.value / totalExpense) * 100).toFixed(1) : '0.0'}%
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="font-medium border-t-2">
                      <TableCell>{t('summary.totalExpense')}</TableCell>
                      <TableCell className="text-right font-mono text-expense">
                        {formatCurrency(totalExpense)}
                      </TableCell>
                      <TableCell className="text-right">100%</TableCell>
                    </TableRow>
                    <TableRow className="font-medium">
                      <TableCell>{t('summary.totalIncome')}</TableCell>
                      <TableCell className="text-right font-mono text-income">
                        {formatCurrency(totalIncome)}
                      </TableCell>
                      <TableCell className="text-right">—</TableCell>
                    </TableRow>
                    <TableRow className="font-bold">
                      <TableCell>{t('summary.balance')}</TableCell>
                      <TableCell className={`text-right font-mono ${totalIncome - totalExpense >= 0 ? 'text-income' : 'text-expense'}`}>
                        {formatCurrency(totalIncome - totalExpense)}
                      </TableCell>
                      <TableCell className="text-right">—</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="range" className="mt-4 space-y-6">
          <Card>
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
                <div className="grid grid-cols-2 sm:flex gap-3 sm:gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-date">{t('period.from')}</Label>
                    <Input
                      id="start-date"
                      type="date"
                      className="w-full"
                      value={dateRange.start}
                      onChange={(e) => {
                        setDateRange(prev => ({ ...prev, start: e.target.value }));
                        setRangeGenerated(false);
                      }}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-date">{t('period.to')}</Label>
                    <Input
                      id="end-date"
                      type="date"
                      className="w-full"
                      value={dateRange.end}
                      onChange={(e) => {
                        setDateRange(prev => ({ ...prev, end: e.target.value }));
                        setRangeGenerated(false);
                      }}
                    />
                  </div>
                </div>
                <Button onClick={handleGenerateReport} disabled={rangeLoading} className="w-full sm:w-auto">
                  {rangeLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('actions.generateReport')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {!rangeGenerated ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                {t('empty.selectRange')}
              </CardContent>
            </Card>
          ) : rangeTransactions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                {t('empty.noTransactionsRange')}
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {dateRange.start} — {dateRange.end}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Pie Chart */}
                    <div>
                      <h3 className="text-sm font-medium mb-4">{t('charts.byCategory')}</h3>
                      {rangePieData.length === 0 ? (
                        <div className="h-64 flex items-center justify-center text-muted-foreground">
                          {t('empty.noExpensesRange')}
                        </div>
                      ) : (
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={rangePieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={2}
                                dataKey="value"
                                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                labelLine={false}
                              >
                                {rangePieData.map((_, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip
                                formatter={(value: number) => formatCurrency(value)}
                                contentStyle={{
                                  backgroundColor: 'hsl(var(--card))',
                                  border: '1px solid hsl(var(--border))',
                                  borderRadius: 'var(--radius)',
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    {/* Summary stats */}
                    <div className="flex flex-col justify-center gap-4">
                      <div className="p-4 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">{t('summary.income')}</p>
                        <p className="text-2xl font-bold text-income">{formatCurrency(rangeTotalIncome)}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">{t('summary.expenses')}</p>
                        <p className="text-2xl font-bold text-expense">{formatCurrency(rangeTotalExpense)}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">{t('summary.balance')}</p>
                        <p className={`text-2xl font-bold ${rangeTotalIncome - rangeTotalExpense >= 0 ? 'text-income' : 'text-expense'}`}>
                          {formatCurrency(rangeTotalIncome - rangeTotalExpense)}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Summary Table */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {t('summary.expensesSummary')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('categoryBreakdown.category')}</TableHead>
                        <TableHead className="text-right">{t('categoryBreakdown.amount')}</TableHead>
                        <TableHead className="text-right">{t('categoryBreakdown.percentage')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rangePieData.map((item, index) => (
                        <TableRow key={item.name}>
                          <TableCell className="flex items-center gap-2">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            {item.name}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {formatCurrency(item.value)}
                          </TableCell>
                          <TableCell className="text-right">
                            {rangeTotalExpense > 0 ? ((item.value / rangeTotalExpense) * 100).toFixed(1) : '0.0'}%
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="font-bold border-t-2">
                        <TableCell>{t('summary.total')}</TableCell>
                        <TableCell className="text-right font-mono text-expense">
                          {formatCurrency(rangeTotalExpense)}
                        </TableCell>
                        <TableCell className="text-right">100%</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Reports;
