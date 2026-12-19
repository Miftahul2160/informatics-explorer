import { art } from '../render/assets.js';

export const width = 1536;
export const height = 992;
export const rooms = [
  ['Perpustakaan', 5],
  ['Lab Komputer', 2],
  ['Ruang Riset', 4],
  ['Ruang Himpunan', 3],
  ['Lobi Kampus B', 0],
  ['Ruang Dosen', 4],
  ['Kantin & Selasar', 6],
];
export function zone(x, y) {
  if (y >= 704) return 6;
  return Math.floor(y / 352) * 3 + Math.floor(x / 512);
}
export const destinations = [
  [248, 200],
  [760, 200],
  [1272, 200],
  [248, 552],
  [760, 552],
  [1272, 552],
  [760, 808],
];
export const entities = [];
export const targets = {};
const walls = [];
function wall(x, y, w, h) {
  walls.push({ x, y, w, h });
}

export function setupCampus() {
  function add(room, name, x, y, id, label, decor = false) {
    x += (room % 3) * 512;
    y += Math.floor(room / 3) * 352;
    const npc = !art[name];
    const entity = { name, x, y, id, label, room, npc, decor };
    entities.push(entity);
    if (id) targets[id] = entity;
    if (decor) return;
    const w = npc ? 20 : art[name].width - 8;
    const h = npc ? 12 : Math.min(28, art[name].height - 5);
    wall(x - w / 2, y - h, w, h);
  }
  for (let i = 0; i < 6; i++) {
    const x = (i % 3) * 512,
      y = Math.floor(i / 3) * 352;
    const gap = i < 3 ? 0 : 32;
    wall(x, y, 256 - gap, 72);
    wall(x + 256 + gap, y, 256 - gap, 72);
    if (i % 3) {
      wall(x - 8, y, 16, 184);
      wall(x - 8, y + 272, 16, 80);
    }
    wall(x, y + 340, 224, 12);
    wall(x + 288, y + 340, 224, 12);
    add(i, 'tanaman_pot', 32, 123);
    add(i, 'tanaman_pot', 480, 123);
    add(i, 'jam_dinding', 400, 38, null, null, true);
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
  add(4, 'tendik', 323, 112, 'tendik', 'Pak Budi · Tendik');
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
  poster(5, 'layar_proyektor', 360);
  add(5, 'podium_presentasi', 360, 165, 'pitch', 'Podium Demo Day');
  for (const x of [320, 368, 416]) object(5, 'kursi_kantor', x, 274);
  object(5, 'sofa_lobi', 105, 290);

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
}

export function passable(x, y, unlocked) {
  if (x < 18 || x > width - 18 || y < 76 || y > height - 14) return false;
  if (!unlocked && zone(x, y) === 2) return false;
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
    for (const next of [n + 1, n - 1, n + columns, n - columns]) {
      if (visited[next] !== -1) continue;
      const dest = point(next);
      if (!passable(dest.x, dest.y, unlocked)) continue;
      visited[next] = n;
      queue.push(next);
    }
  }
  return null;
}
