// 运行 node tools/race.test.cjs。直接加载网页使用的同一份赛程逻辑，无需浏览器或第三方包。
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const code = readFileSync(join(__dirname, '../src/骑阵.js'), 'utf8');
const makeRace = runInNewContext(code + '\nmakeRace', { Math });
const run = (race, n, input = {}) => {
  for (let i = 0; i < n; i++) race.step(1 / 120, input);
};

// 控制相对位置，其余对手继续骑行，但在测试区外。
function pair(x = 1.38, s = .1) {
  const race = makeRace();
  race.start();
  for (const r of race.riders.slice(1)) {
    r.s = -20 - 8 * r.id;
    r.cool = r.look = 100;
  }
  const other = race.riders[1];
  Object.assign(other, { x, aim: x, s, pace: 18.3 });
  return { race, p: race.player, other };
}

for (const side of [-1, 1]) {
  const { race, other, p } = pair(1.38 * side);
  race.move(side);
  run(race, 8);
  assert.equal(other.balance, 3, '出手未到时不能扣稳鞍');
  run(race, 14);
  assert.equal(race.stats.hits, 1);
  assert.equal(other.balance, 2);
  assert.ok(race.stats.score > 0 && p.boost > 0);
}
// 起跑时左右两骑与玩家接近同速，按住同侧攻击能展示完整三连击。
for (const side of [-1, 1]) {
  const race = makeRace();
  race.start();
  run(race, 48);
  run(race, 155, { leftHit:side === -1, rightHit:side === 1 });
  assert.equal(race.stats.outs, 1);
  assert.equal(race.stats.hits, 3);
  assert.equal(race.stats.maxChain, 3);
}
for (const [x,s] of [[-1.41,0],[2.62,0],[1.22,3],[0,2.22],[0,-2.41]]) {
  const { race, other } = pair(x,s);
  race.move(1);
  run(race, 25);
  assert.equal(race.stats.hits, 0, '打错侧、距离太远或追尾都不算命中');
  assert.equal(other.balance, 3);
}
{
  const { race, other } = pair();
  race.move(1);
  run(race, 9);
  other.s += 4;
  run(race, 16);
  assert.equal(race.stats.misses, 1, '对手已经跑开');
  assert.equal(race.stats.score, 0);
}
{
  const { race, p, other } = pair();
  run(race, 25, { right: true, sprint: true });
  assert.equal(race.stats.checks, 1, '持续挤靠只计一次侧撞');
  assert.equal(other.balance, 1);
  assert.ok(p.boost > 0 && other.dx > 0);
}
for (const evade of [false,true]) {
  const { race, p, other } = pair();
  other.attack = { target:0, side:-1, t:0, prep:.14, total:.43, fired:false, count:0 };
  if (evade) race.guard();
  run(race, 30);
  assert.equal(p.balance, evade ? 3 : 2);
  assert.equal(race.stats.blocks, Number(evade));
}
{
  const { race, p, other } = pair();
  other.balance = 1;
  other.lastContact = race.time;
  race.move(1);
  run(race, 32);
  assert.ok(other.down > 0 && p.boost > 0);
  assert.equal(race.stats.outs, 1);
  run(race, 348);
  assert.equal(other.balance, 3);
  assert.equal(other.down, 0, '落马骑手可以重新参与比赛');
}
for (const jump of [false, true]) {
  const { race, p } = pair(3.3, -14);
  p.s = 116;
  p.x = 2.7;
  if (jump) race.jump();
  run(race, 65);
  assert.equal(race.posts[0].broken, !jump);
  assert.equal(p.balance, jump ? 3 : 2);
  assert.equal(race.stats.jumps, Number(jump));
}
{
  const { race, p, other } = pair();
  p.s = 1799.94;
  other.s = 1799.98;
  race.stats.score = 999999;
  run(race, 1);
  assert.ok(other.finish < p.finish, '同一步过线按实际穿线时刻排序');
  assert.equal(p.rank, 2, '总分不改变名次');
  const t = race.time;
  run(race, 120);
  assert.equal(race.time, t, '冲线后锁定结果');
}

for (const seed of [42,571,1100,1629]) {
  const race = makeRace(1800,seed);
  const p = race.player;
  assert.equal(race.riders.length, 7);
  run(race, 20);
  assert.equal(p.s, 0, '抢跑无效');
  race.start();
  for (let n = 0; n < 18000 && !race.finished; n++) {
    const g = race.gates[p.next];
    if (g && g.s-p.s < .43*p.speed) race.jump();
    const leftHit = !!race.nearby(p,-1), rightHit = !!race.nearby(p,1);
    race.step(1/120, { sprint:!leftHit && !rightHit, leftHit, rightHit });
    if (n%120 === 0) {
      for (const r of race.riders) {
        assert.ok(Number.isFinite(r.s) && Math.abs(r.x) <= 3.851 && r.speed >= 0);
        assert.ok(r.stamina >= 0 && r.stamina <= 100 && r.balance >= 0 && r.balance <= 3);
      }
      assert.equal(new Set(race.riders.map(r=>r.rank)).size, 7);
    }
    race.events.length = 0;
  }
  assert.ok(race.finished && p.s >= 1800 && race.stats.hits > 0);
  assert.equal(p.rank, 1+race.riders.filter(r=>r.finish !== null && r.finish < p.finish).length);
}
console.log('通过：双侧出手、距离、追尾、落空、侧撞、闪避、落马回鞍、跃障、冲线排序及四场完整比赛。');
