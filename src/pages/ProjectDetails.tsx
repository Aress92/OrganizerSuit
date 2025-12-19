import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { mockProjects, mockTasks, mockNotes, formatDate } from '@/lib/mock-data';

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

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const project = mockProjects.find(p => p.id === id);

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

  const projectTasks = mockTasks.filter(t => t.projectId === id);
  const projectNotes = mockNotes.filter(n => n.projectId === id);
  const progress = project.tasksCount > 0
    ? Math.round((project.completedTasks / project.tasksCount) * 100)
    : 0;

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
        description={project.description}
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
              style={{ backgroundColor: project.color }}
            />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">
                  Postęp: {project.completedTasks} / {project.tasksCount} zadań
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
          <TabsTrigger value="tasks">Zadania ({projectTasks.length})</TabsTrigger>
          <TabsTrigger value="notes">Notatki ({projectNotes.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-4">
          {projectTasks.length === 0 ? (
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
          {projectNotes.length === 0 ? (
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
                    <CardTitle className="text-base">{note.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {note.content}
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
