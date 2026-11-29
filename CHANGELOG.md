# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `LocalKit.html`: a self-contained portable build that runs by double-clicking, with no server or installation
- `build.py`: standard-library script that regenerates the single-file build from the source files

### Planned

- PDF compression by rasterizing pages at a lower DPI
- Download all results as a ZIP archive
- Drag-and-drop reordering
- Installable PWA with full offline support
- Turkish / English interface switch

## [0.1.0] - 2026-11-29

First public version.

### Added

- Image compression with a quality slider (JPEG, PNG, WebP)
- Resize by maximum width, preserving the aspect ratio
- Format conversion between JPEG, PNG and WebP
- Before/after size with the exact percentage saved
- PDF merging with manual ordering and per-file page counts
- PDF page extraction with ranges such as `1-3, 7, 10-12`
- Images-to-PDF conversion with fit, A4 and Letter page sizes
- Fully local processing: no upload, no account, no analytics
- Bundled `pdf-lib` so the app works offline
- English documentation, architecture notes, contribution guide and security policy
