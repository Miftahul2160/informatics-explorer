export const art = {};
export const cast = [
  'raden',
  'ajeng',
  'kaprodi',
  'asdos',
  'ict',
  'dosen_wali',
  'kahim',
  'mahasiswa',
  'mahasiswi',
  'tendik',
];

export async function loadArt() {
  const paths = {
    inside: 'tiles/tileset_interior',
    outside: 'tiles/tileset_eksterior',
    newQuest: 'ui/penanda_quest_baru_4frame',
    finish: 'ui/penanda_quest_selesai_4frame',
    lock: 'ui/ikon/terkunci',
    drive: 'items/flashdisk_materi_praktikum',
  };
  const response = await fetch('Asset/objects/_atlas_objek.json');
  for (const name of Object.keys(await response.json())) paths[name] = 'objects/' + name;
  for (const id of cast) {
    for (const action of ['idle', 'jalan', 'lari']) {
      if (action === 'lari' && !['raden', 'ajeng'].includes(id)) continue;
      paths[id + action] = 'characters/' + id + '/spritesheet/' + id + '_' + action;
    }
  }
  await Promise.all(
    Object.entries(paths).map(async ([name, path]) => {
      const img = new Image();
      img.src = 'Asset/' + path + '.png';
      await img.decode();
      art[name] = img;
    }),
  );
}

export function actor(ctx, id, x, y, time, face = 0, action = 'idle', scale = 1) {
  const fps = { idle: 2, jalan: 8, lari: 12 }[action];
  const frame = Math.floor(time * fps) % (action === 'idle' ? 2 : 4);
  ctx.drawImage(
    art[id + action],
    frame * 48,
    face * 64,
    48,
    64,
    x - 24 * scale,
    y - 61 * scale,
    48 * scale,
    64 * scale,
  );
}

export function portrait(id, mood = 'normal') {
  return (
    '<img class="portrait" src="Asset/characters/' + id + '/potret/' + id + '_' + mood + '.png" alt="">'
  );
}

export const icon = (name) => '<img class="icon" src="Asset/ui/ikon/' + name + '.png" alt="">';
export const item = (name) => '<img class="item" src="Asset/items/' + name + '.png" alt="">';
