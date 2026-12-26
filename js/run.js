import { schedule } from './waves.js';
import { C } from './config.js';
const dt = C.step,
  choose = (a) => a[Math.floor(Math.random() * a.length)];
class Pool extends Array {
  constructor(n) {
    super();
    while (n--) this.push({ live: false });
  }
  take() {
    const o = this.find((x) => !x.live) ?? this[0];
    o.live = true;
    return o;
  }
  reset() {
    for (const o of this) o.live = false;
  }
}
export class Run {
  constructor(sound = () => {}) {
    this.sound = sound;
    this.score = 0;
    this.nextRepair = 10000;
    this.used = false;
    this.targets = [100, 230, 340, 450, 550, 660, 780, 895, 1005, 1175].map(
      (x, i) => ({
        x,
        y: i === 4 ? 520 : 562,
        gun: [0, 5, 9].includes(i),
        up: true,
        i,
      }),
    );
    this.guns = this.targets.filter((t) => t.gun);
    this.homes = this.targets.filter((t) => !t.gun);
    this.enemies = new Pool(50);
    this.shots = new Pool(64);
    this.rings = new Pool(100);
    this.fx = new Pool(360);
    this.trails = new Pool(230);
    this.start(1);
  }
  start(n, double = false) {
    this.wave = n;
    this.events = schedule(n);
    this.time = this.power = this.fire = this.repair = 0;
    this.state = 'play';
    for (const p of [
      this.enemies,
      this.shots,
      this.rings,
      this.fx,
      this.trails,
    ])
      p.reset();
    for (const g of this.guns)
      Object.assign(g, {
        ammo: C.ammo * (double ? 2 : 1),
        up: true,
        kick: 0,
        left: g.x > 700,
      });
  }
  revive() {
    if (this.used || this.state !== 'over') return;
    this.used = true;
    for (const i of [0, 2, 5]) this.homes[i].up = true;
    this.start(this.wave);
    this.sound('repair');
  }
  add(points) {
    this.score += points;
    if (this.score >= this.nextRepair) {
      this.nextRepair += 10000;
      const h = this.homes.find((h) => !h.up);
      if (h) {
        h.up = true;
        this.repair = 2;
        this.burst(h.x, h.y, '#7aff92');
        this.sound('repair');
      }
    }
  }
  shoot(x, y, index = -1) {
    if (this.state !== 'play' || y > 552 || y < 0) return false;
    let g = this.guns[index];
    if (index < 0)
      for (const a of this.guns)
        if (a.up && a.ammo && (!g || Math.abs(x - a.x) < Math.abs(x - g.x)))
          g = a;
    if (!g?.up || !g.ammo) return false;
    g.ammo--;
    g.kick = 0.23;
    g.left = x < g.x;
    this.fire = 0.36;
    const sx = g.x + (g.left ? -42 : 42),
      sy = 520;
    Object.assign(this.shots.take(), {
      x: sx,
      y: sy,
      tx: x,
      ty: y,
      ttl: Math.max(
        0.04,
        Math.hypot(x - sx, y - sy) /
          (g === this.guns[1] ? 1130 : 855) /
          (this.power ? 1.65 : 1),
      ),
      big: this.power > 0,
    });
    this.sound('cannon');
    this.burst(sx, sy, '#ffdf67', 6);
    return true;
  }
  spawn(kind, speed, split, x, y, target) {
    const e = this.enemies.take();
    target ??= choose(this.targets.filter((t) => t.up)) ?? this.homes[0];
    const left = Math.random() < 0.5;
    x ??=
      this.wave === 1
        ? Math.max(80, Math.min(1200, target.x + (left ? -240 : 240)))
        : 60 + Math.random() * 1160;
    y ??= -24;
    if (kind === 'u') {
      x = left ? 20 : 1260;
      y = 610;
    }
    if (kind === 'z') {
      x = left ? -65 : 1345;
      y = 160 + Math.random() * 95;
    }
    Object.assign(e, {
      kind,
      x,
      y,
      target,
      speed,
      split,
      age: 0,
      dx: left ? 1 : -1,
      drop: 1.8,
      trail: 0,
      angle: 0,
      offset: 0,
      sx: x,
      sy: y,
    });
    if (kind === 'b' || kind === 'c') this.sound('whistle');
  }
  burst(x, y, color, n = 16) {
    for (let i = 0; i < (this.low ? n / 2 : n); i++) {
      const angle = Math.random() * 6.28,
        v = 40 + Math.random() * 170;
      Object.assign(this.fx.take(), {
        x,
        y,
        vx: v * Math.cos(angle),
        vy: v * Math.sin(angle),
        life: 0.35 + Math.random() * 0.3,
        color,
      });
    }
  }
  ring(x, y, max, chain = false) {
    Object.assign(this.rings.take(), {
      x,
      y,
      max,
      chain,
      r: 5,
      age: 0,
      duration: chain ? 0.78 : 1.42,
    });
    this.burst(x, y, chain ? '#ffb742' : '#9dff83');
    this.sound('boom');
  }
  move(e) {
    const { kind: k, target: t, speed: v } = e;
    e.age += dt;
    if (k === 'z') {
      e.x += e.dx * v * 1.85 * dt;
      if (e.x > 1355 || e.x < -75) e.live = false;
      else if ((e.drop -= dt) <= 0) {
        const nearby = this.targets.filter(
          (h) => h.up && Math.abs(h.x - e.x) < 220,
        );
        if (nearby.length) {
          this.spawn('b', v * 1.25, 0, e.x, e.y + 22, choose(nearby));
          e.drop = 2.8;
        }
      }
    } else if (k === '+') {
      e.y += 58 * dt;
      e.x = e.sx + 38 * Math.sin(e.age * 1.8);
      if (e.y > 570) e.live = false;
    } else {
      const prevX = e.x,
        prevY = e.y;
      if (k === 'u') {
        const q = Math.min(1, (e.age * v) / 450);
        e.x = e.sx + (t.x - e.sx) * q;
        e.y = 610 + (t.y - 610) * q - 1240 * q * (1 - q);
      } else {
        if (k === 's' && e.y < 425)
          for (const r of this.rings) {
            if (r.live && Math.hypot(r.x - e.x, r.y - e.y) < r.max + 60) {
              e.offset = e.x < r.x ? -138 : 138;
              break;
            }
          }
        else e.offset = 0;
        e.y = Math.min(t.y, e.y + v * dt);
        e.x +=
          (t.x - e.x) * Math.min(1, (v * dt) / (t.y - prevY)) + e.offset * dt;
        e.x = Math.max(20, Math.min(1260, e.x));
      }
      e.angle = Math.atan2(e.y - prevY, e.x - prevX);
      if ((e.trail -= dt) <= 0) {
        e.trail = this.low ? 0.14 : 0.055;
        Object.assign(this.trails.take(), { x: e.x, y: e.y, life: 0.82 });
      }
    }
    for (const r of this.rings) {
      if (
        !r.live ||
        Math.hypot(e.x - r.x, e.y - r.y) > r.r + (k === 'z' ? 39 : 14)
      )
        continue;
      e.live = false;
      if (k === '+') {
        this.power = 6;
        this.sound('pickup');
        this.burst(e.x, e.y, '#75ff53', 32);
      } else {
        this.add({ z: 500, c: 300, s: 250, u: 200 }[k] ?? 100);
        this.ring(e.x, e.y, 62, true);
      }
      return;
    }
    if (k === 'z' || k === '+') return;
    if (k === 'c' && e.y > t.y * e.split) {
      e.live = false;
      this.burst(e.x, e.y, '#ff9261');
      const count = this.wave >= 20 ? 4 : 3;
      const start = Math.max(0, Math.min(10 - count, t.i - 1));
      for (let i = 0; i < count; i++)
        this.spawn('b', v * 1.12, 0, e.x, e.y, this.targets[start + i]);
    } else if (e.y >= t.y && (k !== 'u' || e.age * v >= 450)) {
      e.live = false;
      this.burst(t.x, t.y, '#ff8649', 34);
      if (t.up) {
        t.up = false;
        if (t.gun) t.ammo = 0;
        this.sound(t.gun ? 'crash' : 'bridge');
        if (this.homes.every((h) => !h.up)) {
          this.state = 'over';
          this.sound('die');
        }
      }
    }
  }
  step() {
    if (this.state === 'count') {
      if ((this.delay -= dt) > 0) return;
      const ammo = this.left > 0;
      if (ammo) this.left--;
      else if (this.safe) this.safe--;
      else {
        this.state = 'clear';
        this.sound('clear');
        return;
      }
      this.add(ammo ? 10 : 100);
      this.sound('pop');
      this.delay = ammo ? 0.055 : 0.16;
      return;
    }
    if (this.state !== 'play') return;
    this.time += dt;
    for (const k of ['power', 'repair', 'fire'])
      this[k] = Math.max(0, this[k] - dt);
    for (const g of this.guns) g.kick = Math.max(0, g.kick - dt);
    while (this.events[0]?.time <= this.time) {
      const e = this.events.shift();
      this.spawn(e.kind, e.speed, e.split);
    }
    for (const p of this.fx)
      if (p.live) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 330 * dt;
        p.live = (p.life -= dt) > 0;
      }
    for (const p of this.trails) if (p.live) p.live = (p.life -= dt) > 0;
    for (const s of this.shots)
      if (s.live) {
        const q = Math.min(1, dt / s.ttl);
        s.x += (s.tx - s.x) * q;
        s.y += (s.ty - s.y) * q;
        if ((s.ttl -= dt) <= 0) {
          s.live = false;
          this.ring(s.tx, s.ty, s.big ? 154 : 96);
        }
      }
    for (const r of this.rings)
      if (r.live) {
        const q = (r.age += dt) / r.duration;
        r.live = q < 1;
        r.r = r.max * Math.min(1, q * 2.7, (1 - q) * 3);
      }
    for (const e of this.enemies)
      if (e.live) {
        this.move(e);
        if (this.state === 'over') return;
      }
    if (
      !this.events.length &&
      !this.enemies.some((e) => e.live) &&
      !this.shots.some((s) => s.live) &&
      !this.rings.some((r) => r.live)
    ) {
      this.state = 'count';
      this.delay = 0.4;
      this.totalAmmo = this.left = this.guns.reduce((a, g) => a + g.ammo, 0);
      this.totalSafe = this.safe = this.homes.filter((h) => h.up).length;
      this.before = this.score;
    }
  }
}
