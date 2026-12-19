export const wardrobe = {
  hair: ['Belah samping', 'Ikal pendek', 'Bob', 'Kuncir', 'Hijab', 'Cepak'],
  skin: ['Porselen', 'Kuning langsat', 'Sawo matang', 'Cokelat', 'Gelap'],
  shirt: ['Varsity biru', 'Hoodie sage', 'Kemeja gading', 'Jaket marun', 'Kaus jingga', 'Blazer nila'],
  bottom: ['Jeans', 'Chino krem', 'Rok navy', 'Rok lilac', 'Celana hitam'],
  shoes: ['Sneakers putih', 'Kanvas hitam', 'Sneakers merah', 'Sneakers biru'],
};
const skins = ['#ffe0c0', '#f8bd88', '#db925f', '#b66e49', '#844837'];
const shirts = ['#396ac0', '#479482', '#f5d69e', '#b84352', '#ee9234', '#765da8'];
const bottoms = ['#416897', '#ba8d5f', '#384571', '#a57ba4', '#414057'];
const shoes = ['#fff4d9', '#393852', '#ed5143', '#4684ce'];
const ink = '#211c34';
const styles = {
  raden: [0, 1, 0, 0, 0],
  ajeng: [4, 1, 1, 2, 0],
  kaprodi: [4, 2, 3, 4, 1],
  dosen_wali: [5, 2, 2, 4, 1],
  ict: [5, 3, 0, 1, 1],
  asdos: [3, 1, 3, 0, 2],
  kahim: [1, 2, 3, 4, 0],
  tendik: [0, 3, 2, 4, 1],
  mahasiswa: [1, 2, 4, 0, 0],
  mahasiswi: [2, 1, 5, 3, 0],
};
export function outfit(id, values = styles[id]) {
  return Object.fromEntries(Object.keys(wardrobe).map((key, i) => [key, values[i]]));
}
const tones = new Map();
function shade(color, step) {
  const key = color + step;
  if (!tones.has(key)) {
    const n = parseInt(color.slice(1), 16);
    const channels = [16, 8, 0].map((s) => Math.min(255, Math.max(0, ((n >> s) & 255) + step)));
    tones.set(key, 'rgb(' + channels.join(',') + ')');
  }
  return tones.get(key);
}

// Draw around a fixed foot anchor. The head and torso never shift sideways between frames.
function figure(c, id, look, face, stride, blink, mood) {
  const side = face === 1 || face === 2,
    back = face === 3;
  const skin = skins[look.skin],
    cloth = shirts[look.shirt],
    lower = bottoms[look.bottom];
  const skirt = look.bottom === 2 || look.bottom === 3;
  const hijab = look.hair === 4;
  const hair = hijab
    ? id === 'kaprodi'
      ? '#a83152'
      : '#526da9'
    : look.hair === 3
      ? '#70392e'
      : '#382a39';
  const jacket = [0, 3, 5].includes(look.shirt);
  function rect(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function patch(color, x, y, w, h) {
    rect(ink, x + 1, y, w - 2, h);
    rect(ink, x, y + 1, w, h - 2);
    rect(shade(color, -33), x + 1, y + 1, w - 2, h - 2);
    rect(color, x + 1, y + 1, w - 3, h - 4);
  }
  function leg(sign) {
    const swing = sign * stride;
    const lift = Math.max(0, -swing);
    const hip = side ? -4 : sign * 4 - 4;
    const foot = hip + (side ? swing : 0);
    const end = 61 - lift;
    for (let j = 0; j < 16 - lift; j++) {
      const x = hip + (side ? Math.round((swing * j) / (15 - lift)) : 0);
      const taper = j >= 8 ? 1 : 0;
      rect(ink, x + taper, 41 + j, 8 - taper, 1);
      rect(shade(lower, -30), x + 1 + taper, 41 + j, 6 - taper, 1);
      rect(lower, x + 1 + taper, 41 + j, 4 - taper, 1);
      if (j === 7 || j === 13) rect(shade(lower, 20), x + 2, 41 + j, 3, 1);
    }
    const x = foot + (side ? 0 : sign < 0 ? -1 : 0);
    patch(shoes[look.shoes], x, end - 6, side ? 11 : 9, 6);
    rect('#fff5e2', x + 1, end - 2, side ? 9 : 7, 1);
    rect(shade(shoes[look.shoes], -56), x + 2, end - 5, 4, 1);
  }
  function arm(sign) {
    const swing = sign * stride;
    const x = side ? -3 : sign * 9 - 3;
    const dy = side ? Math.abs(swing) * 0.5 : Math.max(0, swing * 0.7);
    const shift = side ? -swing : sign;
    const hand = x + shift;
    patch(skin, hand, 40 - dy, 6, 6);
    rect(shade(skin, 25), hand + 2, 42 - dy, 2, 2);
    for (let j = 0; j < 14; j++) {
      const px = x + Math.round((shift * j) / 13);
      const py = 28 + j - Math.round((dy * j) / 13);
      rect(ink, px, py, 6, 1);
      rect(j > 10 ? '#fff1cd' : shade(cloth, -34), px + 1, py, 4, 1);
      if (j < 10) rect(cloth, px + 1, py, 3, 1);
      if (j > 5 && look.shirt === 4) rect(skin, px + 1, py, 4, 1);
    }
    rect(shade(cloth, 26), x + 1, 29, 3, 2);
  }
  c.save();
  c.translate(24, 0);
  if (face === 1) c.scale(-1, 1);
  leg(-1);
  leg(1);
  if (skirt) {
    for (let y = 0; y < 13; y++) {
      const w = (side ? 6 : 8) + Math.floor(y / 4);
      rect(ink, -w, 41 + y, w * 2, 1);
      if (y < 12) {
        rect(lower, -w + 1, 41 + y, w * 2 - 2, 1);
        for (let dx = -w + 4; dx < w - 1; dx += 5) rect(shade(lower, -27), dx, 41 + y, 2, 1);
      }
    }
  }
  if (side) arm(-1);
  const w = side ? 7 : 9;
  patch(cloth, -w, 26, w * 2, 18);
  rect(shade(cloth, -32), -w + 2, 40, 2 * w - 4, 2);
  if (side) patch('#455374', -11, 28, 7, 14);
  if (!side && !back) {
    rect('#fff4dc', -3, 27, 6, jacket ? 14 : 3);
    for (const s of [-1, 1]) {
      rect(shade(cloth, -42), s * 6 - 1, 28, 2, 12);
      rect('#f5d06e', s * 5, 29, 1, 4);
      rect('#ea9846', s * 3, 31, 1, 4);
    }
    patch('#edf4ff', -2, 34, 5, 6);
    rect('#508fc1', -1, 35, 3, 2);
    rect('#ffdc75', 4, 32, 2, 2);
  }
  if (back) {
    patch('#354364', -7, 27, 14, 15);
    patch('#526894', -6, 33, 12, 8);
    rect('#e9a444', -2, 34, 4, 2);
  }
  if (!side) arm(-1);
  arm(1);

  // Taper the jaw below the ears and layer bangs over the forehead.
  if (look.hair === 3 && (side || back)) patch(hair, -14, 11, 8, 18);
  if (hijab || look.hair === 2) patch(hair, -11, 10, 22, hijab ? 21 : 17);
  const crown = [5, 8, 9, 10, 11, 11, 12, 12, 12, 12, 11, 11, 11, 11, 11, 11, 11, 11, 10, 9];
  crown.forEach((r, y) => {
    rect(ink, -r, 3 + y, r * 2, 1);
    if (y > 0) {
      rect(shade(hair, -14), 1 - r, 3 + y, r * 2 - 2, 1);
      rect(hair, 1 - r, 3 + y, r * 2 - 4, 1);
    }
  });
  if (look.hair === 0) {
    rect(ink, 1, 1, 3, 3);
    rect(ink, -1, 2, 4, 2);
    rect(hair, -3, 4, 7, 3);
    rect(ink, -12, 9, 4, 5);
    rect(hair, -11, 9, 6, 4);
  }
  if (!back) {
    const center = side ? 3 : 0;
    for (let y = 0; y < 15; y++) {
      const r = (side ? 7 : 9) - Math.max(0, y - 9);
      rect(ink, center - r, 13 + y, r * 2, 1);
      rect(shade(skin, -27), center - r + 1, 13 + y, r * 2 - 2, 1);
      if (y < 13) rect(skin, center - r + 2, 13 + y, r * 2 - 3, 1);
    }
    if (!hijab && side) patch(skin, -4, 18, 5, 6);
    for (const x of side ? [5] : [-5, 3]) {
      rect(ink, x - 1, mood === 'bingung' ? 15 : 16, 4, 1);
      rect(ink, x, blink ? 20 : 18, 3, blink ? 1 : 4);
      if (!blink) rect('white', x, 18, 1, 1);
      rect(shade(skin, -35), x - 1, 22, 3, 1);
    }
    if (['dosen_wali', 'asdos', 'tendik'].includes(id)) {
      for (const x of side ? [3] : [-7, 1]) {
        rect(ink, x, 17, 6, 1);
        rect(ink, x, 22, 6, 1);
        rect(ink, x, 18, 1, 4);
        rect(ink, x + 5, 18, 1, 4);
      }
      if (!side) rect(ink, -1, 18, 2, 1);
    }
    rect('#823e41', side ? 6 : -1, 24, mood === 'senang' ? 4 : 2, 1);
  }
  if (back) patch(hair, -10, 9, 20, 17);
  rect(hair, -9, 9, 18, 5);
  if (!back && !hijab) {
    const bangs = [
      [7, 4, 3, 4, 2, 1, 0, 2, 5],
      [5, 3, 5, 2, 4, 2, 4, 1, 4],
      [6, 2, 2, 2, 3, 2, 2, 1, 6],
      [5, 5, 2, 1, 1, 2, 2, 4, 5],
      [],
      [2, 1, 0, 0, 1, 0, 1, 0, 2],
    ][look.hair];
    bangs.forEach((n, i) => rect(hair, i * 2 - 9, 12, 2, n));
  }
  if (look.hair === 1) for (let x = -10; x < 10; x += 5) patch(hair, x, 3 + (x % 3), 6, 7);
  if (hijab) {
    rect(shade(hair, 34), -7, 10, 14, 2);
    rect(shade(hair, 34), -9, 12, 2, 10);
    for (let j = 0; j < 5; j++) rect(shade(hair, -20), -9 + j, 27 + j, 18 - j * 2, 1);
    rect(shade(hair, 30), -7, 26, 3, 2);
    rect(shade(hair, 30), -4, 28, 5, 2);
    rect('#f7d168', 6, 27, 2, 2);
  }
  rect(shade(hair, 33), -7, 7, 5, 2);
  rect(shade(hair, 25), -2, 6, 3, 2);
  rect(shade(hair, 19), 4, 8, 3, 1);
  if (look.hair === 0) {
    rect(shade(hair, 32), -8, 9, 3, 2);
    rect(shade(hair, -16), -5, 11, 4, 2);
    rect(shade(hair, -16), -1, 10, 3, 1);
  }
  if (id === 'ict') {
    patch('#3068a2', -11, 5, 22, 9);
    rect(ink, side ? -3 : -11, 12, side ? 18 : 22, 3);
    rect('#73a9dc', side ? -3 : -10, 12, side ? 17 : 20, 1);
  }
  c.restore();
}

const frames = new Map();
function sprite(id, look, face, stride, blink, mood = 'normal') {
  const key = [id, ...Object.values(look), face, stride, blink, mood].join('/');
  if (!frames.has(key)) {
    const bitmap = document.createElement('canvas');
    bitmap.width = 48;
    bitmap.height = 64;
    figure(bitmap.getContext('2d'), id, look, face, stride, blink, mood);
    frames.set(key, bitmap);
  }
  return frames.get(key);
}

export function actor(ctx, id, x, y, time, face = 0, action = 'idle', scale = 1, look = outfit(id)) {
  const run = action === 'lari';
  const phase = Math.floor(time * (run ? 14 : 9)) % 4;
  const stride = action === 'idle' ? 0 : [0, 1, 0, -1][phase] * (run ? 6 : 4);
  const frame = sprite(id, look, face, stride, time % 4 > 3.84);
  ctx.drawImage(frame, x - 24 * scale, y - 61 * scale, 48 * scale, 64 * scale);
}

export function portrait(id, mood = 'normal', look = outfit(id)) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  canvas.getContext('2d').drawImage(sprite(id, look, 0, 0, false, mood), -8, 0);
  return '<img class="portrait" src="' + canvas.toDataURL() + '" alt="">';
}
