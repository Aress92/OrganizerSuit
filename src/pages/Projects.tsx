import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderOpen, Loader2 } from 'lucide-react';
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
import { useProjects, useCreateProject } from '@/lib/queries/projects';
import { CreateProjectDto } from '@/lib/tauri-api';
import { toast } from '@/hooks/use-toast';

const COLORS = [
  'hsl(158 64% 51%)',
  'hsl(220 70% 55%)',
  'hsl(280 65% 55%)',
  'hsl(38 92% 50%)',
  'hsl(0 72% 50%)',
];

interface ProjectFormData {
  name: string;
  description: string;
  color: string;
}

const emptyFormData: ProjectFormData = {
  name: '',
  description: '',
  color: COLORS[0],
};

const Projects: React.FC = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<ProjectFormData>(emptyFormData);

  const { data: projects = [], isLoading } = useProjects();
  const createProject = useCreateProject();

  const handleAddProject = async () => {
    if (!formData.name.trim()) {
      toast({
        title: 'Błąd',
        description: 'Nazwa projektu jest wymagana',
        variant: 'destructive',
      });
      return;
    }

    try {
      const dto: CreateProjectDto = {
        name: formData.name,
        description: formData.description || undefined,
        color: formData.color || undefined,
      };
      await createProject.mutateAsync(dto);
      toast({
        title: 'Dodano projekt',
        description: 'Nowy projekt został utworzony',
        duration: 2000,
      });
      setDialogOpen(false);
      setFormData(emptyFormData);
    } catch (error) {
      toast({
        title: 'Błąd',
        description: 'Nie udało się utworzyć projektu',
        variant: 'destructive',
      });
    }
  };

  const openDialog = () => {
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Projekty"
          description="Organizuj zadania w projekty"
        />
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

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
          onAction={openDialog}
        />
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nowy projekt</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="project-name">Nazwa</Label>
                <Input
                  id="project-name"
                  placeholder="Nazwa projektu"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project-desc">Opis</Label>
                <Textarea
                  id="project-desc"
                  placeholder="Krótki opis projektu..."
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Kolor</Label>
                <div className="flex gap-2">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      className={`w-8 h-8 rounded-full border-2 transition-colors ${
                        formData.color === color ? 'border-foreground' : 'border-transparent hover:border-foreground/50'
                      }`}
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
              <Button onClick={handleAddProject} disabled={createProject.isPending}>
                {createProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Utwórz
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
            <Button className="gap-2" onClick={openDialog}>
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
                <Input
                  id="project-name"
                  placeholder="Nazwa projektu"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project-desc">Opis</Label>
                <Textarea
                  id="project-desc"
                  placeholder="Krótki opis projektu..."
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Kolor</Label>
                <div className="flex gap-2">
                  {COLORS.map(color => (
                    <button
                      key={color}
                      type="button"
                      className={`w-8 h-8 rounded-full border-2 transition-colors ${
                        formData.color === color ? 'border-foreground' : 'border-transparent hover:border-foreground/50'
                      }`}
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
              <Button onClick={handleAddProject} disabled={createProject.isPending}>
                {createProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Utwórz
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => {
          const progress = project.taskCount > 0
            ? Math.round((project.completedCount / project.taskCount) * 100)
            : 0;

          return (
            <Link key={project.id} to={`/projects/${project.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0"
                      style={{ backgroundColor: project.color || COLORS[0] }}
                    />
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{project.name}</CardTitle>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {project.description || 'Brak opisu'}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {project.completedCount} / {project.taskCount} zadań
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
