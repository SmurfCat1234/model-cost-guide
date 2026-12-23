"""Offline, synthetic parser cases. Never write into the site."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

parser = Path(__file__).with_name("boards.py").resolve()
with TemporaryDirectory() as temp:
    root = Path(temp)
    daily = "Total points (max 100) Avg cost per prompt Avg time per prompt"
    cells = ["1", "Example (Medium)", "85.4", "$0.10 7%", "01:42", "", "1 day ago Example CLI"]
    daily += "<tr>" + "".join(f"<td>{x}</td>" for x in cells) + "</tr>"
    (root / "daily").write_text(daily, encoding="utf8")
    row = dict(id=1, leaderboard_id=4, status="display",
               metadata=dict(model_display=dict(label="Example"), agent_display=dict(label="Agent"),
                             reasoning_effort="high"),
               metrics=dict(n_trials=10, successes=5, accuracy=50, accuracy_ci95_half_width=12,
                            total_cost_usd=25, avg_trial_duration_sec=600))
    (root / "terminal").write_text('Terminal-Bench 4.1 "rows":' +
                                   json.dumps([row, dict(row, status="hidden")]), encoding="utf8")
    aa = ('1 of 2 releases <li><p class="truncate text-sm font-medium">Example</p>'
          ' Open weights Intelligence 55 42\u201355 Cost / task $1 $1\u2013$5 Context 1M</li>')
    (root / "aa").write_text(aa, encoding="utf8")
    def run(day):
        return subprocess.run([sys.executable, parser, temp, day], cwd=temp).returncode
    assert run("2026-12-23") == 0
    dest = root / "boards-data.js"
    first = dest.read_text(encoding="utf8")
    data = json.loads(first.split(" = ", 1)[1].strip()[:-1])
    d, = data["daily"]["rows"]
    t, = data["terminal"]["rows"]
    a, = data["releases"]["rows"]
    assert (d["cost"], d["seconds"], d["effort"], d["agent"]) == (.1, 102, "Medium", "Example CLI")
    assert t["cost"] == 2.5 and t["margin"] == 12
    assert (a["low"], a["score"], a["cost"], a["upper"], a["openWeights"]) == (42,55,1,5,True)
    assert run("2026-12-24") == 0
    assert dest.read_text(encoding="utf8") == first
    (root / "aa").write_text(aa.replace("1 of", "2 of"),encoding="utf8")
    assert run("2026-12-24") != 0
    assert dest.read_text(encoding="utf8") == first
    print("Import, units, stable dates and partial snapshot rejection passed")
