import React, { useState } from 'react';
import { Plus, FileText, Calendar, FolderOpen, Tag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { mockNotes, Note, formatDate } from '@/lib/mock-data';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const contextLabels = {
  day: 'Dzień',
  project: 'Projekt',
  general: 'Ogólne',
};

const contextIcons = {
  day: Calendar,
  project: FolderOpen,
  general: Tag,
};

const Notes: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>(mockNotes);
  const [selectedNote, setSelectedNote] = useState<Note | null>(notes[0] || null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editedContent, setEditedContent] = useState(selectedNote?.content || '');

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setEditedContent(note.content);
  };

  const handleAddNote = () => {
    toast({
      title: 'Dodano notatkę',
      duration: 2000,
    });
    setDialogOpen(false);
  };

  const handleSave = () => {
    if (!selectedNote) return;
    setNotes(prev =>
      prev.map(n =>
        n.id === selectedNote.id ? { ...n, content: editedContent } : n
      )
    );
    toast({
      title: 'Zapisano zmiany',
      duration: 2000,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notatki"
        description={`${notes.length} notatek`}
      >
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Nowa notatka
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nowa notatka</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="note-title">Tytuł</Label>
                <Input id="note-title" placeholder="Tytuł notatki" />
              </div>
              <div className="space-y-2">
                <Label>Kontekst</Label>
                <Select defaultValue="general">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Dzień</SelectItem>
                    <SelectItem value="project">Projekt</SelectItem>
                    <SelectItem value="general">Ogólne</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="note-content">Treść</Label>
                <Textarea id="note-content" placeholder="Treść notatki..." rows={5} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Anuluj
              </Button>
              <Button onClick={handleAddNote}>Utwórz</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {notes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Brak notatek"
          description="Utwórz pierwszą notatkę, aby zapisać swoje przemyślenia"
          actionLabel="Nowa notatka"
          onAction={() => setDialogOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-240px)]">
          {/* Notes List */}
          <div className="lg:col-span-1 space-y-2 overflow-auto pr-2">
            {notes.map((note) => {
              const ContextIcon = contextIcons[note.context];
              return (
                <Card
                  key={note.id}
                  className={cn(
                    'cursor-pointer transition-colors',
                    selectedNote?.id === note.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:border-muted-foreground/30'
                  )}
                  onClick={() => handleSelectNote(note)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium truncate">{note.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {note.content}
                        </p>
                      </div>
                      <Badge variant="outline" className="flex-shrink-0 gap-1">
                        <ContextIcon className="h-3 w-3" />
                        {contextLabels[note.context]}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {formatDate(note.updatedAt)}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Note Editor */}
          <div className="lg:col-span-2">
            {selectedNote ? (
              <Card className="h-full flex flex-col">
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <CardTitle>{selectedNote.title}</CardTitle>
                    <Badge variant="outline" className="gap-1">
                      {React.createElement(contextIcons[selectedNote.context], { className: 'h-3 w-3' })}
                      {contextLabels[selectedNote.context]}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Ostatnia edycja: {formatDate(selectedNote.updatedAt)}
                  </p>
                </CardHeader>
                <CardContent className="flex-1 p-4">
                  <Textarea
                    value={editedContent}
                    onChange={(e) => setEditedContent(e.target.value)}
                    className="h-full min-h-[300px] resize-none"
                    placeholder="Treść notatki..."
                  />
                </CardContent>
                <div className="p-4 border-t flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setEditedContent(selectedNote.content)}>
                    Cofnij zmiany
                  </Button>
                  <Button onClick={handleSave}>
                    Zapisz
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="h-full flex items-center justify-center">
                <EmptyState
                  icon={FileText}
                  title="Wybierz notatkę"
                  description="Kliknij na notatkę z listy, aby ją edytować"
                />
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;
