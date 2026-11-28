"""Serve the local game at its GitHub Pages-style URL."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory


def main():
    project = Path(__file__).resolve().parents[1]
    address = ("127.0.0.1", 8765)
    with TemporaryDirectory(prefix="small-hours-preview-") as staging:
        mount = Path(staging) / "small-hours"
        mount.mkdir()
        for asset in project.iterdir():
            if asset.name == "assets" or asset.suffix in {".html", ".css", ".js"}:
                (mount / asset.name).symlink_to(asset, target_is_directory=asset.is_dir())

        handler = partial(SimpleHTTPRequestHandler, directory=staging)
        with ThreadingHTTPServer(address, handler) as server:
            print("Small Hours is running at http://127.0.0.1:8765/small-hours/", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass


if __name__ == "__main__":
    main()
