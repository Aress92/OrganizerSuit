import React, { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Pencil, Trash2, TrendingUp, TrendingDown, Loader2, CheckSquare, Square } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { FilterBar } from '@/components/shared/FilterBar';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  useTransactions,
  useCreateTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
} from '@/lib/queries/transactions';
import { useCategories } from '@/lib/queries/categories';
import { Transaction, CreateTransactionDto, UpdateTransactionDto } from '@/lib/tauri-api';
import { toast } from '@/hooks/use-toast';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { transactionSchema } from '@/lib/validations';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';

interface TransactionFormData {
  date: string;
  type: 'income' | 'expense';
  amount: string;
  categoryId: string;
  description: string;
}

const emptyFormData: TransactionFormData = {
  date: new Date().toISOString().split('T')[0],
  type: 'expense',
  amount: '',
  categoryId: '',
  description: '',
};

const Transactions: React.FC = () => {
  const { t } = useTranslation('transactions');
  const { t: tCommon } = useTranslation('common');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState<TransactionFormData>(emptyFormData);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // React Query hooks
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions();
  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return '—';
    return categories.find(c => c.id === categoryId)?.name || '—';
  };

  const handleDelete = (id: string) => {
    setTransactionToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (transactionToDelete) {
      try {
        await deleteTransaction.mutateAsync(transactionToDelete);
        toast({
          title: t('toast.deleted'),
          duration: 2000,
        });
      } catch (error) {
        toast({
          title: tCommon('errors.generic'),
          description: t('toast.deleteFailed'),
          variant: 'destructive',
        });
      }
    }
    setDeleteDialogOpen(false);
    setTransactionToDelete(null);
  };

  const handleEdit = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setFormData({
      date: transaction.date,
      type: transaction.type,
      amount: transaction.amount.toString(),
      categoryId: transaction.categoryId || '',
      description: transaction.description || '',
    });
    setDialogOpen(true);
  };

  const handleNewTransaction = () => {
    setSelectedTransaction(null);
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  // Bulk selection handlers
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTransactions.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTransactions.map(t => t.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;

    setIsBulkDeleting(true);
    try {
      const deletePromises = Array.from(selectedIds).map(id =>
        deleteTransaction.mutateAsync(id)
      );
      await Promise.all(deletePromises);

      toast({
        title: t('toast.bulkDeleted', { count: selectedIds.size }),
        duration: 2000,
      });
      setSelectedIds(new Set());
    } catch (error) {
      toast({
        title: tCommon('errors.generic'),
        description: t('toast.bulkDeleteFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsBulkDeleting(false);
      setBulkDeleteDialogOpen(false);
    }
  };

  const handleSave = async () => {
    // Validate with Zod
    const result = transactionSchema.safeParse(formData);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0] as string] = err.message;
        }
      });
      setFormErrors(errors);
      toast({
        title: t('validation.error'),
        description: result.error.errors[0]?.message || t('validation.checkForm'),
        variant: 'destructive',
      });
      return;
    }

    setFormErrors({});
    const amount = parseFloat(formData.amount);

    try {
      if (selectedTransaction) {
        const dto: UpdateTransactionDto = {
          date: formData.date,
          type: formData.type,
          amount,
          categoryId: formData.categoryId || undefined,
          description: formData.description || undefined,
        };
        await updateTransaction.mutateAsync({ id: selectedTransaction.id, dto });
        toast({ title: t('toast.updated'), duration: 2000 });
      } else {
        const dto: CreateTransactionDto = {
          date: formData.date,
          type: formData.type,
          amount,
          categoryId: formData.categoryId || undefined,
          description: formData.description || undefined,
        };
        await createTransaction.mutateAsync(dto);
        toast({ title: t('toast.created'), duration: 2000 });
      }
      setDialogOpen(false);
    } catch (error) {
      toast({
        title: tCommon('errors.generic'),
        description: t('toast.updateFailed'),
        variant: 'destructive',
      });
    }
  };

  const filteredTransactions = transactions.filter(t => {
    if (searchTerm && !(t.description || '').toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    if (categoryFilter !== 'all' && t.categoryId !== categoryFilter) return false;
    return true;
  });

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const isLoading = transactionsLoading || categoriesLoading;
  const isSaving = createTransaction.isPending || updateTransaction.isPending;

  // Keyboard shortcuts
  const handleShortcutNewTransaction = useCallback(() => {
    handleNewTransaction();
  }, []);

  useKeyboardShortcuts([
    {
      key: 'n',
      ctrlKey: true,
      handler: handleShortcutNewTransaction,
      description: t('newTransaction'),
    },
  ], !dialogOpen && !deleteDialogOpen);

  // Filter categories by type for the form
  const filteredCategories = categories.filter(c => c.type === formData.type);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('page.title')}
        description={t('page.description')}
      >
        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <Button
              variant="destructive"
              onClick={() => setBulkDeleteDialogOpen(true)}
              className="gap-2"
              disabled={isBulkDeleting}
            >
              {isBulkDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              {t('bulkDelete', { count: selectedIds.size })}
            </Button>
          )}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <Button className="gap-2" onClick={handleNewTransaction}>
                    <Plus className="h-4 w-4" />
                    {t('addTransaction')}
                  </Button>
                </DialogTrigger>
              </TooltipTrigger>
              <TooltipContent>Ctrl+N</TooltipContent>
            </Tooltip>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedTransaction ? t('editTransaction') : t('newTransaction')}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trans-date">{t('form.date')}</Label>
                  <Input
                    id="trans-date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('type.label')}</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: 'income' | 'expense') =>
                      setFormData(prev => ({ ...prev, type: value, categoryId: '' }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="income">{t('type.income')}</SelectItem>
                      <SelectItem value="expense">{t('type.expense')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trans-amount">{t('form.amountWithCurrency')}</Label>
                  <Input
                    id="trans-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={t('form.amountPlaceholder')}
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>{t('form.category')}</Label>
                  <Select
                    value={formData.categoryId || 'none'}
                    onValueChange={(value) =>
                      setFormData(prev => ({ ...prev, categoryId: value === 'none' ? '' : value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('form.selectCategory')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('form.noCategory')}</SelectItem>
                      {filteredCategories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="trans-desc">{t('form.description')}</Label>
                <Input
                  id="trans-desc"
                  placeholder={t('form.descriptionPlaceholder')}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                {tCommon('buttons.cancel')}
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {selectedTransaction ? tCommon('buttons.save') : tCommon('buttons.add')}
              </Button>
            </DialogFooter>
          </DialogContent>
          </Dialog>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-4">
          <FilterBar>
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('filters.search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-8"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px] h-8">
                <SelectValue placeholder={t('filters.type')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('filters.allTypes')}</SelectItem>
                <SelectItem value="income">{t('type.income')}</SelectItem>
                <SelectItem value="expense">{t('type.expense')}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[160px] h-8">
                <SelectValue placeholder={t('filters.category')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('filters.allTypes')}</SelectItem>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterBar>

          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={toggleSelectAll}
                          aria-label={selectedIds.size === filteredTransactions.length ? t('aria.deselectAll') : t('aria.selectAll')}
                        >
                          {selectedIds.size === filteredTransactions.length && filteredTransactions.length > 0 ? (
                            <CheckSquare className="h-4 w-4" />
                          ) : (
                            <Square className="h-4 w-4" />
                          )}
                        </Button>
                      </TableHead>
                      <TableHead>{t('table.date')}</TableHead>
                      <TableHead>{t('table.type')}</TableHead>
                      <TableHead className="text-right">{t('table.amount')}</TableHead>
                      <TableHead>{t('table.category')}</TableHead>
                      <TableHead>{t('table.description')}</TableHead>
                      <TableHead className="text-right">{t('table.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          {transactions.length === 0
                            ? t('empty.description')
                            : t('empty.noMatchFilter')}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTransactions.map((transaction) => (
                        <TableRow key={transaction.id} className={selectedIds.has(transaction.id) ? 'bg-muted/50' : ''}>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => toggleSelect(transaction.id)}
                              aria-label={selectedIds.has(transaction.id) ? t('aria.deselect') : t('aria.select')}
                            >
                              {selectedIds.has(transaction.id) ? (
                                <CheckSquare className="h-4 w-4 text-primary" />
                              ) : (
                                <Square className="h-4 w-4" />
                              )}
                            </Button>
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatDate(transaction.date)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={transaction.type === 'income' ? 'default' : 'secondary'}
                              className={cn(
                                transaction.type === 'income'
                                  ? 'bg-income/10 text-income hover:bg-income/20'
                                  : 'bg-expense/10 text-expense hover:bg-expense/20'
                              )}
                            >
                              {transaction.type === 'income' ? t('type.income') : t('type.expense')}
                            </Badge>
                          </TableCell>
                          <TableCell className={cn(
                            'text-right font-mono font-medium',
                            transaction.type === 'income' ? 'text-income' : 'text-expense'
                          )}>
                            {transaction.type === 'income' ? '+' : '-'}
                            {formatCurrency(transaction.amount)}
                          </TableCell>
                          <TableCell>{getCategoryName(transaction.categoryId)}</TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {transaction.description || '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleEdit(transaction)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive"
                                onClick={() => handleDelete(transaction.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Summary Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {t('summary.filterTitle')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-income" />
                  {t('summary.income')}
                </span>
                <span className="font-mono font-medium text-income">
                  {formatCurrency(totalIncome)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-expense" />
                  {t('summary.expense')}
                </span>
                <span className="font-mono font-medium text-expense">
                  {formatCurrency(totalExpense)}
                </span>
              </div>
              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{t('summary.balance')}</span>
                  <span className={cn(
                    'font-mono font-bold text-lg',
                    balance >= 0 ? 'text-income' : 'text-expense'
                  )}>
                    {balance >= 0 ? '+' : ''}
                    {formatCurrency(balance)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="py-4">
              <p className="text-sm text-muted-foreground">
                {t('summary.displayed', { filtered: filteredTransactions.length, total: transactions.length })}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t('deleteTransaction')}
        description={t('deleteConfirm')}
        confirmLabel={tCommon('buttons.delete')}
        onConfirm={confirmDelete}
        variant="destructive"
      />

      <ConfirmDialog
        open={bulkDeleteDialogOpen}
        onOpenChange={setBulkDeleteDialogOpen}
        title={t('bulkDeleteTitle', { count: selectedIds.size })}
        description={t('bulkDeleteConfirm', { count: selectedIds.size })}
        confirmLabel={isBulkDeleting ? t('bulkDeleting') : t('bulkDeleteAll')}
        onConfirm={handleBulkDelete}
        variant="destructive"
      />
    </div>
  );
};

export default Transactions;
