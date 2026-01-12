import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation('projects');
  const { t: tCommon } = useTranslation('common');

  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<ProjectFormData>(emptyFormData);

  const { data: projects = [], isLoading } = useProjects();
  const createProject = useCreateProject();

  const handleAddProject = async () => {
    if (!formData.name.trim()) {
      toast({
        title: tCommon('errors.generic'),
        description: t('validation.nameRequired'),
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
        title: t('toast.created'),
        description: t('toast.createdDescription'),
        duration: 2000,
      });
      setDialogOpen(false);
      setFormData(emptyFormData);
    } catch (error) {
      toast({
        title: tCommon('errors.generic'),
        description: t('toast.createFailed'),
        variant: 'destructive',
      });
    }
  };

  const openDialog = () => {
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  const ProjectDialog = () => (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{t('newProject')}</DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="project-name">{t('form.name')}</Label>
          <Input
            id="project-name"
            placeholder={t('form.namePlaceholder')}
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="project-desc">{t('form.description')}</Label>
          <Textarea
            id="project-desc"
            placeholder={t('form.descriptionPlaceholder')}
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <Label>{t('form.color')}</Label>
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
          {tCommon('buttons.cancel')}
        </Button>
        <Button onClick={handleAddProject} disabled={createProject.isPending}>
          {createProject.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {tCommon('buttons.create')}
        </Button>
      </DialogFooter>
    </DialogContent>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={t('page.title')}
          description={t('page.description')}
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
          title={t('page.title')}
          description={t('page.description')}
        />
        <EmptyState
          icon={FolderOpen}
          title={t('empty.title')}
          description={t('empty.description')}
          actionLabel={t('newProject')}
          onAction={openDialog}
        />
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <ProjectDialog />
        </Dialog>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('page.title')}
        description={t('page.descriptionWithCount', { count: projects.length })}
      >
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={openDialog}>
              <Plus className="h-4 w-4" />
              {t('newProject')}
            </Button>
          </DialogTrigger>
          <ProjectDialog />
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
                        {project.description || t('card.noDescription')}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {project.completedCount} / {project.taskCount} {t('card.tasks')}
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
