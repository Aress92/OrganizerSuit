import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Plus, GripVertical, FileText, LinkIcon, Loader2, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useDailyPlan, useSaveDailyPlan } from '@/lib/queries/daily-plan';
import { useTasks } from '@/lib/queries/tasks';
import { DailyPlanItemDto } from '@/lib/tauri-api';
import { toast } from '@/hooks/use-toast';

const formatDateISO = (date: Date) => {
  return date.toISOString().split('T')[0];
};

interface LocalPlanItem {
  id?: string;
  taskId?: string;
  title: string;
  orderNo: number;
  done: boolean;
  notes?: string;
}

const DayPlan: React.FC = () => {
  const { t, i18n } = useTranslation('dayPlan');
  const { t: tCommon } = useTranslation('common');

  const [currentDate, setCurrentDate] = useState(new Date());
  const [items, setItems] = useState<LocalPlanItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'done' | 'pending'>('all');
  const [summary, setSummary] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemTaskId, setNewItemTaskId] = useState<string>('');
  const [hasChanges, setHasChanges] = useState(false);
  const [quickAddText, setQuickAddText] = useState('');

  const formatDateFull = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(i18n.language === 'pl' ? 'pl-PL' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const dateString = formatDateISO(currentDate);
  const { data: dailyPlan, isLoading } = useDailyPlan(dateString);
  const { data: tasks = [] } = useTasks({ status: 'todo' });
  const saveDailyPlan = useSaveDailyPlan();

  // Load plan data when date changes
  useEffect(() => {
    if (dailyPlan) {
      setItems(dailyPlan.items.map(item => ({
        id: item.id,
        taskId: item.taskId || undefined,
        title: item.title,
        orderNo: item.orderNo,
        done: item.done,
        notes: item.notes || undefined,
      })));
      setSummary(dailyPlan.summary || '');
    } else {
      setItems([]);
      setSummary('');
    }
    setHasChanges(false);
  }, [dailyPlan, dateString]);

  const goToPreviousDay = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() - 1);
      return newDate;
    });
  };

  const goToNextDay = () => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + 1);
      return newDate;
    });
  };

  const toggleItem = (index: number) => {
    setItems(prev => prev.map((item, i) =>
      i === index ? { ...item, done: !item.done } : item
    ));
    setHasChanges(true);
  };

  const addItem = () => {
    if (!newItemTitle.trim()) return;

    const newItem: LocalPlanItem = {
      taskId: newItemTaskId || undefined,
      title: newItemTitle,
      orderNo: items.length,
      done: false,
    };

    setItems(prev => [...prev, newItem]);
    setNewItemTitle('');
    setNewItemTaskId('');
    setDialogOpen(false);
    setHasChanges(true);
    toast({
      title: t('toast.itemAdded'),
      description: newItemTitle,
      duration: 2000,
    });
  };

  const removeItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const quickAddItem = () => {
    if (!quickAddText.trim()) return;

    const newItem: LocalPlanItem = {
      title: quickAddText.trim(),
      orderNo: items.length,
      done: false,
    };

    setItems(prev => [...prev, newItem]);
    setQuickAddText('');
    setHasChanges(true);
  };

  const handleQuickAddKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && quickAddText.trim()) {
      e.preventDefault();
      quickAddItem();
    }
  };

  const savePlan = async () => {
    try {
      const itemsDto: DailyPlanItemDto[] = items.map((item, index) => ({
        id: item.id,
        taskId: item.taskId,
        title: item.title,
        orderNo: index,
        done: item.done,
        notes: item.notes,
      }));

      await saveDailyPlan.mutateAsync({
        date: dateString,
        summary: summary || null,
        items: itemsDto,
      });

      setHasChanges(false);
      toast({
        title: t('toast.planSaved'),
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: tCommon('errors.generic'),
        description: t('toast.saveFailed'),
        variant: 'destructive',
      });
    }
  };

  const filteredItems = items.filter((item) => {
    if (filter === 'done') return item.done;
    if (filter === 'pending') return !item.done;
    return true;
  });

  const completedCount = items.filter(i => i.done).length;
  const isSaving = saveDailyPlan.isPending;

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
      >
        <div className="flex gap-2">
          {hasChanges && (
            <Button onClick={savePlan} disabled={isSaving} variant="default">
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('saveChanges')}
            </Button>
          )}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <Button className="gap-2" variant={hasChanges ? "outline" : "default"}>
                    <Plus className="h-4 w-4" />
                    {t('addItem')}
                  </Button>
                </DialogTrigger>
              </TooltipTrigger>
              <TooltipContent>Ctrl+P</TooltipContent>
            </Tooltip>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{t('newItem')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">{t('form.title')}</Label>
                  <Input
                    id="title"
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    placeholder={t('form.titlePlaceholder')}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="task">{t('form.linkTask')}</Label>
                  <Select
                    value={newItemTaskId || 'none'}
                    onValueChange={(value) => setNewItemTaskId(value === 'none' ? '' : value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('form.selectTask')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('form.noTask')}</SelectItem>
                      {tasks.map(task => (
                        <SelectItem key={task.id} value={task.id}>
                          {task.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  {tCommon('buttons.cancel')}
                </Button>
                <Button onClick={addItem}>{tCommon('buttons.add')}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </PageHeader>

      {/* Date Navigation */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={goToPreviousDay}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="text-center">
              <p className="text-lg font-medium capitalize">
                {formatDateFull(dateString)}
              </p>
              <p className="text-sm text-muted-foreground">
                {t('progress', { completed: completedCount, total: items.length })}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={goToNextDay}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList>
          <TabsTrigger value="all">{t('filters.all')} ({items.length})</TabsTrigger>
          <TabsTrigger value="pending">{t('filters.pending')} ({items.length - completedCount})</TabsTrigger>
          <TabsTrigger value="done">{t('filters.done')} ({completedCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Quick Add */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-2">
            <Input
              placeholder={t('quickAdd.placeholder')}
              value={quickAddText}
              onChange={(e) => setQuickAddText(e.target.value)}
              onKeyDown={handleQuickAddKeyDown}
              className="flex-1"
            />
            <Button
              onClick={quickAddItem}
              disabled={!quickAddText.trim()}
              size="icon"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Plan Items */}
      <Card>
        <CardContent className="p-4">
          {items.length === 0 ? (
            <EmptyState
              title={t('empty.title')}
              description={t('empty.description')}
              actionLabel={t('addItem')}
              onAction={() => setDialogOpen(true)}
            />
          ) : filteredItems.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {t('empty.noMatch')}
            </p>
          ) : (
            <div className="space-y-2">
              {items.map((item, index) => {
                // Check if item passes filter
                if (filter === 'done' && !item.done) return null;
                if (filter === 'pending' && item.done) return null;

                return (
                  <div
                    key={item.id || index}
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors group"
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
                    <Checkbox
                      checked={item.done}
                      onCheckedChange={() => toggleItem(index)}
                    />
                    <span
                      className={`flex-1 ${item.done ? 'line-through text-muted-foreground' : ''}`}
                    >
                      {item.title}
                    </span>
                    {item.taskId && (
                      <Badge variant="outline" className="gap-1">
                        <LinkIcon className="h-3 w-3" />
                        {t('item.linkedTask')}
                      </Badge>
                    )}
                    {item.notes && (
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 text-destructive"
                      onClick={() => removeItem(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">{t('summary.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder={t('summary.placeholder')}
            value={summary}
            onChange={(e) => {
              setSummary(e.target.value);
              setHasChanges(true);
            }}
            rows={4}
          />
          {hasChanges && (
            <Button
              className="mt-3"
              variant="outline"
              size="sm"
              onClick={savePlan}
              disabled={isSaving}
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('summary.save')}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DayPlan;
