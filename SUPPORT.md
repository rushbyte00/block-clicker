# Support

Need a hand with Block Clicker? Here is where to look.

## Documentation

- **[README](README.md)** — features, screenshots, installation, building, and
  project structure.
- **[CHANGELOG](CHANGELOG.md)** — what changed in each release.
- **[CONTRIBUTING](CONTRIBUTING.md)** — how to set up, build and contribute.
- **[Releases](https://github.com/rushbyte00/block-clicker/releases)** —
  download the latest Windows installer and view release notes.

## Common questions

### Windows SmartScreen says "Windows protected your PC"

The installer is not code-signed. Click **More info → Run anyway**. If you
prefer, you can build the installer yourself from source — see the README.

### Where are my saves stored?

- **Desktop app:** `%APPDATA%\Block Clicker\block-clicker-data.json` (with a
  `.bak` backup alongside it).
- **Browser dev mode:** `localStorage` key `block-clicker-global-v2`.

### Can I move my save between profiles or machines?

Yes. Saves are plain JSON. Close the game, copy the file above from the old
machine to the same location on the new one, then launch the game. Back up the
file first.

### Are the in-game purchases real?

No. The Store is in **demo mode** — every pack, pass and daily reward is free
and no payment is ever requested.

### The leaderboard is not loading

The shared leaderboard requires the optional Cloudflare Worker backend. If it
is unreachable or `.env` is not configured, the game uses the local leaderboard
on your machine and continues to work normally.

### The app shows "Save failed"

The game could not write its save file. Common causes are a full disk, a
read-only `%APPDATA%` folder, or antivirus blocking writes. Free up space or
check permissions, then restart the game. Your previous save is preserved as
`.bak`.

## Getting help

| I need to… | Go here |
| --- | --- |
| Report a bug | [Open a bug report](https://github.com/rushbyte00/block-clicker/issues/new/choose) |
| Request a feature | [Open a feature request](https://github.com/rushbyte00/block-clicker/issues/new/choose) |
| Report a security issue | [Private vulnerability report](https://github.com/rushbyte00/block-clicker/security/advisories/new) |
| Review known issues | [Open issues](https://github.com/rushbyte00/block-clicker/issues) |
| Ask a usage question | [Discussions](https://github.com/rushbyte00/block-clicker/discussions) |
| Contribute a fix | [CONTRIBUTING.md](CONTRIBUTING.md) |

When reporting a bug, please include:

- Game version (shown in the installer name and in **About**)
- Whether you use the installer or browser build
- Steps to reproduce
- What you expected vs. what happened
- Screenshots if the issue is visual
- Any console errors (if you run the game from source with `npm run dev`,
  paste errors from the browser DevTools console)

## Contact

For anything that does not fit a public issue, reach the maintainer through
[GitHub](https://github.com/rushbyte00) or open a private report using the
links above.

## Response expectations

This is a volunteer project maintained by RustByte. Issues are usually
reviewed within a few days. Security reports are acknowledged within 72 hours —
see [SECURITY.md](SECURITY.md).
