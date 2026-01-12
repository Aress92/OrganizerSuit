import React, { useState, useMemo } from 'react';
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

const statusLabels = {
  todo: 'Do zrobienia',
  in_progress: 'W trakcie',
  done: 'Zrobione',
};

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
  const { id } = useParams<{ id: string }>();
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [taskFormData, setTaskFormData] = useState<TaskFormData>(emptyTaskFormData);
  const [noteFormData, setNoteFormData] = useState<NoteFormData>(emptyNoteFormData);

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
        title: 'Błąd',
        description: 'Tytuł zadania jest wymagany',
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
        title: 'Zadanie utworzone',
        description: 'Nowe zadanie zostało dodane do projektu',
      });

      setTaskDialogOpen(false);
      setTaskFormData(emptyTaskFormData);
    } catch (error) {
      console.error('Failed to create task:', error);
      toast({
        title: 'Błąd',
        description: 'Nie udało się utworzyć zadania',
        variant: 'destructive',
      });
    }
  };

  const handleCreateNote = async () => {
    if (!noteFormData.body.trim()) {
      toast({
        title: 'Błąd',
        description: 'Treść notatki jest wymagana',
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
        title: 'Notatka utworzona',
        description: 'Nowa notatka została dodana do projektu',
      });

      setNoteDialogOpen(false);
      setNoteFormData(emptyNoteFormData);
    } catch (error) {
      console.error('Failed to create note:', error);
      toast({
        title: 'Błąd',
        description: 'Nie udało się utworzyć notatki',
        variant: 'destructive',
      });
    }
  };

  // Loading state
  if (isProjectLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Ładowanie szczegółów projektu">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
        <span className="sr-only">Ładowanie szczegółów projektu...</span>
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
            Powrót do projektów
          </Button>
        </Link>
        <EmptyState
          title="Nie znaleziono projektu"
          description="Projekt o podanym ID nie istnieje"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/projects">
        <Button variant="ghost" className="gap-2 mb-4">
          <ArrowLeft className="h-4 w-4" />
          Powrót do projektów
        </Button>
      </Link>

      <PageHeader
        title={project.name}
        description={project.description || undefined}
      >
        <Button className="gap-2" onClick={handleOpenTaskDialog} aria-label="Dodaj nowe zadanie do projektu">
          <Plus className="h-4 w-4" aria-hidden="true" />
          Dodaj zadanie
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
                  Postęp: {project.completedCount} / {project.taskCount} zadań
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
            Zadania ({isTasksLoading ? '...' : projectTasks.length})
          </TabsTrigger>
          <TabsTrigger value="notes">
            Notatki ({isNotesLoading ? '...' : projectNotes.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-4">
          {isTasksLoading ? (
            <div className="space-y-2" role="status" aria-label="Ładowanie zadań">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
              <span className="sr-only">Ładowanie zadań...</span>
            </div>
          ) : projectTasks.length === 0 ? (
            <EmptyState
              title="Brak zadań"
              description="Ten projekt nie ma jeszcze żadnych zadań"
              actionLabel="Dodaj zadanie"
              onAction={handleOpenTaskDialog}
            />
          ) : (
            <div className="space-y-2" role="list" aria-label="Lista zadań projektu">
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
            <div className="space-y-2" role="status" aria-label="Ładowanie notatek">
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
              <span className="sr-only">Ładowanie notatek...</span>
            </div>
          ) : projectNotes.length === 0 ? (
            <EmptyState
              title="Brak notatek"
              description="Ten projekt nie ma jeszcze żadnych notatek"
              actionLabel="Dodaj notatkę"
              onAction={handleOpenNoteDialog}
            />
          ) : (
            <div className="space-y-2" role="list" aria-label="Lista notatek projektu">
              {projectNotes.map((note) => (
                <Card key={note.id} role="listitem">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{note.title || 'Bez tytułu'}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {note.body}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      Zaktualizowano: {formatDate(note.updatedAt)}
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
            <DialogTitle>Nowe zadanie</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">Tytuł *</Label>
              <Input
                id="task-title"
                value={taskFormData.title}
                onChange={(e) => setTaskFormData(f => ({ ...f, title: e.target.value }))}
                placeholder="Nazwa zadania"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priorytet</Label>
                <Select
                  value={taskFormData.priority}
                  onValueChange={(value) => setTaskFormData(f => ({ ...f, priority: value as TaskFormData['priority'] }))}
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

              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={taskFormData.status}
                  onValueChange={(value) => setTaskFormData(f => ({ ...f, status: value as TaskFormData['status'] }))}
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-due-date">Termin</Label>
              <Input
                id="task-due-date"
                type="date"
                value={taskFormData.dueDate}
                onChange={(e) => setTaskFormData(f => ({ ...f, dueDate: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-description">Opis</Label>
              <Textarea
                id="task-description"
                value={taskFormData.description}
                onChange={(e) => setTaskFormData(f => ({ ...f, description: e.target.value }))}
                placeholder="Opcjonalny opis zadania"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTaskDialogOpen(false)}>
              Anuluj
            </Button>
            <Button onClick={handleCreateTask} disabled={createTask.isPending} aria-label="Utwórz nowe zadanie">
              {createTask.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              Utwórz zadanie
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Note Dialog */}
      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent aria-describedby="note-dialog-description">
          <DialogHeader>
            <DialogTitle>Nowa notatka</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4" id="note-dialog-description">
            <div className="space-y-2">
              <Label htmlFor="note-title">Tytuł</Label>
              <Input
                id="note-title"
                value={noteFormData.title}
                onChange={(e) => setNoteFormData(f => ({ ...f, title: e.target.value }))}
                placeholder="Opcjonalny tytuł notatki"
                aria-describedby="note-title-hint"
              />
              <span id="note-title-hint" className="sr-only">Pole opcjonalne</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="note-body">Treść *</Label>
              <Textarea
                id="note-body"
                value={noteFormData.body}
                onChange={(e) => setNoteFormData(f => ({ ...f, body: e.target.value }))}
                placeholder="Treść notatki"
                rows={6}
                aria-required="true"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNoteDialogOpen(false)}>
              Anuluj
            </Button>
            <Button onClick={handleCreateNote} disabled={createNote.isPending} aria-label="Utwórz nową notatkę">
              {createNote.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              Utwórz notatkę
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProjectDetails;
