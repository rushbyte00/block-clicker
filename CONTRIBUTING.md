# Contributing to Block Clicker

Thanks for taking the time to improve Block Clicker! Whether you are fixing a
typo, balancing a multiplier, or adding a feature, this guide will help your
contribution land smoothly.

## Code of Conduct

By participating in this project you agree to follow the
[Code of Conduct](CODE_OF_CONDUCT.md). Please report unacceptable behaviour to
the maintainer through the contact options in [SUPPORT.md](SUPPORT.md).

## Ways to contribute

- **Report bugs** with the bug report issue template.
- **Suggest features** with the feature request template.
- **Improve documentation** — README, guides, code comments, or screenshots.
- **Submit code** — bug fixes, UI polish, accessibility, performance, tests.
- **Share saves and feedback** — balance and progression reports are valuable.

## Development setup

### Requirements

- **Node.js 20+** and npm 10+
- **Windows 10/11 x64** for building the Electron desktop app and installer
- **Inno Setup 6** (only if you want to compile the installer locally)
- A Chromium-based browser (Chrome, Edge) for manual testing

### Getting started

```bash
git clone https://github.com/rushbyte00/block-clicker.git
cd block-clicker
npm install
npm run dev
```

Open <http://localhost:5173>. The browser build stores saves in
`localStorage`, so you can test without Electron.

To run the desktop shell during development:

```bash
npm run electron:dev   # production build + Electron
```

If you are working on the optional Cloudflare leaderboard worker, see
[`worker/README.md`](worker/README.md) (or the deployment notes in the main
README).

## Project layout

| Path | Purpose |
| --- | --- |
| `src/game/` | Game rules: data tables, formulas, state reducer, saves, formatting |
| `src/components/` | React UI: mining deck, seven workspace tabs, modals, header |
| `src/utils/` | Small shared helpers (theme, class names) |
| `src/assets/` | Brand assets bundled by Vite |
| `src/dashboard.css` | Workspace styling and theme tokens |
| `electron/` | Desktop main process, preload bridge, crash-safe save store |
| `installer/` | Inno Setup script and generated wizard artwork |
| `scripts/` | Build helpers (installer compiler, wizard art generator) |
| `build/` | Windows icon and EULA shown by the installer |
| `worker/` | Cloudflare Worker + Durable Object leaderboard backend |
| `docs/assets/` | README banner and gameplay GIF |
| `screenshots/` | Product screenshots referenced by the README |

## Coding guidelines

- **TypeScript first.** `npm run build` and `npx tsc --noEmit` must pass with
  no errors.
- **Match the surrounding style.** 2-space indent, single quotes in TS/TSX,
  Tailwind utility classes for layout, workspace CSS tokens (`--ws-*`) for
  anything themed.
- **Keep both themes working.** Every UI change must be checked in dark mode
  and light mode. Use `--ws-*` variables rather than hard-coded colours in the
  management workspace.
- **Preserve save compatibility.** `STORAGE_VERSION` is currently `2`. If you
  must change the save shape, bump the version and migrate older saves rather
  than breaking existing players.
- **No new runtime dependencies without discussion.** Open an issue first if a
  package is essential; prefer small, well-maintained libraries.
- **Keep the renderer safe.** Do not enable Node integration, disable context
  isolation, or expose filesystem APIs through the preload bridge.
- **Accessibility matters.** Interactive elements need labels, visible focus
  states, and sensible keyboard behaviour. Respect `prefers-reduced-motion`.

## Making a change

1. Fork the repository and create a branch:
   `git checkout -b feat/short-description` or `fix/short-description`.
2. Make your change, keeping commits focused and messages in the imperative
   mood (`fix: correct MAX rebirth affordability check`).
3. Run the local checks:
   ```bash
   npx tsc --noEmit
   npm run build
   ```
4. If your change touches Electron or the installer, also run:
   ```bash
   npm run pack
   npm run installer
   ```
5. Include screenshots or a short recording for visual changes — test both
   themes at desktop and mobile widths.
6. Open a pull request against `main` and fill in the template.

## Commit messages

We use a lightweight Conventional Commits style:

- `feat:` a new feature
- `fix:` a bug fix
- `docs:` documentation only
- `style:` visual or formatting polish with no behaviour change
- `refactor:` code change that neither fixes a bug nor adds a feature
- `perf:` performance improvement
- `test:` adding or updating tests
- `build:` build system, packaging, or installer changes
- `chore:` routine maintenance

## Pull request checklist

- [ ] The change is focused and scoped to one concern.
- [ ] `npx tsc --noEmit` and `npm run build` pass.
- [ ] Dark mode and light mode were both checked.
- [ ] Existing saves still load (or a migration was added).
- [ ] Documentation, `CHANGELOG.md`, and screenshots were updated when needed.
- [ ] No secrets, personal save files, or generated build output were committed.

## Releasing (maintainers)

1. Update the version in `package.json`, `installer/block-clicker.iss`, and
   `scripts/make-installer-art.ps1`.
2. Move the `Unreleased` notes in `CHANGELOG.md` under the new version.
3. Run `npm run dist` to build `dist/`, `release/win-unpacked/`, and
   `release/Block Clicker Setup <version>.exe`.
4. Commit, tag `v<version>`, and push.
5. Create a GitHub Release, attach the installer, and paste the changelog
   section.

## License

By contributing, you agree that your contributions will be licensed under the
[MIT License](LICENSE).
