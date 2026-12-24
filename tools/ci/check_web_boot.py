#!/usr/bin/env python3
"""Opens the web export in headless Chrome and waits for the boot marker.

Usage: check_web_boot.py EXPORT_DIR MARKER [--timeout SECONDS]

A web export can be complete on disk and still fail in a browser, so this
serves EXPORT_DIR on a local port and reads the page's console output.
Exit 0 when a console line contains MARKER, 1 otherwise. Standard library only.
Set CHROME to choose the browser executable.
"""

import argparse
import functools
import http.server
import os
import queue
import shutil
import subprocess
import sys
import tempfile
import threading
import time

BROWSERS = ("google-chrome", "chromium", "chromium-browser", "/opt/pw-browsers/chromium")
# Keeps reading this long after the marker, to catch errors just after startup.
SETTLE_SECONDS = 2
FAILURES = ("SCRIPT ERROR", "Uncaught", "Failed to load resource")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    """Static file handler without per-request logging."""

    def log_message(self, *_args):
        pass


def find_browser():
    """Returns the path of the first available browser, or None."""
    for name in (os.environ.get("CHROME"), *BROWSERS):
        path = shutil.which(name) if name else None
        if path:
            return path
    return None


def read_lines(stream, lines):
    """Moves browser output into a queue, so the main loop can time out."""
    for line in stream:
        lines.put(line.rstrip())
    lines.put(None)


def wait_for_marker(process, marker, timeout):
    """Returns (found, problems) from the browser's console output."""
    lines = queue.Queue()
    threading.Thread(target=read_lines, args=(process.stdout, lines), daemon=True).start()
    found = False
    problems = []
    deadline = time.monotonic() + timeout
    while (remaining := deadline - time.monotonic()) > 0:
        try:
            line = lines.get(timeout=remaining)
        except queue.Empty:
            break
        if line is None:
            print("The browser closed early.")
            break
        if "CONSOLE" not in line:
            continue
        print(line)
        if any(text in line for text in FAILURES) and "favicon" not in line:
            problems.append(line)
        if marker in line and not found:
            found = True
            deadline = time.monotonic() + SETTLE_SECONDS
    return found, problems


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("export_dir")
    parser.add_argument("marker")
    parser.add_argument("--timeout", type=float, default=90)
    args = parser.parse_args()

    browser = find_browser()
    if browser is None:
        print("No Chrome or Chromium found. Set CHROME to its path.", file=sys.stderr)
        return 1

    handler = functools.partial(QuietHandler, directory=args.export_dir)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/index.html"
    print(f"Opening {url} in {browser}")

    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        process = subprocess.Popen(
            [
                browser, "--headless=new", "--no-sandbox", "--no-first-run",
                "--disable-dev-shm-usage", "--use-angle=swiftshader",
                "--enable-unsafe-swiftshader", "--enable-logging=stderr", "--v=0",
                f"--user-data-dir={profile}", url,
            ],
            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace",
        )
        try:
            found, problems = wait_for_marker(process, args.marker, args.timeout)
        finally:
            process.terminate()
            try:
                process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                process.kill()
            server.shutdown()

    if not found:
        print(f"'{args.marker}' did not appear within {args.timeout:.0f} s.", file=sys.stderr)
    for problem in problems:
        print(f"Browser error: {problem}", file=sys.stderr)
    return 0 if found and not problems else 1


if __name__ == "__main__":
    sys.exit(main())
