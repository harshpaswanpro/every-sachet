"""python -m sachet : writes reports/, assets/ways.png and web/data.json"""

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import yaml

from .model import Luck, grains, sachet, spread, test

ROOT = Path(__file__).resolve().parents[2]


def main() -> None:
    c = yaml.safe_load((ROOT / "config.yml").read_text())
    table = {w: {m: test(c, w, m) for m in c["minutes"]} for w in c["ways"]}
    for w in c["ways"]:
        print(f"{c['ways'][w]['name']:26} {grains(c, w):7.1f} grains a sachet", {m: round(t["right"], 1) for m, t in table[w].items()})
    (ROOT / "reports/results.json").write_text(json.dumps(table, indent=1))
    (ROOT / "web/data.json").write_text(json.dumps({"config": c, "table": table, "grains": {w: grains(c, w) for w in c["ways"]}}))
    color = {"coarse": "#e23f52", "fine": "#e0a030", "premix": "#17877a"}
    fig, (a, b) = plt.subplots(1, 2, figsize=(10, 3.7))
    x = [1 + i * 0.5 for i in range(119)]
    for w in c["ways"]:
        a.plot(x, [100 * spread(c, w, m) for m in x], color=color[w], lw=2)
        a.text(60.8, 100 * spread(c, w, 60) + (4 if w == "fine" else -3 if w == "premix" else 0), c["ways"][w]["name"], color="#333", va="center", fontsize=9)
    a.set(ylim=(0, 150), xlim=(0, 60), xlabel="Minutes in the mixer")
    a.set_title("Spread of the dose, % (lower is better)", loc="left", fontsize=11)
    for i, w in enumerate(c["ways"]):
        r = Luck(8)
        b.scatter([100 * sachet(c, w, 60, r)["dose"] for _ in range(60)], [2 - i + 0.3 * (r.u() - 0.5) for _ in range(60)], s=13, color=color[w], alpha=0.75, lw=0)
    b.axvspan(85, 115, color="#17877a", alpha=0.12, lw=0)
    b.set_yticks([])
    b.set_xlabel("Vitamin in one sachet, % of the label")
    b.set_title("60 single sachets after an hour (simulated)", loc="left", fontsize=11)
    for q in (a, b):
        q.spines[["top", "right"]].set_visible(False)
    fig.tight_layout(w_pad=9)
    fig.savefig(ROOT / "assets/ways.png", dpi=130)


if __name__ == "__main__":
    main()
