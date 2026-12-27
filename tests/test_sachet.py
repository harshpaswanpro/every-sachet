import json
import math
import subprocess
from pathlib import Path

import pytest
import yaml

from sachet.model import Luck, grains, sachet, spread, test as run

ROOT = Path(__file__).resolve().parents[1]
C = yaml.safe_load((ROOT / "config.yml").read_text())


def test_only_a_few_coarse_grains_make_a_dose():
    # one grain of 100 micrometres weighs 0.68 micrograms
    assert grains(C, "coarse") == pytest.approx(2.5 / 0.6807, rel=0.001)


def test_five_times_finer_means_125_times_more_grains():
    assert grains(C, "fine") / grains(C, "coarse") == pytest.approx(125)


def test_counting_grains_gives_the_known_limit():
    r = Luck(4)
    k = [r.count(9.0) for _ in range(20000)]
    mean = sum(k) / len(k)
    assert mean == pytest.approx(9, rel=0.02)
    assert math.sqrt(sum((x - mean) ** 2 for x in k) / len(k)) == pytest.approx(3, rel=0.03)


def test_more_time_does_not_help_coarse_grains():
    assert spread(C, "coarse", 60) == pytest.approx(spread(C, "coarse", 20), rel=0.01)
    assert run(C, "coarse", 60, n=5000)["right"] < 25


def test_short_mixing_is_bad_for_every_way():
    assert all(run(C, w, 5, n=5000)["right"] < 20 for w in C["ways"])


def test_a_carrier_makes_almost_every_sachet_right():
    assert run(C, "premix", 20, n=5000)["right"] > 99


def test_the_average_looks_perfect_every_time():
    assert all(run(C, w, 60)["mean"] == pytest.approx(100, abs=1) for w in C["ways"])


def test_web_page_fills_the_same_sachets():
    q = [(w, m, s) for w in C["ways"] for m in C["minutes"] for s in (1, 7)]
    js = "import{sachet,Luck}from'./web/model.js';const{c,q}=JSON.parse(process.argv[1]);console.log(JSON.stringify(q.map(([w,m,s])=>{const r=new Luck(s);return Array.from({length:20},()=>sachet(c,w,m,r))})))"
    got = json.loads(subprocess.run(["node", "--input-type=module", "-e", js, json.dumps({"c": C, "q": q})], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    for (w, m, s), row in zip(q, got):
        r = Luck(s)
        for x in row:
            assert x == pytest.approx(sachet(C, w, m, r))
