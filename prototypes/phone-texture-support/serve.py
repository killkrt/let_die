"""Throwaway server for the phone texture-support check.

Serves index.html to phones on the local network and stores each report they
post as a JSON file in the folder given as the first argument.

    python3 serve.py <reports-folder> [port]
"""

import json
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PAGE = Path(__file__).with_name("index.html")
REPORTS = Path(sys.argv[1])
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8765
LARGEST_REPORT = 256 * 1024


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] != "/":
            self.send_error(404)
            return
        body = PAGE.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        if self.path != "/report" or not 0 < length <= LARGEST_REPORT:
            self.send_error(400)
            return
        try:
            report = json.loads(self.rfile.read(length))
        except ValueError:
            self.send_error(400)
            return
        name = f"{time.strftime('%H%M%S')}-{time.monotonic_ns() % 100000:05d}.json"
        (REPORTS / name).write_text(json.dumps(report, indent=1))
        self.send_response(204)
        self.end_headers()

    def log_message(self, *args):
        pass


REPORTS.mkdir(parents=True, exist_ok=True)
(REPORTS / "server.pid").write_text(str(__import__("os").getpid()))
ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
