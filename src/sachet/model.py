"""How evenly does a very small dose of vitamin spread over the sachets?"""

import math

MASK = 0xFFFFFFFF


class Luck:
    """The same small random generator as in web/model.js."""

    def __init__(self, seed):
        self.s = seed * 2654435761 & MASK

    def u(self):
        self.s = self.s + 0x6D2B79F5 & MASK
        t = self.s
        t = (t ^ t >> 15) * (t | 1) & MASK
        t = (t ^ t + ((t ^ t >> 7) * (t | 61) & MASK)) & MASK
        return ((t ^ t >> 14) & MASK) / 4294967296

    def n(self):
        return math.sqrt(-2 * math.log(1 - self.u())) * math.cos(2 * math.pi * self.u())

    def count(self, mean):
        """Poisson: how many grains land in one sachet."""
        if mean > 60:
            return max(0, math.floor(mean + math.sqrt(mean) * self.n() + 0.5))
        k, p, stop = 0, self.u(), math.exp(-mean)
        while p > stop:
            k += 1
            p *= self.u()
        return k


def grains(c, way):
    """Mean number of vitamin grains in one sachet."""
    w = c["ways"][way]
    one = c["density"] * math.pi / 6 * w["grain"] ** 3 * 1e-6    # micrograms in one grain
    return c["dose"] / (one * w["share"])


def extra(c, way, minutes):
    """Spread that comes from too little mixing, and from grains that move apart again."""
    left = c["start"] * math.exp(-minutes / c["tau"])
    apart = c["sift"] * abs(math.log(c["ways"][way]["grain"] / c["main"]))
    return math.sqrt(left**2 + apart**2)


def spread(c, way, minutes):
    """Relative standard deviation of the dose. The first part is the limit that no mixer can beat."""
    return math.sqrt(1 / grains(c, way) + extra(c, way, minutes) ** 2)


def sachet(c, way, minutes, r):
    """One sachet: the number of grains, and the dose as a share of what the label says."""
    mean, e = grains(c, way), extra(c, way, minutes)
    k = r.count(mean * math.exp(e * r.n() - e * e / 2))
    return {"grains": k, "dose": k / mean}


def test(c, way, minutes, seed=1, n=None):
    r = Luck(seed)
    d = [sachet(c, way, minutes, r)["dose"] for _ in range(n or c["sachets"])]
    return {"right": 100 * sum(abs(x - 1) <= c["limit"] for x in d) / len(d), "empty": 100 * sum(x == 0 for x in d) / len(d), "mean": 100 * sum(d) / len(d)}
