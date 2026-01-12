import React, { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { listen } from '@tauri-apps/api/event';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, Search, Loader2, CheckSquare, Square } from 'lucide-react';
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
import { LoadingState } from '@/components/shared/LoadingState';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask, taskKeys, TASKS_CHANGED_EVENT } from '@/lib/queries/tasks';
import { useProjects } from '@/lib/queries/projects';
import { Task, CreateTaskDto, UpdateTaskDto } from '@/lib/tauri-api';
import { toast } from '@/hooks/use-toast';
import { taskSchema } from '@/lib/validations';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';

const statusColors = {
  todo: 'destructive',
  in_progress: 'warning',
  done: 'success',
} as const;

const priorityColors = {
  low: 'secondary',
  medium: 'default',
  high: 'destructive',
} as const;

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
  const { t } = useTranslation('tasks');
  const { t: tCommon } = useTranslation('common');

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [formData, setFormData] = useState<TaskFormData>(emptyFormData);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Translated labels
  const statusLabels = {
    todo: t('status.todo'),
    in_progress: t('status.in_progress'),
    done: t('status.done'),
  };

  const priorityLabels = {
    low: t('priority.low'),
    medium: t('priority.medium'),
    high: t('priority.high'),
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString();
  };

  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [dueDateFilter, setDueDateFilter] = useState<string>('all');

  // React Query hooks
  const queryClient = useQueryClient();
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();
  const { data: projects = [], isLoading: projectsLoading } = useProjects();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  // Listen for task changes from widget window
  useEffect(() => {
    const unlisten = listen(TASKS_CHANGED_EVENT, () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    });

    return () => {
      unlisten.then(fn => fn());
    };
  }, [queryClient]);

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
    setTaskToDelete(null);
  };

  const handleNewTask = () => {
    setSelectedTask(null);
    setFormData(emptyFormData);
    setSheetOpen(true);
  };

  // Bulk selection handlers
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredTasks.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredTasks.map(t => t.id)));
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
        deleteTask.mutateAsync(id)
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
        description: t('toast.deleteFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsBulkDeleting(false);
      setBulkDeleteDialogOpen(false);
    }
  };

  const handleSave = async () => {
    // Validate with Zod
    const result = taskSchema.safeParse(formData);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0] as string] = err.message;
        }
      });
      setFormErrors(errors);
      toast({
        title: tCommon('errors.validationFailed'),
        description: result.error.errors[0]?.message || tCommon('errors.checkForm'),
        variant: 'destructive',
      });
      return;
    }

    setFormErrors({});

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
        toast({ title: t('toast.updated'), duration: 2000 });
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
        toast({ title: t('toast.created'), duration: 2000 });
      }
      setSheetOpen(false);
    } catch (error) {
      toast({
        title: tCommon('errors.generic'),
        description: t('toast.updateFailed'),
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

  // Keyboard shortcuts
  const handleShortcutNewTask = useCallback(() => {
    handleNewTask();
  }, []);

  useKeyboardShortcuts([
    {
      key: 'n',
      ctrlKey: true,
      handler: handleShortcutNewTask,
      description: t('newTask'),
    },
  ], !sheetOpen && !deleteDialogOpen);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('page.title')}
        description={t('page.descriptionWithCounts', {
          count: tasks.length,
          completed: tasks.filter(t => t.status === 'done').length
        })}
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
          <Tooltip>
            <TooltipTrigger asChild>
              <Button onClick={handleNewTask} className="gap-2">
                <Plus className="h-4 w-4" />
                {t('addTask')}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Ctrl+N</TooltipContent>
          </Tooltip>
        </div>
      </PageHeader>

      <FilterBar>
        <div className="flex items-center gap-2 flex-1 min-w-[200px]" role="search">
          <Search className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder={t('filters.search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8"
            aria-label={t('aria.searchTasks')}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px] h-8">
            <SelectValue placeholder={t('filters.status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters.all')}</SelectItem>
            <SelectItem value="todo">{t('status.todo')}</SelectItem>
            <SelectItem value="in_progress">{t('status.in_progress')}</SelectItem>
            <SelectItem value="done">{t('status.done')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-[130px] h-8">
            <SelectValue placeholder={t('priority.label')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters.all')}</SelectItem>
            <SelectItem value="low">{t('priority.low')}</SelectItem>
            <SelectItem value="medium">{t('priority.medium')}</SelectItem>
            <SelectItem value="high">{t('priority.high')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={projectFilter} onValueChange={setProjectFilter}>
          <SelectTrigger className="w-[160px] h-8">
            <SelectValue placeholder={t('form.project')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters.all')}</SelectItem>
            {projects.map(project => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={dueDateFilter} onValueChange={setDueDateFilter}>
          <SelectTrigger className="w-[140px] h-8">
            <SelectValue placeholder={t('form.dueDate')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters.all')}</SelectItem>
            <SelectItem value="today">{t('filters.today')}</SelectItem>
            <SelectItem value="week">{t('filters.thisWeek')}</SelectItem>
            <SelectItem value="overdue">{t('filters.overdue')}</SelectItem>
          </SelectContent>
        </Select>
      </FilterBar>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <LoadingState variant="table" count={5} />
          ) : (
            <Table aria-label={t('aria.taskList')}>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10" scope="col">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={toggleSelectAll}
                      aria-label={selectedIds.size === filteredTasks.length ? t('aria.deselectAll') : t('aria.selectAll')}
                    >
                      {selectedIds.size === filteredTasks.length && filteredTasks.length > 0 ? (
                        <CheckSquare className="h-4 w-4" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="w-[35%]" scope="col">{t('table.title')}</TableHead>
                  <TableHead scope="col">{t('table.status')}</TableHead>
                  <TableHead scope="col">{t('table.priority')}</TableHead>
                  <TableHead scope="col">{t('table.project')}</TableHead>
                  <TableHead scope="col">{t('table.dueDate')}</TableHead>
                  <TableHead className="text-right" scope="col">{t('table.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      {tasks.length === 0 ? t('empty.noTasks') : t('empty.noMatch')}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTasks.map((task) => (
                    <TableRow key={task.id} className={selectedIds.has(task.id) ? 'bg-muted/50' : ''}>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => toggleSelect(task.id)}
                          aria-label={selectedIds.has(task.id) ? t('aria.deselect') : t('aria.select')}
                        >
                          {selectedIds.has(task.id) ? (
                            <CheckSquare className="h-4 w-4 text-primary" />
                          ) : (
                            <Square className="h-4 w-4" />
                          )}
                        </Button>
                      </TableCell>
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
                        <div className="flex justify-end gap-1" role="group" aria-label={t('aria.taskActions')}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEdit(task)}
                            aria-label={t('aria.editTask', { title: task.title })}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => handleDelete(task.id)}
                            aria-label={t('aria.deleteTask', { title: task.title })}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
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
              {selectedTask ? t('editTask') : t('newTask')}
            </SheetTitle>
          </SheetHeader>
          <div className="space-y-4 py-6">
            <div className="space-y-2">
              <Label htmlFor="task-title">{t('form.titleRequired')}</Label>
              <Input
                id="task-title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder={t('form.titlePlaceholder')}
                aria-invalid={!!formErrors.title}
                aria-describedby={formErrors.title ? 'task-title-error' : undefined}
                className={formErrors.title ? 'border-destructive' : ''}
              />
              {formErrors.title && (
                <p id="task-title-error" className="text-sm text-destructive">{formErrors.title}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('form.status')}</Label>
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
                    <SelectItem value="todo">{t('status.todo')}</SelectItem>
                    <SelectItem value="in_progress">{t('status.in_progress')}</SelectItem>
                    <SelectItem value="done">{t('status.done')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t('priority.label')}</Label>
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
                    <SelectItem value="low">{t('priority.low')}</SelectItem>
                    <SelectItem value="medium">{t('priority.medium')}</SelectItem>
                    <SelectItem value="high">{t('priority.high')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t('form.project')}</Label>
              <Select
                value={formData.projectId || 'none'}
                onValueChange={(value) =>
                  setFormData(prev => ({ ...prev, projectId: value === 'none' ? '' : value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder={t('form.selectProject')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t('form.noProject')}</SelectItem>
                  {projects.map(project => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-date">{t('form.dueDate')}</Label>
              <Input
                id="task-date"
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-desc">{t('form.description')}</Label>
              <Textarea
                id="task-desc"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder={t('form.descriptionPlaceholder')}
                rows={4}
              />
            </div>
          </div>
          <SheetFooter>
            <Button variant="outline" onClick={() => setSheetOpen(false)}>
              {tCommon('buttons.cancel')}
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {selectedTask ? tCommon('buttons.save') : tCommon('buttons.create')}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t('deleteTask')}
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
        confirmLabel={isBulkDeleting ? t('bulkDeleting') : t('bulkDeleteButton')}
        onConfirm={handleBulkDelete}
        variant="destructive"
      />
    </div>
  );
};

export default Tasks;
