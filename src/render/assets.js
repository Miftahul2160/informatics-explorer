export const art = {};
export { actor, portrait } from './characters.js';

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
  await Promise.all(
    Object.entries(paths).map(async ([name, path]) => {
      const img = new Image();
      img.src = 'Asset/' + path + '.png';
      await img.decode();
      art[name] = img;
    }),
  );
}

export const icon = (name) => '<img class="icon" src="Asset/ui/ikon/' + name + '.png" alt="">';
export const item = (name) => '<img class="item" src="Asset/items/' + name + '.png" alt="">';
