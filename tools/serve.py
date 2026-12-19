"""Serve Informatics Explorer locally or from tools/publish.py output."""
import argparse
import http.server
import os
import socketserver

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
    }
    serve_root = ROOT
    cache_seconds = 0
    url_base = ""

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=self.serve_root, **kw)

    # -- routing ------------------------------------------------------------
    def _rebase(self):
        b = self.url_base
        if not b:
            return True
        if self.path == b:
            self.send_response(301)
            self.send_header("Location", b + "/")
            self.end_headers()
            return False
        if not self.path.startswith(b + "/"):
            self.send_error(404)
            return False
        self.path = self.path[len(b):]
        return True

    def do_GET(self):
        if self._rebase():
            super().do_GET()

    def do_HEAD(self):
        if self._rebase():
            super().do_HEAD()

    def end_headers(self):
        if self.cache_seconds:
            self.send_header("Cache-Control", f"public, max-age={self.cache_seconds}")
        else:
            self.send_header("Cache-Control", "no-store, max-age=0")
            self.send_header("Pragma", "no-cache")
        super().end_headers()

    def log_message(self, fmt, *args):  # quieter output
        if "404" in (fmt % args):
            super().log_message(fmt, *args)


class Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("port", nargs="?", type=int, default=47311)
    ap.add_argument("--host", default="127.0.0.1",
                    help="0.0.0.0 supaya bisa diakses dari perangkat lain di jaringan yang sama")
    ap.add_argument("--root", default=ROOT,
                    help="folder yang disajikan; di server pakai keluaran tools/publish.py")
    ap.add_argument("--cache", type=int, default=0, metavar="DETIK",
                    help="umur cache berkas statis; 0 (bawaan) berarti tidak disimpan sama sekali")
    ap.add_argument("--base", default="", metavar="/subfolder",
                    help="kalau game dipasang di subfolder dan skrip ini yang melayaninya langsung "
                         "(tanpa Nginx di depannya)")
    args = ap.parse_args()

    Handler.serve_root = os.path.abspath(args.root)
    Handler.cache_seconds = max(0, args.cache)
    Handler.url_base = "/" + args.base.strip("/") if args.base.strip("/") else ""

    with Server((args.host, args.port), Handler) as httpd:
        where = "localhost" if args.host in ("127.0.0.1", "localhost") else args.host
        print(f"Informatics Explorer: http://{where}:{args.port}{Handler.url_base}/  (root: {Handler.serve_root})")
        httpd.serve_forever()
