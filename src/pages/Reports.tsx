import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared/PageHeader';
import { mockTransactions, mockCategories, formatCurrency } from '@/lib/mock-data';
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
  const [dateRange, setDateRange] = useState({
    start: '2024-12-01',
    end: '2024-12-31',
  });

  // Calculate expense by category
  const expenseByCategory = mockTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const category = mockCategories.find(c => c.id === t.categoryId);
      const name = category?.name || 'Inne';
      acc[name] = (acc[name] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const pieData = Object.entries(expenseByCategory).map(([name, value]) => ({
    name,
    value,
  }));

  // Balance trend data
  const trendData = [
    { name: 'Tydzień 1', przychody: 3500, wydatki: 1200, bilans: 2300 },
    { name: 'Tydzień 2', przychody: 1500, wydatki: 980, bilans: 520 },
    { name: 'Tydzień 3', przychody: 5000, wydatki: 1450, bilans: 3550 },
    { name: 'Tydzień 4', przychody: 500, wydatki: 870, bilans: -370 },
  ];

  // Summary table data
  const totalIncome = mockTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = mockTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Raporty"
        description="Analizuj swoje finanse"
      />

      <Tabs defaultValue="monthly">
        <TabsList>
          <TabsTrigger value="monthly">Miesięczny</TabsTrigger>
          <TabsTrigger value="range">Zakres dat</TabsTrigger>
        </TabsList>

        <TabsContent value="monthly" className="mt-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Grudzień 2024
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div>
                  <h3 className="text-sm font-medium mb-4">Wydatki wg kategorii</h3>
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
                </div>

                {/* Trend Chart */}
                <div>
                  <h3 className="text-sm font-medium mb-4">Trend bilansu</h3>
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
                          dataKey="przychody"
                          stackId="1"
                          stroke="hsl(var(--income))"
                          fill="hsl(var(--income) / 0.3)"
                        />
                        <Area
                          type="monotone"
                          dataKey="wydatki"
                          stackId="2"
                          stroke="hsl(var(--expense))"
                          fill="hsl(var(--expense) / 0.3)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Podsumowanie
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kategoria</TableHead>
                    <TableHead className="text-right">Kwota</TableHead>
                    <TableHead className="text-right">Udział %</TableHead>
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
                        {((item.value / totalExpense) * 100).toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-medium border-t-2">
                    <TableCell>Razem wydatki</TableCell>
                    <TableCell className="text-right font-mono text-expense">
                      {formatCurrency(totalExpense)}
                    </TableCell>
                    <TableCell className="text-right">100%</TableCell>
                  </TableRow>
                  <TableRow className="font-medium">
                    <TableCell>Razem przychody</TableCell>
                    <TableCell className="text-right font-mono text-income">
                      {formatCurrency(totalIncome)}
                    </TableCell>
                    <TableCell className="text-right">—</TableCell>
                  </TableRow>
                  <TableRow className="font-bold">
                    <TableCell>Bilans</TableCell>
                    <TableCell className={`text-right font-mono ${totalIncome - totalExpense >= 0 ? 'text-income' : 'text-expense'}`}>
                      {formatCurrency(totalIncome - totalExpense)}
                    </TableCell>
                    <TableCell className="text-right">—</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="range" className="mt-4 space-y-6">
          <Card>
            <CardContent className="py-4">
              <div className="flex items-end gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Od</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">Do</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  />
                </div>
                <Button>Generuj raport</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Wybierz zakres dat i kliknij "Generuj raport", aby zobaczyć analizę.
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Reports;
