import test from 'node:test';
import assert from 'node:assert/strict';
import { clock, driverCopy, LAST_MINUTE, nextTurn, organizerCopy, pickupNews, PLANS, rideAt, riderCopy, TURNS } from '../src/ride/model.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 0.001, `${a} should be ${b}`);

test('the ride starts with the approved numbers', () => {
  const r = rideAt(0);
  near(r.riderLeft, 2.4);
  near(r.vanLeft, 4.1);
  assert.equal(r.riderMinutesLeft, 14);
  assert.equal(r.vanMinutesLeft, 9);
  assert.equal(clock(r.pickupMinute, true), '11:34 AM');
});

test('at Cobb Lane the van arrives first and waits five minutes', () => {
  assert.equal(rideAt(8).vanThere, false);
  assert.equal(rideAt(9).vanThere, true);
  assert.equal(rideAt(13).pickedUp, false);
  assert.equal(rideAt(14).pickedUp, true);
});

test('at Quarry Gate Mira arrives first and waits ten minutes', () => {
  const r = rideAt(0, 'gate');
  near(r.riderLeft, 0.8);
  near(r.vanLeft, 6);
  assert.equal(rideAt(5, 'gate').riderThere, true);
  assert.equal(rideAt(14, 'gate').pickedUp, false);
  assert.equal(rideAt(15, 'gate').pickedUp, true);
});

test('the gate is only offered while it is still ahead', () => {
  assert.equal(rideAt(4).gateAhead, true);
  assert.equal(rideAt(5).gateAhead, false);
});

test('turns end where the route ends, and count down', () => {
  for (const [id, plan] of Object.entries(PLANS)) near(TURNS[id].at(-1).at, plan.vanMiles);
  assert.equal(nextTurn(rideAt(0)).text, 'Turn left on Mill Road');
  assert.equal(nextTurn(rideAt(9)), null);
  assert.equal(nextTurn(rideAt(15, 'gate')), null);
});

test('no minute shows a broken number, a zero countdown or lunch after noon', () => {
  for (const id of Object.keys(PLANS)) {
    for (let m = 0; m <= LAST_MINUTE; m++) {
      const r = rideAt(m, id);
      const words = JSON.stringify([organizerCopy(r), riderCopy(r), driverCopy(r)]);
      assert.doesNotMatch(words, /NaN|undefined|null|-\d|"0\.0"|\b0 minutes|\b1 minutes/, `${id} at minute ${m}: ${words}`);
      assert.ok(r.pickupMinute + r.lunchMinutes <= 40);
    }
  }
});

test('the pickup is announced once, with nothing said before it', () => {
  for (const [plan, minute] of [['cobb', 14], ['gate', 15]]) {
    const news = Array.from({ length: LAST_MINUTE + 1 }, (_, m) => pickupNews(rideAt(m, plan)));
    assert.ok(news.slice(0, minute).every((text) => text === ''));
    assert.equal(new Set(news.slice(minute)).size, 1);
    assert.match(news[minute], /^Tara picked up Mira at /);
  }
});
