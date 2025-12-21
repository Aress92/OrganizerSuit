import React, { useState, useEffect } from 'react';
import { Upload, Download, Database, RotateCcw, AlertTriangle, FileSpreadsheet, Loader2, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { toast } from '@/hooks/use-toast';
import { api, AppInfo, ImportResult } from '@/lib/tauri-api';
import { open, save } from '@tauri-apps/plugin-dialog';

const ImportExport: React.FC = () => {
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [selectedRestoreFile, setSelectedRestoreFile] = useState<string | null>(null);
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [lastImportResult, setLastImportResult] = useState<ImportResult | null>(null);

  // Load app info on mount
  useEffect(() => {
    const loadAppInfo = async () => {
      try {
        const info = await api.getAppInfo();
        setAppInfo(info);
      } catch (error) {
        console.error('Failed to load app info:', error);
      }
    };
    loadAppInfo();
  }, []);

  const handleImport = async () => {
    try {
      // Open file dialog to select HomeFinance database
      const selected = await open({
        multiple: false,
        filters: [{
          name: 'Database',
          extensions: ['db', 'sqlite', 'sqlite3']
        }],
        title: 'Wybierz plik bazy danych HomeFinance'
      });

      if (!selected) {
        return; // User cancelled
      }

      setIsImporting(true);
      setLastImportResult(null);

      const result = await api.importHomeFinance(selected as string);
      setLastImportResult(result);

      if (result.success) {
        toast({
          title: 'Import zakończony pomyślnie',
          description: `Zaimportowano ${result.categoriesImported} kategorii i ${result.transactionsImported} transakcji`,
          duration: 5000,
        });
      } else {
        toast({
          title: 'Import zakończony z błędami',
          description: result.errors.join(', '),
          variant: 'destructive',
          duration: 5000,
        });
      }
    } catch (error) {
      console.error('Import failed:', error);
      toast({
        title: 'Błąd importu',
        description: error instanceof Error ? error.message : 'Wystąpił nieznany błąd',
        variant: 'destructive',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleExport = async () => {
    try {
      // Open save dialog
      const savePath = await save({
        filters: [{
          name: 'CSV',
          extensions: ['csv']
        }],
        defaultPath: `transakcje_${new Date().toISOString().split('T')[0]}.csv`,
        title: 'Zapisz plik CSV'
      });

      if (!savePath) {
        return; // User cancelled
      }

      setIsExporting(true);

      // Get CSV content from API
      const csvContent = await api.exportCsv();

      // Write file using Tauri fs plugin
      const { writeTextFile } = await import('@tauri-apps/plugin-fs');
      await writeTextFile(savePath, csvContent);

      toast({
        title: 'Eksport zakończony',
        description: `Plik został zapisany: ${savePath}`,
        duration: 3000,
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: 'Błąd eksportu',
        description: error instanceof Error ? error.message : 'Wystąpił nieznany błąd',
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleBackup = async () => {
    try {
      // Open save dialog for backup
      const savePath = await save({
        filters: [{
          name: 'Backup',
          extensions: ['backup', 'db']
        }],
        defaultPath: `zarzadca_backup_${new Date().toISOString().split('T')[0]}.backup`,
        title: 'Zapisz kopię zapasową'
      });

      if (!savePath) {
        return; // User cancelled
      }

      setIsBackingUp(true);

      const backupInfo = await api.createBackup(savePath);

      // Refresh app info to show new backup date
      const info = await api.getAppInfo();
      setAppInfo(info);

      toast({
        title: 'Backup utworzony',
        description: `Kopia zapasowa została zapisana (${formatFileSize(backupInfo.size)})`,
        duration: 3000,
      });
    } catch (error) {
      console.error('Backup failed:', error);
      toast({
        title: 'Błąd backupu',
        description: error instanceof Error ? error.message : 'Wystąpił nieznany błąd',
        variant: 'destructive',
      });
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleRestoreSelect = async () => {
    try {
      // Open file dialog to select backup file
      const selected = await open({
        multiple: false,
        filters: [{
          name: 'Backup',
          extensions: ['backup', 'db']
        }],
        title: 'Wybierz plik kopii zapasowej'
      });

      if (!selected) {
        return; // User cancelled
      }

      setSelectedRestoreFile(selected as string);
      setRestoreDialogOpen(true);
    } catch (error) {
      console.error('Failed to select file:', error);
    }
  };

  const handleRestoreConfirm = async () => {
    if (!selectedRestoreFile) return;

    try {
      setIsRestoring(true);
      setRestoreDialogOpen(false);

      await api.restoreBackup(selectedRestoreFile);

      toast({
        title: 'Przywracanie zakończone',
        description: 'Dane zostały przywrócone z kopii zapasowej. Aplikacja zostanie odświeżona.',
        duration: 3000,
      });

      // Reload the page to refresh all data
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      console.error('Restore failed:', error);
      toast({
        title: 'Błąd przywracania',
        description: error instanceof Error ? error.message : 'Wystąpił nieznany błąd',
        variant: 'destructive',
      });
    } finally {
      setIsRestoring(false);
      setSelectedRestoreFile(null);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatBackupDate = (dateStr: string | null): string => {
    if (!dateStr) return 'Brak';
    return new Date(dateStr).toLocaleString('pl-PL');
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
            <p className="text-sm text-muted-foreground">
              Wybierz plik bazy danych HomeFinance, aby zaimportować kategorie i transakcje.
            </p>

            {lastImportResult && (
              <Alert variant={lastImportResult.success ? 'default' : 'destructive'}>
                {lastImportResult.success ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <AlertTriangle className="h-4 w-4" />
                )}
                <AlertTitle>
                  {lastImportResult.success ? 'Import zakończony' : 'Błędy importu'}
                </AlertTitle>
                <AlertDescription>
                  {lastImportResult.success
                    ? `Zaimportowano ${lastImportResult.categoriesImported} kategorii i ${lastImportResult.transactionsImported} transakcji`
                    : lastImportResult.errors.join(', ')
                  }
                </AlertDescription>
              </Alert>
            )}

            <Button onClick={handleImport} className="w-full" disabled={isImporting}>
              {isImporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importowanie...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Wybierz plik i importuj
                </>
              )}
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
            <Button onClick={handleExport} variant="outline" className="w-full" disabled={isExporting}>
              {isExporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Eksportowanie...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Pobierz CSV
                </>
              )}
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
            <div className="text-sm text-muted-foreground">
              Ostatni backup: <span className="font-medium">{formatBackupDate(appInfo?.lastBackup || null)}</span>
            </div>
            <Button onClick={handleBackup} className="w-full" disabled={isBackingUp}>
              {isBackingUp ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Tworzenie backupu...
                </>
              ) : (
                <>
                  <Database className="mr-2 h-4 w-4" />
                  Utwórz backup
                </>
              )}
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
            <Button
              onClick={handleRestoreSelect}
              variant="destructive"
              className="w-full"
              disabled={isRestoring}
            >
              {isRestoring ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Przywracanie...
                </>
              ) : (
                <>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Wybierz plik i przywróć
                </>
              )}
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

      {/* Restore Confirmation Dialog */}
      <ConfirmDialog
        open={restoreDialogOpen}
        onOpenChange={setRestoreDialogOpen}
        title="Potwierdź przywrócenie danych"
        description="Czy na pewno chcesz przywrócić dane z kopii zapasowej? Ta operacja nadpisze wszystkie obecne dane i jest nieodwracalna."
        confirmLabel="Przywróć dane"
        variant="destructive"
        onConfirm={handleRestoreConfirm}
      />
    </div>
  );
};

export default ImportExport;
