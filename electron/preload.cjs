const { contextBridge, ipcRenderer } = require("electron");

// Minimal, safe bridge: the renderer can load/save the global data blob.
// Paths and the filesystem stay in the main process.
contextBridge.exposeInMainWorld("blockClickerStorage", {
  load: () => ipcRenderer.invoke("storage:load"),
  save: (data) => ipcRenderer.invoke("storage:save", data),
  // Blocking variant for final flushes (page hide / unload) so the write
  // cannot be dropped while the window is closing.
  saveSync: (data) => ipcRenderer.sendSync("storage:save-sync", data),
  quit: () => ipcRenderer.invoke("app:quit"),
});
