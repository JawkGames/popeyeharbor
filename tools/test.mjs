import assert from 'node:assert/strict';
import { Run } from '../js/run.js';
import { schedule, waves } from '../js/waves.js';
import { LANGUAGES } from '../js/languages.js';
import { select, t } from '../js/i18n.js';
assert.equal(LANGUAGES.length, 16);
for (const l of LANGUAGES) {
  select(l.code);
  assert(Object.values(t).every(Boolean), l.code);
}
assert.equal(waves.length, 30);
for (let n = 1; n <= 40; n++) {
  const r = new Run();
  r.start(n);
  assert(schedule(n).length > 0);
  for (let j = 0; j < 5000 && r.state !== 'clear'; j++) {
    // Guard every target from damage to isolate the timeline.
    for (const h of r.homes) h.up = true;
    r.step();
  }
  assert.equal(r.state, 'clear', 'wave ' + n);
}
const r = new Run();
r.shoot(215, 100);
r.shoot(700, 100);
r.shoot(1250, 100);
assert.deepEqual(
  r.guns.map((g) => g.ammo),
  [9, 9, 9],
);
r.guns[0].up = false;
r.shoot(50, 50);
assert.equal(r.guns[1].ammo, 8);
r.start(5, true);
assert(r.guns.every((g) => g.up && g.ammo === 20));
r.events = [];
r.spawn('b', 1, 0, 404, 200);
r.spawn('b', 1, 0, 460, 200);
r.spawn('+', 10, 0, 400, 200);
r.ring(400, 200, 26);
for (let i = 0; i < 26; i++) r.step();
assert.equal(r.score, 200);
assert(r.power > 5);
r.homes[0].up = false;
r.add(9800);
assert(r.homes[0].up);
r.start(1);
r.events = [];
r.step();
assert.equal(r.state, 'count');
for (let i = 0; i < 300; i++) r.step();
assert.equal(r.score, 11000);
r.start(3);
r.homes.forEach((h) => (h.up = false));
r.homes[0].up = true;
r.spawn('b', 60, 0, 230, 561, r.homes[0]);
r.step();
assert.equal(r.state, 'over');
r.revive();
assert.equal(r.homes.filter((h) => h.up).length, 3);
r.state = 'over';
r.revive();
assert.equal(r.state, 'over');
console.log(
  '40 waves, 16 languages, firing, chains, spinach, repair, bonus and revive passed',
);
// Native bridge double. Never contact the ad network from tests.
const listeners = {};
let reward = false,
  now = 1;
globalThis.performance = { now: () => now };
const mock = {
  async initialize(options) {
    assert.equal(options.maxAdContentRating, 'Teen');
    assert.equal(options.initializeForTesting, false);
  },
  async requestConsentInfo() {
    return { canRequestAds: true };
  },
  async addListener(k, cb) {
    listeners[k] = cb;
    return { remove: () => delete listeners[k] };
  },
  async prepareRewardVideoAd() {},
  async prepareRewardInterstitialAd() {},
  async prepareInterstitial() {},
  async showRewardVideoAd() {
    if (reward) listeners.onRewardedVideoAdReward();
    listeners.onRewardedVideoAdDismissed();
  },
  async showRewardInterstitialAd() {
    listeners.onRewardedInterstitialAdReward();
    listeners.onRewardedInterstitialAdDismissed();
  },
  async showInterstitial() {
    listeners.interstitialAdDismissed();
  },
};
globalThis.window = {
  Capacitor: { isNativePlatform: () => true, Plugins: { AdMob: mock } },
};
const { ads } = await import('../js/ads.js');
await ads.init();
assert.equal(await ads.showRewarded(), false);
assert.equal(await ads.maybeInterstitial(), false);
now += 60000;
assert.equal(await ads.maybeInterstitial(), true);
now += 59000;
assert.equal(await ads.maybeInterstitial(), false);
reward = true;
assert.equal(await ads.showRewarded(), true);
now += 44000;
assert.equal(await ads.maybeInterstitial(), false);
now += 1000;
assert.equal(await ads.maybeInterstitial(), true);
assert.equal(await ads.showRewardedInterstitial(), true);
assert.equal(Object.keys(listeners).length, 0);
console.log(
  'Ad bridge mock: dismissal, reward, 60 s interval and 45 s quiet period passed',
);
