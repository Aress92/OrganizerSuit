import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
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
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '@/lib/queries/categories';
import { Category, CreateCategoryDto, UpdateCategoryDto } from '@/lib/tauri-api';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import * as Icons from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const iconOptions = [
  'Banknote', 'Laptop', 'UtensilsCrossed', 'Car', 'Gamepad2',
  'Receipt', 'ShoppingCart', 'Heart', 'TrendingUp', 'Home',
  'Plane', 'Book', 'Gift', 'Coffee', 'Smartphone',
];

const colorOptions = [
  'hsl(142 71% 45%)', 'hsl(200 70% 50%)', 'hsl(25 95% 53%)',
  'hsl(220 70% 55%)', 'hsl(280 65% 55%)', 'hsl(0 72% 50%)',
  'hsl(330 65% 50%)', 'hsl(158 64% 51%)', 'hsl(38 92% 50%)',
];

interface CategoryFormData {
  name: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
}

const emptyFormData: CategoryFormData = {
  name: '',
  type: 'expense',
  icon: 'Receipt',
  color: colorOptions[0],
};

const Categories: React.FC = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>(emptyFormData);

  const { data: categories = [], isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const incomeCategories = categories.filter(c => c.type === 'income');
  const expenseCategories = categories.filter(c => c.type === 'expense');

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      type: category.type,
      icon: category.icon || 'Receipt',
      color: category.color || colorOptions[0],
    });
    setDialogOpen(true);
  };

  const handleNew = () => {
    setEditingCategory(null);
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setCategoryToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (categoryToDelete) {
      try {
        await deleteCategory.mutateAsync(categoryToDelete);
        toast({
          title: 'Usunięto kategorię',
          duration: 2000,
        });
      } catch (error) {
        toast({
          title: 'Błąd',
          description: 'Nie udało się usunąć kategorii',
          variant: 'destructive',
        });
      }
    }
    setDeleteDialogOpen(false);
    setCategoryToDelete(null);
  };

  const toggleActive = async (category: Category) => {
    try {
      const dto: UpdateCategoryDto = { active: !category.active };
      await updateCategory.mutateAsync({ id: category.id, dto });
      toast({
        title: 'Zaktualizowano status',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Błąd',
        description: 'Nie udało się zaktualizować statusu',
        variant: 'destructive',
      });
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({
        title: 'Błąd',
        description: 'Nazwa kategorii jest wymagana',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingCategory) {
        const dto: UpdateCategoryDto = {
          name: formData.name,
          icon: formData.icon,
          color: formData.color,
        };
        await updateCategory.mutateAsync({ id: editingCategory.id, dto });
        toast({ title: 'Zapisano zmiany', duration: 2000 });
      } else {
        const dto: CreateCategoryDto = {
          name: formData.name,
          type: formData.type,
          icon: formData.icon,
          color: formData.color,
        };
        await createCategory.mutateAsync(dto);
        toast({ title: 'Dodano kategorię', duration: 2000 });
      }
      setDialogOpen(false);
      setEditingCategory(null);
    } catch (error) {
      toast({
        title: 'Błąd',
        description: 'Nie udało się zapisać kategorii',
        variant: 'destructive',
      });
    }
  };

  const renderIcon = (iconName: string | null) => {
    if (!iconName) return null;
    const IconComponent = (Icons as unknown as Record<string, LucideIcon>)[iconName];
    return IconComponent ? <IconComponent className="h-4 w-4" /> : null;
  };

  const isSaving = createCategory.isPending || updateCategory.isPending;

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
              style={{ backgroundColor: `${category.color || colorOptions[0]}20` }}
            >
              <span style={{ color: category.color || colorOptions[0] }}>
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
              onCheckedChange={() => toggleActive(category)}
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Kategorie"
          description="Zarządzaj kategoriami przychodów i wydatków"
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
        title="Kategorie"
        description="Zarządzaj kategoriami przychodów i wydatków"
      >
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingCategory(null);
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={handleNew}>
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
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Nazwa kategorii"
                />
              </div>
              <div className="space-y-2">
                <Label>Typ</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: 'income' | 'expense') =>
                    setFormData(prev => ({ ...prev, type: value }))
                  }
                  disabled={!!editingCategory}
                >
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
                      type="button"
                      variant="outline"
                      size="icon"
                      className={cn(
                        'h-10 w-10',
                        formData.icon === icon && 'border-primary bg-primary/10'
                      )}
                      onClick={() => setFormData(prev => ({ ...prev, icon }))}
                    >
                      {renderIcon(icon)}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Kolor</Label>
                <div className="flex gap-2 flex-wrap">
                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={cn(
                        'w-8 h-8 rounded-full border-2 transition-colors',
                        formData.color === color
                          ? 'border-foreground'
                          : 'border-transparent hover:border-foreground/50'
                      )}
                      style={{ backgroundColor: color }}
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                    />
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Anuluj
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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
            {incomeCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">
                Brak kategorii przychodów
              </p>
            ) : (
              incomeCategories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))
            )}
          </div>
        </div>

        {/* Expense Categories */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-expense" />
            Wydatki ({expenseCategories.length})
          </h2>
          <div className="space-y-2">
            {expenseCategories.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4">
                Brak kategorii wydatków
              </p>
            ) : (
              expenseCategories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))
            )}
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
