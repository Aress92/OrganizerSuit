import React from 'react';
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
import { PageHeader } from '@/components/shared/PageHeader';
import { useTheme } from '@/contexts/ThemeContext';
import { toast } from '@/hooks/use-toast';
import { Moon, Sun, Database, Info } from 'lucide-react';

const Settings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  const handleSave = () => {
    toast({
      title: 'Zapisano ustawienia',
      duration: 2000,
    });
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

            <div className="space-y-2">
              <Label>Waluta domyślna</Label>
              <Select defaultValue="PLN">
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
              <Select defaultValue="DD.MM.YYYY">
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
              <Select defaultValue="monday">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monday">Poniedziałek</SelectItem>
                  <SelectItem value="sunday">Niedziela</SelectItem>
                </SelectContent>
              </Select>
            </div>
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
            <div className="space-y-2">
              <Label>Ścieżka do bazy danych</Label>
              <Input
                value="C:/ZarządcaSuite/data/zarządca.db"
                readOnly
                className="font-mono text-sm bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label>Ostatni backup</Label>
              <Input
                value="2024-12-18 14:30:45"
                readOnly
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label>Wersja aplikacji</Label>
              <Input
                value="1.0.0"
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
                <Switch defaultChecked />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg">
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
              <h3 className="font-medium mb-1">Zarządca Suite v1.0.0</h3>
              <p className="text-sm text-muted-foreground">
                Aplikacja do zarządzania zadaniami i finansami osobistymi.
                Wszystkie dane są przechowywane lokalnie na Twoim komputerze.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                © 2024 Zarządca Suite. Wszystkie prawa zastrzeżone.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Settings;
