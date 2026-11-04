/**
 * Browser stand-ins for the desktop-only features.
 *
 * Inside the real desktop app, `window.electron` and `window.appConfig` are
 * provided by Electron (see src/preload.ts). A normal browser tab doesn't have
 * them, so this file fakes them well enough for the UI to run. It loads before
 * the app itself (see playground/index.html).
 *
 * The backend is real: start.mjs launches the `goose` program and passes its
 * address in through VITE_PLAYGROUND_ACP_URL.
 */

type Listener = (event: unknown, ...args: unknown[]) => void;

const env = import.meta.env;
// Onboarding tabs load with ?backend=fresh so they talk to the throwaway backend
// instead of your real settings.
const useFreshBackend = new URLSearchParams(window.location.search).get('backend') === 'fresh';
const acpUrl: string =
  (useFreshBackend ? env.VITE_PLAYGROUND_ACP_URL_FRESH : env.VITE_PLAYGROUND_ACP_URL_HOME) ?? '';
const workingDir: string = env.VITE_PLAYGROUND_WORKING_DIR ?? '';
const version: string = env.VITE_PLAYGROUND_VERSION ?? '0.0.0';

const appConfig: Record<string, unknown> = {
  GOOSE_VERSION: version,
  GOOSE_WORKING_DIR: workingDir,
  REQUEST_DIR: workingDir,
  GOOSE_EXTERNAL_BACKEND: false,
  GOOSE_EXTERNAL_BACKEND_URL: '',
  GOOSE_EXTERNAL_BACKEND_SOURCE: '',
  GOOSE_ALLOWLIST_WARNING: false,
};

// Simple event bus standing in for Electron's IPC events.
const listeners = new Map<string, Set<Listener>>();

// App settings (theme, etc.) are kept in localStorage instead of a settings file.
const SETTINGS_PREFIX = 'goose-playground-setting:';

const log = (...args: unknown[]) => console.debug('[playground]', ...args);

const electron: Record<string, unknown> = {
  platform: 'darwin',
  arch: 'arm64',
  reactReady: () => log('app ready'),
  getConfig: () => appConfig,
  getVersion: () => version,
  getAcpUrl: async () => acpUrl || null,
  getSecretKey: async () => new URL(acpUrl).searchParams.get('token'),

  on: (channel: string, callback: Listener) => {
    if (!listeners.has(channel)) listeners.set(channel, new Set());
    listeners.get(channel)!.add(callback);
  },
  off: (channel: string, callback: Listener) => {
    listeners.get(channel)?.delete(callback);
  },
  emit: (channel: string, ...args: unknown[]) => {
    listeners.get(channel)?.forEach((cb) => cb({}, ...args));
  },

  getSetting: async (key: string) => {
    const raw = localStorage.getItem(SETTINGS_PREFIX + key);
    if (raw !== null) return JSON.parse(raw);
    const { defaultSettings } = await import('../src/utils/settings');
    return (defaultSettings as unknown as Record<string, unknown>)[key];
  },
  setSetting: async (key: string, value: unknown) => {
    localStorage.setItem(SETTINGS_PREFIX + key, JSON.stringify(value));
  },

  openExternal: async (url: string) => {
    window.open(url, '_blank', 'noopener');
    return { ok: true };
  },
  showMessageBox: async (options: { message?: string; detail?: string }) => ({
    response: window.confirm([options.message, options.detail].filter(Boolean).join('\n\n'))
      ? 0
      : 1,
    checkboxChecked: false,
  }),
  showSaveDialog: async () => ({ canceled: true }),
  directoryChooser: async () => ({ canceled: true, filePaths: [] }),
  selectFileOrDirectory: async () => null,
  selectImportSessionFile: async () => null,
  selectRecipeFile: async () => null,
  getPathForFile: (file: File) => file.name,
  readGoosehints: async () => ({ file: '', filePath: '', error: null, found: false }),
  listFiles: async () => [],
  listRecentDirs: async () => (workingDir ? [workingDir] : []),
  listGitWorktreeDirs: async () => [],
  listGitBranches: async () => [],
  getGitBranchInfo: async () => null,
  getAllowedExtensions: async () => null,
  getBinaryPath: async () => '',
  checkForOllama: async () => false,
  hasAcceptedRecipeBefore: async () => true,
  isAnyWindowFocused: async () => document.hasFocus(),
  getIsFullScreen: async () => false,
  checkForUpdates: async () => ({ updateInfo: null, error: null }),
  getUpdateState: async () => null,
  isUsingGitHubFallback: async () => false,
  getAutoDownloadDisabled: async () => true,
  onUpdaterEvent: () => {},
  onMouseBackButtonClicked: () => {},
  offMouseBackButtonClicked: () => {},
  createChatWindow: () => window.open(window.location.href.split('#')[0], '_blank'),
  reloadApp: () => window.location.reload(),
  restartApp: () => window.location.reload(),
  logInfo: (txt: string) => log(txt),
  showNotification: (data: { title?: string; body?: string }) => log('notification', data),
};

// Anything not listed above becomes a harmless no-op, so a desktop-only
// button (e.g. "show dock icon") just does nothing instead of crashing.
window.electron = new Proxy(electron, {
  get(target, prop: string) {
    if (prop in target) return target[prop];
    return async (...args: unknown[]) => {
      log(`desktop-only feature "${prop}" ignored`, ...args);
      return undefined;
    };
  },
}) as unknown as typeof window.electron;

window.appConfig = {
  get: (key: string) => appConfig[key],
  getAll: () => ({ ...appConfig }),
} as typeof window.appConfig;

if (!acpUrl) {
  console.error(
    '[playground] No backend address. Start the playground with `pnpm playground` (from ui/desktop).'
  );
}
