#!/usr/bin/env python3
"""Measure the published NexQL extension in a clean VS Code on an invisible display.

  python3 bench-ext.py /path/to/ric-v.postgres-explorer.vsix RUNS > out.json

Needs VS Code (`code`), gamescope, and the sample database from mcp-setup.sql on
127.0.0.1:55432. Every run gets its own HOME, settings and extension folder:
your own VS Code is never touched.
"""
import json, os, shutil, signal, statistics, subprocess, sys, tempfile, time

VSIX, RUNS = os.path.abspath(sys.argv[1]), int(sys.argv[2])
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = tempfile.mkdtemp(prefix="extbench-")
SETTINGS = {
    "telemetry.telemetryLevel": "off", "update.mode": "none", "extensions.autoCheckUpdates": False,
    "extensions.autoUpdate": False, "workbench.startupEditor": "none", "security.workspace.trust.enabled": False,
    "workbench.enableExperiments": False, "chat.disableAIFeatures": True, "git.enabled": False,
    "postgresExplorer.updates.checkForNewRelease": False,
    "postgresExplorer.connections": [{"id": "bench", "name": "bench", "host": "127.0.0.1", "port": 55432,
                                      "username": "bench_reader", "database": "mcpbench", "environment": "development"}],
}


def base_env(home):
    e = {k: os.environ[k] for k in ("PATH", "LANG", "USER") if k in os.environ}
    run = home + "/run"
    os.makedirs(run, mode=0o700, exist_ok=True)
    e.update(HOME=home, XDG_RUNTIME_DIR=run, XDG_CONFIG_HOME=home + "/.config", XDG_DATA_HOME=home + "/.local/share")
    return e


def one(i):
    home, out = f"{ROOT}/{i}", f"{ROOT}/{i}.json"
    os.makedirs(home + "/data/User")
    json.dump(SETTINGS, open(home + "/data/User/settings.json", "w"))
    fd = os.open(home + "/.pgpass", os.O_CREAT | os.O_WRONLY, 0o600)
    os.write(fd, b"127.0.0.1:55432:*:bench_reader:bench\n"); os.close(fd)
    env = base_env(home)
    env.update(BENCH_OUT=out, BENCH_HOLD=os.environ.get("BENCH_HOLD", ""))
    p = subprocess.Popen(["gamescope", "--backend", "headless", "-W", "1600", "-H", "1000", "--",
                          "code", "--ozone-platform=x11", "--password-store=basic", "--skip-welcome", "--skip-release-notes",
                          "--disable-gpu", "--wait", "--new-window", f"--user-data-dir={home}/data", f"--extensions-dir={ROOT}/ext",
                          f"--extensionDevelopmentPath={HERE}/ext-runner", f"--extensionTestsPath={HERE}/ext-runner/run.js"],
                         env=env, stdout=open(home + "/log", "w"), stderr=subprocess.STDOUT, start_new_session=True)
    end = time.time() + 90
    while time.time() < end and not os.path.exists(out) and p.poll() is None:
        time.sleep(.2)
    time.sleep(float(os.environ.get("BENCH_HOLD") or 500) / 1000)
    try:
        os.killpg(p.pid, signal.SIGTERM); time.sleep(1); os.killpg(p.pid, signal.SIGKILL)
    except ProcessLookupError:
        pass
    if not os.path.exists(out):
        raise SystemExit("no result; see " + home + "/log")
    r = json.load(open(out))
    if r.get("error"):
        raise SystemExit(json.dumps(r, indent=1))
    return r


def summary(v):
    v = sorted(v)
    return {"median": round(statistics.median(v), 1), "min": round(v[0], 1), "max": round(v[-1], 1), "n": len(v)}


subprocess.run(["code", f"--user-data-dir={ROOT}/inst", f"--extensions-dir={ROOT}/ext", "--install-extension", VSIX],
               check=True, stdout=sys.stderr, env=base_env(ROOT + "/inst-home"))
runs = [one(i) for i in range(RUNS + 1)][1:]  # the first one warms the disk cache
json.dump(runs, open(ROOT + "/runs.json", "w"))
print("raw:", ROOT, json.dumps(runs[0].get("last_grid"))[:500], file=sys.stderr)
print(json.dumps({
    "version": runs[0]["version"],
    "vscode": subprocess.check_output(["code", "--version"], text=True, env=base_env(ROOT + "/inst-home")).split()[0],
    "vsix_bytes": os.path.getsize(VSIX),
    "active_before_use": any(r["active_before_use"] for r in runs),
    "activate_ms": summary([r["activate_ms"] for r in runs]),
    "memory_added_mb": summary([r["rss_after_activate_mb"] - r["rss_before_mb"] for r in runs]),
    "first_query_ms": summary([r["first_query_ms"] for r in runs]),
    "one_row_ms": summary([x for r in runs for x in r["one_row_ms"]]),
    "grid_page_ms": summary([x for r in runs for x in r["grid_page_ms"]]),
}, indent=1))
