# Architecture

LocalKit is intentionally small. This document explains how it is put together, why it has no framework, and where to add code.

## Bird's-eye view

```
┌─────────────────────────────────────────────────────┐
│ index.html                                          │
│  ├── tab buttons          data-tab="images|pdf|..." │
│  ├── #tab-images          drop zone + controls      │
│  ├── #tab-pdf             drop zone + merge/split   │
│  └── #tab-img2pdf         drop zone + page size     │
└───────────────────────┬─────────────────────────────┘
                        │ classic <script> tags
┌───────────────────────▼─────────────────────────────┐
│ pdf-lib.min.js          (global: PDFLib)            │
│ app.js                  (one IIFE, no exports)      │
└───────────────────────┬─────────────────────────────┘
                        │ browser APIs
┌───────────────────────▼─────────────────────────────┐
│ File API · Blob · createImageBitmap · <canvas>      │
│ Object URLs · anchor download                       │
└─────────────────────────────────────────────────────┘
```

There is no server and no traditional build step. `index.html` loads two classic scripts, in order, and that is the entire dependency graph.

## Two ways to run the same app

- `index.html` — the readable source layout, useful for contributors.
- `LocalKit.html` — the same app with CSS, JavaScript and the favicon inlined into one portable file. End users only need this file; double-clicking it is enough.

`build.py` generates `LocalKit.html` from the source files using only the Python standard library. It is a text inliner, not a bundler or transpiler: the code inside is the same code you can read in `app.js`.

## Why no framework

The app has three independent tools and no shared application state. A framework would add a build step, a dependency tree and a few hundred kilobytes to save perhaps forty lines of DOM code. The trade-off is not worth it here, and keeping the source readable is part of the product: people are asked to trust this code with private documents, so they should be able to audit it quickly.

## State

Each tool keeps a plain array of items:

```js
// images
{ id, file, url, out, outName }

// pdf
{ id, file, pages }

// images → pdf
{ id, file, url }
```

Every mutation is followed by a full `render()` of that tool's list. With a handful of files this is instant, and it removes a whole class of "the UI and the data disagree" bugs.

Object URLs are revoked when an item is removed. Everything else is released when the tab closes.

## Images module

```
File
  → createImageBitmap(file)          decode once
  → <canvas> at target dimensions    resize
  → canvas.toBlob(type, quality)     re-encode
  → Blob                             download
```

Key details:

- The canvas is sized to the **output** dimensions, not the input, so large photos are downscaled before encoding.
- JPEG has no alpha channel, so the canvas is filled with white first. Without this, transparent areas turn black.
- `imageSmoothingQuality = "high"` is set before drawing.
- The quality slider is ignored for PNG, because PNG is lossless. The UI does not pretend otherwise.
- The result is compared with the original and the real percentage is displayed, including when the output is larger.

## PDF module

Merging:

```js
const out = await PDFDocument.create();
for (const item of pdfState) {
  const doc = await PDFDocument.load(await item.file.arrayBuffer());
  const pages = await out.copyPages(doc, doc.getPageIndices());
  pages.forEach((page) => out.addPage(page));
}
const bytes = await out.save();
```

Page extraction uses the same pattern with a filtered index list. `parseRange()` turns `"1-3, 7"` into `[1, 2, 3, 7]`, clamps to the document, removes duplicates and sorts.

Both operations load with `{ ignoreEncryption: true }` and report a readable error if the file is actually encrypted or broken, instead of throwing into the console.

## Images → PDF module

Each image is embedded once. JPEG and PNG are passed through without re-encoding (`embedJpg` / `embedPng`); anything else (WebP, GIF, AVIF) is drawn to a canvas and exported as PNG first, because pdf-lib does not embed those formats directly.

Page sizing:

- **Fit to image** — page is exactly the image size in points.
- **A4 / Letter** — image is scaled with `scaleToFit()` and centred with a 24 pt margin.

## Downloads

A single helper creates an object URL, clicks a temporary anchor with a `download` attribute, removes the anchor, and revokes the URL after a delay. No `window.open`, no navigation, no popup blockers.

## Error handling

Every user action is wrapped in `try/catch`. Failures surface through a small toast, and the button is always restored in a `finally` block. The console is kept clean so real errors stand out.

## Adding a fourth tool

1. Add a tab button with `data-tab="mytool"` and a `<section class="panel" id="tab-mytool">`.
2. Add a state array and a `render()` function in `app.js`.
3. Reuse `wireDrop()`, `makeItem()`, `iconButton()`, `fmt()` and `download()`.
4. Keep the no-network rule.

## Manual test checklist

Before opening a pull request:

- [ ] Drop two images, compress, check both downloads
- [ ] Convert a PNG to JPEG and confirm the transparent area is white
- [ ] Merge three PDFs and open the result
- [ ] Extract `1-2` from a PDF and confirm the page count
- [ ] Build a PDF from two images, open it, check the order
- [ ] Open DevTools → Network and confirm no requests after load
- [ ] Check the console is empty
