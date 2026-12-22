<div align="center">
  <a href="https://github.com/rushbyte00/block-clicker">
    <img src="docs/assets/title.svg" alt="Block Clicker — animated pixel-art style banner" width="100%" />
  </a>
  <br />
  <br />
  <img src="docs/assets/typing-title.svg" alt="Block Clicker — animated typing title" width="100%" />
  <br />
  <br />
  <p>
    <strong>Tap. Mine. Rebirth. Ascend.</strong><br />
    A polished idle block-mining simulator for <strong>Windows x64</strong> and the <strong>browser</strong> —
    built with React, TypeScript, Tailwind CSS, Vite and Electron.
  </p>
  <p>
    <a href="https://github.com/rushbyte00/block-clicker/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/rushbyte00/block-clicker?style=flat-square&color=7c6bff&label=release&cacheSeconds=60" /></a>
    <img alt="Version" src="https://img.shields.io/badge/version-1.0.0-38bdf8?style=flat-square" />
    <img alt="Platform" src="https://img.shields.io/badge/platform-Windows%20x64-0078d7?style=flat-square" />
    <img alt="Installer size" src="https://img.shields.io/badge/installer-78.01%20MB-22c55e?style=flat-square" />
    <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-f59e0b?style=flat-square" /></a>
    <a href="https://github.com/rushbyte00/block-clicker/actions/workflows/build.yml"><img alt="Build" src="https://img.shields.io/github/actions/workflow/status/rushbyte00/block-clicker/build.yml?style=flat-square&label=build" /></a>
  </p>
  <p>
    <img alt="React 19" src="https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white" />
    <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5.9-3178c6?style=flat-square&logo=typescript&logoColor=white" />
    <img alt="Vite 7" src="https://img.shields.io/badge/Vite-7-646cff?style=flat-square&logo=vite&logoColor=white" />
    <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind%20CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white" />
    <img alt="Electron 31" src="https://img.shields.io/badge/Electron-31-2b2e3a?style=flat-square&logo=electron&logoColor=9feaf9" />
    <img alt="Inno Setup 6" src="https://img.shields.io/badge/Inno%20Setup-6-2f6f4e?style=flat-square" />
  </p>
  <p>
    <a href="https://github.com/rushbyte00/block-clicker/releases/latest"><strong>⬇️ Download for Windows</strong></a>
    &nbsp;·&nbsp;
    <a href="#-screenshots"><strong>📸 Screenshots</strong></a>
    &nbsp;·&nbsp;
    <a href="#-installation"><strong>🚀 Installation</strong></a>
    &nbsp;·&nbsp;
    <a href="#-building-from-source"><strong>🛠️ Build from source</strong></a>
  </p>
</div>

---

## 🎮 Gameplay preview

<p align="center">
  <img src="docs/assets/gameplay.gif" alt="Block Clicker gameplay — tapping the block, buying upgrades, hatching a pet, bulk rebirthing ×3 and switching to the light theme" width="880" />
</p>

<p align="center">
  <sub>Tap streak → bulk upgrades → pet hatch → ×3 bulk rebirth → Daybreak theme switch.</sub>
</p>

---

## 📖 Table of contents

- [About the game](#-about-the-game)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Installation](#-installation)
- [How to play](#-how-to-play)
- [Rebirth & Ascension](#-rebirth--ascension)
- [Tech stack](#-tech-stack)
- [Project structure](#-project-structure)
- [Building from source](#-building-from-source)
- [Available scripts](#-available-scripts)
- [Save data & security](#-save-data--security)
- [Leaderboard backend](#-leaderboard-backend-optional)
- [Release 1.0.0](#-release-100)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)
- [Credits](#-credits)

---

## 🌟 About the game

**Block Clicker** is a complete idle / incremental mining game inspired by the
pick-up-and-play progression of Roblox simulators. Mine coins with every tap,
reinvest in click power and automatic income, collect pets from eggs, unlock
new worlds, then **rebirth** for permanent multipliers and gems. When rebirths
are no longer enough, **ascend** to reset everything for a far larger
multiplier and Stardust.

The game is built as a **single-file web bundle** and wrapped in a hardened
**Electron desktop shell** with a proper **Windows installer** — no browser
required. The same source also runs directly in a browser during development.

| | |
| --- | --- |
| **Genre** | Idle / incremental clicker |
| **Platforms** | Windows 10/11 x64 (installer) · modern browsers (dev / build) |
| **Version** | 1.0.0 |
| **Price** | Free — the in-game store is **demo mode**, no real payments |
| **Saves** | Local, crash-safe, automatic and offline |
| **Themes** | Neon dark + light "Daybreak" |
| **Developer** | [RustByte](https://github.com/rushbyte00) |

---

## ✨ Features

### ⛏️ Core idle loop

- **Tap the block** to mine coins — rapid taps light up a tiered combo streak
  chip, and every tap has a 7% chance to land a 7× critical hit.
- **Coins per second (CPS)** keeps earning while you are away, including an
  **offline earnings report** when you return (up to 8 hours at 50% rate).
- **Critical hit popups, floating coin particles, squash-and-stretch animation
  and synthesized Web Audio sound effects** give every tap immediate feedback
  (mute toggle included).
- **Two auto-tappers**: the gem-purchased Basic Bot and the coin-purchased
  Legend Autoclicker, both upgradeable in speed and level.
- **Buy quantity selector** (`x1`, `x10`, `x100`, `MAX`) on upgrades, with
  exact geometric-series costs for every bulk purchase.

### 🏪 Progression & content

| System | Content |
| --- | --- |
| **Upgrades** | 10 upgrades — 5 for click power, 5 for coins per second, each with exponential cost curves |
| **Pets** | 40 collectible pets across 6 rarities (Common, Rare, Epic, Legendary, Mythical, Secret) |
| **Eggs** | 6 eggs in 4 tiers — Starter, Adventure, Advanced, Premium |
| **Worlds** | 14 themed worlds with unique visuals, backdrops and coin multipliers up to **×1,500,000** |
| **Rebirths** | Infinite scaling prestige with **six bulk options** (`×1`, `×2`, `×3`, `×5`, `×10`, `MAX`) |
| **Ascension** | Second prestige layer with a separate multiplier and the **Cosmic Shop** (4 Stardust upgrades) |
| **Boosts** | 10 gem boosts from Lucky Clover (×2) to Dragon Breach (×50), stackable and time-limited |
| **Achievements** | 19 automatic milestones that reward gems |
| **Store** | Daily reward, 5 redeemable codes, 4 gem packs, 4 coin packs and 10 game passes — all free in demo mode |
| **Profiles & leaderboard** | Multiple local profiles, a 10-entry local leaderboard and an optional online leaderboard |

### ♻️ Bulk rebirth options

The Rebirth tab is a full **Rebirth Options** shop rather than a single button:

| Option | Total cost from 0 rebirths | Resulting income multiplier | Behavior |
| --- | --- | --- | --- |
| **×1** | 1.00M coins | ×1.5 | Classic single rebirth |
| **×2** | 4.50M coins | ×2.0 | Skips the second rebirth's grind |
| **×3** | 16.75M coins | ×2.5 | Three tiers in one reset |
| **×5** | 209.69M coins | ×3.5 | Mid-game bulk jump |
| **×10** | 110.34B coins | ×6.0 | Massive bulk jump |
| **MAX** | Auto-calculated | Auto-calculated | Performs every rebirth your coin bank can afford, up to **50 at once** |

- Costs are the **exact geometric sum** of every rebirth tier being performed:
  `cost = base × (3.5^count − 1) / 2.5`, where the first rebirth costs
  `1M × 3.5^rebirths`.
- Every bulk option resets coins and upgrades **once**, then adds the full
  batch to your `rebirths` counter and applies the matching multiplier
  (`1 + 0.5 × rebirths`).
- Gem rewards are summed per tier, so bulk cashing in pays noticeably more
  gems than a single rebirth.
- Options are **disabled until affordable**, show their resulting multiplier
  and gem payout, highlight the best MAX option, and ask for **explicit
  confirmation** before resetting.
- Pets, gems, worlds, boosts, achievements and the rebirth multiplier are
  always kept.

### 🎨 Interface & polish

- **Dark and light themes** — a neon dark workspace and a light "Daybreak"
  paper theme, with a smooth View Transition toggle. Both themes persist
  across restarts.
- **Responsive layout** — three-column desktop deck, two-column tablet and
  stacked mobile layout, tested down to 390 px.
- **Brand identity** — original logo across the header, boot splash, profile
  picker, About dialog, favicon, Windows executable icon and installer art.
- **Rich modals** — animated pet hatch reveal with rarity effects, store,
  daily rewards, codes, leaderboard, profile picker, About and offline report.
- **Accessibility** — keyboard-friendly controls, ARIA labels, focus states,
  reduced-motion support and tabular numerals.
- **Crash-safe saves** — atomic JSON writes with `.bak` rotation, quarantine of
  corrupt data, and a save-failure toast if storage is unavailable.

---

## 📸 Screenshots

<p align="center">
  <img src="screenshots/01-dashboard-dark.png" alt="Mining Deck dashboard in dark mode — Space Station world, upgrade shop and automation" width="100%" />
  <br />
  <sub><strong>Mining Deck</strong> — dark theme, Space Station world, upgrade shop and automation controls.</sub>
</p>

<table>
  <tr>
    <td width="50%">
      <img src="screenshots/02-rebirth-options.png" alt="Rebirth tab showing ×1, ×2, ×3, ×5, ×10 and MAX bulk options" width="100%" />
      <br /><sub><strong>Bulk rebirth options</strong> — ×1 / ×2 / ×3 / ×5 / ×10 / MAX cards with costs, multipliers and gem payouts.</sub>
    </td>
    <td width="50%">
      <img src="screenshots/03-pets.png" alt="Pets tab showing equipped pets, the egg shop and egg tiers" width="100%" />
      <br /><sub><strong>Pets &amp; eggs</strong> — equip slots, egg tiers from Starter to Premium, and collection management.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="screenshots/04-store-modal.png" alt="Store modal with daily reward, codes, gem packs and coin packs" width="100%" />
      <br /><sub><strong>Store</strong> — daily reward, redeemable codes, gem packs, coin packs and passes (demo mode, all free).</sub>
    </td>
    <td width="50%">
      <img src="screenshots/06-worlds.png" alt="Worlds tab showing Space Station and unlockable worlds" width="100%" />
      <br /><sub><strong>Worlds</strong> — 14 themed worlds with permanent unlocks and multipliers up to ×1,500,000.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="screenshots/07-boosts.png" alt="Gem Shop boosts tab with Lucky Clover, Coin Frenzy and more" width="100%" />
      <br /><sub><strong>Gem boosts</strong> — ten stackable, time-limited income multipliers.</sub>
    </td>
    <td width="50%">
      <img src="screenshots/08-ascension.png" alt="Ascension tab with cosmic multiplier, Stardust and Cosmic Shop" width="100%" />
      <br /><sub><strong>Ascension</strong> — the deepest prestige layer, Stardust and the Cosmic Shop.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="screenshots/09-goals.png" alt="Goals tab showing achievement completion and gem rewards" width="100%" />
      <br /><sub><strong>Goals</strong> — 19 automatic achievements with gem rewards and completion progress.</sub>
    </td>
    <td width="50%">
      <img src="screenshots/05-dashboard-light.png" alt="Mining Deck dashboard in the light Daybreak theme" width="100%" />
      <br /><sub><strong>Daybreak theme</strong> — the same workspace in light mode.</sub>
    </td>
  </tr>
</table>

> Screenshots show a seeded demo account captured at 1440×900 from the live
> dev server with no console errors.

---

## 🚀 Installation

### Option A — Windows installer (recommended)

1. Go to the [latest release](https://github.com/rushbyte00/block-clicker/releases/latest).
2. Download **[`Block.Clicker.Setup.1.0.0.exe`](https://github.com/rushbyte00/block-clicker/releases/download/v1.0.0/Block.Clicker.Setup.1.0.0.exe)** (~78 MB).
3. Run the installer and follow the wizard. You can optionally create a
   desktop shortcut; a Start Menu shortcut is added automatically.
4. Launch **Block Clicker** from the Start Menu, desktop or the final wizard
   page.

> GitHub replaces spaces with dots in uploaded release assets, so the
> downloaded file is named `Block.Clicker.Setup.1.0.0.exe`. Building locally
> with `npm run installer` produces the same installer as
> `Block Clicker Setup 1.0.0.exe`.

The installer is per-user friendly (no administrator privileges required by
default), remembers the install folder for upgrades, closes a running game
before updating, and removes application data when uninstalled.

> **SmartScreen notice:** the installer is not code-signed, so Windows may
> show *"Windows protected your PC"*. Click **More info → Run anyway**, or
> [build the installer yourself](#-building-from-source).

#### Installer details

| Property | Value |
| --- | --- |
| Release file | `Block.Clicker.Setup.1.0.0.exe` (locally built: `Block Clicker Setup 1.0.0.exe`) |
| Size | 81,800,301 bytes (~78.01 MB) |
| SHA-256 | `66DEB567F71B17ACD2728011D71D45A783E703E552EB6187812F15811DA3A943` |
| Publisher | RustByte |
| Minimum OS | Windows 10 x64 |
| Compression | LZMA2 / solid (Inno Setup 6) |
| Runtime | Electron 31 (Chromium bundled — no separate install needed) |

Verify a download in PowerShell:

```powershell
Get-FileHash ".\Block.Clicker.Setup.1.0.0.exe" -Algorithm SHA256
```

### Option B — Play in the browser from source

```bash
git clone https://github.com/rushbyte00/block-clicker.git
cd block-clicker
npm install
npm run dev
```

Then open <http://localhost:5173>. Browser saves use `localStorage`.

### Option C — Run the desktop app from source

```bash
npm install
npm run electron:dev   # builds the production bundle and launches Electron
```

### Uninstalling

Use **Settings → Apps → Installed apps → Block Clicker → Uninstall** (or the
Start Menu uninstall entry). The uninstaller removes the application and the
`%APPDATA%\Block Clicker` save folder. Back up your save first if you want to
keep it.

---

## 🕹️ How to play

1. **Tap the block.** Each tap mines coins, with a 7% chance for a 7× critical
   hit; fast taps light up the combo streak chip.
2. **Buy upgrades.** Spend coins on click-power upgrades and auto-income
   buildings. Use `x1 / x10 / x100 / MAX` to buy in bulk, and buy the Basic Bot
   (50 gems) or Legend Autoclicker (1B coins) to mine hands-free.
3. **Unlock worlds.** Travel to richer worlds as your coin income grows. Every
   world is a permanent unlock with a larger coin multiplier.
4. **Hatch pets.** Buy eggs with coins or gems for a chance at rarer pets.
   Equip your strongest (shiny pets get ×2 power), sell duplicates for gems,
   and buy extra equip slots.
5. **Use gem boosts** when you need a burst of income — and remember they are
   preserved through rebirths.
6. **Rebirth** once you can afford the next tier. Choose a single rebirth or
   bulk `×2 / ×3 / ×5 / ×10 / MAX` option to trade coins and upgrades for a
   permanent multiplier and gems.
7. **Ascend** when rebirths slow down. Ascension resets coins, upgrades and
   rebirths for a large multiplier and Stardust, which unlocks permanent Cosmic
   upgrades.
8. **Complete goals** for extra gems, redeem codes in the Store, claim your
   daily reward, and climb the leaderboard.

### Controls & shortcuts

| Input | Action |
| --- | --- |
| **Left click / tap** | Mine coins |
| **Space / Enter** on the block | Mine coins with the keyboard |
| **Header buttons** | Store, leaderboard, theme toggle, mute, About, profile & settings |
| **Tab / Shift+Tab** | Move focus between buttons, tabs and dialogs |
| **Escape** | Close open dialogs |

### Store codes

The Store accepts these codes (each once per profile):

| Code | Reward |
| --- | --- |
| `RELEASE` | 100 gems |
| `BLOCKS` | 100,000 coins |
| `STARDUST` | 5 Stardust |
| `BIGPET` | 250 gems |
| `LUCKY7` | 7,777,777 coins + 7 gems |

> All store items — gem packs, coin packs, game passes and the daily reward —
> are **demo mode**: every purchase is simulated and free. No real charges are
> ever made.

---

## ♻️ Rebirth & Ascension

Block Clicker has two prestige layers, each with its own currency and shop.

### Rebirth

- **Requirement:** `1,000,000 × 3.5^rebirths` coins for the next single rebirth.
- **Reset:** coins and upgrade levels reset to zero.
- **Kept:** pets, gems, worlds, boosts, achievements, profiles and stats.
- **Multiplier:** `1 + 0.5 × rebirths` (each rebirth adds +0.5× income).
- **Gem reward:** scales with the coin bank at the moment of rebirth, plus +1
  gem per tier from Cosmic Greed.
- **Bulk options:** ×1, ×2, ×3, ×5, ×10 and MAX (up to 50 at once). Total cost
  is the geometric sum of every tier performed; gems are summed per tier; the
  reset happens once.

### Ascension

- **Requirement:** `1T × 60^ascensions` coins.
- **Reset:** coins, upgrades **and rebirths**.
- **Kept:** pets, gems, worlds, boosts, achievements and Cosmic upgrades.
- **Multiplier:** `1 + 2 × ascensions` (each ascension adds +2× income).
- **Stardust reward:** grows with the coin bank at ascension and is spent in
  the Cosmic Shop.

### Cosmic Shop (Stardust)

| Upgrade | Effect | Max level |
| --- | --- | --- |
| **Cosmic Click** | +25% click power per level | 20 |
| **Cosmic Income** | +25% coins/sec per level | 20 |
| **Cosmic Greed** | +1 gem per rebirth per level | 10 |
| **Cosmic Luck** | +2% shiny hatch chance per level | 5 |

### World multipliers

| World | Multiplier | World | Multiplier |
| --- | --- | --- | --- |
| Spawn World | ×1 | Golden Desert | ×1,400 |
| Candy Land | ×3 | Mystic Jungle | ×4,000 |
| Space Station | ×8 | Frozen Peak | ×12,000 |
| Lava Realm | ×22 | Crystal Caverns | ×40,000 |
| Cloud Kingdom | ×60 | Inferno Core | ×120,000 |
| Void Dimension | ×175 | Galactic Edge | ×400,000 |
| Ocean Abyss | ×500 | The Singularity | ×1,500,000 |

---

## 🧰 Tech stack

| Layer | Technology |
| --- | --- |
| **UI** | React 19, TypeScript 5.9, Tailwind CSS 4, Framer Motion, custom CSS tokens |
| **Game logic** | Pure TypeScript modules + arbitrary-size `BigNum` for endless numbers |
| **Build** | Vite 7 with `vite-plugin-singlefile` (one self-contained `dist/index.html`) |
| **Desktop** | Electron 31 (sandboxed renderer, context isolation, custom `app://` protocol, IPC save bridge) |
| **Packaging** | electron-builder (`release/win-unpacked/`) + Inno Setup 6 (`Block Clicker Setup 1.0.0.exe`) |
| **Backend (optional)** | Cloudflare Workers + Durable Objects (SQLite) for the online leaderboard |
| **CI** | GitHub Actions — type-check + web build, plus installer build on tags and manual runs |

---

## 📂 Project structure

```text
block-clicker/
├─ .github/
│  ├─ ISSUE_TEMPLATE/          Bug report, feature request and contact links
│  ├─ workflows/build.yml      CI: type-check, web bundle, Windows installer
│  └─ PULL_REQUEST_TEMPLATE.md
├─ build/
│  ├─ icon.ico                 Multi-size Windows icon (16–256 px) generated from the logo
│  └─ license.txt              MIT license shown by the installer wizard
├─ docs/assets/
│  ├─ title.svg                Animated pixel-art style README banner
│  ├─ typing-title.svg         Animated typing title for GitHub
│  └─ gameplay.gif             Scripted gameplay preview loop (880×550)
├─ electron/
│  ├─ main.cjs                 Window, app:// protocol, security hardening, single instance
│  ├─ preload.cjs              Minimal contextBridge save/quit API
│  └─ save-store.cjs           Atomic JSON saves, .bak backups, corrupt-file quarantine
├─ installer/
│  ├─ block-clicker.iss        Inno Setup 6 script (publisher: RustByte)
│  └─ assets/                  Generated wizard bitmaps (1x and 2x)
├─ screenshots/                Product screenshots used in this README
├─ scripts/
│  ├─ build-installer.mjs      Locates ISCC.exe and compiles the installer
│  └─ make-installer-art.ps1   Renders branded wizard artwork from the logo
├─ src/
│  ├─ assets/logo.png          Original Block Clicker logo (inlined into the bundle)
│  ├─ components/              UI: ResourceBar, ClickerArea, 7 workspace tabs, modals, icons
│  ├─ game/
│  │  ├─ big.ts                Arbitrary-size number type (mantissa/exponent)
│  │  ├─ calc.ts               Upgrade, rebirth (incl. bulk), ascension, boost and slot formulas
│  │  ├─ data.ts               Upgrades, pets, eggs, worlds, boosts, passes, achievements, codes
│  │  ├─ format.ts             Compact number formatting (K, M, B, T, Qa …)
│  │  ├─ profiles.ts           Profiles, leaderboard entries, validation
│  │  ├─ storage.ts            Electron IPC / localStorage save abstraction
│  │  ├─ sound.ts              Synthesized Web Audio sound effects
│  │  ├─ useGame.ts            Game state reducer, idle loop, actions, autosave
│  │  ├─ useLeaderboard.ts     Live leaderboard fetch/submit client
│  │  └─ types.ts              Shared TypeScript types
│  ├─ utils/                   Theme, class-name helper
│  ├─ App.tsx                  Shell, navigation, modals, view transitions
│  ├─ dashboard.css            Workspace, modal, theme and responsive styles
│  ├─ index.css                Tailwind entry + base styles
│  └─ main.tsx                 React root, favicon injection, theme bootstrap
├─ worker/                     Cloudflare Worker leaderboard (separate package)
├─ CHANGELOG.md                Version history (Keep a Changelog)
├─ CODE_OF_CONDUCT.md          Contributor Covenant 2.1
├─ CONTRIBUTING.md             Setup, guidelines, PR and release process
├─ LICENSE                     MIT License
├─ SECURITY.md                 Vulnerability reporting and security model
├─ SUPPORT.md                  Help, FAQ and contact routes
└─ README.md                   You are here
```

Generated folders such as `node_modules/`, `dist/`, `release/` and `.wrangler/`
are not committed — see [`.gitignore`](.gitignore).

### Repository files

| File | Purpose |
| --- | --- |
| [`README.md`](README.md) | Project introduction, features, screenshots, installation |
| [`LICENSE`](LICENSE) | Defines usage and distribution rights |
| [`.gitignore`](.gitignore) | Prevents unnecessary files from being committed |
| [`CHANGELOG.md`](CHANGELOG.md) | Tracks version changes |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Explains how people can contribute |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | Establishes community standards |
| [`SECURITY.md`](SECURITY.md) | Explains vulnerability reporting |
| [`SUPPORT.md`](SUPPORT.md) | Explains where users can get help |
| [`.editorconfig`](.editorconfig) | Maintains consistent formatting |
| [`.gitattributes`](.gitattributes) | Controls Git file handling |

---

## 🛠️ Building from source

### Prerequisites

| Tool | Version | Needed for |
| --- | --- | --- |
| [Node.js](https://nodejs.org/) | 20+ (22 recommended) | Everything |
| npm | 10+ | Everything |
| [Inno Setup 6](https://jrsoftware.org/isdl.php) | 6.x | Windows installer (`npm run installer`) |
| Windows | 10/11 x64 | Electron pack + installer |

Linux and macOS can run `npm run dev` and `npm run build`; only the Windows
desktop packaging targets are configured in `package.json`.

### Commands

```bash
npm install            # install dependencies

npm run dev            # Vite dev server at http://localhost:5173
npm run build          # type-agnostic production web bundle -> dist/index.html
npm run preview        # preview the production web bundle

npm run electron:dev   # build and launch the Electron desktop app
npm run pack           # build + package release/win-unpacked/Block Clicker.exe
npm run installer      # compile release/Block Clicker Setup 1.0.0.exe with ISCC
npm run dist           # pack + installer in one go
```

### Regenerating branded assets

Installer wizard bitmaps are generated from `src/assets/logo.png`:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\make-installer-art.ps1
```

If you update the logo, also regenerate `build/icon.ico` (a multi-size ICO with
16, 32, 48, 64, 128 and 256 px frames) before packing.

### Continuous integration

`.github/workflows/build.yml` runs on every push and pull request to `main`:

- **Web bundle** (Ubuntu): `npm ci` → `npx tsc --noEmit` → `npm run build`,
  uploading `dist/` as an artifact.
- **Windows installer** (Windows, tags `v*` and manual dispatch): installs Inno
  Setup 6, runs `npm run pack` and `npm run installer`, and uploads
  `release/*.exe`.

---

## 📜 Available scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build the single-file production bundle into `dist/` |
| `npm run preview` | Serve the built bundle locally |
| `npm run electron:dev` | Build and open the Electron desktop app |
| `npm run pack` | Build + create `release/win-unpacked/Block Clicker.exe` |
| `npm run installer` | Compile the Inno Setup installer from the packaged app |
| `npm run dist` | `pack` then `installer` |

Worker scripts (run inside `worker/`): `npm run dev`, `npm run deploy`,
`npm run tail`, `npm run typecheck`.

---

## 💾 Save data & security

### Where saves live

| Environment | Location |
| --- | --- |
| **Desktop app** | `%APPDATA%\Block Clicker\block-clicker-data.json` |
| **Backup** | `%APPDATA%\Block Clicker\block-clicker-data.json.bak` |
| **Browser dev mode** | `localStorage` key `block-clicker-global-v2` |

Saves use **schema version 2** (`STORAGE_VERSION = 2`) and hold every profile,
its game state, and the local leaderboard. Exporting a save is as simple as
copying the JSON file while the game is closed.

### Save reliability

- Every save is written to a temporary file, the previous good file is copied
  to `.bak`, and the temp file is atomically renamed into place.
- If the primary file is missing or corrupt on launch, the `.bak` is used and
  the corrupt file is moved aside as `.corrupt-<timestamp>` rather than being
  silently overwritten.
- Autosave runs every 4 seconds, when the tab/window is hidden, and a blocking
  flush runs during shutdown so the last few seconds of progress are not lost.
- A visible toast warns if a save could not be written.

### Desktop hardening

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`.
- Only a minimal preload bridge (`load`, `save`, `saveSync`, `quit`) is exposed
  to the renderer — no filesystem or shell access.
- The renderer is served from a custom privileged `app://` protocol, not
  `file://`.
- `window.open` is denied; navigation away from `app://` and redirects are
  blocked; DevTools shortcuts are disabled in packaged builds.
- Single-instance lock; a crash in the renderer offers a clean restart.
- External links are never opened automatically.

To report a vulnerability, follow [SECURITY.md](SECURITY.md) — please do not
open a public issue.

---

## ☁️ Leaderboard backend (optional)

The shared online leaderboard lives in [`worker/`](worker/) and is built on
Cloudflare Workers + a Durable Object with SQLite storage.

- Endpoints: `GET /api/leaderboard`, `POST /api/submit`,
  `POST /api/admin/clear`, `GET /health`.
- The client reads `VITE_LEADERBOARD_URL` from `.env` (see `.env.example`).
- Without a configured or reachable backend, the game silently falls back to
  the local leaderboard — no gameplay feature is blocked.

Deploy your own instance:

```bash
cd worker
npm install
npx wrangler deploy
```

Then put the deployed URL into `.env` as `VITE_LEADERBOARD_URL` and rebuild.

---

## 📦 Release 1.0.0

**Release date:** 22 December 2026 · **Tag:** [`v1.0.0`](https://github.com/rushbyte00/block-clicker/releases/tag/v1.0.0)

| Asset | Details |
| --- | --- |
| [`Block.Clicker.Setup.1.0.0.exe`](https://github.com/rushbyte00/block-clicker/releases/download/v1.0.0/Block.Clicker.Setup.1.0.0.exe) | 78.01 MB Windows x64 installer (Inno Setup 6) |
| SHA-256 | `66DEB567F71B17ACD2728011D71D45A783E703E552EB6187812F15811DA3A943` |
| Source code | `Source code (zip)` / `Source code (tar.gz)` generated by GitHub |

**Highlights**

- Complete idle mining loop with 10 upgrades, 40 pets, 6 eggs, 14 worlds,
  10 boosts, 19 achievements, Ascension and the Cosmic Shop.
- Roblox-style **bulk rebirth options** (`×1`, `×2`, `×3`, `×5`, `×10`, `MAX`).
- Hardened Electron desktop app with crash-safe saves and a branded Windows
  installer published by **RustByte**.
- Dark + light themes, responsive layout, original logo across every surface.
- Open-source documentation, templates and CI workflow.

See [CHANGELOG.md](CHANGELOG.md) for the full list of changes.

---

## 🗺️ Roadmap

Planned ideas for upcoming 1.x releases (subject to change):

- [ ] More worlds and world-specific events
- [ ] Additional pet abilities and a pet index
- [ ] Cloud save sync across devices
- [ ] Code-signed Windows builds to remove the SmartScreen warning
- [ ] More languages and localization support

Have an idea? [Open a feature request](https://github.com/rushbyte00/block-clicker/issues/new/choose)
or start a [discussion](https://github.com/rushbyte00/block-clicker/discussions).

---

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for
the development setup, coding guidelines, commit style and pull-request
checklist, and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

- 🐛 [Report a bug](https://github.com/rushbyte00/block-clicker/issues/new/choose)
- 💡 [Request a feature](https://github.com/rushbyte00/block-clicker/issues/new/choose)
- 🛡️ [Report a security issue privately](https://github.com/rushbyte00/block-clicker/security/advisories/new)
- 💬 [Ask a question or share feedback](https://github.com/rushbyte00/block-clicker/discussions)
- 📖 [Support guide](SUPPORT.md)

---

## 📄 License

Block Clicker is released under the [MIT License](LICENSE).

```text
MIT License · Copyright (c) 2026 RustByte
```

You are free to use, modify, distribute and build upon the project, provided
the copyright notice and permission notice are included in copies or
substantial portions of the software. The software is provided "as is", without
warranty of any kind.

---

## 🙌 Credits

- **Design, development, art direction & maintenance:** [RustByte](https://github.com/rushbyte00)
- **Gameplay inspiration:** classic idle miners and Roblox-style simulator
  rebirth systems
- **Built with:** [React](https://react.dev), [TypeScript](https://www.typescriptlang.org),
  [Vite](https://vite.dev), [Tailwind CSS](https://tailwindcss.com),
  [Framer Motion](https://motion.dev), [Electron](https://www.electronjs.org),
  [Inno Setup](https://jrsoftware.org/isinfo.php) and
  [Cloudflare Workers](https://workers.cloudflare.com)

<p align="center">
  <sub>Made with ⛏️ by RustByte · If you enjoy Block Clicker, consider giving the repo a ⭐</sub>
</p>
