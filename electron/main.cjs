const { app, BrowserWindow, dialog, protocol, ipcMain, screen, session } = require("electron");
const path = require("path");
const fs = require("fs");
const { createSaveStore } = require("./save-store.cjs");

const APP_SCHEME = "app";
const APP_ID = "com.blockclicker.app";
const APP_NAME = "Block Clicker";

// Keep the display name consistent with the packaged executable so the
// user-data directory is always %APPDATA%\Block Clicker (the Inno Setup
// uninstaller removes that folder).
app.setName(APP_NAME);
if (process.platform === "win32") app.setAppUserModelId(APP_ID);

// MIME types for files served over app:// (the renderer build is a single
// index.html, but assets are covered too just in case).
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};

// Save file lives in the OS user-data dir so it survives app updates and is
// removed by the uninstaller. The store writes atomically and keeps a `.bak`
// of the last good save.
let saveStore = null;
function getSaveStore() {
  if (!saveStore) saveStore = createSaveStore(app.getPath("userData"));
  return saveStore;
}

ipcMain.handle("storage:load", () => getSaveStore().load());
ipcMain.handle("storage:save", (_event, data) => getSaveStore().save(data));
// Blocking variant for final flushes while the window is closing.
ipcMain.on("storage:save-sync", (event, data) => {
  event.returnValue = getSaveStore().save(data);
});

// Graceful app exit from the renderer ("Exit Game" menu item).
ipcMain.handle("app:quit", () => {
  app.quit();
});

// Register the custom protocol BEFORE the app is ready.
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: { standard: true, secure: true, supportFetchAPI: true },
  },
]);

let mainWindow = null;

function focusMainWindow() {
  if (!mainWindow) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
}

function createWindow() {
  // Fit comfortably inside the primary display's work area (small laptops
  // included) instead of opening taller than the screen.
  const workArea = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.min(1360, Math.max(960, workArea.width - 80));
  const height = Math.min(880, Math.max(640, workArea.height - 80));
  const iconPath = path.join(__dirname, "..", "build", "icon.ico");

  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: 960,
    minHeight: 640,
    center: true,
    show: false,
    title: APP_NAME,
    backgroundColor: "#0a0c18",
    autoHideMenuBar: true,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  // No File/View/Help menu (and no built-in devtools toggle) in the shipped game.
  mainWindow.setMenu(null);

  // Wait for the first paint so the window never flashes blank white.
  mainWindow.once("ready-to-show", () => {
    if (mainWindow) mainWindow.show();
  });

  // Serve the single-file build from dist/ over app://index.html.
  mainWindow.loadURL(`${APP_SCHEME}://index.html`);

  // Block any window.open / target=_blank navigation.
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));

  // Keep the renderer pinned to the app:// scheme (never navigate elsewhere).
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(`${APP_SCHEME}://`)) event.preventDefault();
  });
  mainWindow.webContents.on("will-redirect", (event, url) => {
    if (!url.startsWith(`${APP_SCHEME}://`)) event.preventDefault();
  });

  // Keep Chromium devtools shortcuts out of the packaged app (they still work
  // while running unpackaged with `npm run electron:dev`).
  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    const key = String(input.key || "").toLowerCase();
    const devShortcut =
      key === "f12" ||
      (input.control && input.shift && ["i", "j", "c"].includes(key)) ||
      (input.control && key === "u");
    if (!devShortcut) return;
    event.preventDefault();
    if (!app.isPackaged) mainWindow.webContents.toggleDevTools();
  });

  // A crashed renderer should offer a restart instead of silently dying.
  mainWindow.webContents.on("render-process-gone", (_event, details) => {
    if (details.reason === "clean-exit" || !mainWindow) return;
    const win = mainWindow;
    dialog
      .showMessageBox(win, {
        type: "error",
        title: APP_NAME,
        message: "Block Clicker stopped unexpectedly",
        detail: `The game window crashed (${details.reason}). Your progress is saved automatically.\n\nRestart the game window?`,
        buttons: ["Restart", "Close"],
        defaultId: 0,
        cancelId: 1,
        noLink: true,
      })
      .then(({ response }) => {
        if (!mainWindow) return;
        if (response === 0) mainWindow.reload();
        else mainWindow.close();
      })
      .catch(() => {});
    void win;
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  // A second launch (double-clicking the shortcut again) just focuses the
  // running game — two instances must never race on the same save file.
  app.quit();
} else {
  app.on("second-instance", () => focusMainWindow());

  app.whenReady().then(() => {
    // The game needs no device permissions (camera, microphone, etc.).
    try {
      session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
      session.defaultSession.setPermissionCheckHandler(() => false);
    } catch {
      /* ignore — permissions are denied by default when no handler is set */
    }

    protocol.handle(APP_SCHEME, (request) => {
      const parsed = new URL(request.url);
      let pathname = decodeURIComponent(parsed.pathname);
      if (pathname === "/" || pathname === "") pathname = "/index.html";
      const distDir = path.join(__dirname, "..", "dist");
      const filePath = path.normalize(path.join(distDir, pathname));
      // Containment check: the resolved file must live inside dist/ (blocks any
      // ../ traversal escaping the app bundle).
      if (!filePath.startsWith(distDir + path.sep) && filePath !== distDir) {
        return new Response("Not found", { status: 404 });
      }
      try {
        if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          // fs.readFileSync is asar-aware (net.fetch(file://) is not), so this
          // works both unpacked and inside the app.asar archive.
          const body = fs.readFileSync(filePath);
          const type = MIME[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
          return new Response(body, { headers: { "Content-Type": type } });
        }
      } catch {
        /* fall through to 404 */
      }
      return new Response("Not found", { status: 404 });
    });

    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
