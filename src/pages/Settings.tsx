import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useTheme } from '@/contexts/ThemeContext';
import { toast } from '@/hooks/use-toast';
import { Moon, Sun, Database, Info, Loader2, Trash2 } from 'lucide-react';
import { api, AppInfo } from '@/lib/tauri-api';

interface UserSettings {
  currency: string;
  dateFormat: string;
  firstDayOfWeek: string;
  autoBackup: boolean;
}

const defaultSettings: UserSettings = {
  currency: 'PLN',
  dateFormat: 'DD.MM.YYYY',
  firstDayOfWeek: 'monday',
  autoBackup: true,
};

const Settings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [clearDbDialogOpen, setClearDbDialogOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // Load app info and settings on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load app info
        const info = await api.getAppInfo();
        setAppInfo(info);

        // Load user settings
        const [currency, dateFormat, firstDayOfWeek, autoBackup] = await Promise.all([
          api.getSetting<string>('currency'),
          api.getSetting<string>('dateFormat'),
          api.getSetting<string>('firstDayOfWeek'),
          api.getSetting<boolean>('autoBackup'),
        ]);

        setSettings({
          currency: currency || defaultSettings.currency,
          dateFormat: dateFormat || defaultSettings.dateFormat,
          firstDayOfWeek: firstDayOfWeek || defaultSettings.firstDayOfWeek,
          autoBackup: autoBackup ?? defaultSettings.autoBackup,
        });
      } catch (error) {
        console.error('Failed to load settings:', error);
        toast({
          title: 'Błąd',
          description: 'Nie udało się wczytać ustawień',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await Promise.all([
        api.setSetting('currency', settings.currency),
        api.setSetting('dateFormat', settings.dateFormat),
        api.setSetting('firstDayOfWeek', settings.firstDayOfWeek),
        api.setSetting('autoBackup', settings.autoBackup),
      ]);

      toast({
        title: 'Zapisano ustawienia',
        duration: 2000,
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast({
        title: 'Błąd',
        description: 'Nie udało się zapisać ustawień',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearDatabase = async () => {
    setIsClearing(true);
    try {
      await api.clearDatabase();
      toast({
        title: 'Baza danych wyczyszczona',
        description: 'Wszystkie dane zostały usunięte',
        duration: 3000,
      });
      // Refresh app info
      const info = await api.getAppInfo();
      setAppInfo(info);
    } catch (error) {
      console.error('Failed to clear database:', error);
      toast({
        title: 'Błąd',
        description: 'Nie udało się wyczyścić bazy danych',
        variant: 'destructive',
      });
    } finally {
      setIsClearing(false);
      setClearDbDialogOpen(false);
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
        title="Ustawienia"
        description="Dostosuj aplikację do swoich potrzeb"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Ustawienia ogólne</CardTitle>
            <CardDescription>Podstawowe preferencje aplikacji</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Motyw</Label>
                <p className="text-sm text-muted-foreground">
                  Przełącz między trybem jasnym a ciemnym
                </p>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                className="h-10 w-10"
              >
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </Button>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Waluta domyślna</Label>
                  <Select
                    value={settings.currency}
                    onValueChange={(value) => setSettings(s => ({ ...s, currency: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PLN">PLN - Polski złoty</SelectItem>
                      <SelectItem value="EUR">EUR - Euro</SelectItem>
                      <SelectItem value="USD">USD - Dolar amerykański</SelectItem>
                      <SelectItem value="GBP">GBP - Funt brytyjski</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Format daty</Label>
                  <Select
                    value={settings.dateFormat}
                    onValueChange={(value) => setSettings(s => ({ ...s, dateFormat: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD.MM.YYYY">DD.MM.YYYY (31.12.2024)</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (2024-12-31)</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (12/31/2024)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Pierwszy dzień tygodnia</Label>
                  <Select
                    value={settings.firstDayOfWeek}
                    onValueChange={(value) => setSettings(s => ({ ...s, firstDayOfWeek: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monday">Poniedziałek</SelectItem>
                      <SelectItem value="sunday">Niedziela</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Data Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Dane
            </CardTitle>
            <CardDescription>Informacje o przechowywaniu danych</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label>Ścieżka do bazy danych</Label>
                  <Input
                    value={appInfo?.dbPath || '—'}
                    readOnly
                    className="font-mono text-sm bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    Rozmiar: {appInfo ? formatFileSize(appInfo.dbSize) : '—'}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Ostatni backup</Label>
                  <Input
                    value={formatBackupDate(appInfo?.lastBackup || null)}
                    readOnly
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Wersja aplikacji</Label>
                  <Input
                    value={appInfo?.version || '—'}
                    readOnly
                    className="bg-muted"
                  />
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Automatyczne backupy</Label>
                      <p className="text-sm text-muted-foreground">
                        Twórz kopię zapasową co 24 godziny
                      </p>
                    </div>
                    <Switch
                      checked={settings.autoBackup}
                      onCheckedChange={(checked) => setSettings(s => ({ ...s, autoBackup: checked }))}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-destructive">Wyczyść bazę danych</Label>
                      <p className="text-sm text-muted-foreground">
                        Usuń wszystkie dane (zadania, projekty, transakcje, kategorie)
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setClearDbDialogOpen(true)}
                      disabled={isClearing}
                    >
                      {isClearing ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="mr-2 h-4 w-4" />
                      )}
                      Wyczyść
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg" disabled={isLoading || isSaving}>
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Zapisz ustawienia
        </Button>
      </div>

      {/* Info Card */}
      <Card>
        <CardContent className="py-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Info className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-medium mb-1">
                Zarządca Suite {appInfo?.version || ''}
              </h3>
              <p className="text-sm text-muted-foreground">
                Aplikacja do zarządzania zadaniami i finansami osobistymi.
                Wszystkie dane są przechowywane lokalnie na Twoim komputerze.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                © 2025 Zarządca Suite. Wszystkie prawa zastrzeżone.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={clearDbDialogOpen}
        onOpenChange={setClearDbDialogOpen}
        title="Wyczyść bazę danych"
        description="Czy na pewno chcesz usunąć wszystkie dane? Ta operacja jest nieodwracalna. Zalecamy wykonanie kopii zapasowej przed kontynuowaniem."
        confirmLabel="Wyczyść wszystko"
        onConfirm={handleClearDatabase}
        variant="destructive"
      />
    </div>
  );
};

export default Settings;
