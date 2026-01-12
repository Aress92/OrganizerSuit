import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { useProject } from '@/lib/queries/projects';
import { useTasks, useCreateTask } from '@/lib/queries/tasks';
import { useNotes, useCreateNote } from '@/lib/queries/notes';
import { toast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';

const statusColors = {
  todo: 'destructive',
  in_progress: 'warning',
  done: 'success',
} as const;

interface TaskFormData {
  title: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'done';
  dueDate: string;
  description: string;
}

interface NoteFormData {
  title: string;
  body: string;
}

const emptyTaskFormData: TaskFormData = {
  title: '',
  priority: 'medium',
  status: 'todo',
  dueDate: '',
  description: '',
};

const emptyNoteFormData: NoteFormData = {
  title: '',
  body: '',
};

const ProjectDetails: React.FC = () => {
  const { t } = useTranslation('projects');
  const { t: tTasks } = useTranslation('tasks');
  const { t: tCommon } = useTranslation('common');

  const { id } = useParams<{ id: string }>();
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [taskFormData, setTaskFormData] = useState<TaskFormData>(emptyTaskFormData);
  const [noteFormData, setNoteFormData] = useState<NoteFormData>(emptyNoteFormData);

  // Translated labels
  const statusLabels = {
    todo: tTasks('status.todo'),
    in_progress: tTasks('status.in_progress'),
    done: tTasks('status.done'),
  };

  const priorityLabels = {
    low: tTasks('priority.low'),
    medium: tTasks('priority.medium'),
    high: tTasks('priority.high'),
  };

  // Fetch project details
  const { data: project, isLoading: isProjectLoading } = useProject(id || '');

  // Fetch tasks for this project
  const { data: tasks, isLoading: isTasksLoading } = useTasks({ projectId: id });

  // Fetch notes for this project
  const { data: notes, isLoading: isNotesLoading } = useNotes({
    scopeType: 'project',
    scopeId: id,
  });

  // Mutations
  const createTask = useCreateTask();
  const createNote = useCreateNote();

  // Tasks and notes are already filtered by the API
  const projectTasks = tasks ?? [];
  const projectNotes = notes ?? [];

  // Calculate progress
  const progress = useMemo(() => {
    if (!project || project.taskCount === 0) return 0;
    return Math.round((project.completedCount / project.taskCount) * 100);
  }, [project]);

  // Handlers
  const handleOpenTaskDialog = () => {
    setTaskFormData(emptyTaskFormData);
    setTaskDialogOpen(true);
  };

  const handleOpenNoteDialog = () => {
    setNoteFormData(emptyNoteFormData);
    setNoteDialogOpen(true);
  };

  const handleCreateTask = async () => {
    if (!taskFormData.title.trim()) {
      toast({
        title: tCommon('errors.generic'),
        description: t('validation.taskTitleRequired'),
        variant: 'destructive',
      });
      return;
    }

    try {
      await createTask.mutateAsync({
        title: taskFormData.title.trim(),
        projectId: id,
        priority: taskFormData.priority,
        status: taskFormData.status,
        dueDate: taskFormData.dueDate || undefined,
        description: taskFormData.description.trim() || undefined,
      });

      toast({
        title: t('details.taskCreated'),
        description: t('details.taskCreatedDescription'),
      });

      setTaskDialogOpen(false);
      setTaskFormData(emptyTaskFormData);
    } catch (error) {
      console.error('Failed to create task:', error);
      toast({
        title: tCommon('errors.generic'),
        description: t('toast.createFailed'),
        variant: 'destructive',
      });
    }
  };

  const handleCreateNote = async () => {
    if (!noteFormData.body.trim()) {
      toast({
        title: tCommon('errors.generic'),
        description: t('validation.noteBodyRequired'),
        variant: 'destructive',
      });
      return;
    }

    try {
      await createNote.mutateAsync({
        scopeType: 'project',
        scopeId: id,
        title: noteFormData.title.trim() || undefined,
        body: noteFormData.body.trim(),
      });

      toast({
        title: t('details.noteCreated'),
        description: t('details.noteCreatedDescription'),
      });

      setNoteDialogOpen(false);
      setNoteFormData(emptyNoteFormData);
    } catch (error) {
      console.error('Failed to create note:', error);
      toast({
        title: tCommon('errors.generic'),
        description: t('toast.createFailed'),
        variant: 'destructive',
      });
    }
  };

  // Loading state
  if (isProjectLoading) {
    return (
      <div className="space-y-6" role="status" aria-label={t('details.loading')}>
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
        <span className="sr-only">{t('details.loading')}...</span>
      </div>
    );
  }

  // Not found state
  if (!project) {
    return (
      <div className="space-y-6">
        <Link to="/projects">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            {t('details.back')}
          </Button>
        </Link>
        <EmptyState
          title={t('details.notFound')}
          description={t('details.notFoundDescription')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/projects">
        <Button variant="ghost" className="gap-2 mb-4">
          <ArrowLeft className="h-4 w-4" />
          {t('details.back')}
        </Button>
      </Link>

      <PageHeader
        title={project.name}
        description={project.description || undefined}
      >
        <Button className="gap-2" onClick={handleOpenTaskDialog}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t('details.addTask')}
        </Button>
      </PageHeader>

      {/* Progress Card */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center gap-6">
            <div
              className="w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: project.color || 'hsl(var(--primary))' }}
            />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  {t('details.progress', { completed: project.completedCount, total: project.taskCount })}
                </span>
                <span className="text-sm font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="tasks">
        <TabsList>
          <TabsTrigger value="tasks">
            {t('details.tasks')} ({isTasksLoading ? '...' : projectTasks.length})
          </TabsTrigger>
          <TabsTrigger value="notes">
            {t('details.notes')} ({isNotesLoading ? '...' : projectNotes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-4">
          {isTasksLoading ? (
            <div className="space-y-2" role="status" aria-label={t('details.loadingTasks')}>
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
              <span className="sr-only">{t('details.loadingTasks')}...</span>
            </div>
          ) : projectTasks.length === 0 ? (
            <EmptyState
              title={t('details.noTasks')}
              description={t('details.noTasksDescription')}
              actionLabel={t('details.addTask')}
              onAction={handleOpenTaskDialog}
            />
          ) : (
            <div className="space-y-2" role="list">
              {projectTasks.map((task) => (
                <Card key={task.id} role="listitem">
                  <CardContent className="py-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{task.title}</span>
                        <Badge variant={statusColors[task.status]}>
                          {statusLabels[task.status]}
                        </Badge>
                      </div>
                      {task.dueDate && (
                        <span className="text-sm text-muted-foreground">
                          {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="notes" className="mt-4">
          {isNotesLoading ? (
            <div className="space-y-2" role="status" aria-label={t('details.loadingNotes')}>
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
              <span className="sr-only">{t('details.loadingNotes')}...</span>
            </div>
          ) : projectNotes.length === 0 ? (
            <EmptyState
              title={t('details.noNotes')}
              description={t('details.noNotesDescription')}
              actionLabel={t('details.addNote')}
              onAction={handleOpenNoteDialog}
            />
          ) : (
            <div className="space-y-2" role="list">
              {projectNotes.map((note) => (
                <Card key={note.id} role="listitem">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{note.title || t('details.noTitle')}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {note.body}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {t('details.updatedAt', { date: formatDate(note.updatedAt) })}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Task Dialog */}
      <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('details.newTask')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">{t('details.titleRequired')}</Label>
              <Input
                id="task-title"
                value={taskFormData.title}
                onChange={(e) => setTaskFormData(f => ({ ...f, title: e.target.value }))}
                placeholder={t('details.titlePlaceholder')}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{tTasks('priority.label')}</Label>
                <Select
                  value={taskFormData.priority}
                  onValueChange={(value) => setTaskFormData(f => ({ ...f, priority: value as TaskFormData['priority'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">{priorityLabels.low}</SelectItem>
                    <SelectItem value="medium">{priorityLabels.medium}</SelectItem>
                    <SelectItem value="high">{priorityLabels.high}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>{tTasks('form.status')}</Label>
                <Select
                  value={taskFormData.status}
                  onValueChange={(value) => setTaskFormData(f => ({ ...f, status: value as TaskFormData['status'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">{statusLabels.todo}</SelectItem>
                    <SelectItem value="in_progress">{statusLabels.in_progress}</SelectItem>
                    <SelectItem value="done">{statusLabels.done}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-due-date">{tTasks('form.dueDate')}</Label>
              <Input
                id="task-due-date"
                type="date"
                value={taskFormData.dueDate}
                onChange={(e) => setTaskFormData(f => ({ ...f, dueDate: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-description">{tTasks('form.description')}</Label>
              <Textarea
                id="task-description"
                value={taskFormData.description}
                onChange={(e) => setTaskFormData(f => ({ ...f, description: e.target.value }))}
                placeholder={t('details.descriptionPlaceholder')}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTaskDialogOpen(false)}>
              {tCommon('buttons.cancel')}
            </Button>
            <Button onClick={handleCreateTask} disabled={createTask.isPending}>
              {createTask.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {t('details.createTask')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Note Dialog */}
      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('details.newNote')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="note-title">{t('details.noteTitle')}</Label>
              <Input
                id="note-title"
                value={noteFormData.title}
                onChange={(e) => setNoteFormData(f => ({ ...f, title: e.target.value }))}
                placeholder={t('details.noteTitlePlaceholder')}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="note-body">{t('details.noteBody')}</Label>
              <Textarea
                id="note-body"
                value={noteFormData.body}
                onChange={(e) => setNoteFormData(f => ({ ...f, body: e.target.value }))}
                placeholder={t('details.noteBodyPlaceholder')}
                rows={6}
                aria-required="true"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNoteDialogOpen(false)}>
              {tCommon('buttons.cancel')}
            </Button>
            <Button onClick={handleCreateNote} disabled={createNote.isPending}>
              {createNote.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {t('details.createNote')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectDetails;
