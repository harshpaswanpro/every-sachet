# Every sachet

> **Does every sachet of a vitamin powder get the same dose?** Not if the dose is four grains. After an hour of mixing only 19 of 100 sachets were right. With the vitamin mixed on a carrier first, 20 minutes were enough for nearly all of them.

Some vitamins are needed in millionths of a gram. A dose of 2.5 micrograms is about four grains of 0.1 mm, hidden in a spoon of powder. By luck one sachet gets one grain and the next gets seven, and no mixer can change that.

**[Mix a batch](https://harshpaswanpro.github.io/every-sachet/)**

[![A powder lab with a round glass drum and ten glass tubes, each with a different number of red vitamin grains](assets/lab.jpg)](https://harshpaswanpro.github.io/every-sachet/)

**You have three batches.** Choose how the vitamin goes in and how long you mix. Watch the powder tumble, then look into ten sachets.

## Why I made it

I read that [an Indian nutrition brand puts more than 63 nutrients, vitamin B12 among them, into one daily sachet](https://supplysix.com/products/supply6-360). As a chemical engineering student I wanted to know how you spread so little so evenly. I do not know how any real company makes its powder, and nothing here says that a real product has this problem.

## What it found

20,000 simulated sachets for each case. A sachet is right when it has 85 to 115% of the dose.

![Spread of the dose over mixing time for three ways, and 60 single sachets for each](assets/ways.png)

| The vitamin goes in | Grains in one sachet | Right after 5 minutes | After 20 | After 60 |
|---|---|---|---|---|
| As it comes, 0.1 mm grains | 4 | 9% | 19% | 19% |
| Ground five times finer | 459 | 13% | 94% | 95% |
| **On a carrier first** (1 part in 1,000) | 2,125 | 13% | **over 99%** | **over 99%** |

- **More time stops helping.** After about 20 minutes the powder is as mixed as it can be. Then only the number of grains counts.
- **Finer grains help a lot**, because five times finer means 125 times more of them. But very fine powder makes dust and moves apart again when it flows.
- **The average hides everything.** In the worst batch the average of a big sample is still 100%. Only a test of single sachets shows the problem.

## How it works

- With n grains in a sachet, the usual spread is 1 divided by the root of n. This is the known limit for random mixtures. `src/sachet/model.py` counts the grains and adds what is left from too little mixing.
- Each simulated sachet draws a random number of grains.
- `web/` runs the same model in the browser. A test checks that it matches Python. In the 3D drum each of 1,700 grains rises with the wall and slides down the surface. That part is only for the eye, the dose comes from the model.

```
pip install -e ".[dev]"
python -m sachet      # writes reports/, assets/ways.png and web/data.json
pytest -q
npm install && npm run build
```

## Limits

The grain count is simple physics. The mixing speed (`tau`) and the way fine grains move apart (`sift`) are my guesses. Real powders also stick, clump and carry charge. The first real step would be ten sachets from the start, middle and end of one batch, each tested alone. This is about making powder and no advice on what to take.

A practice project by Harsh Paswan. Not connected to any company.

**[See all my projects](https://harshpaswanpro.github.io/)** in one room.
