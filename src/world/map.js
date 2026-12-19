import { art } from '../render/assets.js';
import { outfit } from '../render/characters.js';

export const width = 1536,
  height = 1728;
export const rooms = [
  ['Perpustakaan', 5],
  ['Lab Komputer', 2],
  ['Ruang Riset', 4],
  ['Ruang Himpunan', 3],
  ['Lobi & Kantor', 0],
  ['Ruang Dosen', 4],
  ['Kantin & Selasar', 6],
  ['Auditorium', 4],
  ['Kelas CM', 0],
  ['Studio Proyek', 3],
];
// Floors are stored north to south. The two landings link their navigation grids.
export const floors = [
  [7, 4, 0],
  [1, 8, 2],
  [3, 9, 5],
];
export const floorY = (floor) => (3 - floor) * 480;
export const floorAt = (y) => Math.max(1, 3 - Math.floor(y / 480));
export const floorOf = (room) => (room === 6 ? 1 : floors.findIndex((row) => row.includes(room)) + 1);
export function origin(room) {
  if (room === 6) return [0, 1440];
  const floor = floorOf(room);
  return [floors[floor - 1].indexOf(room) * 512, floorY(floor)];
}
export const destinations = rooms.map((room, i) => {
  const [x, y] = origin(i);
  return i === 6 ? [760, 1544] : [x + 248, y + 200];
});
export function zone(x, y) {
  if (y >= 1440) return 6;
  return floors[floorAt(y) - 1][Math.floor(x / 512)];
}
export const landings = [136, 1400];
export const entities = [];
export const targets = {};
const walls = [];
function wall(x, y, w, h) {
  walls.push({ x, y, w, h });
}
export function setupCampus() {
  function add(room, name, x, y, id, label, decor = false) {
    const [ox, oy] = origin(room);
    x += ox;
    y += oy;
    const npc = !art[name];
    const entity = { name, x, y, id, label, room, npc, decor, face: 0, action: 'idle' };
    entities.push(entity);
    if (id) targets[id] = entity;
    if (decor || npc) return entity;
    const w = art[name].width - 8;
    const h = Math.min(28, art[name].height - 5);
    wall(x - w / 2, y - h, w, h);
  }
  for (const [index, row] of floors.entries()) {
    const y = floorY(index + 1);
    wall(0, y, width, 72);
    for (const [col, i] of row.entries()) {
      const x = col * 512;
      if (col) {
        wall(x - 8, y, 16, 184);
        wall(x - 8, y + 272, 16, 80);
      }
      wall(x, y + 340, 224, 12);
      wall(x + 288, y + 340, 224, 12);
      add(i, 'tanaman_pot', 32, 123);
      add(i, 'tanaman_pot', 480, 123);
      add(i, 'jam_dinding', 400, 38, null, null, true);
    }
    if (index > 0) wall(0, y + 465, width, 15);
    for (const x of landings) {
      const id = 'stairs' + index + '-' + x;
      const stairs = {
        id,
        x,
        y: y + 408,
        room: zone(x, y + 408),
        stairs: true,
        label: 'Tangga · Lt. ' + (index + 1),
      };
      targets[id] = stairs;
      entities.push(stairs);
    }
  }
  const object = (room, name, x, y) => add(room, name, x, y);
  const poster = (room, name, x) => add(room, name, x, 56, null, null, true);
  for (const x of [84, 151, 360, 427]) object(0, x < 170 ? 'rak_buku_1' : 'rak_buku_2', x, 112);
  add(0, 'meja_baca', 120, 216, 'drive', 'Meja baca');
  add(0, 'meja_baca', 392, 216, 'book', 'Buku algoritma');
  add(0, 'mahasiswi', 321, 169, 'nina', 'Nina');
  for (const x of [100, 140, 372, 412]) object(0, 'kursi_kayu', x, 255);
  poster(0, 'poster_seminar_ai', 187);

  for (const x of [72, 111, 150]) object(1, 'rak_server_f0', x, 115);
  add(1, 'panel_jaringan', 439, 115, 'panel', 'Panel LAN');
  add(1, 'ict', 182, 170, 'ict', 'Teknisi ICT');
  add(1, 'asdos', 334, 170, 'asdos', 'Kak Dita · Asdos');
  add(1, 'meja_komputer', 390, 255, 'pc', 'Komputer praktikum');
  for (const x of [84, 150, 324]) object(1, 'meja_komputer', x, 255);
  for (const x of [92, 158, 332, 398]) object(1, 'kursi_kantor', x, 294);
  poster(1, 'papan_tulis', 258);

  add(2, 'meja_komputer', 256, 148, 'project', 'Laptop proyek');
  for (const x of [75, 114, 403, 442]) object(2, 'rak_server_f0', x, 113);
  object(2, 'meja_diskusi', 132, 267);
  object(2, 'meja_diskusi', 380, 267);
  poster(2, 'poster_hackathon', 171);
  poster(2, 'poster_seminar_ai', 334);

  object(3, 'banner_himpunan', 89, 130);
  object(3, 'sofa_himpunan', 154, 129);
  add(3, 'kahim', 180, 199, 'kahim', 'Kak Raka · Kahim');
  object(3, 'meja_diskusi', 373, 176);
  object(3, 'beanbag_biru', 348, 226);
  object(3, 'beanbag_oranye', 406, 215);
  object(3, 'sofa_himpunan', 100, 290);
  poster(3, 'mading_himpunan', 354);
  poster(3, 'poster_open_recruitment', 111);

  add(4, 'papan_quest', 95, 145, 'board', 'Papan misi');
  add(4, 'peta_denah_gedung', 418, 145, 'plan', 'Denah kampus');
  add(4, 'kaprodi', 192, 207, 'kaprodi', 'Bu Rini · Kaprodi');
  add(4, 'tendik', 316, 106, 'tendik', 'Pak Budi · Tendik');
  object(4, 'meja_informasi', 344, 174);
  object(4, 'sofa_lobi', 86, 290);
  object(4, 'sofa_lobi', 426, 290);
  object(4, 'vending_machine', 34, 314);
  poster(4, 'poster_hackathon', 132);
  poster(4, 'poster_seminar_ai', 170);

  add(5, 'dosen_wali', 165, 190, 'wali', 'Pak Adi · Dosen Wali');
  object(5, 'meja_dosen', 105, 154);
  object(5, 'lemari_arsip', 69, 113);
  object(5, 'rak_trofi', 179, 112);

  object(5, 'sofa_lobi', 105, 290);
  object(5, 'meja_dosen', 380, 160);
  poster(5, 'papan_tulis', 355);
  poster(7, 'layar_proyektor', 256);
  add(7, 'podium_presentasi', 256, 146, 'pitch', 'Podium Demo Day');
  for (const x of [92, 148, 204, 308, 364, 420]) {
    object(7, 'kursi_kantor', x, 215);
    object(7, 'kursi_kantor', x, 285);
  }
  poster(8, 'papan_tulis', 256);
  for (const x of [115, 390]) for (const y of [165, 265]) object(8, 'meja_baca', x, y);
  poster(9, 'poster_hackathon', 300);
  for (const x of [113, 395]) {
    object(9, 'meja_diskusi', x, 178);
    object(9, 'beanbag_oranye', x, 240);
  }
  add(6, 'konter_kantin', 622, 112, 'food', 'Kedai Bu Sari');
  add(6, 'mahasiswa', 869, 150, 'bayu', 'Bayu');
  add(6, 'bangku_taman', 942, 122, 'rest', 'Istirahat');
  for (const x of [92, 183, 366, 451, 1084, 1171, 1350, 1434]) {
    object(6, 'meja_kantin', x, 117);
    object(6, 'bangku_taman', x, 222);
  }
  for (let x = 48; x < width; x += 96) {
    object(6, x % 192 === 48 ? 'pohon_palem' : 'pohon_ketapang', x, 278);
    object(6, 'semak_bunga', x + 38, 281);
  }
  object(6, 'lampu_taman', 711, 200);
  object(6, 'lampu_taman', 825, 200);
  // Students pause at the ends of their desk aisles, keeping doors clear.
  const walks = [
    [0, 'Tari', 84, 195, 300],
    [0, 'Fadil', 305, 431, 300],
    [1, 'Vina', 64, 144, 171],
    [1, 'Dimas', 216, 308, 201],
    [2, 'Salsa', 130, 220, 181],
    [2, 'Rio', 300, 440, 175],
    [3, 'Eka', 104, 220, 239],
    [3, 'Arif', 285, 414, 278],
    [4, 'Mila', 68, 146, 208],
    [4, 'Rafi', 296, 447, 232],
    [5, 'Dewi', 85, 203, 220],
    [5, 'Fikri', 290, 440, 205],
    [6, 'Sari', 414, 640, 166],
    [6, 'Adit', 890, 1084, 211],
    [7, 'Dina', 120, 205, 159],
    [7, 'Rian', 305, 422, 162],
    [8, 'Nisa', 148, 246, 216],
    [8, 'Andi', 277, 408, 221],
    [9, 'Yuni', 164, 240, 268],
    [9, 'Bimo', 290, 398, 292],
  ];
  walks.forEach(([room, name, left, right, y], i) => {
    const id = 'student' + i;
    const npc = add(room, i % 2 ? 'mahasiswa' : 'mahasiswi', left, y, id, name);
    npc.look = outfit(npc.name, [
      (i * 5 + 2) % 6,
      (i + 1) % 5,
      (i + room) % 6,
      i % 2 ? [0, 1, 4][room % 3] : 2 + (room % 2),
      i % 4,
    ]);
    npc.left = npc.x;
    npc.right = npc.x + right - left;
    npc.x += Math.round(((right - left) * ((i * 7) % 11)) / 11);
    npc.dir = i % 2 ? 1 : -1;
    npc.speed = 22 + (i % 6) * 3;
    npc.student = i;
    npc.wait = 0;
  });
}

export function updateStudents(dt, player, chosen) {
  for (const npc of entities) {
    if (!npc.npc) continue;
    const dx = player.x - npc.x,
      dy = player.y - npc.y;
    npc.action = 'idle';
    if (chosen === npc.id || Math.hypot(dx, dy) < 50) {
      npc.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : dy > 0 ? 0 : 3;
      continue;
    }
    if (npc.student === undefined) {
      npc.face = 0;
      continue;
    }
    if (npc.wait > 0) {
      npc.wait -= dt;
      continue;
    }
    npc.face = npc.dir > 0 ? 2 : 1;
    npc.action = 'jalan';
    npc.x += dt * npc.dir * npc.speed;
    if (npc.x >= npc.right || npc.x <= npc.left) {
      npc.x = npc.dir === 1 ? npc.right : npc.left;
      npc.dir *= -1;
      npc.wait = 1.2 + (npc.student % 3);
      npc.face = npc.student % 3 === 0 ? 3 : 0;
    }
  }
}
export function passable(x, y, unlocked) {
  if (x < 18 || x > width - 18 || y < 76 || y > height - 14) return false;
  if (!unlocked && zone(x, y) === 2 && y % 480 < 352) return false;
  return !walls.some((r) => x > r.x - 7 && x < r.x + r.w + 7 && y > r.y - 3 && y < r.y + r.h + 6);
}

// Flood-fill the walkable campus in 16px steps. Stop within conversation range.
export function route(player, x, y, unlocked, radius = 12) {
  const columns = width / 16;
  const count = (columns * height) / 16;
  const visited = new Int32Array(count).fill(-1);
  const start = Math.floor(player.y / 16) * columns + Math.floor(player.x / 16);
  const queue = [start];
  const point = (n) => ({ x: (n % columns) * 16 + 8, y: Math.floor(n / columns) * 16 + 8 });
  visited[start] = start;
  for (let i = 0; i < queue.length; i++) {
    const n = queue[i],
      p = point(n);
    if (Math.hypot(p.x - x, p.y - y) <= radius) {
      const path = [];
      for (let k = n; k !== start; k = visited[k]) path.push(point(k));
      return path.reverse();
    }
    const links = [n + 1, n - 1, n + columns, n - columns];
    if (p.y < 1440 && p.y % 480 === 408 && landings.includes(p.x)) {
      if (p.y >= 480) links.push(n - 30 * columns);
      if (p.y < 960) links.push(n + 30 * columns);
    }
    for (const next of links) {
      if (visited[next] !== -1) continue;
      const dest = point(next);
      if (!passable(dest.x, dest.y, unlocked)) continue;
      visited[next] = n;
      queue.push(next);
    }
  }
  return null;
}
