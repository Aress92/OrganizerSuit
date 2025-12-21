import React, { useState, useEffect } from 'react';
import { Plus, FileText, Calendar, FolderOpen, Tag, Trash2, Loader2 } from 'lucide-react';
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
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useNotes, useCreateNote, useUpdateNote, useDeleteNote } from '@/lib/queries/notes';
import { Note, CreateNoteDto, UpdateNoteDto } from '@/lib/tauri-api';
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

const formatDate = (dateStr: string | null) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('pl-PL');
};

interface NoteFormData {
  title: string;
  scopeType: 'day' | 'project' | 'general';
  body: string;
}

const emptyFormData: NoteFormData = {
  title: '',
  scopeType: 'general',
  body: '',
};

const Notes: React.FC = () => {
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editedContent, setEditedContent] = useState('');
  const [formData, setFormData] = useState<NoteFormData>(emptyFormData);
  const [hasChanges, setHasChanges] = useState(false);

  const { data: notes = [], isLoading } = useNotes();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  // Select first note on load
  useEffect(() => {
    if (notes.length > 0 && !selectedNote) {
      handleSelectNote(notes[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes]);

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setEditedContent(note.body);
    setHasChanges(false);
  };

  const handleNewNote = () => {
    setFormData(emptyFormData);
    setDialogOpen(true);
  };

  const handleAddNote = async () => {
    if (!formData.body.trim()) {
      toast({
        title: 'Błąd',
        description: 'Treść notatki jest wymagana',
        variant: 'destructive',
      });
      return;
    }

    try {
      const dto: CreateNoteDto = {
        title: formData.title || undefined,
        scopeType: formData.scopeType,
        body: formData.body,
      };
      const newNote = await createNote.mutateAsync(dto);
      toast({
        title: 'Dodano notatkę',
        duration: 2000,
      });
      setDialogOpen(false);
      setSelectedNote(newNote);
      setEditedContent(newNote.body);
    } catch (error) {
      toast({
        title: 'Błąd',
        description: 'Nie udało się utworzyć notatki',
        variant: 'destructive',
      });
    }
  };

  const handleSave = async () => {
    if (!selectedNote) return;

    try {
      const dto: UpdateNoteDto = {
        body: editedContent,
      };
      await updateNote.mutateAsync({ id: selectedNote.id, dto });
      setHasChanges(false);
      toast({
        title: 'Zapisano zmiany',
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: 'Błąd',
        description: 'Nie udało się zapisać notatki',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteNote = () => {
    if (selectedNote) {
      setDeleteDialogOpen(true);
    }
  };

  const confirmDelete = async () => {
    if (!selectedNote) return;

    try {
      await deleteNote.mutateAsync(selectedNote.id);
      toast({
        title: 'Usunięto notatkę',
        duration: 2000,
      });
      setSelectedNote(null);
      setEditedContent('');
    } catch (error) {
      toast({
        title: 'Błąd',
        description: 'Nie udało się usunąć notatki',
        variant: 'destructive',
      });
    }
    setDeleteDialogOpen(false);
  };

  const isSaving = createNote.isPending || updateNote.isPending;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Notatki"
          description="Twoje notatki"
        />
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notatki"
        description={`${notes.length} notatek`}
      >
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={handleNewNote}>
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
                <Label htmlFor="note-title">Tytuł (opcjonalnie)</Label>
                <Input
                  id="note-title"
                  placeholder="Tytuł notatki"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Kontekst</Label>
                <Select
                  value={formData.scopeType}
                  onValueChange={(value: 'day' | 'project' | 'general') =>
                    setFormData(prev => ({ ...prev, scopeType: value }))
                  }
                >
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
                <Textarea
                  id="note-content"
                  placeholder="Treść notatki..."
                  rows={5}
                  value={formData.body}
                  onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Anuluj
              </Button>
              <Button onClick={handleAddNote} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Utwórz
              </Button>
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
              const ContextIcon = contextIcons[note.scopeType];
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
                        <h3 className="font-medium truncate">{note.title || 'Bez tytułu'}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {note.body}
                        </p>
                      </div>
                      <Badge variant="outline" className="flex-shrink-0 gap-1">
                        <ContextIcon className="h-3 w-3" />
                        {contextLabels[note.scopeType]}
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
                    <CardTitle>{selectedNote.title || 'Bez tytułu'}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="gap-1">
                        {React.createElement(contextIcons[selectedNote.scopeType], { className: 'h-3 w-3' })}
                        {contextLabels[selectedNote.scopeType]}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={handleDeleteNote}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Ostatnia edycja: {formatDate(selectedNote.updatedAt)}
                  </p>
                </CardHeader>
                <CardContent className="flex-1 p-4">
                  <Textarea
                    value={editedContent}
                    onChange={(e) => {
                      setEditedContent(e.target.value);
                      setHasChanges(true);
                    }}
                    className="h-full min-h-[300px] resize-none"
                    placeholder="Treść notatki..."
                  />
                </CardContent>
                <div className="p-4 border-t flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditedContent(selectedNote.body);
                      setHasChanges(false);
                    }}
                    disabled={!hasChanges}
                  >
                    Cofnij zmiany
                  </Button>
                  <Button onClick={handleSave} disabled={!hasChanges || isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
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

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Usuń notatkę"
        description="Czy na pewno chcesz usunąć tę notatkę? Tej operacji nie można cofnąć."
        confirmLabel="Usuń"
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </div>
  );
};

export default Notes;
