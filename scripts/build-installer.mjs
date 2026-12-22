// Compiles the Inno Setup installer (installer/block-clicker.iss) with ISCC.
// Run `npm run pack` first so release/win-unpacked is up to date.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = path.join(root, "installer", "block-clicker.iss");

if (!existsSync(path.join(root, "release", "win-unpacked", "Block Clicker.exe"))) {
  console.error("release/win-unpacked/Block Clicker.exe not found — run `npm run pack` first.");
  process.exit(1);
}

const candidates = [
  process.env.ISCC,
  "C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe",
  "C:\\Program Files\\Inno Setup 6\\ISCC.exe",
  process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Programs", "Inno Setup 6", "ISCC.exe") : null,
].filter(Boolean);

const iscc = candidates.find((candidate) => existsSync(candidate));
if (!iscc) {
  console.error("Inno Setup 6 (ISCC.exe) was not found. Install it from https://jrsoftware.org/isdl.php or set the ISCC environment variable.");
  process.exit(1);
}

const result = spawnSync(iscc, [script], { cwd: root, stdio: "inherit" });
process.exit(result.status ?? 1);
