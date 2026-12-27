import { play } from './case.js'
import { lab } from './scene.js'
import { Luck, sachet } from './model.js'
import D from './data.json'
const C = D.config, T = D.table, G = D.grains, W = Object.keys(C.ways), n0 = x => Math.round(x), wait = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : ms))
const ten = (w, m, s) => { const r = new Luck(s); return Array.from({ length: 10 }, () => sachet(C, w, m, r)) }, fine = t => t.filter(q => Math.abs(q.dose - 1) <= C.limit).length
const HINT = { coarse: 'One sachet needs about four of these grains', fine: 'About 460 tiny grains in one sachet', premix: 'About 2,100 weak grains in one sachet' }
play({
  repo: 'every-sachet', world: lab, look: { exposure: .86, bloom: .1, threshold: 1.3, vignette: .2 }, env: .7, bakeAt: [0, 5, 4], first: { way: 'coarse', min: 60, tubes: ten('coarse', 60, 8), spin: 0, mixed: 1, now: true }, replay: 'Mix a batch',
  views: { intro: t => t ? [[-2.6, 6.2, 17.5], [-2.7, -1.0, 0], 50] : [[-8.2, 5.2, 15.5], [-6.6, 2.7, 0], 44], play: t => t ? [[0, 14, 31], [0, -6.6, 0], 50] : [[.2, 6.2, 17.4], [.2, .9, 0], 44], story: t => t ? [[0, 6.4, 20], [-.4, -2.4, 0], 50] : [[1.4, 5.2, 17], [3.7, 2.2, 0], 44] },
  game(api) {
    let way = 'coarse', min = 20, tries = 0, me = 0; const ok = []
    const pick = on => {
      const e = api.html(`<div class="gr"><small>The vitamin</small><div>${W.map(w => `<button class="ch" data-w="${w}" aria-pressed="${w === way}" ${on ? '' : 'disabled'}>${C.ways[w].name}</button>`).join('')}</div></div><div class="gr sm"><small>Minutes in the mixer</small><div>${C.minutes.map(m => `<button class="ch" data-m="${m}" aria-pressed="${m === min}" ${on ? '' : 'disabled'}>${m}</button>`).join('')}</div></div>`)
      e.querySelectorAll('.ch').forEach(b => b.onclick = () => { if (b.dataset.w) { way = b.dataset.w; api.set({ way, tubes: null, min: 0 }); api.say(C.ways[way].name, `${HINT[way]}. Choose the minutes and start the mixer.`) } else min = +b.dataset.m; api.snd.tone([420], 'triangle', .08, .07, .15); pick(true) })
    }
    const ask = first => { api.dots(3, tries, ok); pick(true); if (first) { api.set({ way, tubes: null, min: 0, spin: 0, mixed: 0 }); api.say('Give ten people the same dose', 'The red grains are the vitamin. Each sachet needs 2.5 micrograms, which is almost nothing. You have three batches.') } api.acts([['Start the mixer', mix, 'go']], false) }
    const mix = async () => {
      const run = ++me, live = () => run === me && api.mode === 'play', t = ten(way, min, 8 + 5 * tries); pick(false); api.acts([], false); api.set({ way, tubes: null, spin: 1, min: 0 }); api.say('Mixing', 'Powder rises with the drum, slides down and mixes on the way.')
      for (let i = 1; i <= 12; i++) { await wait(min === 5 ? 130 : min === 20 ? 210 : 290); if (!live()) return; api.set({ min: n0(min * i / 12) }) }
      api.set({ spin: 0, tubes: t, mixed: min > 5 ? 1 : 0 }); api.say('Filling ten sachets', 'You see what is in each one.'); await wait(1900); if (!live()) return
      const f = fine(t), good = f >= 9; tries++; ok.push(good); api.dots(3, tries - 1, ok); api.snd[good ? 'good' : 'bad']()
      const why = good ? way === 'premix' ? 'The vitamin was first mixed on a carrier, so every grain holds only a little and every sachet gets thousands of them.' : 'Small grains, many of them. One more or one less does not matter now.' : min === 5 ? 'Five minutes is not enough. The vitamin is still in clouds.' : way === 'coarse' ? 'A sachet needs about four grains, and pure luck gives it one or seven. No mixer can change that.' : 'Close. Tiny grains slip between the big ones on the way to the sachet.'
      api.say(`${f} of ten ${f === 1 ? 'is' : 'are'} right`, `${why} ${good ? '' : tries < 3 ? 'Change one thing and try again.' : ''}`)
      if (good || tries === 3) api.acts([['One last question', quiz, 'go']]); else { pick(true); api.acts([['Start the mixer', mix, 'go']], false) }
    }
    const Q = [['kilo', 'Test one kilo of powder', 'One big sample, one number'], ['ten', 'Test ten single sachets', 'Ten small samples'], ['long', 'Mix for an hour, no test', 'More time must be better']]
    const quiz = () => { me++; api.dots(0, 0, []); api.set({ way: 'coarse', tubes: ten('coarse', 60, 8), min: 60, spin: 0, mixed: 1 }); const e = api.html(Q.map(q => `<button class="ch big" data-q="${q[0]}"><b>${q[1]}</b><span>${q[2]}</span></button>`).join('')); api.say('How do you catch a bad batch?', 'This one was mixed for an hour with the vitamin as it comes. Which check would show the problem?'); api.acts([], false); e.querySelectorAll('.ch').forEach(b => b.onclick = () => end(b.dataset.q)) }
    const end = k => { const good = k === 'ten'; api.html(Q.map(q => `<div class="ch big ${q[0] === 'ten' ? 'yes' : ''} ${q[0] === k ? 'me' : ''}"><b>${q[1]}</b><span>${q[0] === 'kilo' ? `Shows ${n0(T.coarse[60].mean)}%. All good?` : q[0] === 'ten' ? `Shows ${fine(ten('coarse', 60, 8))} of ten right` : `Still ${n0(T.coarse[60].right)} of 100 right`}</span></div>`).join('')); api.snd[good ? 'good' : 'bad'](); api.say(good ? 'Yes. Test what people open' : k === 'kilo' ? 'The kilo says everything is perfect' : 'An hour changes nothing here', good ? 'The average of a big sample is right in every batch. Only single sachets show that one has no vitamin and the next has double.' : k === 'kilo' ? 'And the average is right. But nobody eats a kilo. Test the amount that one person opens.' : 'After 20 minutes the powder is as mixed as it can be. The grains are simply too few.'); api.acts([['See the answer', api.story, 'go'], ['Play again', api.again]]) }
    ask(true)
  },
  steps: [
    ['Four grains', 'of vitamin make one daily dose', 'A dose of 2.5 micrograms is about four grains of 0.1 mm. By luck a sachet gets one, or seven.', { way: 'coarse', min: 20, tubes: ten('coarse', 20, 8), spin: 0, mixed: 1 }],
    [`${n0(T.coarse[60].right)} of 100`, 'sachets are right after an hour of mixing', `After 20 minutes it was the same number. When grains are too few, more time cannot help.`, { way: 'coarse', min: 60, tubes: ten('coarse', 60, 8), spin: 0, mixed: 1 }],
    [`${n0(T.fine[20].right)} of 100`, 'when the vitamin is ground five times finer', 'That gives 125 times more grains. But very fine powder makes dust, and it moves apart again when it flows.', { way: 'fine', min: 20, tubes: ten('fine', 20, 3), spin: 0, mixed: 1 }],
    ['Nearly all', 'when it goes on a carrier first', 'Mix a little vitamin into a lot of harmless powder, and use those grains. Each one is weak, so a sachet needs 2,100 of them.', { way: 'premix', min: 20, tubes: ten('premix', 20, 3), spin: 0, mixed: 1 }],
    ['100%', 'is what a big sample shows, every time', 'Even the worst batch has a perfect average. So the test should use single sachets. All numbers here are simulated, and real powders also stick and clump.', { way: 'coarse', min: 60, tubes: ten('coarse', 60, 8), spin: 0, mixed: 1 }]]
})
