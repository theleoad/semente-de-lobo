// Do two players who think alike draw the same path? node sim.js [games]
const fs = require('fs'), path = require('path'), { fork } = require('child_process');
const G = +process.argv[2] || 80, setups = [
  ['hexagons, same den', 0, 0], ['hexagons, own den', 1, 0], ['hexagons, own den, 1 fence hex', 1, 1],
  ['hexagons, own den, 2 fence hexes', 1, 2], ['hexagons, same den, 2 fence hexes', 0, 2],
  ['by chance: own den, different dice', 1, 0, 1], ['by chance: same den, different dice', 0, 0, 1]];
if (!process.send) { setups.forEach((_, i) => fork(__filename, [G, i])); return; }
const load = names => new Function(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').match(/<script id="rules">([\s\S]*?)<\/script>/)[1] + `;return {${names}}`)();
const R = load('makeMap,DIST,rng,newPlayer,think,thinkFence,score,ROUNDS,FENCE_AFTER');
const [name, own, size, ownDice] = setups[+process.argv[3]];
let same = 0, all = 0, scores = [], early = 0, jumps = 0, jumped = 0, withJump = 0, twin = 0, gap = 0;
for (let g = 1; g <= G; g++) {
  const map = R.makeMap(g), r = R.rng(g + 70000), d = () => 1 + Math.floor(r() * 6);
  const ps = [0, 1].map(i => R.newPlayer(map.dens[own ? i : 0]));
  for (let round = 1; round <= R.ROUNDS; round++) {
    const dice = [d(), d()];
    for (const p of ps) Object.assign(p, R.think(map, p, ownDice ? [d(), d()] : dice, r));
    if (size && R.FENCE_AFTER.includes(round)) for (const p of ps) R.thinkFence(map, p, r).slice(0, size).forEach(c => p.fence.add(c));
  }
  early += ps[0].trail.slice(1, 9).filter(c => ps[1].trail.slice(1, 9).includes(c)).length / 8;
  const edges = ps.map(p => new Set(p.trail.slice(1).map((c, i) => [c, p.trail[i]].sort((a, b) => a - b).join())));
  const shared = [...edges[0]].filter(e => edges[1].has(e)).length;
  same += shared; all += edges[0].size; if (shared > edges[0].size / 2) twin++;
  const s = ps.map(p => R.score(map, p.trail, p.seeds).total);
  scores.push(...s); gap += Math.abs(s[0] - s[1]); for (const p of ps) { const j = p.trail.slice(1).filter((c, i) => R.DIST[c][p.trail[i]] > 1).length; jumps += j; if (j) { jumped++; withJump += R.score(map, p.trail, p.seeds).total; } }
}
scores.sort((a, b) => a - b);
console.log(name.padEnd(36), 'shared path', (100 * same / all).toFixed(0) + '%', 'first 8 steps', (100 * early / G).toFixed(0) + '%', '| mostly the same', (100 * twin / G).toFixed(0) + '%',
  '| score mean', (scores.reduce((a, b) => a + b) / scores.length).toFixed(1), 'p10/p90/max', scores[G / 5 | 0], scores[G * 1.8 | 0], scores.at(-1),
  '| gap', (gap / G).toFixed(1), '| games with a jump', (50 * jumped / G).toFixed(0) + '%', 'jumps', (jumps / G / 2).toFixed(2), 'score with jump', (withJump / jumped).toFixed(1));
process.exit();
