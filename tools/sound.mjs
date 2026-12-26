import { execFileSync as run } from 'node:child_process';
const file = (id) => 'assets/sounds/' + id + '.ogg';
function sample(k) {
  const b = run('ffmpeg', [
    '-loglevel',
    'error',
    '-i',
    file(k),
    '-ar',
    '44100',
    '-ac',
    '1',
    '-f',
    'f32le',
    '-',
  ]);
  return new Float32Array(b.buffer, b.byteOffset, b.length / 4);
}
const [bass, wood, rim, bell] = ['pop', 'click', 'shot', 'pickup'].map(sample);
const beat = 22050,
  mix = new Float32Array(beat * 64);
function hit(s, time, speed, gain, length = 1) {
  let offset = Math.round(time * beat);
  for (let i = 0; i * speed < s.length && i < 44100 * length; i++)
    mix[(i + offset) % mix.length] +=
      gain * s[Math.floor(i * speed)] * Math.min(1, (44100 * length - i) / 600);
}
// Syncopated dock percussion, pitched bottle pops and bells.
for (let bar = 0; bar < 16; bar++) {
  const root = [0, 5, 7, 0, 0, 5, -2, 7][bar % 8];
  for (let i = 0; i < 4; i++) {
    let p = 4 * bar + i;
    hit(bass, p, 0.34, i % 2 ? 0.32 : 0.8);
    hit(wood, p + 0.5, 1.25, 0.42);
    if (i % 2) hit(rim, p, 0.52, 0.32);
    if (i === 3) hit(wood, p + 0.75, 0.85, 0.32);
    hit(
      bass,
      p + [0, 0.5, 0, 0.25][i],
      0.72 * 2 ** ((root + [0, 7, 4, 7][i]) / 12),
      0.53,
    );
    if ((i + bar) % 3 === 0)
      hit(bell, p + 0.5, 0.61 * 2 ** (root / 12), 0.18, 0.41);
  }
}
run(
  'ffmpeg',
  [
    '-loglevel',
    'error',
    '-y',
    '-f',
    'f32le',
    '-ar',
    '44100',
    '-ac',
    '1',
    '-i',
    '-',
    '-af',
    'loudnorm=I=-18:TP=-2:LRA=7',
    '-ar',
    '44100',
    file('tide'),
  ],
  { input: Buffer.from(mix.buffer) },
);
run('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-i',
  file('die'),
  '-af',
  'asetrate=66150,aresample=44100,highpass=f=950,volume=0.4',
  file('whistle'),
]);
run('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-i',
  file('boom'),
  '-i',
  file('shot'),
  '-filter_complex',
  '[0:a]atrim=0:0.36,afade=t=out:st=0.12:d=0.24[a];[a][1:a]amix=inputs=2:duration=first',
  file('cannon'),
]);
run('ffmpeg', [
  '-loglevel',
  'error',
  '-y',
  '-i',
  file('clear'),
  '-af',
  'asetrate=35280,aresample=44100,aecho=0.8:0.6:90:0.3',
  file('repair'),
]);
