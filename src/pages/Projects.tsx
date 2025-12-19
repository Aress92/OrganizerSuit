import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderOpen } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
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
import { Textarea } from '@/components/ui/textarea';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { mockProjects, Project } from '@/lib/mock-data';
import { toast } from '@/hooks/use-toast';

const Projects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleAddProject = () => {
    toast({
      title: 'Dodano projekt',
      description: 'Nowy projekt został utworzony',
      duration: 2000,
    });
    setDialogOpen(false);
  };

  if (projects.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Projekty"
          description="Organizuj zadania w projekty"
        />
        <EmptyState
          icon={FolderOpen}
          title="Brak projektów"
          description="Utwórz pierwszy projekt, aby lepiej zorganizować swoje zadania"
          actionLabel="Nowy projekt"
          onAction={() => setDialogOpen(true)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projekty"
        description={`${projects.length} projektów`}
      >
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nowy projekt
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nowy projekt</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="project-name">Nazwa</Label>
                <Input id="project-name" placeholder="Nazwa projektu" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project-desc">Opis</Label>
                <Textarea id="project-desc" placeholder="Krótki opis projektu..." rows={3} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project-color">Kolor</Label>
                <div className="flex gap-2">
                  {['hsl(158 64% 51%)', 'hsl(220 70% 55%)', 'hsl(280 65% 55%)', 'hsl(38 92% 50%)', 'hsl(0 72% 50%)'].map(color => (
                    <button
                      key={color}
                      className="w-8 h-8 rounded-full border-2 border-transparent hover:border-foreground/50 transition-colors"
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
              <Button onClick={handleAddProject}>Utwórz</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => {
          const progress = project.tasksCount > 0
            ? Math.round((project.completedTasks / project.tasksCount) * 100)
            : 0;

          return (
            <Link key={project.id} to={`/projects/${project.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0"
                      style={{ backgroundColor: project.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{project.name}</CardTitle>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {project.description}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {project.completedTasks} / {project.tasksCount} zadań
                      </span>
                      <span className="font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default Projects;
