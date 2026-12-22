const fs = require("fs");
const path = require("path");

/**
 * Crash-safe JSON save store for the Electron main process.
 *
 *  - Saves are written to a temp file, the previous good file is copied to
 *    `.bak`, then the temp file is atomically renamed over the live file.
 *    A crash or power cut mid-write therefore never truncates the save.
 *  - Loads fall back to `.bak` when the primary file is missing or corrupt,
 *    moving the broken file aside as `.corrupt-<timestamp>` instead of
 *    letting the next autosave silently overwrite it.
 */
function createSaveStore(userDataDir, fileName = "block-clicker-data.json") {
  const filePath = () => path.join(userDataDir, fileName);
  const backupPath = () => `${filePath()}.bak`;

  function readJson(file) {
    try {
      if (!fs.existsSync(file)) return null;
      const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
      return parsed && typeof parsed === "object" && typeof parsed.version === "number" ? parsed : null;
    } catch {
      return null;
    }
  }

  function load() {
    const file = filePath();
    const primary = readJson(file);
    if (primary) return primary;
    const backup = readJson(backupPath());
    if (backup) {
      try {
        if (fs.existsSync(file)) fs.renameSync(file, `${file}.corrupt-${Date.now()}`);
      } catch {
        /* best effort */
      }
      return backup;
    }
    return null;
  }

  function save(data) {
    try {
      if (!data || typeof data !== "object") return false;
      const file = filePath();
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const tmp = `${file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data));
      if (fs.existsSync(file)) {
        try {
          fs.copyFileSync(file, backupPath());
        } catch {
          /* backup is best-effort — never block the real save */
        }
      }
      fs.renameSync(tmp, file);
      return true;
    } catch {
      return false;
    }
  }

  return { load, save, filePath, backupPath };
}

module.exports = { createSaveStore };
