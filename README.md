# LocalKit

**A file toolkit that never uploads your files.**

LocalKit is a small, open-source web app for the boring file jobs everyone needs: compress an image, merge two PDFs, turn a stack of scans into one document. It runs entirely in your browser — no server, no account, no upload, no tracking, no daily limit.

Built and maintained by [lMustfa](https://github.com/lMustfa).

---

## Run it (no installation)

**You only need one file.**

1. Download **[LocalKit.html](LocalKit.html)** from this repository (or from the ZIP).
2. Double-click it. It opens in your default browser.
3. Start using it. That is the whole setup.

`LocalKit.html` is a self-contained app: the styles, the PDF engine and all the logic are inside that one file. It does not need Git, Node.js, Python, a server, an internet connection, or an account. You can email it to a colleague, put it on a USB stick, or keep it on your desktop.

> **Want the source instead?** See [Getting started](#getting-started) below.

---

## Table of contents

- [Run it (no installation)](#run-it-no-installation)
- [Why local-first](#why-local-first)
- [Features](#features)
- [Getting started](#getting-started)
- [Usage](#usage)
- [Privacy model](#privacy-model)
- [Architecture](#architecture)
- [Browser support](#browser-support)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Why local-first

Every online converter asks you to upload the file first. For a meme that is fine. For a signed contract, an ID scan, a medical report, or anything covered by an NDA, GDPR or KVKK, it is a data-protection problem — you are handing a copy of the document to a company you have never met, on a server you cannot inspect.

The usual workarounds are not great either: watermarks, three free files per hour, ads, forced accounts, or a desktop app that weighs 300 MB.

LocalKit takes a different route. The browser already has everything needed to do this work:

- `File` / `Blob` to read the file
- `createImageBitmap` and `<canvas>` to decode and re-encode images
- [pdf-lib](https://github.com/Hopding/pdf-lib) to read and write PDFs

So the file is read from disk, processed in the tab, and written back to disk. It never crosses the network.

| | LocalKit | Typical online converter |
|---|---|---|
| Files uploaded | **never** | always |
| Account required | no | often |
| Daily limit | none | yes |
| Ads / watermarks | none | often |
| Works offline | yes | no |
| Source available | MIT | rarely |

---

## Features

### Images

- Compress JPG, PNG, WebP and GIF with a quality slider
- Resize by maximum width while keeping the aspect ratio
- Convert between JPEG, PNG and WebP
- See the exact before/after size and the percentage saved
- Batch: drop as many files as you want, download each result

### PDF

- Merge any number of PDFs
- Reorder files before merging
- See the page count and file size of every PDF before you commit
- Extract pages with ranges such as `1-3, 7, 10-12`

### Images → PDF

- One page per image, in the order you choose
- Fit-to-image, A4 or Letter page size
- Useful for turning phone scans or screenshots into a single document

---

## Getting started (for developers)

Most people should just open `LocalKit.html`. The instructions below are only for people who want to read or change the source.

There is no build step, no package manager, and no Node.js requirement.

```bash
git clone https://github.com/lMustfa/localkit.git
cd localkit
```

Then open `index.html` in your browser — double-clicking the file is enough. The source layout is split into readable files:

```
index.html        markup and the three tool panels
style.css         all styling, no framework
app.js            all behaviour, one IIFE, three modules
pdf-lib.min.js    PDF engine, bundled for offline use
logo.svg          favicon
ARCHITECTURE.md   deep dive into the code
```

`LocalKit.html` is the same app with those files inlined into a single portable file. If you change the source, regenerate it with:

```bash
python build.py
```

If you prefer a local server while developing:

```bash
python -m http.server 8080
# open http://localhost:8080
```

---

## Usage

1. Pick a tab: **Images**, **PDF** or **Images → PDF**.
2. Drop files onto the drop zone, or click it to browse.
3. Adjust the options (quality, max width, format, page size).
4. Press the action button and download the result.

Nothing is saved between sessions. Closing the tab clears everything.

---

## Privacy model

- **No network requests at runtime.** `pdf-lib` is bundled as a local file, so even the library is local.
- **No analytics, no cookies, no `localStorage`, no fingerprinting.**
- **No server.** There is no backend to send data to.
- **Memory only.** Files live in memory as `Blob` objects and object URLs; removing a file revokes its URL.

You do not have to take this on faith. Open DevTools → **Network**, clear the list, and use the app. The list stays empty.

---

## Architecture

```
index.html        markup and the three tool panels
style.css         all styling, no framework
app.js            all behaviour, one IIFE, three modules
pdf-lib.min.js    PDF engine, bundled for offline use
logo.svg          favicon
ARCHITECTURE.md   deep dive into the code
```

`app.js` is deliberately plain: no React, no bundler, no state library. Each tool owns a small array of items and a `render()` function. If you can read JavaScript, you can read the whole app in one sitting.

More detail: [ARCHITECTURE.md](ARCHITECTURE.md).

---

## Browser support

| Browser | Version |
|---|---|
| Chrome / Edge | 90+ |
| Firefox | 90+ |
| Safari | 15+ |

Requires `createImageBitmap`, `canvas.toBlob` and ES2020 syntax.

---

## Limitations

LocalKit is honest about what it cannot do yet:

- **GIFs become static PNGs.** Animation is not preserved.
- **Encrypted PDFs cannot be opened.** The app reports the error instead of failing silently.
- **PNG output can be larger than the input.** PNG is lossless; converting a photo to PNG usually increases size. The app shows the real number instead of hiding it.
- **Very large PDFs are limited by tab memory.** A 500 MB PDF may crash the tab on a low-memory machine.
- **No PDF compression yet.** Merging and splitting do not reduce file size.

---

## Roadmap

- [ ] PDF compression (rasterize pages at a lower DPI)
- [ ] Download all results as a single ZIP
- [ ] Drag to reorder instead of arrow buttons
- [ ] Installable PWA with full offline support
- [ ] Turkish / English interface switch
- [ ] Presets for common tasks ("passport photo", "scan to A4")

Have an idea? Open an issue.

---

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

The one hard rule: **a change that sends file bytes over the network will not be merged.** That promise is the whole product.

---

## License

MIT © 2026 lMustfa. See [LICENSE](LICENSE).
