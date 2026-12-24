/**
 * Verified release facts for KRYTH v0.1.0.
 * Source of truth: C:\Users\navadeep\Documents\projects\kryth
 *  - release/release-notes.md, release/SHA256SUMS.txt, release/KRYTH-Setup-v0.1.0-x64.exe
 *  - docs/getting-started/installation.md, docs/getting-started/troubleshooting.md
 *  - docs/architecture/security-and-privacy.md, docs/architecture.md
 * The installer and checksum file in public/downloads/ are copies of release/.
 */
export const RELEASE = {
  product: 'KRYTH for Windows',
  version: '0.1.0',
  versionTag: 'v0.1.0',
  releaseDate: 'December 24, 2026',
  installer: 'KRYTH-Setup-v0.1.0-x64.exe',
  installerUrl: '/downloads/KRYTH-Setup-v0.1.0-x64.exe',
  checksumFileUrl: '/downloads/SHA256SUMS.txt',
  sha256: 'F87AB3007B0C34BFDD47918B2264B61DE20DC544EB86CB6500131248839E153E',
  size: '89.2 MB',
  format: 'Windows installer (.exe, NSIS)',
  architecture: 'x64 (64-bit)',
  installMode: 'Current-user install — no admin rights needed',
  signing: 'Unsigned build — Windows SmartScreen may prompt on first run. Verify the SHA-256 hash below first.',
  os: 'Windows 10 or Windows 11 (64-bit, x64)',
  runtime: 'Microsoft Edge WebView2 (pre-installed on Windows 11; installed automatically if missing)',
  provider:
    'Bring your own API key (OpenAI, Anthropic, Google Gemini, NVIDIA NIM, OpenRouter, Groq, DeepSeek, Mistral) or connect a local server (Ollama, LM Studio)',
  repositoryUrl: 'https://github.com/navadeep0508/Kryth',
  releaseNotesUrl: 'https://github.com/navadeep0508/Kryth/blob/main/docs/release/release-notes-v0.1.0.md',
  issuesUrl: 'https://github.com/navadeep0508/Kryth/issues',
} as const;

export const INSTALL_STEPS = [
  {
    title: 'Download and verify the installer',
    detail:
      'Download KRYTH-Setup-v0.1.0-x64.exe and optionally SHA256SUMS.txt, then confirm the SHA-256 hash matches in PowerShell.',
  },
  {
    title: 'Run the setup wizard',
    detail:
      'Double-click the installer. Because v0.1.0 is unsigned, choose “More info” then “Run anyway” if Windows SmartScreen prompts.',
  },
  {
    title: 'Wait for Connected status',
    detail:
      'Launch KRYTH from the Start Menu. The Rust shell unpacks and verifies the local kryth-bridge sidecar in about 5–6 seconds until Connected appears.',
  },
  {
    title: 'Connect a model and open a folder',
    detail:
      'Open Settings → Models & Keys to store your API key in Windows Credential Manager (or pick Ollama / LM Studio), choose a project folder, and run your first task.',
  },
] as const;

export const SYSTEM_REQUIREMENTS = [
  { label: 'Operating system', value: 'Windows 10 or Windows 11 (64-bit)' },
  { label: 'Architecture', value: 'x64' },
  { label: 'Installer', value: 'NSIS current-user (.exe)' },
  { label: 'Browser runtime', value: 'Microsoft Edge WebView2' },
  { label: 'Model access', value: 'Cloud API key or local server' },
  { label: 'Platform scope', value: 'Windows only in v0.1.0' },
] as const;

export const RELEASE_HIGHLIGHTS = [
  'Light-only Tauri 2 + React 19 desktop workspace holding chat, tool pills, diffs, ConPTY terminal, and WebView2 together',
  'Dynamic right panel that stays hidden on plain chat and opens for file diffs, artifacts, or browser sessions',
  'Multi-tab embedded Edge WebView2 browser with Ask KRYTH element picker and isolated virtual-pointer actions',
  'SQLite FTS5 persistent memory and non-destructive Shadow-Git checkpoints for instant diff and workspace rewind',
  'Fail-closed canonical workspace boundaries blocking path traversal, UNC paths, and external junctions',
  'Zero telemetry — API keys stay in Windows Credential Manager and prompts go only to your configured model',
] as const;
