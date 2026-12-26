import { frames } from './frames.js';
export function scenery(g, images) {
  function sprite(key, x, y, w, h = w, flip = false, rotation = 0) {
    const [sx, sy, sw, sh] = frames[key];
    if (flip || rotation) {
      g.save();
      g.translate(x, y);
      g.rotate(rotation);
      if (flip) g.scale(-1, 1);
      x = y = 0;
    }
    g.drawImage(images.atlas, sx, sy, sw, sh, x - w / 2, y - h / 2, w, h);
    if (flip || rotation) g.restore();
  }
  function dot(x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  return (run, time) => {
    const sky = [1, 0, 2, 3][(run.wave - 1) % 4],
      low = run.low;
    g.drawImage(images['sky' + sky], 0, 0);
    g.globalAlpha = sky === 3 ? 0.48 : 0.23;
    for (let i = 0; i < 6; i++)
      sprite(
        'cloud',
        ((i * 293 + time * (11 + 3 * i)) % 1640) - 180,
        100 + (i % 3) * 88,
        240 + i * 21,
        61 + i * 8,
      );
    g.globalAlpha = 1;
    if (sky === 3) {
      g.strokeStyle = '#c6f0ff77';
      g.beginPath();
      for (let i = 0; i < (low ? 26 : 120); i++) {
        let x = (i * 107 + time * 140) % 1320,
          y = (i * 83 + time * 480) % 600;
        g.moveTo(x, y);
        g.lineTo(x + 4, y + 14);
      }
      g.stroke();
    } else
      for (let i = 0; i < 4; i++) {
        const x = ((i * 44 + time * 43) % 1500) - 180,
          y = 188 + Math.sin(time + i) * 18 + i * 9,
          d = Math.cos(time * 5 + i) * 7;
        g.lineWidth = 3;
        g.strokeStyle = '#273047';
        g.beginPath();
        g.moveTo(x - 11, y + d);
        g.quadraticCurveTo(x - 6, y - 5, x, y);
        g.quadraticCurveTo(x + 7, y - 5, x + 11, y + d);
        g.stroke();
      }
    g.drawImage(images.sea, 0, 477);
    if (sky > 1) {
      g.fillStyle = '#13133966';
      g.fillRect(0, 477, 1280, 243);
    }
    g.fillStyle = '#99fbff77';
    for (let i = 0; i < (low ? 25 : 90); i++)
      g.fillRect(
        ((i * 151 + time * 29) % 1330) - 50,
        480 + ((i * 41) % 240) + Math.sin(time * 2 + i) * 3,
        18 + 12 * Math.sin(i + time),
        2,
      );
    if (run.targets[4].up) {
      g.fillStyle = '#fff3a54d';
      g.beginPath();
      g.moveTo(550, 450);
      g.lineTo(550 + 550 * Math.cos(time), 307);
      g.lineTo(550 + 550 * Math.cos(time), 427);
      g.fill();
    }
    for (let i = 0; i < 11; i++) sprite(10, 44 + i * 120, 603, 156, 104);
    for (const h of run.homes) {
      const tower = h.i === 4,
        w = tower ? 99 : 102,
        height = (tower ? 161 : 98) * (h.up ? 1 : 0.61);
      sprite(
        (tower ? 3 : (h.i - 1) % 3) + (h.up ? 0 : 4),
        h.x,
        581 - height / 2,
        w,
        height,
      );
      if (!h.up && !low) {
        g.globalAlpha = 0.3;
        sprite(
          'cloud',
          h.x + Math.sin(time) * 9,
          501 - 8 * Math.sin(time * 2),
          57,
          54,
        );
        g.globalAlpha = 1;
      }
    }
    for (const b of run.guns) {
      if (b.i === 5) {
        const pose =
          run.state === 'over'
            ? 4
            : run.state !== 'play'
              ? 3
              : run.power
                ? 2
                : run.fire
                  ? 1
                  : 0;
        const size = run.power ? 158 : 127;
        sprite(
          'p' + pose,
          b.x - 22,
          517 + 3 * Math.sin(time * 4),
          size,
          size,
          false,
          -run.fire * 0.7,
        );
        if (run.fire)
          for (let i = 0; i < 3; i++)
            dot(
              b.x + 3 + i * 7,
              466 - i * 11 + run.fire * 48,
              4 + i * 2,
              '#ffffffb0',
            );
      }
      sprite(b.up ? 8 : 9, b.x, 544 + b.kick * 33, 117, 95, b.left);
    }
    for (const p of run.trails)
      if (p.live) {
        g.globalAlpha = p.life * 0.75;
        dot(p.x, p.y, 4 + (1 - p.life) * 9, '#443457');
        dot(p.x, p.y, 5 * p.life, '#ffbe52');
      }
    g.globalAlpha = 1;
    for (const e of run.enemies)
      if (e.live) {
        const k = e.kind,
          w = { z: 142, c: 58, s: 65, u: 45, '+': 66 }[k] || 49;
        if (k === '+') dot(e.x, e.y, 42, '#93ff8566');
        sprite(
          { z: 11, c: 13, s: 14, '+': 15 }[k] ?? 12,
          e.x,
          e.y,
          w,
          k === 'z' ? 99 : k === 's' ? 38 : w,
          k === 'z' && e.dx < 0,
          k === 's' ? e.angle : 0,
        );
      }
    for (const s of run.shots)
      if (s.live) {
        dot(s.x, s.y, 12, '#123738');
        dot(s.x, s.y, 9, '#8af43c');
        dot(s.x - 2, s.y - 3, 4, '#fff');
        g.strokeStyle = 'white';
        g.lineWidth = 2;
        g.beginPath();
        g.arc(s.tx, s.ty, 14, 0, 7);
        g.stroke();
      }
    for (const r of run.rings)
      if (r.live) {
        if (r.chain) dot(r.x, r.y, r.r, '#ff7b2977');
        sprite('ring', r.x, r.y, 2 * r.r);
      }
    for (const f of run.fx)
      if (f.live) {
        dot(f.x, f.y, f.life * 8, f.color);
        if (!low) sprite('star', f.x, f.y, 12, 22);
      }
  };
}
