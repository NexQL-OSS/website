#!/usr/bin/env python3
"""Measure a released nexql-mcp binary over stdio, the way an AI app uses it.

  psql -c 'CREATE DATABASE mcpbench'; psql -d mcpbench -f mcp-setup.sql
  python3 bench-mcp.py /path/to/nexql-mcp postgres://bench_reader:bench@127.0.0.1:55432/mcpbench > out.json

Uses throwaway HOME and index folders, so your own profiles are never read.
"""
import json, os, statistics, subprocess, sys, tempfile, time

BIN, URL = sys.argv[1], sys.argv[2]
CALLS = 100
ROOT = tempfile.mkdtemp(prefix="mcpbench-")


def env(index):
    e = {k: os.environ[k] for k in ("PATH", "LANG") if k in os.environ}
    e.update(HOME=ROOT, XDG_CONFIG_HOME=ROOT + "/c", XDG_DATA_HOME=ROOT + "/d", DATABASE_URL=URL,
             NEXQL_MCP_INDEX_DIR=index, NEXQL_MCP_NO_UPDATE_CHECK="1", NEXQL_MCP_LOG=ROOT + "/log")
    return e


class Server:
    def __init__(self, index):
        self.n = 0
        self.t0 = time.perf_counter()
        self.p = subprocess.Popen([BIN], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  stderr=subprocess.DEVNULL, env=env(index), bufsize=0)
        self.out = os.fdopen(os.dup(self.p.stdout.fileno()), "rb")

    def send(self, m):
        self.p.stdin.write((json.dumps({"jsonrpc": "2.0", **m}) + "\n").encode())

    def ask(self, method, params=None):
        self.n += 1
        self.send({"id": self.n, "method": method, "params": params or {}})
        while True:
            line = self.out.readline()
            if not line:
                raise SystemExit("server closed")
            m = json.loads(line)
            if m.get("id") == self.n and "method" not in m:
                if "error" in m:
                    raise SystemExit(f"{method}: {m['error']}")
                return m["result"], len(line)

    def hello(self):
        self.ask("initialize", {"protocolVersion": "2025-06-18", "capabilities": {},
                                "clientInfo": {"name": "bench", "version": "1"}})
        self.send({"method": "notifications/initialized"})

    def call(self, name, args):
        r, size = self.ask("tools/call", {"name": name, "arguments": args})
        if r.get("isError"):
            raise SystemExit(f"{name}: {r['content'][0]['text'][:400]}")
        return r["content"][0]["text"], size

    def rss(self):
        for l in open(f"/proc/{self.p.pid}/status"):
            if l.startswith("VmRSS"):
                return int(l.split()[1]) / 1024

    def close(self):
        self.p.stdin.close()
        self.p.wait(10)


def ms(t):
    return (time.perf_counter() - t) * 1000


def summary(v):
    v = sorted(v)
    return {"median": round(statistics.median(v), 2), "p95": round(v[int(len(v) * .95) - 1], 2),
            "min": round(v[0], 2), "max": round(v[-1], 2), "n": len(v)}


out = {"version": subprocess.check_output([BIN, "--version"], text=True, env=env(ROOT + "/x")).strip(),
       "binary_bytes": os.path.getsize(BIN)}

# 1. process start
v = []
for _ in range(31):
    t = time.perf_counter()
    subprocess.run([BIN, "--version"], stdout=subprocess.DEVNULL, env=env(ROOT + "/x"))
    v.append(ms(t))
out["version_ms"] = summary(v[1:])

# 2. schema index build from nothing
v = []
for i in range(5):
    t = time.perf_counter()
    subprocess.run([BIN, "index", "build"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                   env=env(f"{ROOT}/idx{i}"))
    v.append(ms(t))
out["index_build_ms"] = summary(v)
IDX = ROOT + "/idx0"
out["index_bytes"] = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(IDX) for f in fs)

# 3. start -> tool list -> first answer from the database, index already there
ready, first = [], []
for i in range(11):
    s = Server(IDX)
    s.hello()
    tools, size = s.ask("tools/list")
    ready.append(ms(s.t0))
    s.call("run_select", {"sql": "SELECT 1 AS one"})
    first.append(ms(s.t0))
    s.close()
out["ready_ms"], out["first_answer_ms"] = summary(ready[1:]), summary(first[1:])
out["tools_listed"], out["tools_list_bytes"] = len(tools["tools"]), size

# 4. idle memory, and 5. tool calls one after another
s = Server(IDX)
s.hello()
s.ask("tools/list")
s.call("run_select", {"sql": "SELECT 1 AS one"})
time.sleep(5)
out["idle_rss_mb"] = round(s.rss(), 1)
cpu = lambda: sum(map(int, open(f"/proc/{s.p.pid}/stat").read().rsplit(")", 1)[1].split()[11:13])) / os.sysconf("SC_CLK_TCK")
c = cpu(); time.sleep(10); out["idle_cpu_pct"] = round((cpu() - c) * 10, 2)
CASES = [
    ("inspect_or_search", "Find a table by name", {"query": "customer orders"}),
    ("describe_object", "Describe one table", {"table": "shop.orders"}),
    ("get_join_path", "Work out a join", {"from": "shop.orders", "to": "shop.customers"}),
    ("run_select", "Read one row by key", {"sql": "SELECT id, status, total FROM shop.orders WHERE id = {i}"}),
    ("run_select", "Read 50 rows, two columns masked", {"sql": "SELECT * FROM shop.customers WHERE id > {i} ORDER BY id LIMIT 50"}),
    ("explain_query", "Explain a query", {"sql": "SELECT * FROM shop.orders WHERE customer_id = {i}"}),
    ("table_stats", "Size and activity of one table", {"table": "shop.orders"}),
]
out["calls"] = []
for name, label, args in CASES:
    v, text = [], ""
    for i in range(CALLS + 5):
        a = {k: x.replace("{i}", str(1000 + i)) if isinstance(x, str) else x for k, x in args.items()}
        t = time.perf_counter()
        text, size = s.call(name, a)
        v.append(ms(t))
    print(name, text[:300].replace("\n", " "), file=sys.stderr)
    out["calls"].append({"tool": name, "label": label, **summary(v[5:]), "reply_bytes": size, "redacted": text.count("<redacted>")})
out["rss_after_calls_mb"] = round(s.rss(), 1)
s.close()
print(json.dumps(out, indent=1))
