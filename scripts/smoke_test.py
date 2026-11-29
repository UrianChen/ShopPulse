"""Check a running API, database and worker without creating demonstration jobs.

The worker check reads the administrator-only service status, so it signs in with the account in
SHOPPULSE_USERNAME / SHOPPULSE_PASSWORD; without them only readiness is checked.
"""

import argparse
import json
import os
import time
from http.cookiejar import CookieJar
from urllib.request import HTTPCookieProcessor, Request, build_opener


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:8080")
    args = parser.parse_args()
    origin = args.url.rstrip("/")
    base = origin + "/api/v1"
    opener = build_opener(HTTPCookieProcessor(CookieJar()))

    def call(path, body=None):
        request = Request(
            base + path,
            data=None if body is None else json.dumps(body).encode(),
            headers={"Origin": origin, "Content-Type": "application/json"},
        )
        with opener.open(request, timeout=15) as response:
            return json.load(response)["data"]

    assert call("/health/ready")["status"] == "ready"
    username, password = os.environ.get("SHOPPULSE_USERNAME"), os.environ.get("SHOPPULSE_PASSWORD")
    if not (username and password):
        print(
            "PASS: API and database ready. Set SHOPPULSE_USERNAME and SHOPPULSE_PASSWORD "
            "(an administrator) to also check the workspace and worker heartbeat."
        )
        return
    call("/auth/login", {"username": username, "password": password})
    assert call("/workspace")["name"]
    for _ in range(40):
        if any(worker["online"] for worker in call("/operations/status")["workers"]):
            print("PASS: API, database, sign-in, workspace and worker heartbeat")
            return
        time.sleep(1)
    raise SystemExit("No online worker detected within 40 seconds")


if __name__ == "__main__":
    main()
