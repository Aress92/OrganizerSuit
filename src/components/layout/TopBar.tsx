import React, { useState, useCallback } from 'react';
import { Window } from '@tauri-apps/api/window';
import { Search, Plus, Moon, Sun, HelpCircle, Wifi, WifiOff, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useTheme } from '@/contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';

const shortcuts = [
  { key: 'Ctrl + K', action: 'Globalne wyszukiwanie' },
  { key: 'Ctrl + N', action: 'Nowe zadanie' },
  { key: 'Ctrl + Shift + N', action: 'Nowa transakcja' },
  { key: 'Ctrl + P', action: 'Nowa pozycja planu dnia' },
  { key: 'Ctrl + D', action: 'Przejdź do Dashboard' },
  { key: 'Ctrl + T', action: 'Przejdź do Zadań' },
  { key: 'Ctrl + F', action: 'Przejdź do Finansów' },
  { key: 'Escape', action: 'Zamknij dialog' },
];

export const TopBar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);

  const handleToggleWidget = useCallback(async () => {
    try {
      const widget = await Window.getByLabel('widget');
      if (widget) {
        const isVisible = await widget.isVisible();
        if (isVisible) {
          await widget.hide();
        } else {
          await widget.show();
          await widget.setFocus();
        }
      }
    } catch (error) {
      console.error('Failed to toggle widget:', error);
    }
  }, []);

  const handleQuickAdd = (type: string) => {
    switch (type) {
      case 'task':
        navigate('/tasks?new=true');
        break;
      case 'dayplan':
        navigate('/day-plan?new=true');
        break;
      case 'transaction':
        navigate('/transactions?new=true');
        break;
      case 'note':
        navigate('/notes?new=true');
        break;
    }
  };

  return (
    <header className="sticky top-0 z-50 flex h-14 items-center gap-4 border-b border-border bg-card px-4">
      <SidebarTrigger className="-ml-1" />

      {/* Global Search */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Szukaj zadań, transakcji... (Ctrl+K)"
          className="pl-9 bg-background"
          onFocus={() => setSearchOpen(true)}
          onBlur={() => setSearchOpen(false)}
        />
      </div>

      <div className="flex items-center gap-2">
        {/* Quick Add */}
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button variant="default" size="sm" className="gap-1">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Dodaj</span>
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>Szybkie dodawanie (Ctrl+N)</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={() => handleQuickAdd('task')}>
              Zadanie
              <span className="ml-auto text-xs text-muted-foreground">Ctrl+N</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleQuickAdd('dayplan')}>
              Pozycja planu dnia
              <span className="ml-auto text-xs text-muted-foreground">Ctrl+P</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleQuickAdd('transaction')}>
              Transakcja
              <span className="ml-auto text-xs text-muted-foreground">Ctrl+Shift+N</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleQuickAdd('note')}>
              Notatka
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Offline Status */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-md bg-muted/30">
          <Wifi className="h-3.5 w-3.5 text-success" />
          <span className="text-xs text-muted-foreground">Local</span>
          <Badge variant="outline" className="text-xs h-5">
            Backup: 2024-12-18
          </Badge>
        </div>

        {/* Widget Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={handleToggleWidget}>
              <ListTodo className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Pokaż/Ukryj widget zadań</TooltipContent>
        </Tooltip>

        {/* Theme Toggle */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Przełącz motyw ({theme === 'dark' ? 'jasny' : 'ciemny'})
          </TooltipContent>
        </Tooltip>

        {/* Help */}
        <Dialog>
          <Tooltip>
            <TooltipTrigger asChild>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </DialogTrigger>
            </TooltipTrigger>
            <TooltipContent>Pomoc i skróty</TooltipContent>
          </Tooltip>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Skróty klawiaturowe</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-4">
              {shortcuts.map((shortcut) => (
                <div key={shortcut.key} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{shortcut.action}</span>
                  <kbd className="px-2 py-1 text-xs font-mono bg-muted rounded">
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
};
