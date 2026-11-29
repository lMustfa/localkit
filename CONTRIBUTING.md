# Contributing to LocalKit

Thanks for taking the time to contribute. This project is small on purpose, and the review bar is mostly about one promise: **your files never leave your device.**

## Ground rules

1. **No network calls with file data.** Not for analytics, not for "telemetry", not for a CDN fallback. If a change sends file bytes anywhere, it will be rejected.
2. **No build step without discussion.** The project runs by opening `index.html`. Introducing a bundler needs a very good reason and an issue first.
3. **No new dependencies unless they are small, audited and bundled locally.** Third-party code lives at the repository root.
4. **Keep it readable.** A person should be able to audit the code that touches their documents.

## Getting started

```bash
git clone https://github.com/lMustfa/localkit.git
cd localkit
```

Open `index.html` directly, or serve the folder:

```bash
python -m http.server 8080
```

There is nothing to install.

## Code style

- Plain ES2020, no TypeScript, no transpiler.
- Two-space indentation.
- Semicolons.
- `const` by default, `let` when reassigned, never `var`.
- Small functions with a single job.
- Comments explain *why*, not *what*.

## What to work on

- Bugs: open an issue with the browser version, the file type and the exact steps.
- Features: open an issue first so we can agree on the scope. The roadmap in the README is a good starting point.
- Documentation: always welcome, including typo fixes and clearer examples.

## Pull requests

1. Fork the repository and create a branch: `git checkout -b fix/pdf-page-range`.
2. Make the change.
3. Run the manual checklist in [ARCHITECTURE.md](ARCHITECTURE.md#manual-test-checklist).
4. Write a commit message in the imperative mood: `fix: clamp page range to document length`.
5. Open the pull request and describe what changed and why.

Small, focused pull requests get merged faster than large ones that mix refactoring with behaviour changes.

## Reporting a security issue

Please do not open a public issue. See [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contribution is licensed under the MIT License.
