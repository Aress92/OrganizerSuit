; OrganizerSuit Inno Setup Script
; Installer for OrganizerSuit - Task Management & Home Finance

#define MyAppName "OrganizerSuit"
#define MyAppVersion "0.1.0"
#define MyAppPublisher "Developer"
#define MyAppURL "https://github.com/Aress92/OrganizerSuit"
#define MyAppExeName "organizer-suit.exe"

[Setup]
; Unique application identifier
AppId={{A1B2C3D4-E5F6-7890-ABCD-EF1234567890}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
AllowNoIcons=yes
; Output settings
OutputDir=..\dist
OutputBaseFilename=OrganizerSuit_Setup_{#MyAppVersion}
; Compression
Compression=lzma2/ultra64
SolidCompression=yes
LZMAUseSeparateProcess=yes
; Installer appearance
SetupIconFile=..\src-tauri\icons\icon.ico
UninstallDisplayIcon={app}\{#MyAppExeName}
WizardStyle=modern
WizardSizePercent=100
; Privileges
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog
; Architecture
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
; Misc
DisableProgramGroupPage=yes
DisableWelcomePage=no
ShowLanguageDialog=auto

[Languages]
Name: "polish"; MessagesFile: "compiler:Languages\Polish.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
Name: "startupicon"; Description: "Uruchamiaj przy starcie systemu"; GroupDescription: "Opcje dodatkowe:"

[Files]
; Main executable
Source: "..\src-tauri\target\release\{#MyAppExeName}"; DestDir: "{app}"; Flags: ignoreversion

; WebView2 loader (if needed)
; Source: "..\src-tauri\target\release\WebView2Loader.dll"; DestDir: "{app}"; Flags: ignoreversion skipifsourcedoesntexist

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"
Name: "{group}\{cm:UninstallProgram,{#MyAppName}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\{#MyAppExeName}"; Tasks: desktopicon

[Registry]
; Autostart entry
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "{#MyAppName}"; ValueData: """{app}\{#MyAppExeName}"""; Flags: uninsdeletevalue; Tasks: startupicon

[Run]
Filename: "{app}\{#MyAppExeName}"; Description: "{cm:LaunchProgram,{#StringChange(MyAppName, '&', '&&')}}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"

[Code]
// Check if WebView2 Runtime is installed
function IsWebView2Installed(): Boolean;
var
  RegKey: String;
  Version: String;
begin
  Result := False;
  RegKey := 'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
  if RegQueryStringValue(HKLM, RegKey, 'pv', Version) then
    Result := (Version <> '') and (Version <> '0.0.0.0');

  if not Result then
  begin
    RegKey := 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
    if RegQueryStringValue(HKLM, RegKey, 'pv', Version) then
      Result := (Version <> '') and (Version <> '0.0.0.0');
  end;
end;

function InitializeSetup(): Boolean;
begin
  Result := True;

  if not IsWebView2Installed() then
  begin
    if MsgBox('OrganizerSuit wymaga Microsoft Edge WebView2 Runtime.' + #13#10 + #13#10 +
              'Czy chcesz kontynuowac instalacje?' + #13#10 +
              '(WebView2 zostanie zainstalowany automatycznie przy pierwszym uruchomieniu aplikacji)',
              mbConfirmation, MB_YESNO) = IDNO then
      Result := False;
  end;
end;
