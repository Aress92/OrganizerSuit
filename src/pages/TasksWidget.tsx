import React, { useMemo, useEffect } from 'react';
import { Window } from '@tauri-apps/api/window';
import { listen } from '@tauri-apps/api/event';
import { useQueryClient } from '@tanstack/react-query';
import { Circle, Loader2, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { WidgetTitleBar } from '@/components/widget/WidgetTitleBar';
import { useTasks, useUpdateTask, taskKeys, TASKS_CHANGED_EVENT } from '@/lib/queries/tasks';
import { toast } from '@/hooks/use-toast';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';

// Create a separate QueryClient for widget window
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
});

const priorityColors = {
  high: 'destructive',
  medium: 'default',
  low: 'secondary',
} as const;

const priorityLabels = {
  high: 'Wysoki',
  medium: 'Średni',
  low: 'Niski',
};

const TasksWidgetContent: React.FC = () => {
  const { data: tasks, isLoading } = useTasks();
  const updateTask = useUpdateTask();
  const queryClient = useQueryClient();

  // Listen for task changes from other windows
  useEffect(() => {
    const unlisten = listen(TASKS_CHANGED_EVENT, () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    });

    return () => {
      unlisten.then(fn => fn());
    };
  }, [queryClient]);

  // Filter and sort tasks
  const todoTasks = useMemo(() => {
    if (!tasks) return [];
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return tasks
      .filter(t => t.status !== 'done')
      .sort((a, b) => {
        const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
        if (priorityDiff !== 0) return priorityDiff;
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        return 0;
      })
      .slice(0, 15);
  }, [tasks]);

  const handleMarkTaskDone = async (taskId: string) => {
    try {
      await updateTask.mutateAsync({
        id: taskId,
        dto: { status: 'done' }
      });
      toast({
        title: 'Zadanie ukończone',
        duration: 2000,
      });
    } catch {
      toast({
        title: 'Błąd',
        description: 'Nie udało się oznaczyć zadania',
        variant: 'destructive',
      });
    }
  };

  const handleOpenMainApp = async () => {
    try {
      const mainWindow = await Window.getByLabel('main');
      if (mainWindow) {
        await mainWindow.show();
        await mainWindow.setFocus();
      }
    } catch (error) {
      console.error('Failed to open main window:', error);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <WidgetTitleBar />

      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="p-3 space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : todoTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
            <p className="text-sm">Wszystkie zadania ukończone!</p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {todoTasks.map((task) => {
              const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();

              return (
                <div
                  key={task.id}
                  className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 transition-colors group"
                >
                  <button
                    onClick={() => handleMarkTaskDone(task.id)}
                    className="flex-shrink-0 text-muted-foreground hover:text-primary transition-colors"
                    disabled={updateTask.isPending}
                    aria-label={`Oznacz jako ukończone: ${task.title}`}
                  >
                    {updateTask.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                  <Badge
                    variant={priorityColors[task.priority]}
                    className="flex-shrink-0 text-[10px] px-1.5 py-0"
                  >
                    {priorityLabels[task.priority]}
                  </Badge>
                  <span className="flex-1 text-sm truncate">{task.title}</span>
                  {task.dueDate && (
                    <Badge
                      variant={isOverdue ? 'destructive' : 'outline'}
                      className="flex-shrink-0 text-[10px] px-1.5 py-0"
                    >
                      {task.dueDate}
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-2 border-t bg-card">
        <Button
          variant="outline"
          size="sm"
          className="w-full gap-2"
          onClick={handleOpenMainApp}
        >
          <ExternalLink className="h-4 w-4" />
          Otwórz aplikację
        </Button>
      </div>
    </div>
  );
};

// Wrapper with providers for standalone widget window
const TasksWidget: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Toaster />
        <TasksWidgetContent />
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default TasksWidget;
