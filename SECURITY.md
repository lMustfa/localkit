# Security Policy

## Supported versions

LocalKit has no server and no release artifacts. The `main` branch is the supported version.

## Reporting a vulnerability

Please **do not** open a public issue for a security problem.

Use GitHub's private vulnerability reporting:

1. Go to the repository's **Security** tab.
2. Click **Report a vulnerability**.
3. Describe the issue, the browser and version, and the smallest file or steps that reproduce it.

You can expect an initial response within a few days. Please give us a reasonable window to ship a fix before publishing details.

## Threat model

LocalKit is designed to protect files **in transit and at rest on third-party servers**. There is no third-party server.

What LocalKit protects against:

- Uploading a private document to a company you do not control
- Retention of your files on someone else's disk
- Accounts, analytics and tracking tied to your documents
- Network interception of a file in transit

What LocalKit does **not** protect against:

- A compromised browser, operating system, or malicious extension
- A malicious file exploiting a browser bug during decoding
- Someone with access to your unlocked computer
- Backups, clipboard history, or screen recording on your machine

## Verifying the promise

The strongest guarantee is the source itself:

- `app.js` contains no `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` or remote URL.
- `index.html` loads only `style.css`, `pdf-lib.min.js` and `app.js`.
- `pdf-lib.min.js` is a pinned copy of pdf-lib 1.17.1.

To check at runtime: open DevTools → **Network**, clear the list, use the app, and confirm that no new requests appear.
