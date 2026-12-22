# Security Policy

## Supported versions

Only the latest release of Block Clicker receives security updates.

| Version | Supported |
| --- | --- |
| 1.0.x | ✅ |
| < 1.0 | ❌ |

## Reporting a vulnerability

**Please do not report security vulnerabilities through public GitHub issues,
pull requests, or discussions.**

Instead, use GitHub's private vulnerability reporting:

1. Open the **Security** tab of
   [rushbyte00/block-clicker](https://github.com/rushbyte00/block-clicker/security).
2. Click **Report a vulnerability**.
3. Describe the issue, affected version, and steps to reproduce.

Please include as much of the following as you can:

- Type of issue (e.g. renderer sandbox escape, arbitrary file write through
  save data, unsafe navigation, installer privilege issue)
- Full paths of the source files related to the issue
- Affected version or commit hash
- Step-by-step reproduction instructions or a proof of concept
- Impact, including how an attacker might exploit it
- Any suggested fix or mitigation

You can expect an acknowledgement within **72 hours** and a more detailed
response within **7 days**. If the issue is confirmed, we will prepare a fix
and coordinate disclosure with you before publishing a release.

## Scope

Block Clicker is an offline-first desktop and browser game. In scope:

- The Electron main process, preload bridge and save store (`electron/`)
- The React renderer and local save handling (`src/`)
- The Inno Setup installer (`installer/`)
- The optional Cloudflare Worker leaderboard (`worker/`)

## Out of scope

- Vulnerabilities in Electron, Chromium, React, Vite, Tailwind CSS, or other
  third-party dependencies that are already fixed upstream — please report
  those to the upstream project. Dependabot alerts on this repository are
  monitored by the maintainer.
- Issues that require an attacker to already have local code execution,
  administrator privileges, or physical access to an unlocked device.
- Denial of service through self-inflicted save corruption on your own machine.
- Fake in-game purchases — the store is a **demo** and performs no real
  transactions.

## Security design notes

- **Context isolation** is enabled and **Node integration** is disabled.
- The renderer runs **sandboxed** and only receives a minimal `load`, `save`,
  `saveSync` and `quit` bridge through `electron/preload.cjs`.
- Navigation is locked to the bundled `app://` origin: `window.open` is denied
  and off-app navigations or redirects are cancelled. DevTools shortcuts are
  blocked in packaged builds.
- Save files are written atomically (temp file, backup copy, rename) and
  corrupt saves are quarantined rather than overwritten.
- Production builds do not generate source maps.

## Safe harbour

We will not pursue legal action against researchers who:

- Act in good faith and avoid privacy violations, data destruction, or service
  disruption
- Only test against their own local installation or a fork they control
- Give us reasonable time to fix the issue before public disclosure

Thank you for helping keep Block Clicker and its players safe.
