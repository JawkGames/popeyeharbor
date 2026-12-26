import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url),
  sharp = require('sharp'),
  { chromium } = require('playwright');
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
const page = await browser.newPage();
const uri = (p) =>
  'data:image/png;base64,' +
  readFileSync('assets/src/' + p + '.png').toString('base64');
const font =
  'data:font/woff2;base64,' +
  readFileSync('assets/lilita-one-latin-400-normal.woff2').toString('base64');
const output = await page.evaluate(
  async ([font, ...sources]) => {
    document.fonts.add(
      await new FontFace('Lilita', 'url(' + font + ')').load(),
    );
    const [hero, helm, crew, port, coast] = await Promise.all(
      sources.map(async (src) => {
        const i = new Image();
        i.src = src;
        await i.decode();
        return i;
      }),
    );
    const c = document.createElement('canvas'),
      g = c.getContext('2d'),
      result = {};
    function size(w, h) {
      c.width = w;
      c.height = h;
    }
    function save(name) {
      result[name] = c.toDataURL().split(',')[1];
    }
    function grad(y, ...colors) {
      let a = g.createLinearGradient(0, 0, 0, y);
      colors.forEach((v, i) => a.addColorStop(i / (colors.length - 1), v));
      return a;
    }
    function circle(x, y, r, color) {
      g.fillStyle = color;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
    function clip(img, path) {
      g.save();
      g.clip(new Path2D(path));
      g.drawImage(img, 0, 0);
      g.restore();
    }
    size(1500, 300);
    for (let i = 0; i < 5; i++) {
      g.save();
      g.translate(150 + i * 300, 285);
      if (i === 0 || i === 4) {
        g.rotate(i === 4 ? 0.24 : -0.05);
        g.scale(1.29, 1.29);
        g.translate(-102, -204);
        clip(
          helm,
          'M19 63 Q8 44 39 34 L54 6 94 6 128 22 114 40 119 66 157 54 161 83 142 89 Q158 130 102 127 L120 154 145 157 Q173 121 200 158 L198 182 175 193 92 205 26 193 27 140 64 109 62 108 Q35 111 36 85Z',
        );
        if (i === 4) {
          g.fillStyle = '#ffad76';
          g.fill(new Path2D('M79 78 Q96 90 117 89 L110 115 88 110 Z'));
          g.strokeStyle = '#281316';
          g.lineWidth = 4;
          g.stroke(new Path2D('M88 105 Q96 92 112 103'));
          g.fillStyle = '#53dcff';
          g.fill(new Path2D('M79 76 Q63 101 80 96 Q88 94 79 76'));
        }
      } else if (i === 1) {
        g.rotate(-0.12);
        g.scale(1.74, 1.74);
        g.translate(-90, -134);
        clip(
          crew,
          'M27 49 Q32 18 59 16 L83 23 91 38 105 39 110 55 116 45 110 30 Q130 -7 163 40 Q180 72 148 88 L125 87 108 111 77 128 26 135 15 122 36 89 63 83 57 76 37 71 35 59Z',
        );
      } else {
        g.rotate(i === 3 ? -0.2 : 0);
        g.scale(i === 3 ? 0.51 : 0.57, i === 3 ? 0.56 : 0.57);
        g.drawImage(hero, -326, -452);
      }
      g.restore();
    }
    save('poses');
    size(512, 512);
    g.drawImage(hero, -57, 21, 680, 480);
    save('icon');
    size(768, 256);
    let a = g.createRadialGradient(128, 128, 1, 128, 128, 127);
    for (let [q, v] of [
      [0, '#faffcb88'],
      [0.7, '#38ff7255'],
      [0.87, '#8aff94cd'],
      [0.94, '#ffffcf'],
      [1, '#63ff7900'],
    ])
      a.addColorStop(q, v);
    circle(128, 128, 128, a);
    g.fillStyle = '#fffbb4';
    g.fill(
      new Path2D(
        'M320 44 L330 98 380 118 331 129 320 195 306 132 260 118 306 104Z',
      ),
    );
    for (let [x, y, r] of [
      [440, 149, 45],
      [513, 130, 69],
      [590, 90, 84],
      [684, 140, 57],
    ])
      circle(x, y, r, '#fffbe9');
    save('effects');
    const skies = [
      ['#1764ac', '#65d6ff', '#fff4bd'],
      ['#273875', '#b76499', '#ffae67', '#fff1a0'],
      ['#08132e', '#204278', '#6d86ae'],
      ['#192941', '#435773', '#a6bbbe'],
    ];
    for (let i = 0; i < 4; i++) {
      size(1280, 720);
      g.fillStyle = grad(476, ...skies[i]);
      g.fillRect(0, 0, 1280, 480);
      if (i === 2)
        for (let j = 1; j < 120; j++)
          circle((j * 113) % 1280, (j * j) % 384, (j % 3) * 0.75, '#ffffe9');
      if (i !== 3) {
        g.shadowBlur = 64;
        g.shadowColor = '#fff2af';
        circle(
          365,
          i === 1 ? 345 : 155,
          i === 1 ? 100 : 57,
          i === 2 ? '#fff9df' : '#fff3b9',
        );
        g.shadowBlur = 0;
      }
      g.drawImage(coast, 0, -2, 1280, 482);
      save('sky' + i);
    }
    size(1280, 256);
    g.fillStyle = grad(256, '#409fb6', '#144570', '#082042');
    g.fillRect(0, 0, 1280, 256);
    for (let j = 1; j < 680; j++) {
      g.fillStyle = j % 3 ? '#92faff40' : '#0113324a';
      g.fillRect(
        (j * 119) % 1280,
        (j * j * 7) % 251,
        5 + (j % 54),
        1 + (j % 4),
      );
    }
    save('sea');
    size(1280, 720);
    async function paste(name, y) {
      let a = new Image();
      a.src = 'data:image/png;base64,' + result[name];
      await a.decode();
      g.drawImage(a, 0, y);
    }
    await paste('sky1', 0);
    await paste('sea', 478);
    function item(x, y, w, h, ...rect) {
      g.drawImage(port, ...rect, x, y, w, h);
    }
    item(25, 49, 226, 162, 944, 664, 310, 235);
    item(1080, 365, 190, 255, 967, 0, 285, 328);
    for (let i = 0; i < 5; i++)
      item(i * 290, 564, 311, 205, 625, 654, 315, 270);
    g.shadowColor = '#061127aa';
    g.shadowBlur = 18;
    g.shadowOffsetY = 9;
    g.drawImage(hero, -50, 172, 704, 497);
    item(296, 402, 339, 301, 0, 645, 307, 279);
    g.shadowBlur = g.shadowOffsetY = 0;
    g.translate(899, 175);
    g.rotate(-0.045);
    g.textAlign = 'center';
    g.lineJoin = 'round';
    const title = 'POPEYE HARBOR';
    for (let [i, word] of title.split(' ').entries()) {
      g.save();
      g.translate(0, i * 127);
      g.font = '152px Lilita';
      for (let [dy, l, col] of [
        [14, 27, '#101b39'],
        [4, 25, '#ffcb60'],
        [2, 18, '#112041'],
        [9, 7, '#af341e'],
      ]) {
        g.lineWidth = l;
        g.strokeStyle = col;
        g.strokeText(word, 0, dy, 605);
      }
      const fill = g.createLinearGradient(0, -107, 0, 2);
      fill.addColorStop(0, '#fffddc');
      fill.addColorStop(0.5, i ? '#ffbe39' : '#ffdf62');
      fill.addColorStop(1, '#ff8325');
      g.fillStyle = fill;
      g.fillText(word, 0, 0, 605);
      g.restore();
    }
    save('cover');
    return result;
  },
  [font, ...['hero', 'helm', 'crew', 'port', 'coast'].map(uri)],
);
await browser.close();
const src = 'assets/src/';
for (const [name, data] of Object.entries(output))
  writeFileSync(src + name + '.png', Buffer.from(data, 'base64'));
for (const name of ['cover', 'sea', 'sky0', 'sky1', 'sky2', 'sky3'])
  await sharp(src + name + '.png')
    .webp({ quality: 90 })
    .toFile('assets/' + name + '.webp');
await sharp(src + 'icon.png')
  .png({ palette: true })
  .toFile('assets/icon.png');
const frames = {},
  pieces = [];
async function add(key, file, left, top, width, height) {
  let i = pieces.length,
    x = (i % 5) * 320 + 3,
    y = Math.floor(i / 5) * 320 + 3;
  let input = await sharp(src + file + '.png')
    .extract({ left, top, width, height })
    .resize(312, 312, { fit: 'inside' })
    .png()
    .toBuffer();
  let m = await sharp(input).metadata();
  frames[key] = [x, y, m.width, m.height];
  pieces.push({ input, left: x, top: y });
}
for (let i = 0; i < 16; i++) {
  let row = i >> 2,
    col = i % 4,
    x = row === 3 ? [0, 302, 606, 965, 1254] : [0, 315, 626, 941, 1254],
    y = [0, 330, 642, 930, 1254];
  await add(
    i,
    'port',
    x[col],
    y[row],
    x[col + 1] - x[col],
    y[row + 1] - y[row],
  );
}
for (let i = 0; i < 5; i++) await add('p' + i, 'poses', 300 * i, 0, 300, 300);
await add('ring', 'effects', 0, 0, 256, 256);
await add('star', 'effects', 256, 0, 128, 256);
await add('cloud', 'effects', 390, 0, 378, 225);
await sharp({
  create: { width: 1600, height: 1600, channels: 4, background: '#0000' },
})
  .composite(pieces)
  .webp({ quality: 93 })
  .toFile('assets/atlas.webp');
writeFileSync(
  'js/frames.js',
  'export const frames=' + JSON.stringify(frames) + ';\n',
);
