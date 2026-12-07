; Unslop — installeur Windows (Inno Setup 6)
; Une seule surface noire uniforme : « Unslop » en ASCII s'écrit lettre par
; lettre avec des clics de switch mécanique, puis les lettres passent du gris
; au blanc au rythme de la progression. Aucune boîte, aucun cadre, aucun
; visuel Windows : fond noir, texte blanc/gris, barre de progression ASCII.

#define MyAppName "Unslop"
; La CI passe la version du tag : ISCC /DMyAppVersion=<version> installer/unslop.iss
#ifndef MyAppVersion
  #define MyAppVersion "1.2.0"
#endif
#define MyAppPublisher "Arthur Godart"
#define MyAppURL "https://github.com/Artleboss2/unslop-cli"
#define MyAppExeName "unslop.exe"

[Setup]
AppId={{A7F3C1E2-5B94-4D18-9E20-6C1B7D3A9F45}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
; Nom affiché dans Applications et fonctionnalités / winget : sans numéro de
; version (le versionnage est une colonne à part), sinon winget ne reconnaît
; pas le paquet installé sous son identité Artleboss2.Unslop.
AppVerName={#MyAppName}
UninstallDisplayName={#MyAppName}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}/releases
VersionInfoVersion={#MyAppVersion}.0
VersionInfoCompany={#MyAppPublisher}
VersionInfoDescription={#MyAppName} — compilateur de prompts anti-slop
VersionInfoProductName={#MyAppName}
DefaultDirName={autopf}\Unslop
DefaultGroupName=Unslop
DisableProgramGroupPage=yes
DisableWelcomePage=yes
DisableReadyPage=yes
DisableDirPage=yes
OutputDir=..\dist
OutputBaseFilename=Unslop-Setup-{#MyAppVersion}
SetupIconFile=assets\unslop.ico
UninstallDisplayIcon={app}\{#MyAppExeName}
WizardImageFile=assets\wizard-large.bmp
WizardSmallImageFile=assets\wizard-small.bmp
WizardImageStretch=no
WizardStyle=modern
Compression=lzma2/max
SolidCompression=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
ChangesEnvironment=yes

[Languages]
Name: "french"; MessagesFile: "compiler:Languages\French.isl"

[Files]
Source: "..\target\release\{#MyAppExeName}"; DestDir: "{app}"; Flags: ignoreversion
; Unslop Overlay : side chat flottant. Nécessite `cargo build --release --manifest-path gui/Cargo.toml`.
Source: "..\gui\target\release\unslop-gui.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "assets\key1.wav"; DestDir: "{tmp}"; Flags: dontcopy
Source: "assets\key2.wav"; DestDir: "{tmp}"; Flags: dontcopy
Source: "assets\key3.wav"; DestDir: "{tmp}"; Flags: dontcopy
Source: "assets\key4.wav"; DestDir: "{tmp}"; Flags: dontcopy
Source: "assets\key5.wav"; DestDir: "{tmp}"; Flags: dontcopy
Source: "assets\key6.wav"; DestDir: "{tmp}"; Flags: dontcopy
Source: "assets\key7.wav"; DestDir: "{tmp}"; Flags: dontcopy
Source: "assets\key8.wav"; DestDir: "{tmp}"; Flags: dontcopy
Source: "assets\key_thock.wav"; DestDir: "{tmp}"; Flags: dontcopy

[Icons]
Name: "{group}\Unslop"; Filename: "{app}\{#MyAppExeName}"; WorkingDir: "{app}"; Comment: "Compilateur de prompts anti-slop"
Name: "{group}\Unslop Overlay"; Filename: "{app}\unslop-gui.exe"; WorkingDir: "{app}"; Comment: "Side chat anti-slop toujours au premier plan (Ctrl+Alt+U)"
Name: "{group}\Désinstaller Unslop"; Filename: "{uninstallexe}"

[Registry]
Root: HKCU; Subkey: "Environment"; ValueType: expandsz; ValueName: "Path"; ValueData: "{olddata};{app}"; Check: NeedsAddPath(ExpandConstant('{app}'))
; Overlay lancé à l'ouverture de session pour que le raccourci global réponde ;
; retiré automatiquement à la désinstallation.
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "UnslopOverlay"; ValueData: """{app}\unslop-gui.exe"""; Flags: uninsdeletevalue

[Code]
const
  SND_ASYNC = $0001;
  SND_NODEFAULT = $0002;
  SND_FILENAME = $00020000;
  DWMWA_USE_IMMERSIVE_DARK_MODE = 20;
  TIMER_TYPING = 1;
  FOOTER_HEIGHT = 52;
  LETTER_COUNT = 6;
  BAR_CELLS = 44;
  GREY = $00585858;
  DIM = $008C8C8C;
  FAINT = $00484848;
  SOUND_VARIANTS = 8;

var
  IntroPage: TWizardPage;
  BlackPanel: TPanel;
  FooterPanel: TPanel;
  TitleLine: TNewStaticText;
  StatusLine: TNewStaticText;
  StatusSub: TNewStaticText;
  HintLine: TNewStaticText;
  BarLine: TNewStaticText;
  PercentLine: TNewStaticText;
  TypingCallback: Longword;
  TypedLetters: Integer;
  LitLetters: Integer;
  ProgressPct: Integer;
  ClickIndex: Integer;
  CellW: Integer;
  CellH: Integer;
  ArtLeft: Integer;
  ArtTop: Integer;
  ArtFontSize: Integer;
  SoundReady: Boolean;
  ArtBuilt: Boolean;

function sndPlaySoundW(pszSound: String; fdwSound: Cardinal): LongBool;
  external 'sndPlaySoundW@winmm.dll stdcall';
function SetTimer(hWnd: Longword; nIDEvent, uElapse, lpTimerFunc: Longword): Longword;
  external 'SetTimer@user32.dll stdcall';
function KillTimer(hWnd: Longword; nIDEvent: Longword): BOOL;
  external 'KillTimer@user32.dll stdcall';
function DwmSetWindowAttribute(hwnd: Longword; attr: Cardinal; var value: Cardinal;
  size: Cardinal): Longint;
  external 'DwmSetWindowAttribute@dwmapi.dll stdcall';

(* ------------------------------ Art ASCII ------------------------------- *)

function LetterColumn(Index: Integer): Integer;
begin
  case Index of
    0: Result := 0;
    1: Result := 8;
    2: Result := 16;
    3: Result := 24;
    4: Result := 28;
  else
    Result := 36;
  end;
end;

function LetterWidth(Index: Integer): Integer;
begin
  if Index = 3 then
    Result := 3
  else
    Result := 7;
end;

function Segment(Index, Row: Integer): String;
var
  Art: String;
  Cut, K: Integer;
begin
  case Index of
    0: Art := ' _   _ ~| | | |~| | | |~| |_| |~ \___/ ~       ';
    1: Art := '       ~ _ __  ~| ''_ \ ~| | | |~|_| |_|~       ';
    2: Art := '       ~  ___  ~ / __| ~ \__ \ ~ |___/ ~       ';
    3: Art := ' _ ~| |~| |~| |~|_|~   ';
    4: Art := '       ~  ___  ~ / _ \ ~| (_) |~ \___/ ~       ';
  else
    Art := '       ~ _ __  ~| ''_ \ ~| |_) |~| .__/ ~|_|    ';
  end;

  for K := 1 to Row do
  begin
    Cut := Pos('~', Art);
    if Cut > 0 then
      Art := Copy(Art, Cut + 1, Length(Art));
  end;

  Cut := Pos('~', Art);
  if Cut > 0 then
    Result := Copy(Art, 1, Cut - 1)
  else
    Result := Art;
end;

function MakeLabel(ACaption: String; ALeft, ATop, AWidth, AHeight: Integer;
  AColor: TColor): TNewStaticText;
var
  LabelControl: TNewStaticText;
begin
  LabelControl := TNewStaticText.Create(WizardForm);
  LabelControl.Parent := BlackPanel;
  LabelControl.Caption := ACaption;
  LabelControl.AutoSize := False;
  LabelControl.Left := ALeft;
  LabelControl.Top := ATop;
  LabelControl.Width := AWidth;
  LabelControl.Height := AHeight;
  LabelControl.Font.Name := 'Consolas';
  LabelControl.Font.Size := ArtFontSize;
  LabelControl.Font.Style := [fsBold];
  LabelControl.Font.Color := AColor;
  Result := LabelControl;
end;

function MeasureCellWidth(Size: Integer): Integer;
var
  Ruler: TNewStaticText;
begin
  Ruler := TNewStaticText.Create(WizardForm);
  Ruler.Parent := BlackPanel;
  Ruler.Caption := 'MMMMMMMMMM';
  Ruler.Font.Name := 'Consolas';
  Ruler.Font.Size := Size;
  Ruler.Font.Style := [fsBold];
  Ruler.AutoSize := True;
  Result := Ruler.Width div 10;
  Ruler.Visible := False;
  if Result < 5 then
    Result := 8;
end;

procedure DrawGreyLetter(Index: Integer);
var
  Row, Col: Integer;
begin
  Col := LetterColumn(Index);
  for Row := 0 to 5 do
    MakeLabel(Segment(Index, Row), ArtLeft + Col * CellW, ArtTop + Row * CellH,
      LetterWidth(Index) * CellW + 2, CellH + 3, GREY);
end;

procedure DrawWhiteLetter(Index: Integer);
var
  Row, Col: Integer;
begin
  Col := LetterColumn(Index);
  for Row := 0 to 5 do
    MakeLabel(Segment(Index, Row), ArtLeft + Col * CellW, ArtTop + Row * CellH,
      LetterWidth(Index) * CellW + 2, CellH + 3, clWhite);
end;

(* ------------------------------- Sons ----------------------------------- *)

procedure PlayClick(IsThock: Boolean);
var
  Index: Integer;
  Path: String;
begin
  if not SoundReady then
    Exit;
  if IsThock then
    Path := ExpandConstant('{tmp}\key_thock.wav')
  else
  begin
    Index := (ClickIndex mod SOUND_VARIANTS) + 1;
    ClickIndex := ClickIndex + 1;
    Path := ExpandConstant('{tmp}\key' + IntToStr(Index) + '.wav');
  end;
  sndPlaySoundW(Path, SND_ASYNC or SND_FILENAME or SND_NODEFAULT);
end;

(* ---------------------------- Progression ------------------------------- *)

procedure RenderBar;
var
  Filled, I: Integer;
  Text: String;
begin
  Filled := ProgressPct * BAR_CELLS div 100;
  Text := '';
  for I := 1 to BAR_CELLS do
  begin
    if I <= Filled then
      Text := Text + '█'
    else
      Text := Text + '░';
  end;
  BarLine.Caption := '[' + Text + ']';
  PercentLine.Caption := IntToStr(ProgressPct) + ' %';
end;

procedure StopTimers;
begin
  KillTimer(0, TIMER_TYPING);
end;

procedure LightLetter(Index: Integer);
begin
  DrawWhiteLetter(Index);
  PlayClick(True);
end;

procedure FinishArt;
begin
  StopTimers;
  while TypedLetters < LETTER_COUNT do
  begin
    DrawGreyLetter(TypedLetters);
    TypedLetters := TypedLetters + 1;
  end;
  while LitLetters < LETTER_COUNT do
  begin
    DrawWhiteLetter(LitLetters);
    LitLetters := LitLetters + 1;
  end;
  ArtBuilt := True;
end;

procedure StartTyping;
begin
  StopTimers;
  TypedLetters := 0;
  LitLetters := 0;
  ProgressPct := 0;
  RenderBar;
  SetTimer(0, TIMER_TYPING, 250, TypingCallback);
end;

procedure TypingTick;
begin
  if (BlackPanel = nil) or (not BlackPanel.Visible) then
  begin
    StopTimers;
    Exit;
  end;

  { 1) les lettres grises s'écrivent, 2) elles s'allument, 3) on s'arrête. }
  if TypedLetters < LETTER_COUNT then
  begin
    DrawGreyLetter(TypedLetters);
    TypedLetters := TypedLetters + 1;
    PlayClick(False);
    Exit;
  end;

  if LitLetters < LETTER_COUNT then
  begin
    LightLetter(LitLetters);
    LitLetters := LitLetters + 1;
    Exit;
  end;

  KillTimer(0, TIMER_TYPING);
  ArtBuilt := True;
  StatusLine.Caption := 'Prêt à installer.';
  StatusSub.Caption := 'unslop.exe sera ajouté à ton PATH utilisateur, sans doublon.';
  HintLine.Caption := 'Clique sur Installer — une seule fois.';
end;

procedure TypingTimerProc(Arg1, Arg2, Arg3, Arg4: Longword);
begin
  try
    TypingTick;
  except
    StopTimers;
  end;
end;

(* ------------------------------ Mise en page ---------------------------- *)

procedure Layout;
var
  PanelWidth, PanelHeight, ArtWidth, ArtHeight, Attempt, Centered: Integer;
begin
  { Le panneau couvre toute la fenêtre sauf la bande des boutons natifs :
    le bas reste noir (FooterPanel) mais les clics atteignent vraiment les
    boutons, au lieu d'être avalés par une surface opaque. }
  BlackPanel.Left := 0;
  BlackPanel.Top := 0;
  BlackPanel.Width := WizardForm.ClientWidth;
  BlackPanel.Height := WizardForm.ClientHeight - FOOTER_HEIGHT;
  BlackPanel.BringToFront;

  FooterPanel.Left := 0;
  FooterPanel.Top := BlackPanel.Height;
  FooterPanel.Width := WizardForm.ClientWidth;
  FooterPanel.Height := FOOTER_HEIGHT;
  FooterPanel.BringToFront;

  PanelWidth := BlackPanel.Width;
  PanelHeight := BlackPanel.Height;

  if not ArtBuilt then
  begin
    ArtFontSize := 12;
    Attempt := 0;
    repeat
      CellW := MeasureCellWidth(ArtFontSize);
      ArtWidth := 43 * CellW;
      if ArtWidth > PanelWidth - 40 then
        ArtFontSize := ArtFontSize - 1;
      Attempt := Attempt + 1;
    until (ArtWidth <= PanelWidth - 40) or (ArtFontSize <= 7) or (Attempt > 8);
    CellH := Round(ArtFontSize * 1.8);
    ArtHeight := 6 * CellH;
    Centered := (PanelWidth - 43 * CellW) div 2;
    if Centered < 16 then
      Centered := 16;
    ArtLeft := Centered;
    ArtTop := ((PanelHeight - ArtHeight - 184) div 2) + 26;
    if ArtTop < 12 then
      ArtTop := 12;
  end
  else
  begin
    ArtWidth := 43 * CellW;
    ArtHeight := 6 * CellH;
  end;

  TitleLine.Left := ArtLeft;
  TitleLine.Top := ArtTop - 26;
  TitleLine.Width := PanelWidth - 2 * ArtLeft;
  TitleLine.Height := 20;

  StatusLine.Left := ArtLeft;
  StatusLine.Top := ArtTop + ArtHeight + 26;
  StatusLine.Width := PanelWidth - 2 * ArtLeft;
  StatusLine.Height := 20;

  StatusSub.Left := ArtLeft;
  StatusSub.Top := StatusLine.Top + 20;
  StatusSub.Width := PanelWidth - 2 * ArtLeft;
  StatusSub.Height := 20;

  BarLine.Left := ArtLeft;
  BarLine.Top := StatusSub.Top + 28;
  BarLine.Width := PanelWidth - 2 * ArtLeft;
  BarLine.Height := 20;

  PercentLine.Left := ArtLeft;
  PercentLine.Top := BarLine.Top + 20;
  PercentLine.Width := PanelWidth - 2 * ArtLeft;
  PercentLine.Height := 18;

  HintLine.Left := ArtLeft;
  HintLine.Top := PercentLine.Top + 26;
  HintLine.Width := PanelWidth - 2 * ArtLeft;
  HintLine.Height := 20;
end;

procedure ShowIntro;
begin
  BlackPanel.Visible := True;
  Layout;
  TitleLine.Caption := '# UNSLOP — ANTI-SLOP PROMPT COMPILER';

  if ArtBuilt then
  begin
    StatusLine.Caption := 'Prêt à installer.';
    StatusSub.Caption := 'unslop.exe sera ajouté à ton PATH utilisateur, sans doublon.';
    HintLine.Caption := 'Clique sur Installer — une seule fois.';
    RenderBar;
    Exit;
  end;

  StatusLine.Caption := 'Initialisation…';
  StatusSub.Caption := 'Écriture du logo au clavier.';
  HintLine.Caption := 'Mise à jour en place : même AppId, aucun doublon installé.';
  StartTyping;
end;

(* ------------------------------- Wizard --------------------------------- *)

procedure InitializeWizard;
var
  Attr: Cardinal;
begin
  IntroPage := CreateCustomPage(wpWelcome, 'Unslop', 'Installation');

  { Fenêtre et zones natives en noir : une seule surface uniforme. }
  try
    WizardForm.Color := clBlack;
  except
  end;
  try
    WizardForm.PageNameLabel.Visible := False;
    WizardForm.PageDescriptionLabel.Visible := False;
  except
  end;
  try
    WizardForm.BeveledLabel.Visible := False;
  except
  end;

  { Barre de titre sombre (Windows 10 1809+). }
  try
    Attr := 1;
    DwmSetWindowAttribute(WizardForm.Handle, DWMWA_USE_IMMERSIVE_DARK_MODE, Attr, 4);
  except
  end;

  BlackPanel := TPanel.Create(WizardForm);
  BlackPanel.Parent := WizardForm;
  BlackPanel.BevelOuter := bvNone;
  BlackPanel.Color := clBlack;
  BlackPanel.Caption := '';
  BlackPanel.Visible := False;

  { Bande basse noire, sous les boutons : elle ne capte aucun clic utile. }
  FooterPanel := TPanel.Create(WizardForm);
  FooterPanel.Parent := WizardForm;
  FooterPanel.BevelOuter := bvNone;
  FooterPanel.Color := clBlack;
  FooterPanel.Caption := '';
  FooterPanel.Visible := False;

  TitleLine := TNewStaticText.Create(WizardForm);
  TitleLine.Parent := BlackPanel;
  TitleLine.Caption := '';
  TitleLine.AutoSize := False;
  TitleLine.Font.Name := 'Consolas';
  TitleLine.Font.Size := 9;
  TitleLine.Font.Color := DIM;

  StatusLine := TNewStaticText.Create(WizardForm);
  StatusLine.Parent := BlackPanel;
  StatusLine.Caption := '';
  StatusLine.AutoSize := False;
  StatusLine.Font.Name := 'Consolas';
  StatusLine.Font.Size := 10;
  StatusLine.Font.Color := clWhite;

  StatusSub := TNewStaticText.Create(WizardForm);
  StatusSub.Parent := BlackPanel;
  StatusSub.Caption := '';
  StatusSub.AutoSize := False;
  StatusSub.Font.Name := 'Consolas';
  StatusSub.Font.Size := 9;
  StatusSub.Font.Color := DIM;

  BarLine := TNewStaticText.Create(WizardForm);
  BarLine.Parent := BlackPanel;
  BarLine.Caption := '';
  BarLine.AutoSize := False;
  BarLine.Font.Name := 'Consolas';
  BarLine.Font.Size := 9;
  BarLine.Font.Color := clWhite;

  PercentLine := TNewStaticText.Create(WizardForm);
  PercentLine.Parent := BlackPanel;
  PercentLine.Caption := '';
  PercentLine.AutoSize := False;
  PercentLine.Font.Name := 'Consolas';
  PercentLine.Font.Size := 9;
  PercentLine.Font.Color := FAINT;

  HintLine := TNewStaticText.Create(WizardForm);
  HintLine.Parent := BlackPanel;
  HintLine.Caption := '';
  HintLine.AutoSize := False;
  HintLine.Font.Name := 'Consolas';
  HintLine.Font.Size := 9;
  HintLine.Font.Color := DIM;

  TypingCallback := CreateCallback(@TypingTimerProc);

  SoundReady := False;
  ArtBuilt := False;
  ClickIndex := 0;
  TypedLetters := 0;
  LitLetters := 0;
  ProgressPct := 0;
  ArtFontSize := 12;
  CellW := 9;
  CellH := 22;
  ArtLeft := 16;
  ArtTop := 40;
end;

procedure LoadSounds;
begin
  if SoundReady then
    Exit;
  try
    ExtractTemporaryFile('key1.wav');
    ExtractTemporaryFile('key2.wav');
    ExtractTemporaryFile('key3.wav');
    ExtractTemporaryFile('key4.wav');
    ExtractTemporaryFile('key5.wav');
    ExtractTemporaryFile('key6.wav');
    ExtractTemporaryFile('key7.wav');
    ExtractTemporaryFile('key8.wav');
    ExtractTemporaryFile('key_thock.wav');
    SoundReady := True;
  except
    SoundReady := False;
  end;
end;

procedure CurPageChanged(CurPageID: Integer);
begin
  if CurPageID = IntroPage.ID then
  begin
    LoadSounds;
    ShowIntro;
  end
  else
  begin
    StopTimers;
    { Les pages natives restent cachées derrière le panneau noir :
      l'écran garde une seule surface uniforme jusqu'à la fin. }
    if BlackPanel <> nil then
    begin
      BlackPanel.Visible := True;
      FooterPanel.Visible := True;
      Layout;
      if not ArtBuilt then
        FinishArt;

      if CurPageID = wpInstalling then
      begin
        TitleLine.Caption := '# UNSLOP — INSTALLATION';
        StatusLine.Caption := 'Extraction des fichiers…';
        StatusSub.Caption := 'La barre suit la progression réelle de l''installation.';
        HintLine.Caption := '';
        ProgressPct := 0;
        RenderBar;
      end
      else if CurPageID = wpFinished then
      begin
        TitleLine.Caption := '# UNSLOP — TERMINÉ';
        StatusLine.Caption := 'Unslop est installé.';
        StatusSub.Caption := 'Tape « unslop » dans n''importe quel terminal.';
        HintLine.Caption := 'Clique sur Terminer pour fermer.';
        ProgressPct := 100;
        RenderBar;
      end
      else
      begin
        TitleLine.Caption := '# UNSLOP — INSTALLATION';
        StatusLine.Caption := 'Prêt à installer.';
        StatusSub.Caption := 'unslop.exe sera ajouté à ton PATH utilisateur.';
        HintLine.Caption := 'Clique sur Installer.';
        ProgressPct := 0;
        RenderBar;
      end;
    end;
  end;

  { Libellé et priorité des boutons natifs : un seul clic suffit. }
  try
    if CurPageID = wpFinished then
      WizardForm.NextButton.Caption := 'Terminer'
    else
      WizardForm.NextButton.Caption := 'Installer';
    FooterPanel.BringToFront;
    WizardForm.NextButton.BringToFront;
    WizardForm.BackButton.BringToFront;
    WizardForm.CancelButton.BringToFront;
    WizardForm.NextButton.Enabled := True;
  except
  end;
end;

{ Progression réelle : chaque avancée d'Inno remplit la barre. }
procedure CurInstallProgressChanged(CurProgress, MaxProgress: Integer);
begin
  if MaxProgress <= 0 then
    Exit;
  ProgressPct := (CurProgress * 100) div MaxProgress;
  if ProgressPct > 100 then
    ProgressPct := 100;
  try
    RenderBar;
    if ProgressPct < 40 then
      StatusLine.Caption := 'Extraction des fichiers…'
    else if ProgressPct < 90 then
      StatusLine.Caption := 'Copie de unslop.exe…'
    else
      StatusLine.Caption := 'Enregistrement du PATH utilisateur…';
  except
  end;
end;

{ Un clic sur Suivant/Installer ne doit jamais être perdu. }
function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = IntroPage.ID then
  begin
    StopTimers;
    if not ArtBuilt then
      FinishArt;
    StatusSub.Caption := 'Installation en cours…';
    HintLine.Caption := '';
  end;
end;

{ La page d'accueil native est invisible sous le panneau : la sauter évite
  un premier clic dans le vide. }
function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := PageID = wpWelcome;
end;

procedure DeinitializeSetup;
begin
  StopTimers;
end;

(* ------------------------------- PATH ----------------------------------- *)

function NeedsAddPath(Param: String): Boolean;
var
  PathValue: String;
begin
  if not RegQueryStringValue(HKEY_CURRENT_USER, 'Environment', 'Path', PathValue) then
  begin
    Result := True;
    Exit;
  end;
  PathValue := ';' + Uppercase(PathValue) + ';';
  Result := Pos(';' + Uppercase(Param) + ';', PathValue) = 0;
end;

procedure RemoveFromPath(Param: String);
var
  PathValue, Target, Rebuilt: String;
  P: Integer;
begin
  if not RegQueryStringValue(HKEY_CURRENT_USER, 'Environment', 'Path', PathValue) then
    Exit;
  Target := ';' + Uppercase(Param) + ';';
  Rebuilt := ';' + PathValue + ';';
  P := Pos(Target, Rebuilt);
  if P = 0 then
    Exit;
  Delete(Rebuilt, P, Length(Target));
  if Copy(Rebuilt, 1, 1) = ';' then
    Delete(Rebuilt, 1, 1);
  if (Length(Rebuilt) > 0) and (Copy(Rebuilt, Length(Rebuilt), 1) = ';') then
    Delete(Rebuilt, Length(Rebuilt), 1);
  RegWriteExpandStringValue(HKEY_CURRENT_USER, 'Environment', 'Path', Rebuilt);
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usPostUninstall then
    RemoveFromPath(ExpandConstant('{app}'));
end;
