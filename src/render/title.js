import { art, actor } from './assets.js';

// The title scene uses a 480-pixel horizon at every window size.
function scenery(width) {
  const layer = document.createElement('canvas');
  layer.width = width;
  layer.height = 480;
  const c = layer.getContext('2d');
  c.imageSmoothingEnabled = false;
  let seed = 257;
  function rand(n) {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  }
  function box(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function puff(color, x, y, r, h) {
    for (let i = -h; i <= h; i += 3) {
      const half = Math.floor(r * Math.sqrt(1 - (i * i) / (h * h)));
      box(color, x - half, y + i, half * 2, 3);
    }
  }
  const mid = Math.floor(width / 2);
  const sky = c.createLinearGradient(0, 0, 0, 236);
  sky.addColorStop(0, '#4aabf1');
  sky.addColorStop(0.68, '#99e0fb');
  sky.addColorStop(1, '#ffeebf');
  box(sky, 0, 0, width, 300);
  for (let i = 0; i < 40; i++) box('#ffffff35', rand(width), rand(200), rand(80) + 6, 2);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 15; i++) {
      const x = mid + side * (95 + rand(Math.floor(width / 2)));
      const y = 110 + rand(98);
      const r = 15 + rand(46);
      puff('#c2ebfa', x, y, r * 1.8, r * 0.61);
      puff('#fffef0', x - 4, y - 8, r * 1.6, r * 0.6);
      puff('#fffef0', x + r, y - 1, r, r * 0.36);
      box('#fffef0', x - r * 2, y, r * 4, 5);
    }
  }
  for (let x = 0; x < width; x += 10) {
    const y = 190 + Math.sin(x / 47) * 24 + rand(8);
    box('#7fbcd0', x, y, 10, 110);
    box('#68aca8', x, 216 + Math.cos(x / 34) * 14 + rand(6), 10, 90);
  }
  function bush(x, y, r, colors) {
    puff(colors[0], x, y, r, r * 0.68);
    for (let i = 0; i < 26; i++) {
      const dx = rand(r * 2) - r;
      const dy = Math.round(Math.sqrt(r * r - dx * dx) * 0.57);
      const sz = Math.max(3, rand(r * 0.28) + r * 0.18);
      puff(colors[1], x + dx, y - dy + rand(r * 0.38), sz, sz * 0.85);
      puff(colors[2], x + dx - 2, y - dy - 2, sz * 0.78, sz * 0.53);
    }
    for (let i = 0; i < r * 2; i++) {
      const dx = rand(r * 2) - r;
      const dy = Math.sqrt(r * r - dx * dx);
      box(colors[2 + rand(2)], x + dx, y - 0.74 * dy + rand(dy * 0.55), 2 + rand(4), 2);
    }
  }
  const green = ['#20544a', '#2c8050', '#58ac47', '#acdb52'];
  const dark = ['#133a45', '#1d6150', '#319250', '#71bd47'];
  for (let x = 0; x < width + 50; x += 27) bush(x, 260, 32 + rand(20), green);
  box('#88c750', 0, 299, width, 181);
  for (let i = 0; i < 3800; i++)
    box(['#73b34a', '#a3d555', '#cbe564'][rand(3)], rand(width), 299 + rand(181), 2 + rand(5), 2);
  box('#d3be97', 0, 316, width, 18);
  box('#f8e8bb', 0, 317, width, 3);
  for (let y = 310; y < 480; y++) {
    const edge = 97 + (y - 310) * 1.04;
    box('#947965', mid - edge - 8, y, edge * 2 + 16, 1);
    box('#fff3cc', mid - edge - 5, y, edge * 2 + 10, 1);
    box('#e5cdab', mid - edge, y, edge * 2, 1);
    if (y % 16 === 0) box('#c7ad91', mid - edge, y, edge * 2, 1);
    for (let x = -6; x <= 6; x++)
      box('#c7ad91', mid + ((x + 0.5 * (Math.floor(y / 16) % 2)) * edge) / 7, y, 1, 1);
  }

  function roof(x, y, w, height) {
    box('#713948', x - 5, y, w + 10, 9);
    for (let i = 0; i < height; i++) {
      const inset = Math.round(i * 1.48);
      box(i % 5 === 0 ? '#b64038' : '#df5137', x + inset, y - i, w - inset * 2, 1);
      for (let j = 0; j < w - inset * 2; j += 9) box('#f47845', x + inset + j, y - i, 2, 1);
    }
    box('#983740', x + height * 1.45 - 4, y - height - 2, w - height * 2.9 + 8, 4);
    box('#ffad61', x - 5, y, w + 10, 2);
  }
  function glass(x, y, w, h) {
    box('#48455a', x - 3, y - 3, w + 6, h + 6);
    box('#30628b', x, y, w, h);
    box('#65b4d7', x, y + 4, w, h - 4);
    for (let j = 0; j < h - 4; j++) {
      box('#97daed', x + w - 7 - j * 0.5, y + 4 + j, 5, 1);
      box('#9ad5e7', x + w - 13 - j * 0.5, y + 4 + j, 2, 1);
    }
    box('#314964', x + w / 2 - 1, y, 2, h);
    box('#314964', x, y + 6, w, 2);
  }
  const wing = 310;
  box('#ba8660', mid - wing, 203, wing * 2, 108);
  for (const y of [208, 258]) {
    box('#ffe7b2', mid - wing, y, wing * 2, 45);
    box('#d09870', mid - wing, y, wing * 2, 7);
    for (let x = mid - wing + 12; x < mid + wing - 26; x += 40) glass(x, y + 12, 26, 26);
    box('#ad5942', mid - wing - 4, y + 42, wing * 2 + 8, 8);
    box('#fff4ca', mid - wing - 4, y + 42, wing * 2 + 8, 4);
  }
  roof(mid - wing - 10, 202, wing * 2 + 20, 31);
  box('#a1533e', mid - 110, 184, 220, 126);
  box('#fff0c7', mid - 103, 184, 206, 126);
  box('#d3a77c', mid - 103, 189, 206, 11);
  roof(mid - 122, 185, 244, 30);
  box('#8c5147', mid - 83, 198, 166, 45);
  c.drawImage(art.papan_nama_kampus_b, mid - 80, 196);
  box('#473948', mid - 94, 246, 188, 64);
  for (let j = -2; j <= 2; j++) glass(mid + j * 32 - 14, 256, 28, 49);
  for (const x of [mid - 103, mid - 77, mid + 62, mid + 88]) {
    box('#d59e71', x, 246, 15, 64);
    box('#fff5cf', x, 247, 11, 63);
    box('#ba6647', x - 2, 300, 19, 10);
  }
  box('#80403d', mid - 116, 240, 232, 10);
  box('#e56339', mid - 118, 239, 236, 6);
  box('#ffa453', mid - 118, 239, 236, 2);
  for (let j = 0; j < 3; j++) {
    box('#a48878', mid - 109 - j * 6, 308 + j * 5, 218 + j * 12, 5);
    box('#ffebc6', mid - 109 - j * 6, 308 + j * 5, 218 + j * 12, 2);
  }
  const flagX = mid - 153;
  box('#465361', flagX, 126, 3, 188);
  box('#fbf2ca', flagX, 126, 1, 188);
  box('#f7b947', flagX - 1, 124, 5, 5);
  for (let j = 0; j < 44; j++) {
    const y = 130 + Math.sin(j / 7) * 2;
    box('#f33635', flagX - j - 1, y, 1, 13);
    box('#fffbe9', flagX - j - 1, y + 13, 1, 13);
  }
  for (const side of [-1, 1]) {
    const edge = Math.max(128, Math.min(255, Math.floor(width * 0.36)));
    for (let i = 0; i < 8; i++) bush(mid + side * (120 + i * 29), 307, 17 + rand(7), green);
    c.drawImage(art.pohon_palem, mid + side * edge - 64, 135, 128, 192);
    c.drawImage(art.lampu_taman, mid + side * 180 - 24, 251, 48, 96);
    c.drawImage(art.bangku_taman, mid + side * 252 - 64, 302, 128, 80);
    const x = mid + side * Math.max(202, Math.floor(width * 0.44));
    box('#483544', x - 17, 130, 36, 260);
    box('#815039', x - 10, 130, 18, 260);
    box('#ad6940', x - 10, 150, 6, 219);
    for (let j = 0; j < 85; j++) box('#503335', x + side * j, 235 - j, 6, 29);
    for (let j = 0; j < 7; j++) {
      bush(x + rand(115) - 58, 95 + rand(90), 57 + rand(28), dark);
    }
    for (let j = 0; j < 7; j++) bush(x + rand(140) - 70, rand(110) - 25, 75, green);
    for (let j = 0; j < 8; j++) bush(mid + side * (231 + j * 36), 410, 32 + rand(17), green);
    for (let j = 0; j < 10; j++) bush(mid + side * (177 + j * 34), 486, 39 + rand(22), dark);
    for (let j = 0; j < 90; j++) {
      const x = mid + side * (198 + rand(width * 0.5));
      const y = rand(2) ? 455 + rand(24) : 386 + rand(31);
      const color = ['#fff3da', '#ff8265', '#ffb526', '#f35953'][rand(4)];
      box(color, x, y, 6, 3);
      box(color, x + 2, y - 2, 3, 7);
      box('#ffda58', x + 2, y, 2, 2);
    }
  }
  return layer;
}

let backdrop;
export function title(ctx, time) {
  const w = ctx.canvas.width;
  if (backdrop?.width !== w) backdrop = scenery(w);
  ctx.drawImage(backdrop, 0, 0);
  const mid = Math.floor(w / 2);
  for (const s of [-1, 1]) {
    const x = mid + s * Math.min(149, Math.round(w * 0.39));
    const scale = w < 380 ? 1 : 2;
    ctx.fillStyle = '#73444060';
    ctx.fillRect(x - 16 * scale, 411, 32 * scale, 5);
    ctx.fillRect(x - 12 * scale, 409, 24 * scale, 10);
    actor(ctx, s === -1 ? 'raden' : 'ajeng', x, 414, time + (s + 1) * 0.13, 0, 'idle', scale);
  }
  for (let i = 0; i < 23; i++) {
    const x = Math.floor((i * 127 + time * 14 + Math.sin(time + i) * 16) % w);
    const y = Math.floor((i * 71 + time * 21) % 480);
    ctx.fillStyle = i % 2 ? '#ffffaa' : '#aff050';
    ctx.fillRect(x, y, 4, 2);
    ctx.fillRect(x + 3, y - 1, 2, 2);
  }
}
