import React from 'react';
import { Window } from '@tauri-apps/api/window';
import { Minus, X, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WidgetTitleBarProps {
  title?: string;
}

export const WidgetTitleBar: React.FC<WidgetTitleBarProps> = ({
  title = 'Zadania'
}) => {
  const handleMinimize = async () => {
    const appWindow = Window.getCurrent();
    await appWindow.minimize();
  };

  const handleClose = async () => {
    const appWindow = Window.getCurrent();
    await appWindow.hide();
  };

  return (
    <div
      className="flex items-center justify-between h-10 px-3 bg-card border-b select-none"
      data-tauri-drag-region
    >
      <div
        className="flex items-center gap-2 text-sm font-medium"
        data-tauri-drag-region
      >
        <ListTodo className="h-4 w-4 text-primary" />
        <span data-tauri-drag-region>{title}</span>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 hover:bg-muted"
          onClick={handleMinimize}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 hover:bg-destructive hover:text-destructive-foreground"
          onClick={handleClose}
        >
          <X className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};
