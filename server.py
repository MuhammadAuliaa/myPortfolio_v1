#!/usr/bin/env python3
"""Local dev server for the portfolio.

Serves the site and lets /admin/ save straight to disk:
  POST /api/save    -> writes data/site.json
  POST /api/upload  -> writes assets/img/uploads/<file>

Run:  python3 server.py [port]      (default port 8000, localhost only)
"""
import http.server
import json
import os
import re
import sys
import time

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(ROOT, "data", "site.json")
UPLOAD_DIR = os.path.join(ROOT, "assets", "img", "uploads")
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif"}
MAX_BODY = 10 * 1024 * 1024


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        if "/api/" in (self.path or "") or self.command == "POST":
            super().log_message(fmt, *args)

    def reply(self, status, payload):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split("?")[0] == "/api/ping":
            return self.reply(200, {"ok": True})
        super().do_GET()

    def do_POST(self):
        path, _, query = self.path.partition("?")
        # A custom header forces a CORS preflight, so other websites can't call this API
        if self.headers.get("X-Admin") != "1":
            return self.reply(403, {"error": "Forbidden"})
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > MAX_BODY:
            return self.reply(413, {"error": "Body is empty or larger than 10 MB"})
        body = self.rfile.read(length)

        if path == "/api/save":
            return self.save(body)
        if path == "/api/upload":
            return self.upload(body, query)
        self.reply(404, {"error": "Not found"})

    def save(self, body):
        try:
            data = json.loads(body)
            if not isinstance(data, dict) or "profile" not in data:
                raise ValueError("missing 'profile'")
        except ValueError as e:
            return self.reply(400, {"error": "Invalid site data: %s" % e})
        os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
        if os.path.exists(DATA_FILE):
            with open(DATA_FILE, "rb") as src, open(DATA_FILE + ".bak", "wb") as dst:
                dst.write(src.read())
        tmp = DATA_FILE + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
            f.write("\n")
        os.replace(tmp, DATA_FILE)
        self.reply(200, {"ok": True, "path": "data/site.json"})

    def upload(self, body, query):
        m = re.search(r"(?:^|&)name=([^&]+)", query)
        name = os.path.basename(m.group(1)) if m else ""
        from urllib.parse import unquote
        name = re.sub(r"[^a-z0-9.]+", "-", unquote(name).lower()).strip("-.")
        ext = os.path.splitext(name)[1]
        if ext not in IMAGE_EXTS:
            return self.reply(400, {"error": "Unsupported image type (use png, jpg, gif, webp or avif)"})
        os.makedirs(UPLOAD_DIR, exist_ok=True)
        filename = "%d-%s" % (int(time.time()), name)
        with open(os.path.join(UPLOAD_DIR, filename), "wb") as f:
            f.write(body)
        self.reply(200, {"ok": True, "path": "assets/img/uploads/" + filename})


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print("Site:   http://localhost:%d/" % port)
    print("Admin:  http://localhost:%d/admin/   (saves to data/site.json)" % port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
