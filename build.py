#!/usr/bin/env python3
"""Bundle the readable source files into one portable LocalKit.html.

Run `python build.py` after editing index.html, style.css, app.js or logo.svg.
No third-party packages are needed.
"""

import base64
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def safe_js(code: str) -> str:
    # A literal closing script tag inside a string would end the HTML <script>.
    return code.replace("</script", "<\\/script")


def main() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    pdf = (ROOT / "pdf-lib.min.js").read_text(encoding="utf-8")
    app = (ROOT / "app.js").read_text(encoding="utf-8")
    logo = (ROOT / "logo.svg").read_bytes()

    logo_uri = "data:image/svg+xml;base64," + base64.b64encode(logo).decode("ascii")

    replacements = {
        '<link rel="icon" href="logo.svg" type="image/svg+xml">':
            f'<link rel="icon" href="{logo_uri}" type="image/svg+xml">',
        '<link rel="stylesheet" href="style.css">':
            "<style>\n" + css + "\n</style>",
        '<script src="pdf-lib.min.js"></script>':
            "<script>\n" + safe_js(pdf) + "\n</script>",
        '<script src="app.js"></script>':
            "<script>\n" + safe_js(app) + "\n</script>",
    }

    for old, new in replacements.items():
        if old not in html:
            raise SystemExit(f"Expected tag not found in index.html: {old}")
        html = html.replace(old, new)

    out = ROOT / "LocalKit.html"
    out.write_text(html, encoding="utf-8")
    print(f"Wrote {out.name} ({out.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
