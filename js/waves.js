// b normal, c cluster, z zeppelin, s smart, u surfacing shell, + spinach.
// Each phrase is a salvo. Spaces leave a longer breathing interval.
export const waves = [
  [49, 2.6, 0.42, 'b b b b'],
  [54, 2.3, 0.43, 'bb b+ bb b'],
  [58, 2.1, 0.41, 'bb bb +b bb'],
  [60, 2, 0.42, 'bb c b+ bb b'],
  [62, 1.95, 0.43, 'bbc bb +b cb'],
  [64, 1.9, 0.42, 'z bb bb +b bb'],
  [65, 1.9, 0.4, 'bc bb z b+ bb'],
  [67, 1.85, 0.41, 'bb cb +bb cb b'],
  [69, 1.8, 0.4, 'zb bcb b+ bz b'],
  [70, 1.75, 0.44, 'cb bb z+ bbc bb'],
  [71, 1.75, 0.42, 'u bb ub +bc bbb'],
  [72, 1.7, 0.41, 'bb ub z+ bb uc b'],
  [74, 1.68, 0.43, 'cbu bbb +z cbb b'],
  [75, 1.65, 0.44, 'zb bb u+c bbu cb'],
  [77, 1.62, 0.4, 'cu bzb b+b cub bbb'],
  [78, 1.6, 0.42, 's bb ub +bb zbb cb'],
  [79, 1.58, 0.41, 'bs cb bbu +zb bbs b'],
  [80, 1.55, 0.43, 'ub zbb +cs bb bu bb'],
  [81, 1.52, 0.4, 'sc bb uz b+b sbc bbb'],
  [82, 1.5, 0.45, 'cbb sb zu +bb cbu sb'],
  [83, 1.48, 0.4, 'zbu bsc +bu bb usb cb'],
  [84, 1.46, 0.42, 'sbc bu z+b bbc sbu bb'],
  [85, 1.44, 0.41, 'buc szb bu+ bbc bu sb'],
  [86, 1.42, 0.4, 'csu bbz b+b sub cbb zb'],
  [87, 1.4, 0.43, 'szb ucb bb+ sbc bu zbb'],
  [88, 1.38, 0.42, 'cbz bsu bb+ czb bsu bbb'],
  [89, 1.36, 0.41, 'usb bcb z+b ucs bbb szb'],
  [90, 1.34, 0.4, 'zcb bus b+b zcb usb bcb'],
  [92, 1.32, 0.42, 'csb zbu bb+ sub cbz bsb b'],
  [94, 1.3, 0.41, 'zbu csb bb+ zsb cub sbc bb'],
];
export function schedule(n) {
  const pool = 'bbbbbcsuz',
    [speed, gap, split, pattern] = waves[n - 1] ?? [
      Math.min(125, 94 + n - 30),
      Math.max(0.96, 1.3 - (n - 30) * 0.015),
      0.37 + Math.random() * 0.1,
      Array.from(
        { length: Math.min(27, 19 + Math.floor((n - 30) / 3)) },
        (_, i) =>
          i === 8 ? '+' : pool[Math.floor(Math.random() * pool.length)],
      ).join(''),
    ];
  let time = 0.7;
  const events = [];
  for (const kind of pattern) {
    if (kind !== ' ') events.push({ kind, time, speed, split });
    time += gap * (kind === ' ' ? 0.55 : 1);
  }
  return events;
}
