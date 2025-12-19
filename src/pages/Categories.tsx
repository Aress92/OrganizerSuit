import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Power, PowerOff } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { mockCategories, Category } from '@/lib/mock-data';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import * as Icons from 'lucide-react';

const iconOptions = [
  'Banknote', 'Laptop', 'UtensilsCrossed', 'Car', 'Gamepad2',
  'Receipt', 'ShoppingCart', 'Heart', 'TrendingUp', 'Home',
  'Plane', 'Book', 'Gift', 'Coffee', 'Smartphone',
];

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);

  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setCategoryToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (categoryToDelete) {
      setCategories(prev => prev.filter(c => c.id !== categoryToDelete));
      toast({
        title: 'Usunięto kategorię',
        duration: 2000,
      });
    }
    setDeleteDialogOpen(false);
    setCategoryToDelete(null);
  };

  const toggleActive = (id: string) => {
    setCategories(prev =>
      prev.map(c =>
        c.id === id ? { ...c, active: !c.active } : c
      )
    );
    toast({
      title: 'Zaktualizowano status',
      duration: 2000,
    });
  };

  const handleSave = () => {
    toast({
      title: editingCategory ? 'Zapisano zmiany' : 'Dodano kategorię',
      duration: 2000,
    });
    setDialogOpen(false);
    setEditingCategory(null);
  };

  const renderIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent className="h-4 w-4" /> : null;
  };

  const CategoryCard = ({ category }: { category: Category }) => (
    <Card className={cn(
      'transition-opacity',
      !category.active && 'opacity-50'
    )}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${category.color}20` }}
            >
              <span style={{ color: category.color }}>
                {renderIcon(category.icon)}
              </span>
            </div>
            <div>
              <p className="font-medium">{category.name}</p>
              <Badge
                variant="outline"
                className={cn(
                  'text-xs',
                  category.type === 'income'
                    ? 'border-income/30 text-income'
                    : 'border-expense/30 text-expense'
                )}
              >
                {category.type === 'income' ? 'Przychód' : 'Wydatek'}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              checked={category.active}
              onCheckedChange={() => toggleActive(category.id)}
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => handleEdit(category)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive"
              onClick={() => handleDelete(category.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kategorie"
        description="Zarządzaj kategoriami przychodów i wydatków"
      >
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingCategory(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nowa kategoria
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'Edytuj kategorię' : 'Nowa kategoria'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="cat-name">Nazwa</Label>
                <Input
                  id="cat-name"
                  defaultValue={editingCategory?.name}
                  placeholder="Nazwa kategorii"
                />
              </div>
              <div className="space-y-2">
                <Label>Typ</Label>
                <Select defaultValue={editingCategory?.type || 'expense'}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="income">Przychód</SelectItem>
                    <SelectItem value="expense">Wydatek</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Ikona</Label>
                <div className="grid grid-cols-5 gap-2">
                  {iconOptions.map((icon) => (
                    <Button
                      key={icon}
                      variant="outline"
                      size="icon"
                      className={cn(
                        'h-10 w-10',
                        editingCategory?.icon === icon && 'border-primary'
                      )}
                    >
                      {renderIcon(icon)}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Kolor</Label>
                <div className="flex gap-2 flex-wrap">
                  {[
                    'hsl(142 71% 45%)', 'hsl(200 70% 50%)', 'hsl(25 95% 53%)',
                    'hsl(220 70% 55%)', 'hsl(280 65% 55%)', 'hsl(0 72% 50%)',
                    'hsl(330 65% 50%)', 'hsl(158 64% 51%)', 'hsl(38 92% 50%)',
                  ].map((color) => (
                    <button
                      key={color}
                      className={cn(
                        'w-8 h-8 rounded-full border-2 transition-colors',
                        editingCategory?.color === color
                          ? 'border-foreground'
                          : 'border-transparent hover:border-foreground/50'
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Anuluj
              </Button>
              <Button onClick={handleSave}>
                {editingCategory ? 'Zapisz' : 'Utwórz'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Categories */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-income" />
            Przychody ({incomeCategories.length})
          </h2>
          <div className="space-y-2">
            {incomeCategories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>

        {/* Expense Categories */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-expense" />
            Wydatki ({expenseCategories.length})
          </h2>
          <div className="space-y-2">
            {expenseCategories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Usuń kategorię"
        description="Czy na pewno chcesz usunąć tę kategorię? Powiązane transakcje pozostaną bez kategorii."
        confirmLabel="Usuń"
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </div>
  );
};

export default Categories;
