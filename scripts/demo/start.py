#!/usr/bin/env python3
"""Start NexQL Desktop on an invisible display with its own HOME. Prints the display and window, then waits.

  python3 start.py /path/to/nexql-desktop /path/to/demo-folder [width height]   (window size, default 1440 900)
"""
import json, os, signal, subprocess, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[3] / "desktop" / "bench"))
import bench
binary, root = sys.argv[1], Path(sys.argv[2])
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1440, 900)
bench.DISPLAY_W, bench.DISPLAY_H = W + 160, H + 100
d = bench.start_display(root)
home = root / "home"
env = {"PATH": f"{root}/bin:/usr/bin:/bin", "LANG": "C.UTF-8", "DISPLAY": d.display, "HOME": str(home), "XDG_RUNTIME_DIR": str(root / "run"),
       "XDG_CONFIG_HOME": f"{home}/.config", "XDG_DATA_HOME": f"{home}/.local/share", "NEXQL_MCP_BIN": f"{root}/bin/nexql-mcp"}
app = subprocess.Popen([binary], env=env, stdout=open(root / "app.log", "w"), stderr=subprocess.STDOUT, start_new_session=True, cwd=home)
time.sleep(4)
wins = bench.visible_windows(bench.xdotool_env(d.display))
subprocess.run(["xdotool", "windowsize", wins[0]["id"], str(W), str(H)], env=bench.xdotool_env(d.display))
json.dump({"display": d.display, "windows": wins, "app": app.pid}, open(root / "state.json", "w"))
print(open(root / "state.json").read(), flush=True)
def stop(*_):
    bench.stop_group(app); bench.close_display(d); sys.exit(0)
signal.signal(signal.SIGTERM, stop)
while app.poll() is None: time.sleep(1)
stop()
