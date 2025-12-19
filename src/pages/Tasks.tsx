import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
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
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '@/lib/queries/tasks';
import { useProjects } from '@/lib/queries/projects';
import { Task, CreateTaskDto, UpdateTaskDto } from '@/lib/tauri-api';
import { toast } from '@/hooks/use-toast';

const statusLabels = {
  todo: 'Do zrobienia',
  in_progress: 'W trakcie',
  done: 'Zrobione',
};

const priorityLabels = {
  low: 'Niski',
  medium: 'Średni',
  high: 'Wysoki',
};

const statusColors = {
  todo: 'secondary',
  in_progress: 'default',
  done: 'outline',
} as const;

const priorityColors = {
  low: 'secondary',
  medium: 'default',
  high: 'destructive',
} as const;

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pl-PL');
};

interface TaskFormData {
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  projectId: string;
  dueDate: string;
  description: string;
}

const emptyFormData: TaskFormData = {
  title: '',
  status: 'todo',
  priority: 'medium',
  projectId: '',
  dueDate: '',
  description: '',
};

const Tasks: React.FC = () => {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState<TaskFormData>(emptyFormData);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [dueDateFilter, setDueDateFilter] = useState<string>('all');

  // React Query hooks
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();
  const { data: projects = [], isLoading: projectsLoading } = useProjects();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const getProjectName = (projectId?: string | null) => {
    if (!projectId) return '—';
    const project = projects.find(p => p.id === projectId);
    return project?.name || '—';
  };

  const handleEdit = (task: Task) => {
    setSelectedTask(task);
    setFormData({
      title: task.title,
      status: task.status,
      priority: task.priority,
      projectId: task.projectId || '',
      dueDate: task.dueDate || '',
      description: task.description || '',
    });
    setSheetOpen(true);
  };

  const handleDelete = (taskId: string) => {
    setTaskToDelete(taskId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (taskToDelete) {
      try {
        await deleteTask.mutateAsync(taskToDelete);
        toast({
          title: 'Usunięto zadanie',
          duration: 2000,
        });
      } catch (error) {
        toast({
          title: 'Błąd',
          description: 'Nie udało się usunąć zadania',
          variant: 'destructive',
        });
      }
    }
    setDeleteDialogOpen(false);
    setTaskToDelete(null);
  };

  const handleNewTask = () => {
    setSelectedTask(null);
    setFormData(emptyFormData);
    setSheetOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast({
        title: 'Błąd',
        description: 'Tytuł jest wymagany',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (selectedTask) {
        const dto: UpdateTaskDto = {
          title: formData.title,
          status: formData.status,
          priority: formData.priority,
          projectId: formData.projectId || undefined,
          dueDate: formData.dueDate || undefined,
          description: formData.description || undefined,
        };
        await updateTask.mutateAsync({ id: selectedTask.id, dto });
        toast({ title: 'Zapisano zmiany', duration: 2000 });
      } else {
        const dto: CreateTaskDto = {
          title: formData.title,
          status: formData.status,
          priority: formData.priority,
          projectId: formData.projectId || undefined,
          dueDate: formData.dueDate || undefined,
          description: formData.description || undefined,
        };
        await createTask.mutateAsync(dto);
        toast({ title: 'Dodano zadanie', duration: 2000 });
      }
      setSheetOpen(false);
    } catch (error) {
      toast({
        title: 'Błąd',
        description: 'Nie udało się zapisać zadania',
        variant: 'destructive',
      });
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (searchTerm && !task.title.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
    if (projectFilter !== 'all' && task.projectId !== projectFilter) return false;

    const today = new Date().toISOString().split('T')[0];
    const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    if (dueDateFilter === 'today' && task.dueDate !== today) return false;
    if (dueDateFilter === 'week' && (!task.dueDate || task.dueDate > weekFromNow)) return false;
    if (dueDateFilter === 'overdue' && (!task.dueDate || task.dueDate >= today)) return false;

    return true;
  });

  const isLoading = tasksLoading || projectsLoading;
  const isSaving = createTask.isPending || updateTask.isPending;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Zadania"
        description={`${tasks.length} zadań, ${tasks.filter(t => t.status === 'done').length} ukończonych`}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button onClick={handleNewTask} className="gap-2">
              <Plus className="h-4 w-4" />
              Dodaj zadanie
            </Button>
          </TooltipTrigger>
          <TooltipContent>Ctrl+N</TooltipContent>
        </Tooltip>
      </PageHeader>

      <FilterBar>
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Szukaj zadań..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px] h-8">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Wszystkie</SelectItem>
            <SelectItem value="todo">Do zrobienia</SelectItem>
            <SelectItem value="in_progress">W trakcie</SelectItem>
            <SelectItem value="done">Zrobione</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-[130px] h-8">
            <SelectValue placeholder="Priorytet" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Wszystkie</SelectItem>
            <SelectItem value="low">Niski</SelectItem>
            <SelectItem value="medium">Średni</SelectItem>
            <SelectItem value="high">Wysoki</SelectItem>
          </SelectContent>
        </Select>
        <Select value={projectFilter} onValueChange={setProjectFilter}>
          <SelectTrigger className="w-[160px] h-8">
            <SelectValue placeholder="Projekt" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Wszystkie</SelectItem>
            {projects.map(project => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={dueDateFilter} onValueChange={setDueDateFilter}>
          <SelectTrigger className="w-[140px] h-8">
            <SelectValue placeholder="Termin" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Wszystkie</SelectItem>
            <SelectItem value="today">Dziś</SelectItem>
            <SelectItem value="week">Ten tydzień</SelectItem>
            <SelectItem value="overdue">Opóźnione</SelectItem>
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
                  <TableHead className="w-[40%]">Tytuł</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priorytet</TableHead>
                  <TableHead>Projekt</TableHead>
                  <TableHead>Termin</TableHead>
                  <TableHead className="text-right">Akcje</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      {tasks.length === 0
                        ? 'Brak zadań. Kliknij "Dodaj zadanie" aby utworzyć pierwsze.'
                        : 'Brak zadań spełniających kryteria'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell className="font-medium">{task.title}</TableCell>
                      <TableCell>
                        <Badge variant={statusColors[task.status]}>
                          {statusLabels[task.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={priorityColors[task.priority]}>
                          {priorityLabels[task.priority]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {getProjectName(task.projectId)}
                      </TableCell>
                      <TableCell>
                        {formatDate(task.dueDate)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEdit(task)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => handleDelete(task.id)}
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

      {/* Edit/New Task Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle>
              {selectedTask ? 'Edytuj zadanie' : 'Nowe zadanie'}
            </SheetTitle>
          </SheetHeader>
          <div className="space-y-4 py-6">
            <div className="space-y-2">
              <Label htmlFor="task-title">Tytuł</Label>
              <Input
                id="task-title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Nazwa zadania"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: 'todo' | 'in_progress' | 'done') =>
                    setFormData(prev => ({ ...prev, status: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">Do zrobienia</SelectItem>
                    <SelectItem value="in_progress">W trakcie</SelectItem>
                    <SelectItem value="done">Zrobione</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priorytet</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: 'low' | 'medium' | 'high') =>
                    setFormData(prev => ({ ...prev, priority: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Niski</SelectItem>
                    <SelectItem value="medium">Średni</SelectItem>
                    <SelectItem value="high">Wysoki</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Projekt</Label>
              <Select
                value={formData.projectId || 'none'}
                onValueChange={(value) =>
                  setFormData(prev => ({ ...prev, projectId: value === 'none' ? '' : value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz projekt" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Bez projektu</SelectItem>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-date">Termin</Label>
              <Input
                id="task-date"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-desc">Opis</Label>
              <Textarea
                id="task-desc"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Szczegóły zadania..."
                rows={4}
              />
            </div>
          </div>
          <SheetFooter>
            <Button variant="outline" onClick={() => setSheetOpen(false)}>
              Anuluj
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {selectedTask ? 'Zapisz' : 'Dodaj'}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Usuń zadanie"
        description="Czy na pewno chcesz usunąć to zadanie? Tej operacji nie można cofnąć."
        confirmLabel="Usuń"
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </div>
  );
};

export default Tasks;
