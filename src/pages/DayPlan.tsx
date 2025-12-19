import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, GripVertical, FileText, LinkIcon } from 'lucide-react';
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
import { mockDayPlanItems, DayPlanItem, formatDateFull } from '@/lib/mock-data';
import { toast } from '@/hooks/use-toast';

const DayPlan: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [items, setItems] = useState<DayPlanItem[]>(mockDayPlanItems);
  const [filter, setFilter] = useState<'all' | 'done' | 'pending'>('all');
  const [summary, setSummary] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');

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

  const toggleItem = (id: string) => {
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
    toast({
      title: 'Zaktualizowano status',
      duration: 2000,
    });
  };

  const addItem = () => {
    if (!newItemTitle.trim()) return;

    const newItem: DayPlanItem = {
      id: Date.now().toString(),
      title: newItemTitle,
      completed: false,
      hasNote: false,
      order: items.length + 1,
    };

    setItems(prev => [...prev, newItem]);
    setNewItemTitle('');
    setDialogOpen(false);
    toast({
      title: 'Dodano pozycję',
      description: newItemTitle,
      duration: 2000,
    });
  };

  const filteredItems = items.filter(item => {
    if (filter === 'done') return item.completed;
    if (filter === 'pending') return !item.completed;
    return true;
  });

  const completedCount = items.filter(i => i.completed).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plan dnia"
        description="Zaplanuj swój dzień i śledź postępy"
      >
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Dodaj pozycję
                </Button>
              </DialogTrigger>
            </TooltipTrigger>
            <TooltipContent>Ctrl+P</TooltipContent>
          </Tooltip>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nowa pozycja planu dnia</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Tytuł</Label>
                <Input
                  id="title"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  placeholder="Co chcesz zrobić?"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="task">Powiązane zadanie (opcjonalnie)</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Wybierz zadanie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="t1">Przygotować prezentację</SelectItem>
                    <SelectItem value="t2">Napisać dokumentację</SelectItem>
                    <SelectItem value="t3">Zaplanować sprint</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Anuluj
              </Button>
              <Button onClick={addItem}>Dodaj</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
                {formatDateFull(currentDate.toISOString())}
              </p>
              <p className="text-sm text-muted-foreground">
                {completedCount} z {items.length} ukończonych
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
          <TabsTrigger value="all">Wszystkie ({items.length})</TabsTrigger>
          <TabsTrigger value="pending">Do zrobienia ({items.length - completedCount})</TabsTrigger>
          <TabsTrigger value="done">Zrobione ({completedCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Plan Items */}
      <Card>
        <CardContent className="p-4">
          {filteredItems.length === 0 ? (
            <EmptyState
              title="Brak pozycji"
              description="Dodaj pierwszą pozycję do planu dnia"
              actionLabel="Dodaj pozycję"
              onAction={() => setDialogOpen(true)}
            />
          ) : (
            <div className="space-y-2">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors group"
                >
                  <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={() => toggleItem(item.id)}
                  />
                  <span
                    className={`flex-1 ${item.completed ? 'line-through text-muted-foreground' : ''}`}
                  >
                    {item.title}
                  </span>
                  {item.taskId && (
                    <Badge variant="outline" className="gap-1">
                      <LinkIcon className="h-3 w-3" />
                      Zadanie
                    </Badge>
                  )}
                  {item.hasNote && (
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Podsumowanie dnia</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Jak minął Twój dzień? Co udało się osiągnąć?"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={4}
          />
          <Button className="mt-3" variant="outline" size="sm">
            Zapisz podsumowanie
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default DayPlan;
