import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
import { useLanguage } from '@/contexts/LanguageContext';
import { toast } from '@/hooks/use-toast';
import { Moon, Sun, Database, Info, Loader2, Trash2, Globe } from 'lucide-react';
import { api, AppInfo } from '@/lib/tauri-api';
import type { SupportedLanguage } from '@/i18n';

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
  const { t } = useTranslation('settings');
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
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
          title: t('toast.loadFailed'),
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [t]);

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
        title: t('toast.saved'),
        duration: 2000,
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast({
        title: t('toast.saveFailed'),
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
        title: t('toast.dbCleared'),
        description: t('toast.dbClearedDescription'),
        duration: 3000,
      });
      // Refresh app info
      const info = await api.getAppInfo();
      setAppInfo(info);
    } catch (error) {
      console.error('Failed to clear database:', error);
      toast({
        title: t('toast.clearFailed'),
        variant: 'destructive',
      });
    } finally {
      setIsClearing(false);
      setClearDbDialogOpen(false);
    }
  };

  const handleLanguageChange = async (newLang: string) => {
    try {
      await setLanguage(newLang as SupportedLanguage);
    } catch (error) {
      console.error('Failed to change language:', error);
      toast({
        title: t('toast.saveFailed'),
        variant: 'destructive',
      });
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatBackupDate = (dateStr: string | null): string => {
    if (!dateStr) return t('data.noBackup');
    const locale = language === 'pl' ? 'pl-PL' : 'en-US';
    return new Date(dateStr).toLocaleString(locale);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('page.title')}
        description={t('page.description')}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle>{t('general.title')}</CardTitle>
            <CardDescription>{t('general.description')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Theme Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>{t('general.theme')}</Label>
                <p className="text-sm text-muted-foreground">
                  {theme === 'dark' ? t('general.themeDark') : t('general.themeLight')}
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

            {/* Language Selector */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                {t('general.language')}
              </Label>
              <Select
                value={language}
                onValueChange={handleLanguageChange}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pl">{t('languages.pl')}</SelectItem>
                  <SelectItem value="en">{t('languages.en')}</SelectItem>
                </SelectContent>
              </Select>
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
                  <Label>{t('general.currency')}</Label>
                  <Select
                    value={settings.currency}
                    onValueChange={(value) => setSettings(s => ({ ...s, currency: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PLN">{t('currencies.PLN')}</SelectItem>
                      <SelectItem value="EUR">{t('currencies.EUR')}</SelectItem>
                      <SelectItem value="USD">{t('currencies.USD')}</SelectItem>
                      <SelectItem value="GBP">{t('currencies.GBP')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>{t('general.dateFormat')}</Label>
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
                  <Label>{t('general.firstDayOfWeek')}</Label>
                  <Select
                    value={settings.firstDayOfWeek}
                    onValueChange={(value) => setSettings(s => ({ ...s, firstDayOfWeek: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monday">{t('weekDays.monday')}</SelectItem>
                      <SelectItem value="sunday">{t('weekDays.sunday')}</SelectItem>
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
              {t('data.title')}
            </CardTitle>
            <CardDescription>{t('data.description')}</CardDescription>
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
                  <Label>{t('data.dbPath')}</Label>
                  <Input
                    value={appInfo?.dbPath || '—'}
                    readOnly
                    className="font-mono text-sm bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('data.dbSize')}: {appInfo ? formatFileSize(appInfo.dbSize) : '—'}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>{t('data.lastBackup')}</Label>
                  <Input
                    value={formatBackupDate(appInfo?.lastBackup || null)}
                    readOnly
                    className="bg-muted"
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t('data.appVersion')}</Label>
                  <Input
                    value={appInfo?.version || '—'}
                    readOnly
                    className="bg-muted"
                  />
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>{t('data.autoBackup')}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t('data.autoBackupDescription')}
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
                      <Label className="text-destructive">{t('data.clearDatabase')}</Label>
                      <p className="text-sm text-muted-foreground">
                        {t('data.clearDatabaseDescription')}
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
                      {t('data.clearButton')}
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
          {t('saveButton')}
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
                OrganizerSuit {appInfo?.version || ''}
              </h3>
              <p className="text-sm text-muted-foreground">
                {language === 'pl'
                  ? 'Aplikacja do zarządzania zadaniami i finansami osobistymi. Wszystkie dane są przechowywane lokalnie na Twoim komputerze.'
                  : 'Task management and personal finance application. All data is stored locally on your computer.'}
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                © 2025 OrganizerSuit
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={clearDbDialogOpen}
        onOpenChange={setClearDbDialogOpen}
        title={t('clearDialog.title')}
        description={t('clearDialog.description')}
        confirmLabel={t('clearDialog.confirm')}
        onConfirm={handleClearDatabase}
        variant="destructive"
      />
    </div>
  );
};

export default Settings;
