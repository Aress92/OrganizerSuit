import React from 'react';
import { Upload, Download, Database, RotateCcw, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PageHeader } from '@/components/shared/PageHeader';
import { toast } from '@/hooks/use-toast';

const ImportExport: React.FC = () => {
  const handleImport = () => {
    toast({
      title: 'Import rozpoczęty',
      description: 'Trwa importowanie danych...',
      duration: 3000,
    });
  };

  const handleExport = () => {
    toast({
      title: 'Eksport zakończony',
      description: 'Plik CSV został pobrany',
      duration: 2000,
    });
  };

  const handleBackup = () => {
    toast({
      title: 'Backup utworzony',
      description: 'Kopia zapasowa została zapisana',
      duration: 2000,
    });
  };

  const handleRestore = () => {
    toast({
      title: 'Przywracanie zakończone',
      description: 'Dane zostały przywrócone z kopii zapasowej',
      duration: 2000,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Import / Export"
        description="Zarządzaj danymi i kopiami zapasowymi"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Import from HomeFinance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-primary" />
              Import z HomeFinance
            </CardTitle>
            <CardDescription>
              Zaimportuj dane z aplikacji HomeFinance (.db)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="import-file">Plik bazy danych</Label>
              <Input id="import-file" type="file" accept=".db,.sqlite" />
            </div>
            <Button onClick={handleImport} className="w-full">
              Importuj dane
            </Button>
          </CardContent>
        </Card>

        {/* Export CSV */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              Eksport CSV
            </CardTitle>
            <CardDescription>
              Eksportuj transakcje do pliku CSV
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Wyeksportuj wszystkie transakcje do formatu CSV, który możesz otworzyć
              w programie Excel lub Google Sheets.
            </p>
            <Button onClick={handleExport} variant="outline" className="w-full gap-2">
              <Download className="h-4 w-4" />
              Pobierz CSV
            </Button>
          </CardContent>
        </Card>

        {/* Backup */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Backup
            </CardTitle>
            <CardDescription>
              Utwórz kopię zapasową wszystkich danych
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="backup-path">Ścieżka zapisu</Label>
              <Input
                id="backup-path"
                placeholder="/Users/user/Documents/backup"
                defaultValue="C:/ZarządcaSuite/backups"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              Ostatni backup: <span className="font-medium">2024-12-18 14:30</span>
            </div>
            <Button onClick={handleBackup} className="w-full gap-2">
              <Database className="h-4 w-4" />
              Utwórz backup
            </Button>
          </CardContent>
        </Card>

        {/* Restore */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-warning" />
              Przywracanie
            </CardTitle>
            <CardDescription>
              Przywróć dane z kopii zapasowej
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Uwaga!</AlertTitle>
              <AlertDescription>
                Przywrócenie danych z kopii zapasowej nadpisze wszystkie obecne dane.
                Ta operacja jest nieodwracalna.
              </AlertDescription>
            </Alert>
            <div className="space-y-2">
              <Label htmlFor="restore-file">Plik kopii zapasowej</Label>
              <Input id="restore-file" type="file" accept=".backup,.db" />
            </div>
            <Button onClick={handleRestore} variant="destructive" className="w-full gap-2">
              <RotateCcw className="h-4 w-4" />
              Przywróć dane
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Info Section */}
      <Card>
        <CardContent className="py-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Database className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-medium mb-1">O przechowywaniu danych</h3>
              <p className="text-sm text-muted-foreground">
                Wszystkie dane są przechowywane lokalnie na Twoim komputerze.
                Zalecamy regularne tworzenie kopii zapasowych, aby uniknąć utraty danych.
                Możesz też synchronizować folder backupów z usługą chmurową (np. Dropbox, Google Drive).
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImportExport;
