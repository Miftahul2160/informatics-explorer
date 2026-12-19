import { art } from '../render/assets.js';
import {
  floors,
  floorY,
  floorAt,
  floorOf,
  rooms,
  entities,
  targets,
  landings,
  destinations,
} from '../world/map.js';
import { goal, unlocked } from '../systems/story.js';
import { show, panel } from './panel.js';

const labels = [
  'Pustaka',
  'Lab',
  'Riset',
  'Hima',
  'Lobi',
  'Dosen',
  'Kantin',
  'Auditorium',
  'Kelas',
  'Studio',
];
const furniture = ['meja', 'kursi', 'konter', 'sofa', 'bangku', 'rak', 'panel', 'podium', 'papan'];

export function plan(canvas, player, floor, large = false, path = []) {
  const c = canvas.getContext('2d');
  const top = floorY(floor);
  const active = targets[goal(player)];
  const current = floorAt(player.y);
  const s = canvas.width / 1536;
  const mapHeight = floor === 1 ? 768 : 480;
  const sy = canvas.height / mapHeight;
  function block(color, x, y, w, h) {
    c.fillStyle = color;
    c.fillRect(Math.round(x * s), Math.round(y * sy), Math.ceil(w * s), Math.ceil(h * sy));
  }
  function dot(color, x, y, r) {
    c.beginPath();
    c.arc(x * s, y * sy, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
    c.lineWidth = large ? 3 : 2;
    c.strokeStyle = '#21243b';
    c.stroke();
  }
  function label(text, x, y, highlight = false) {
    c.font = large ? '800 24px Nunito' : '800 19px Nunito';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const w = c.measureText(text).width;
    c.fillStyle = highlight ? '#ffdb6f' : '#243555';
    c.fillRect(x * s - w / 2 - 6, y * sy - 14, w + 12, 28);
    c.fillStyle = highlight ? '#252337' : 'white';
    c.fillText(text, x * s, y * sy);
  }
  block('#282f4b', 0, 0, 1536, mapHeight);
  block('#d9cbb3', 12, 352, 1512, 119);
  if (floor === 1) {
    block('#6eac72', 0, 470, 1536, 298);
    block('#d9cbb3', 16, 470, 1504, 178);
  }
  floors[floor - 1].forEach((room, i) => {
    const x = i * 512;
    const locked = room === 2 && !unlocked(player);
    block(locked ? '#848096' : ['#ecd5b1', '#b3d4de', '#c6bce3'][i], 12 + x, 12, 488, 324);
    if (!locked) {
      block('#d9cbb3', x + 219, 331, 74, 32);
      if (i !== 0) block('#d9cbb3', x - 18, 185, 36, 85);
    }
  });
  for (const obj of entities) {
    if (floorAt(obj.y) !== floor || obj.stairs || obj.decor) continue;
    if (obj.npc) {
      if (large) dot('#fff7e4', obj.x, obj.y - top, 5);
      continue;
    }
    if (obj.name.startsWith('pohon')) dot('#377658', obj.x, obj.y - top - 44, large ? 11 : 6);
    if (!furniture.some((word) => obj.name.startsWith(word))) continue;
    block('#806e69', obj.x - art[obj.name].width / 2, obj.y - top - 28, art[obj.name].width, 28);
  }
  for (const x of landings) {
    block('#475573', x - 60, 371, 120, 77);
    for (let k = 0; k < 4; k++) block('#fff5dc', x - 47, 380 + 16 * k, 94, 6);
  }
  const stair = player.x < 768 ? landings[0] : landings[1];
  if (active && current === floor && floorOf(active.room) !== floor) {
    block('#ffba31', stair - 60, 370, 120, 80);
    label('L' + floorOf(active.room), stair, 408, true);
  }
  for (const step of path) {
    if (floorAt(step.y) === floor) block('#1a89af', step.x - 6, step.y - top - 6, 12, 12);
  }
  floors[floor - 1].forEach((room, i) => {
    const word = large ? rooms[room][0] : labels[room];
    label(room === 2 && !unlocked(player) ? 'Terkunci' : word, i * 512 + 256, 62, active?.room === room);
  });
  if (floor === 1) label(large ? rooms[6][0] : labels[6], 768, 575, active?.room === 6);
  if (active && floor === floorOf(active.room)) dot('#ffc422', active.x, active.y - top, large ? 11 : 8);
  if (floor === current) dot('#39f4fa', player.x, player.y - top, large ? 10 : 7);
}

export function campusMap(player, walk) {
  const target = targets[goal(player)];
  const current = floorAt(player.y);
  function open(floor) {
    const buttons = floors
      .map(
        (_, index) =>
          '<button class="' +
          (index + 1 === floor ? 'selected' : '') +
          '">Lt. ' +
          (index + 1) +
          '</button>',
      )
      .join('');
    const roomsHere = [...floors[floor - 1]];
    if (floor === 1) roomsHere.push(6);
    show(
      'Gedung 1 · Coal Mill',
      `
   <div class="row tabs">${buttons}</div>
   <canvas class="floorplan" width="960" height="${floor === 1 ? 480 : 300}"></canvas>
   <div class="legend"><span>● Kamu · Lt. ${current}</span><b>● NPC</b>${target ? '<kbd>● Tujuan · Lt. ' + floorOf(target.room) + '</kbd>' : ''}</div>
   <small>Pilih ruang di denah atau daftar untuk berjalan ke sana.</small>
   <div class="map">${roomsHere.map((i) => '<button>' + rooms[i][0] + '</button>').join('')}</div>
   `,
      target ? [['Ikuti misi aktif', () => walk(target.id), true]] : [],
    );
    const canvas = panel.querySelector('.floorplan');
    plan(canvas, player, floor, true);
    panel.querySelectorAll('.tabs button').forEach((b, i) => (b.onclick = () => open(i + 1)));
    panel
      .querySelectorAll('.map button')
      .forEach((b, i) => (b.onclick = () => walk(null, ...destinations[roomsHere[i]])));
    canvas.onclick = (e) => {
      const x = (e.offsetX / canvas.clientWidth) * 1536;
      const y = (e.offsetY / canvas.clientHeight) * (floor === 1 ? 768 : 480);
      if (y >= 352 && y < 480) {
        const stairs = landings.find((px) => Math.abs(px - x) < 70);
        if (stairs) return walk('stairs' + (floor - 1) + '-' + stairs);
        return walk(null, x, floorY(floor) + 408);
      }
      const room = y >= 480 ? 6 : floors[floor - 1][Math.floor(x / 512)];
      walk(null, ...destinations[room]);
    };
  }
  open(current);
}
