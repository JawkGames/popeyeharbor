import { frames } from './frames.js';
import { Run } from './run.js';
import { C, AD_CONFIG } from './config.js';
import { ads } from './ads.js';
import { audio } from './audio.js';
import { platform } from './platform.js';
import { read, save } from './save.js';
import { LANGUAGES } from './languages.js';
import { t, select, rtl, lang } from './i18n.js';
import { scenery } from './harbor.js';
platform.applyBodyClass();
const native = platform.isNativeApp(),
  images = {},
  buttons = [];
let g,
  canvas,
  draw,
  run,
  mode = 'menu',
  parent = 'menu',
  origin = 'menu',
  manual = read('manual', '0') === '1',
  chosen = 1,
  best = +read('best', 0);
let clock = 0,
  acc = 0,
  slow = 0,
  busy = false,
  notice = 0,
  aim = [640, 265],
  low = false;
function screen(m) {
  mode = m;
  buttons.length = 0;
  notice = 0;
}
function start() {
  run = new Run((k) => audio.play(k));
  screen('game');
}
function pause() {
  if (mode === 'game' && run.state === 'play') screen('pause');
  else if (mode === 'pause') screen('game');
}
function settings() {
  origin = mode;
  screen('settings');
}
function languages() {
  parent = mode;
  screen('languages');
}
function back() {
  if (busy) return true;
  if (mode === 'menu') return false;
  if (mode === 'game' && run.state === 'clear') screen('menu');
  else if (mode === 'game' || mode === 'pause') pause();
  else
    screen(
      mode === 'languages' ? parent : mode === 'settings' ? origin : 'menu',
    );
  return true;
}
async function fullscreen() {
  try {
    if (document.fullscreenElement) return await document.exitFullscreen();
    await document.documentElement.requestFullscreen();
    await screenOrientation();
  } catch {}
}
async function screenOrientation() {
  await window.screen.orientation?.lock?.('landscape');
}
async function advance(double = false) {
  if (busy) return;
  busy = true;
  try {
    if (double && !(await ads.showRewardedInterstitial())) {
      notice = clock + 2;
      return;
    }
    if (!double && run.wave % AD_CONFIG.every === 0)
      await ads.maybeInterstitial();
    run.start(run.wave + 1, double);
    screen(document.hidden ? 'pause' : 'game');
  } finally {
    busy = false;
  }
}
async function revive() {
  if (busy || run.used) return;
  busy = true;
  try {
    if (await ads.showRewarded()) {
      run.revive();
      screen(document.hidden ? 'pause' : 'game');
    } else notice = clock + 2;
  } finally {
    busy = false;
  }
}
function rect(x, y, w, h, r, c, border, l = 3) {
  g.beginPath();
  g.roundRect(x - w / 2, y - h / 2, w, h, r);
  g.fillStyle = c;
  g.fill();
  if (border) {
    g.lineWidth = l;
    g.strokeStyle = border;
    g.stroke();
  }
}
function label(value, x, y, size = 32, w = 550, color = '#fff9de', stroke = 0) {
  g.font = size + 'px Lilita, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.direction = rtl ? 'rtl' : 'ltr';
  g.fillStyle = color;
  g.lineJoin = 'round';
  if (stroke) {
    g.lineWidth = stroke;
    g.strokeStyle = '#0c203b';
    g.strokeText(value, x, y, w);
  }
  g.fillText(value, x, y, w);
}
function button(value, x, y, w, h, fn, hot = false, size = 30) {
  const grad = g.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  grad.addColorStop(0, hot ? '#ffcb4e' : '#28759a');
  grad.addColorStop(1, hot ? '#ff7729' : '#113259');
  rect(x, y + 5, w, h, Math.min(h * 0.4, 24), '#091d37', '#091d37', 7);
  rect(x, y, w, h, Math.min(h * 0.4, 24), grad, hot ? '#fff2a4' : '#68c6dd');
  if (value === 'Ⅱ') {
    g.fillStyle = '#fff';
    for (const dx of [-11, 4]) g.fillRect(x + dx, y - 12, 7, 24);
  } else label(value, x, y + 1, size, w - 20, hot ? '#301a22' : '#fff8dd');
  buttons.push({ x, y, w, h, fn });
}
function panel(title) {
  g.fillStyle = '#071a35ac';
  g.fillRect(0, 0, 1280, 720);
  rect(640, 358, 794, 562, 38, '#081d38ed', '#ffca67', 5);
  label(title, 640, 144, 54, 710, '#ffda72');
}
function portrait(frame) {
  const [x, y, w, h] = frames[frame];
  g.drawImage(images.atlas, x, y, w, h, 11, 325, 246, 246);
}
function sound(x, y) {
  button(['♫  +', 'FX', '×'][audio.mode], x, y, 103, 62, () => audio.cycle());
}
function hud() {
  const box = (v, x, w) => {
    rect(x, 41, w, 52, 23, '#0b2048db', '#72bad4', 2);
    label(v, x, 42, 27, w - 24);
  };
  box(t.wave + '  ' + run.wave, rtl ? 900 : 165, 228);
  box(t.best + '  ' + best, rtl ? 165 : 900, 244);
  box(t.score + '  ' + run.score, 1143, 216);
  button('Ⅱ', rtl ? 731 : 333, 42, 74, 54, pause);
  if (!native) button('⛶', 1190, 108, 74, 53, fullscreen, false, 32);
  for (let i = 0; i < 3; i++) {
    const b = run.guns[i],
      v = (native ? '' : 'ASD'[i] + '    ') + (b.up ? b.ammo : '×');
    if (manual)
      button(
        v,
        b.x,
        656,
        155,
        78,
        () => {
          chosen = i;
        },
        chosen === i,
        37,
      );
    else {
      rect(b.x, 649, 134, 58, 23, '#091c36ef', '#5db5dc');
      label(v, b.x, 650, 34, 120, b.ammo ? '#ffdf78' : '#ff776a');
    }
  }
  if (run.power)
    label('✦   ' + Math.ceil(run.power) + ' s', 640, 91, 37, 210, '#aaff75', 6);
  if (run.repair) label('+1   ' + t.harbor, 640, 381, 37, 370, '#aaff75', 6);
  if (run.wave === 1 && run.time < 5 && run.guns.every((b) => b.ammo === 10)) {
    rect(640, 332, 516, 68, 29, '#0b203ecf');
    label(t.hint, 640, 333, 34, 475);
  }
}
function render() {
  buttons.length = 0;
  if (
    mode === 'menu' ||
    (mode === 'settings' && origin === 'menu') ||
    (mode === 'languages' && (parent === 'menu' || origin === 'menu'))
  ) {
    g.drawImage(images.cover, 0, 0);
  } else draw(run, clock);
  switch (mode) {
    case 'menu':
      button('▶   ' + t.play, 888, 423, 341, 90, start, true, 46);
      button(t.settings, 888, 531, 341, 69, settings, false, 33);
      sound(740, 628);
      button(lang.name, 947, 628, 264, 62, languages);
      label(t.best + '   ' + best, 172, 670, 30, 280, '#fff3b3', 6);
      label('v' + C.surum, 1195, 683, 23, 104, '#fff', 5);
      if (!native) button('⛶', 1195, 363, 73, 53, fullscreen);
      break;
    case 'settings':
      panel(t.settings);
      label(t.battery, 640, 218);
      for (let i = 0; i < 2; i++)
        button(
          i ? t.manual : t.auto,
          640 + (rtl ? -1 : 1) * (i ? 148 : -148),
          291,
          274,
          66,
          () => {
            manual = !!i;
            save('manual', +manual);
          },
          manual === !!i,
        );
      sound(424, 392);
      button(t.language + ' · ' + lang.name, 714, 392, 424, 62, languages);
      if (!native)
        label(
          'A S D  ·  ' + t.ammo + '      P  ·  ' + t.pause + '      O  ·  ⛶',
          640,
          479,
          25,
          670,
        );
      button('✓', 640, 557, 201, 64, back, true, 40);
      break;
    case 'languages':
      panel(t.language);
      LANGUAGES.forEach((l, i) =>
        button(
          l.name,
          640 + (rtl ? -1 : 1) * ((i % 4) - 1.5) * 187,
          232 + Math.floor(i / 4) * 88,
          171,
          66,
          () => {
            select(l.code);
            document.documentElement.lang = l.code;
            back();
          },
          l === lang,
          25,
        ),
      );
      button('×', 640, 574, 148, 56, back);
      break;
    case 'pause':
      panel(t.pause);
      button(t.resume, 640, 258, 422, 78, pause, true, 38);
      button(t.settings, 640, 370, 422, 74, settings);
      button(t.menu, 640, 480, 422, 74, () => screen('menu'));
      break;
    case 'game':
      if (run.state === 'play') hud();
      else {
        panel(t.wave + '  ' + run.wave + '   ✓');
        portrait('p3');
        label(
          t.ammo + '   ' + (run.totalAmmo - run.left) + ' × 10',
          640,
          226,
          34,
        );
        label(
          t.harbor + '   ' + (run.totalSafe - run.safe) + ' × 100',
          640,
          283,
          34,
        );
        label(
          '+' +
            (run.score - run.before) +
            '     ·     ' +
            t.score +
            '  ' +
            run.score,
          640,
          352,
          41,
          665,
          '#a4f592',
        );
        if (run.state === 'clear') {
          if (run.wave % 5 === 0)
            button(
              (native ? t.ad + ' · ' : '') + t.double,
              640,
              445,
              676,
              73,
              () => advance(true),
              true,
            );
          button(
            t.next + '   ' + (run.wave + 1),
            640,
            550,
            397,
            71,
            () => advance(),
            run.wave % 5 !== 0,
          );
        }
      }
      break;
    case 'over':
      panel(t.over);
      portrait('p4');
      label(
        t.score + '  ' + run.score + '      ' + t.best + '  ' + best,
        640,
        232,
        34,
        690,
      );
      if (!run.used)
        button(
          (native ? t.ad + ' · ' : '') + t.repair,
          640,
          350,
          686,
          80,
          revive,
          true,
        );
      button(t.retry, 640, 464, 444, 74, start, run.used);
      button(t.menu, 640, 561, 444, 65, () => screen('menu'));
      break;
  }
  if (busy || clock < notice)
    label(busy ? '…' : t.error, 640, 673, 32, 600, '#fff', 6);
}
function locate(e) {
  const r = canvas.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height;
  return document.fullscreenElement && innerHeight > innerWidth
    ? [1280 * y, 720 * (1 - x)]
    : [1280 * x, 720 * y];
}
function bind() {
  window.harborBack = back;
  canvas.onpointermove = (e) => (aim = locate(e));
  canvas.onpointerdown = (e) => {
    e.preventDefault();
    if (busy) return;
    audio.init();
    aim = locate(e);
    const [x, y] = aim,
      a = buttons.find(
        (b) => Math.abs(x - b.x) <= b.w / 2 && Math.abs(y - b.y) <= b.h / 2,
      );
    if (a) {
      a.fn();
      audio.play('click');
    } else if (mode === 'game') run.shoot(x, y, manual ? chosen : -1);
  };
  canvas.oncontextmenu = (e) => e.preventDefault();
  if (!native)
    window.addEventListener('keydown', (e) => {
      if (busy || e.repeat) return;
      audio.init();
      const i = ['KeyA', 'KeyS', 'KeyD'].indexOf(e.code);
      if (i >= 0 && mode === 'game') run.shoot(...aim, i);
      if (e.code === 'KeyP') pause();
      if (e.code === 'KeyO') fullscreen();
      if (e.code === 'Escape') back();
    });
  const suspend = () => {
    save('best', best);
    if (!busy && mode === 'game' && run.state === 'play') pause();
    audio.ctx?.suspend();
  };
  window.addEventListener('blur', suspend);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
    else if (!busy) audio.ctx?.resume();
  });
}
class Harbor extends Phaser.Scene {
  preload() {
    this.load.on(
      'progress',
      (v) =>
        (document.querySelector('#color').style.clipPath =
          'inset(0 ' + (100 - v * 100) + '% 0 0)'),
    );
    for (const k of ['cover', 'atlas', 'sky0', 'sky1', 'sky2', 'sky3', 'sea'])
      this.load.image(k, 'assets/' + k + '.webp');
  }
  create() {
    canvas = this.game.canvas;
    g = canvas.getContext('2d');
    for (const k of ['cover', 'atlas', 'sky0', 'sky1', 'sky2', 'sky3', 'sea'])
      images[k] = this.textures.get(k).getSourceImage();
    draw = scenery(g, images);
    this.game.events.on('postrender', render);
    bind();
    ads.init(audio);
    document.documentElement.lang = lang.code;
    document.fonts
      .load('36px Lilita')
      .finally(() =>
        setTimeout(() => document.querySelector('#load').remove(), 280),
      );
  }
  update(time, ms) {
    clock += Math.min(0.1, ms / 1000);
    if (mode !== 'game' || busy) return;
    slow = Math.max(0, slow + (ms > 1000 / C.lowFPS ? 1 : -1));
    if (slow > 70) low = true;
    run.low = low;
    acc += Math.min(0.1, ms / 1000);
    while (acc >= C.step) {
      acc -= C.step;
      run.step();
      if (run.score > best) {
        best = run.score;
        if (run.state !== 'count') save('best', best);
      }
      if (run.state === 'clear' && run.score === best && run.record !== best) {
        save('best', best);
        run.record = best;
      }
      if (run.state === 'over') {
        screen('over');
        break;
      }
    }
  }
}
new Phaser.Game({
  type: Phaser.CANVAS,
  width: C.width,
  height: C.height,
  scene: Harbor,
  audio: { noAudio: true },
  fps: { target: C.fps },
  banner: false,
});
