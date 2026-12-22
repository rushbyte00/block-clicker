# Changelog

All notable changes to **Block Clicker** are documented in this file.

The project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

Nothing yet — planning for the next milestone is tracked in
[Issues](https://github.com/rushbyte00/block-clicker/issues).

## [1.0.0] - 2026-12-22

First public release of Block Clicker: a complete idle mining simulator for
Windows x64 and the browser.

### Added

- **Idle mining core** — tap the block to mine coins, light up the tap combo
  streak, land 7× critical hits, unlock auto-income upgrades, and let the Basic
  Bot and Legend Autoclicker keep the coins flowing while you are away.
- **10 upgrades** across click power and coins-per-second, with `x1`, `x10`,
  `x100` and `MAX` bulk buying.
- **6 eggs and 40 collectible pets** — from Common starters to Secret
  legends — with shiny variants, equip slots, selling, and animated hatch
  reveals.
- **14 handcrafted worlds** — Spawn World through The Singularity — each with
  its own backdrop, visual theme and coin multiplier.
- **10 gem boosts** — short, stackable multipliers like Coin Frenzy, Golden
  Hour and Dragon Breach.
- **Rebirth with bulk options** — six Roblox-style options (`x1`, `x2`, `x3`,
  `x5`, `x10`, and an auto-calculated `MAX` capped at 50) that perform several
  rebirths at once with a single coin and upgrade reset. Costs are the exact
  geometric sum of every tier skipped, and gem rewards are paid per tier.
- **Ascension and the Cosmic Shop** — a second, deeper prestige layer that
  resets coins, upgrades and rebirths for a much larger multiplier and
  Stardust, spent on four Cosmic upgrades.
- **19 achievements** that complete automatically and reward gems.
- **Store and rewards** — daily reward, five redeemable codes, 4 gem packs,
  4 coin packs, 10 game passes, and a 10-entry local leaderboard. All
  purchases are simulated in demo mode and cost nothing.
- **Desktop shell** — a hardened Electron 31 application with context
  isolation, sandboxed renderer, disabled Node integration, blocked external
  navigation, a custom `app://` protocol, single-instance lock and a crash-safe
  save store with atomic writes plus `.bak` recovery.
- **Windows installer** — an Inno Setup package with branded wizard artwork,
  Start Menu and optional desktop shortcuts, clean uninstall, and removal of
  user data on uninstall.
- **Browser play** — the same game runs from `npm run dev` using
  `localStorage` for saves.
- **Two visual themes** — a neon dark theme and a light "Daybreak" theme, both
  persisted between sessions, with View Transitions and reduced-motion
  support.
- **Brand identity** — original logo across the header, boot splash, profile
  picker, About dialog, favicon, Windows executable icon and installer art.
- **Open-source project files** — README, MIT license, changelog,
  contribution guide, code of conduct, security policy, support guide, issue
  templates, CI workflow, and editor/line-ending configuration.

### Changed

- Replaced the single rebirth button with a full rebirth store offering six
  bulk tiers and an explicit confirm step.
- Rebuilt the management workspace and all seven tabs for dark and light
  themes.
- Updated developer credit to **RustByte** in-game, in package metadata and in
  the Windows installer publisher information.

### Fixed

- Active gem boosts are now preserved across a rebirth instead of being
  silently cleared.
- Light theme no longer leaks light-only surfaces into the dark workspace.
- The installer wizard caption is now rendered as clean ASCII with the correct
  publisher name.
- Packaged builds embed the current logo in the executable icon, window icon
  and favicon.

### Security

- Renderer runs sandboxed with `contextIsolation: true` and
  `nodeIntegration: false`; only a minimal save/quit bridge is exposed through
  the preload script.
- External windows and off-app navigation are blocked; the renderer stays
  pinned to the bundled `app://` origin, and DevTools shortcuts are disabled in
  packaged builds.
- Corrupt saves are quarantined instead of being overwritten by the next
  autosave.

[Unreleased]: https://github.com/rushbyte00/block-clicker/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/rushbyte00/block-clicker/releases/tag/v1.0.0
