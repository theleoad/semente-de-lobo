// Checks the real rules from index.html: node test.js
const fs = require('fs'), assert = require('assert'), path = require('path');
const code = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').match(/<script id="rules">([\s\S]*?)<\/script>/)[1];
const { makeMap, NEXT, DIST, jumps, nextSteps, score, fenceSpots, think, thinkFence, newPlayer, blocked } =
  new Function(code + ';return { makeMap, NEXT, DIST, jumps, nextSteps, score, fenceSpots, think, thinkFence, newPlayer, blocked };')();

// Neighbors: symmetric, six inside, and really the closest centers on the drawing
NEXT.forEach((list, c) => list.forEach(q => assert(NEXT[q].includes(c))));
const at = c => [c % 8 + (Math.floor(c / 8) % 2) / 2, Math.floor(c / 8) * Math.sqrt(3) / 2];
NEXT.forEach((list, c) => { for (let q = 0; q < 64; q++) assert.equal(list.includes(q), q !== c && Math.hypot(at(q)[0] - at(c)[0], at(q)[1] - at(c)[1]) < 1.01); });

for (let n = 1; n <= 9999; n++) {
  const m = makeMap(n), all = [...m.dens, ...m.road, ...m.burnt, ...m.fruit];
  assert.deepEqual([m.dens.length, m.road.size, m.burnt.size, m.fruit.size, new Set(all).size], [6, 6, 10, 12, 34], 'map ' + n);
}
assert.deepEqual(makeMap(7), makeMap(7));

// Scoring on a hand made map. Trail along the top row, then back on the second row. No jump: 3 points of saved tokens
const m = { dens: [0], road: new Set([3]), burnt: new Set([2]), fruit: new Set([1, 9]) }, trail = [0, 1, 2, 3, 11, 10, 9, 8];
const s = (...lands) => score(m, trail, lands.map(l => ({ eaten: 1, lands: l })));
assert.equal(s(2).total, 6);       // one plant plus burnt land
assert.equal(s(3).total, 3);       // road
assert.equal(s(6).total, 3);       // another tree
assert.equal(s(9).pending, 1);     // game ended first
assert.equal(s(4, 5).total, 6);    // grove of two
assert.equal(s(2, 4, 5).total, 11); // 2 touches 10: grove of three plus burnt
assert.equal(s(5, 5).total, 4);    // one plant per hexagon
// Jump tokens: 3 to start, a point for each one left, a point lost for each jump without one
[[[0, 1], 0], [[0, 2], 1], [[0, 2, 3, 5], 2], [[0, 2, 4, 6], 3], [[0, 2, 4, 6, 20], 4], [[0, 2, 4, 6, 20, 40], 5]].forEach(([t, n]) => {
  assert.equal(jumps(t), n);
  assert.equal(score(m, t, []).total, 3 - n);
});
assert.deepEqual(nextSteps(0, new Set([0])), NEXT[0]);
assert.deepEqual(nextSteps(0, new Set([0, 1, 8])), [2, 9, 16, 17]); // jump: the whole ring at two steps

// Nobody ever stops: always the highest dice, random or trap seeking wolves, fences on the way
for (let n = 1; n <= 20000; n++) {
  const p = newPlayer(n % 64), exits = c => NEXT[c].filter(q => !p.trail.includes(q) && !p.fence.has(q)).length;
  for (let round = 1; round <= 8; round++) {
    for (let step = 0; step < 6; step++) {
      const go = nextSteps(p.trail.at(-1), blocked(p));
      assert(go.length > 0, 'stuck');
      p.trail.push(n % 2 ? go[Math.floor(Math.random() * go.length)] : go.reduce((a, b) => exits(b) < exits(a) ? b : a));
    }
    if (round === 2 || round === 5) {
      const ok = fenceSpots(p), pairs = ok.flatMap(a => NEXT[a].filter(b => ok.includes(b)).map(b => [a, b]));
      if (pairs.length) pairs[Math.floor(Math.random() * pairs.length)].forEach(c => p.fence.add(c));
    }
  }
  assert.equal(new Set(p.trail).size, 49);
}

// The computer always plays by the rules
for (let n = 1; n <= 60; n++) {
  const map = makeMap(n), p = newPlayer(map.dens[n % 6]);
  for (let round = 1; round <= 8; round++) {
    const dice = [0, 0].map(() => 1 + Math.floor(Math.random() * 6)), before = p.trail.length, move = think(map, p, dice);
    Object.assign(p, move);
    assert(dice.includes(p.trail.length - before));
    assert.equal(new Set(p.trail).size, p.trail.length);
    for (let i = before; i < p.trail.length; i++) assert(nextSteps(p.trail[i - 1], new Set([...p.trail.slice(0, i), ...p.fence])).includes(p.trail[i]));
    p.trail.slice(before).forEach(c => assert(!p.fence.has(c)));
    if (round === 2 || round === 5) {
      const f = thinkFence(map, p), ok = fenceSpots(p);
      assert(f.length === 0 || (f.length === 2 && NEXT[f[0]].includes(f[1]) && f.every(c => ok.includes(c) && DIST[p.trail.at(-1)][c] > 1)));
      f.forEach(c => p.fence.add(c));
    }
  }
}
console.log('ok');
