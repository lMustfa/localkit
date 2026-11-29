# LocalKit

**Local image and PDF tools. Your files never leave your device.**

Compress images, merge or split PDFs, and turn scans into a PDF — offline, with no account, no upload and no tracking.

Built by [lMustfa](https://github.com/lMustfa). MIT licensed.

## Run it

**Download [LocalKit.exe](https://github.com/lMustfa/localkit/releases/latest/download/LocalKit.exe) and double-click it.** That's it.

A native window opens. No installation, no browser setup, no server, no internet connection required. Works on Windows 10/11 (uses the built-in Edge WebView2 runtime).

The executable is attached to the [latest release](https://github.com/lMustfa/localkit/releases/latest).

### No Windows?

Download `LocalKit.html` instead and open it in any modern browser. It is the same app in one self-contained file.

## What it does

- **Images** — compress, resize, convert between JPEG / PNG / WebP
- **PDF** — merge files, extract page ranges
- **Images → PDF** — one page per image, fit / A4 / Letter

Everything runs locally using the browser engine. There is no backend and the app makes no network requests.

## Source

The readable source is `index.html`, `style.css`, `app.js`, `pdf-lib.min.js` and `logo.svg`.

- `build.py` regenerates the portable `LocalKit.html` from those files (Python standard library only).
- `launcher.py` is the window launcher used to build `LocalKit.exe` with PyInstaller.

To rebuild the executable:

```bash
pyinstaller --noconfirm --onefile --windowed --name LocalKit --add-data "LocalKit.html;." launcher.py
```

## License

MIT © 2026 lMustfa.
