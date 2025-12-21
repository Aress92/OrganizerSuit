import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { useProject } from '@/lib/queries/projects';
import { useTasks } from '@/lib/queries/tasks';
import { useNotes } from '@/lib/queries/notes';

const statusLabels = {
  todo: 'Do zrobienia',
  in_progress: 'W trakcie',
  done: 'Zrobione',
};

const statusColors = {
  todo: 'secondary',
  in_progress: 'default',
  done: 'outline',
} as const;

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pl-PL');
};

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // Fetch project details
  const { data: project, isLoading: isProjectLoading } = useProject(id || '');

  // Fetch tasks for this project
  const { data: tasks, isLoading: isTasksLoading } = useTasks({ projectId: id });

  // Fetch notes for this project
  const { data: notes, isLoading: isNotesLoading } = useNotes({
    scopeType: 'project',
    scopeId: id,
  });

  // Filter tasks and notes for this project
  const projectTasks = useMemo(() => {
    if (!tasks) return [];
    return tasks.filter(t => t.projectId === id);
  }, [tasks, id]);

  const projectNotes = useMemo(() => {
    if (!notes) return [];
    return notes;
  }, [notes]);

  // Calculate progress
  const progress = useMemo(() => {
    if (!project || project.taskCount === 0) return 0;
    return Math.round((project.completedCount / project.taskCount) * 100);
  }, [project]);

  // Loading state
  if (isProjectLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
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
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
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
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : projectTasks.length === 0 ? (
            <EmptyState
              title="Brak zadań"
              description="Ten projekt nie ma jeszcze żadnych zadań"
              actionLabel="Dodaj zadanie"
              onAction={() => {}}
            />
          ) : (
            <div className="space-y-2">
              {projectTasks.map((task) => (
                <Card key={task.id}>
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
            <div className="space-y-2">
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : projectNotes.length === 0 ? (
            <EmptyState
              title="Brak notatek"
              description="Ten projekt nie ma jeszcze żadnych notatek"
              actionLabel="Dodaj notatkę"
              onAction={() => {}}
            />
          ) : (
            <div className="space-y-2">
              {projectNotes.map((note) => (
                <Card key={note.id}>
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
    </div>
  );
};

export default ProjectDetails;
