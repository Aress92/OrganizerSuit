import React, { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, PiggyBank } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { mockBudgets, mockCategories, Budget, formatCurrency } from '@/lib/mock-data';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const Budgets: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState('2024-12');
  const [budgets, setBudgets] = useState<Budget[]>(mockBudgets);
  const [dialogOpen, setDialogOpen] = useState(false);

  const currentBudgets = budgets.filter(b => b.month === selectedMonth);

  const getCategoryName = (categoryId: string) => {
    return mockCategories.find(c => c.id === categoryId)?.name || '—';
  };

  const getCategoryColor = (categoryId: string) => {
    return mockCategories.find(c => c.id === categoryId)?.color || 'hsl(var(--muted))';
  };

  const parseMonth = (monthStr: string) => {
    const [year, month] = monthStr.split('-').map(Number);
    return new Date(year, month - 1);
  };

  const formatMonth = (monthStr: string) => {
    const date = parseMonth(monthStr);
    return date.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
  };

  const goToPreviousMonth = () => {
    const date = parseMonth(selectedMonth);
    date.setMonth(date.getMonth() - 1);
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const goToNextMonth = () => {
    const date = parseMonth(selectedMonth);
    date.setMonth(date.getMonth() + 1);
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleAddBudget = () => {
    toast({
      title: 'Dodano budżet',
      duration: 2000,
    });
    setDialogOpen(false);
  };

  const totalLimit = currentBudgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = currentBudgets.reduce((sum, b) => sum + b.spent, 0);
  const totalProgress = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budżety"
        description="Kontroluj wydatki w ramach kategorii"
      >
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Dodaj budżet
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nowy budżet</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Kategoria</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Wybierz kategorię" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockCategories
                      .filter(c => c.type === 'expense')
                      .map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget-limit">Limit (PLN)</Label>
                <Input id="budget-limit" type="number" step="0.01" placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Miesiąc</Label>
                <Input type="month" defaultValue={selectedMonth} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Anuluj
              </Button>
              <Button onClick={handleAddBudget}>Dodaj</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {/* Month Navigation */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={goToPreviousMonth}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="text-center">
              <p className="text-lg font-medium capitalize">
                {formatMonth(selectedMonth)}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={goToNextMonth}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      {currentBudgets.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Podsumowanie miesiąca
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Wykorzystano</span>
                <span className="font-medium">
                  {formatCurrency(totalSpent)} / {formatCurrency(totalLimit)}
                </span>
              </div>
              <Progress
                value={totalProgress}
                className={cn(
                  'h-3',
                  totalProgress > 100 && '[&>div]:bg-expense'
                )}
              />
              <p className={cn(
                'text-sm',
                totalProgress > 100 ? 'text-expense' : totalProgress > 80 ? 'text-warning' : 'text-muted-foreground'
              )}>
                {totalProgress > 100
                  ? `Przekroczono budżet o ${formatCurrency(totalSpent - totalLimit)}`
                  : `Pozostało ${formatCurrency(totalLimit - totalSpent)}`
                }
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Budget List */}
      {currentBudgets.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="Nie masz budżetów dla tego miesiąca"
          description="Dodaj budżet, aby kontrolować swoje wydatki w wybranych kategoriach"
          actionLabel="Dodaj budżet"
          onAction={() => setDialogOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currentBudgets.map((budget) => {
            const progress = (budget.spent / budget.limit) * 100;
            const isOverBudget = progress > 100;
            const isWarning = progress > 80 && progress <= 100;
            const color = getCategoryColor(budget.categoryId);

            return (
              <Card key={budget.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-medium">{getCategoryName(budget.categoryId)}</span>
                    </div>
                    <span className={cn(
                      'text-sm font-medium',
                      isOverBudget ? 'text-expense' : isWarning ? 'text-warning' : 'text-muted-foreground'
                    )}>
                      {Math.round(progress)}%
                    </span>
                  </div>
                  <Progress
                    value={Math.min(progress, 100)}
                    className={cn(
                      'h-2 mb-2',
                      isOverBudget && '[&>div]:bg-expense',
                      isWarning && '[&>div]:bg-warning'
                    )}
                  />
                  <div className="flex items-center justify-between text-sm">
                    <span className={cn(
                      isOverBudget ? 'text-expense' : 'text-muted-foreground'
                    )}>
                      {formatCurrency(budget.spent)}
                    </span>
                    <span className="text-muted-foreground">
                      z {formatCurrency(budget.limit)}
                    </span>
                  </div>
                  {isOverBudget && (
                    <p className="text-xs text-expense mt-2">
                      Przekroczono o {formatCurrency(budget.spent - budget.limit)}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Budgets;
