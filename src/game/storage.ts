import type { GlobalData } from './profiles';
import { normalizeLeaderboard } from './profiles';

/**
 * Storage abstraction. In Electron the save is written to a JSON file under
 * app.getPath('userData') via IPC (survives rebuilds, is cleaned up by the
 * uninstaller). In the plain browser it falls back to localStorage so the
 * game still works with `npm run dev`.
 */

const STORAGE_VERSION = 2;
const BROWSER_KEY = `block-clicker-global-v${STORAGE_VERSION}`;
const LEGACY_KEYS = ['block-clicker-global-v1'];

/** Fired on window whenever a save could not be written (quota, disk, IPC). */
export const SAVE_ERROR_EVENT = 'block-clicker:save-error';

export interface StorageBridge {
  load: () => Promise<GlobalData | null>;
  save: (data: GlobalData) => Promise<boolean>;
  /** Blocking write used while the page is hiding / unloading. */
  saveSync?: (data: GlobalData) => boolean;
  quit?: () => Promise<unknown>;
}

// Set by electron/preload.cjs via contextBridge.
declare global {
  interface Window {
    blockClickerStorage?: StorageBridge;
  }
}

/** Ask Electron to close the app. No-op in the plain browser (dev mode). */
export async function quitApp(): Promise<void> {
  try {
    if (window.blockClickerStorage?.quit) {
      await window.blockClickerStorage.quit();
      return;
    }
  } catch {
    /* ignore */
  }
  window.close();
}

function defaultGlobal(): GlobalData {
  return {
    version: STORAGE_VERSION,
    profiles: [],
    currentProfileId: null,
    saves: {},
    leaderboard: {},
  };
}

function isValidGlobal(data: GlobalData | null): data is GlobalData {
  return !!data
    && typeof data === 'object'
    && data.version === STORAGE_VERSION
    && Array.isArray(data.profiles)
    && !!data.saves
    && typeof data.saves === 'object';
}

export async function loadGlobal(): Promise<GlobalData> {
  let data: GlobalData | null = null;
  let raw: string | null = null;
  try {
    if (window.blockClickerStorage) {
      const d = await window.blockClickerStorage.load();
      data = d && typeof d === 'object' ? (d as GlobalData) : null;
    } else {
      for (const k of LEGACY_KEYS) {
        if (localStorage.getItem(k)) localStorage.removeItem(k);
      }
      raw = localStorage.getItem(BROWSER_KEY);
      data = raw ? (JSON.parse(raw) as GlobalData) : null;
    }
  } catch {
    // Corrupted payload — keep a timestamped copy for manual recovery rather
    // than letting the next autosave silently overwrite the evidence.
    try {
      const broken = raw ?? localStorage.getItem(BROWSER_KEY);
      if (broken) localStorage.setItem(`${BROWSER_KEY}-corrupt-${Date.now()}`, broken);
    } catch {
      /* ignore quota / disabled storage */
    }
    data = null;
  }
  // Fresh-start gate: any save that isn't the current version is ignored, so a
  // brand-new PC (no file) and older saves both boot into a clean slate.
  if (!isValidGlobal(data)) {
    // Parsed fine but wrong shape (not an old version) — keep a copy too.
    if (data && raw && (data as { version?: unknown }).version === STORAGE_VERSION) {
      try {
        localStorage.setItem(`${BROWSER_KEY}-corrupt-${Date.now()}`, raw);
      } catch {
        /* ignore quota / disabled storage */
      }
    }
    return defaultGlobal();
  }
  return { ...data, leaderboard: normalizeLeaderboard(data.leaderboard) };
}

/** Persist the whole on-device store. Returns false when the write failed. */
export async function saveGlobal(data: GlobalData): Promise<boolean> {
  try {
    if (window.blockClickerStorage) {
      const ok = await window.blockClickerStorage.save(data);
      if (!ok) notifySaveError();
      return ok;
    }
    localStorage.setItem(BROWSER_KEY, JSON.stringify(data));
    return true;
  } catch {
    notifySaveError();
    return false;
  }
}

/**
 * Blocking save for the final flush (tab hidden, page unloading, unmount).
 * Async IPC can be cut off when the window closes, so in Electron this uses
 * the synchronous bridge when available; localStorage is synchronous already.
 */
export function saveGlobalSync(data: GlobalData): boolean {
  try {
    const bridge = window.blockClickerStorage;
    if (bridge?.saveSync) {
      const ok = bridge.saveSync(data);
      if (!ok) notifySaveError();
      return ok;
    }
    if (bridge) {
      void bridge.save(data).then(
        (ok) => { if (!ok) notifySaveError(); },
        () => notifySaveError(),
      );
      return true;
    }
    localStorage.setItem(BROWSER_KEY, JSON.stringify(data));
    return true;
  } catch {
    notifySaveError();
    return false;
  }
}

function notifySaveError() {
  try {
    window.dispatchEvent(new CustomEvent(SAVE_ERROR_EVENT));
  } catch {
    /* no window (SSR / tests) */
  }
}
