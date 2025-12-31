import React, { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, PiggyBank, Trash2, Loader2 } from 'lucide-react';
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
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useBudgets, useCreateBudget, useDeleteBudget } from '@/lib/queries/budgets';
import { useCategories } from '@/lib/queries/categories';
import { useTransactions } from '@/lib/queries/transactions';
import { CreateBudgetDto } from '@/lib/tauri-api';
import { toast } from '@/hooks/use-toast';
import { cn, formatCurrency, formatMonth } from '@/lib/utils';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

interface BudgetFormData {
  categoryId: string;
  limitAmount: string;
}

const emptyFormData: BudgetFormData = {
  categoryId: '',
  limitAmount: '',
};

const Budgets: React.FC = () => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [budgetToDelete, setBudgetToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState<BudgetFormData>(emptyFormData);

  const { data: budgets = [], isLoading: budgetsLoading } = useBudgets({
    month: selectedMonth,
    year: selectedYear,
  });
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  // Convert month/year to date range for filtering
  const dateFrom = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-01`;
  const lastDay = new Date(selectedYear, selectedMonth, 0).getDate();
  const dateTo = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions({
    dateFrom,
    dateTo,
  });
  const createBudget = useCreateBudget();
  const deleteBudget = useDeleteBudget();

  const expenseCategories = categories.filter(c => c.type === 'expense' && c.active);

  // Calculate monthly totals from all transactions
  const monthlyIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyBalance = monthlyIncome - monthlyExpense;

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return 'Ogólny';
    return categories.find(c => c.id === categoryId)?.name || '—';
  };

  const getCategoryColor = (categoryId: string | null) => {
    if (!categoryId) return 'hsl(var(--muted))';
    return categories.find(c => c.id === categoryId)?.color || 'hsl(var(--muted))';
  };

  const currentMonthFormatted = formatMonth(selectedMonth, selectedYear);

  const goToPreviousMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12);
      setSelectedYear(prev => prev - 1);
    } else {
      setSelectedMonth(prev => prev - 1);
    }
  };

  const goToNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1);
      setSelectedYear(prev => prev + 1);
    } else {
      setSelectedMonth(prev => prev + 1);
    }
  };

  const handleNewBudget = () => {
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  const handleAddBudget = async () => {
    const limitAmount = parseFloat(formData.limitAmount);
    if (isNaN(limitAmount) || limitAmount <= 0) {
      toast({
        title: 'Błąd',
        description: 'Limit musi być większy od 0',
        variant: 'destructive',
      });
      return;
    }

    try {
      const dto: CreateBudgetDto = {
        month: selectedMonth,
        year: selectedYear,
        categoryId: formData.categoryId || undefined,
        limitAmount,
      };
      await createBudget.mutateAsync(dto);
      toast({
        title: 'Dodano budżet',
        duration: 2000,
      });
      setDialogOpen(false);
    } catch (error) {
      toast({
        title: 'Błąd',
        description: 'Nie udało się utworzyć budżetu',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteBudget = (id: string) => {
    setBudgetToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (budgetToDelete) {
      try {
        await deleteBudget.mutateAsync(budgetToDelete);
        toast({
          title: 'Usunięto budżet',
          duration: 2000,
        });
      } catch (error) {
        toast({
          title: 'Błąd',
          description: 'Nie udało się usunąć budżetu',
          variant: 'destructive',
        });
      }
    }
    setDeleteDialogOpen(false);
    setBudgetToDelete(null);
  };

  const totalLimit = budgets.reduce((sum, b) => sum + b.limitAmount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spentAmount, 0);
  const totalProgress = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;

  const isLoading = budgetsLoading || categoriesLoading || transactionsLoading;
  const isSaving = createBudget.isPending;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Budżety"
          description="Kontroluj wydatki w ramach kategorii"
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
        title="Budżety"
        description="Kontroluj wydatki w ramach kategorii"
      >
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={handleNewBudget}>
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
                <Select
                  value={formData.categoryId || 'none'}
                  onValueChange={(value) =>
                    setFormData(prev => ({ ...prev, categoryId: value === 'none' ? '' : value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Wybierz kategorię" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Ogólny (wszystkie wydatki)</SelectItem>
                    {expenseCategories.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget-limit">Limit (PLN)</Label>
                <Input
                  id="budget-limit"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={formData.limitAmount}
                  onChange={(e) => setFormData(prev => ({ ...prev, limitAmount: e.target.value }))}
                />
              </div>
              <div className="text-sm text-muted-foreground">
                Budżet dla: <span className="font-medium capitalize">{currentMonthFormatted}</span>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Anuluj
              </Button>
              <Button onClick={handleAddBudget} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Dodaj
              </Button>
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
                {currentMonthFormatted}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={goToNextMonth}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Financial Overview */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <Wallet className="h-4 w-4" />
            Bilans miesiąca
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Income */}
            <div className="p-4 rounded-lg bg-income/10 border border-income/20">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4 text-income" />
                <span className="text-sm text-muted-foreground">Przychody</span>
              </div>
              <p className="text-xl font-bold text-income">
                +{formatCurrency(monthlyIncome)}
              </p>
            </div>

            {/* Expenses */}
            <div className="p-4 rounded-lg bg-expense/10 border border-expense/20">
              <div className="flex items-center gap-2 mb-1">
                <TrendingDown className="h-4 w-4 text-expense" />
                <span className="text-sm text-muted-foreground">Wydatki</span>
              </div>
              <p className="text-xl font-bold text-expense">
                -{formatCurrency(monthlyExpense)}
              </p>
            </div>

            {/* Balance */}
            <div className={cn(
              "p-4 rounded-lg border",
              monthlyBalance >= 0
                ? "bg-income/10 border-income/20"
                : "bg-expense/10 border-expense/20"
            )}>
              <div className="flex items-center gap-2 mb-1">
                <Wallet className="h-4 w-4" />
                <span className="text-sm text-muted-foreground">Bilans</span>
              </div>
              <p className={cn(
                "text-xl font-bold",
                monthlyBalance >= 0 ? "text-income" : "text-expense"
              )}>
                {monthlyBalance >= 0 ? '+' : ''}{formatCurrency(monthlyBalance)}
              </p>
            </div>
          </div>

          {/* Budget remaining info */}
          {totalLimit > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Dostępne z budżetu ({formatCurrency(totalLimit)}):
                </span>
                <span className={cn(
                  "font-medium",
                  totalLimit - totalSpent >= 0 ? "text-income" : "text-expense"
                )}>
                  {formatCurrency(totalLimit - totalSpent)}
                </span>
              </div>
              {monthlyIncome > 0 && (
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-muted-foreground">
                    Razem dostępne (budżet + przychody):
                  </span>
                  <span className={cn(
                    "font-bold",
                    (totalLimit - totalSpent + monthlyIncome) >= 0 ? "text-income" : "text-expense"
                  )}>
                    {formatCurrency(totalLimit - totalSpent + monthlyIncome)}
                  </span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Budget Categories Summary */}
      {budgets.length > 0 && (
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
                value={Math.min(totalProgress, 100)}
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
      {budgets.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="Nie masz budżetów dla tego miesiąca"
          description="Dodaj budżet, aby kontrolować swoje wydatki w wybranych kategoriach"
          actionLabel="Dodaj budżet"
          onAction={() => setDialogOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((budget) => {
            const progress = budget.limitAmount > 0 ? (budget.spentAmount / budget.limitAmount) * 100 : 0;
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
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        'text-sm font-medium',
                        isOverBudget ? 'text-expense' : isWarning ? 'text-warning' : 'text-muted-foreground'
                      )}>
                        {Math.round(progress)}%
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() => handleDeleteBudget(budget.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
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
                      {formatCurrency(budget.spentAmount)}
                    </span>
                    <span className="text-muted-foreground">
                      z {formatCurrency(budget.limitAmount)}
                    </span>
                  </div>
                  {isOverBudget && (
                    <p className="text-xs text-expense mt-2">
                      Przekroczono o {formatCurrency(budget.spentAmount - budget.limitAmount)}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Usuń budżet"
        description="Czy na pewno chcesz usunąć ten budżet?"
        confirmLabel="Usuń"
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </div>
  );
};

export default Budgets;
