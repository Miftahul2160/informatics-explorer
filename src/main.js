import { startLoop } from './core/loop.js';
import { art, loadArt, portrait, icon } from './render/assets.js';
import { title } from './render/title.js';
import { drawWorld, paintCampus, worldPoint } from './render/renderer.js';
import { customize } from './ui/creator.js';
import { campusMap, plan } from './ui/campus.js';
import { outfit } from './render/characters.js';
import {
  floorAt,
  floorY,
  floorOf,
  height,
  width,
  origin,
  updateStudents,
  passable,
  rooms,
  route,
  setupCampus,
  targets,
  zone,
} from './world/map.js';
import { story, stages, level, unlocked, goal } from './systems/story.js';
import { audible, effect, toggleSound, soundtrack } from './systems/audio.js';
import { menu } from './ui/menu.js';
import { close, help, notify, panel, show } from './ui/panel.js';

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const ui = document.querySelector('#ui');
const storageKey = 'informatics-explorer:campus-v1';
const held = new Set();
let player,
  adventure,
  path = [],
  destination,
  nearby,
  clock = 0,
  lastStep = 0;
let hud = {},
  saved,
  saveError = false;

function resize() {
  const ratio = innerWidth / innerHeight;
  canvas.height = player ? Math.min(520, Math.max(352, Math.round(720 / ratio))) : 480;
  canvas.width = player ? Math.min(1080, Math.round(canvas.height * ratio)) : Math.round(480 * ratio);
  if (player && canvas.width === 1080) canvas.height = Math.round(canvas.width / ratio);
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize);

function save() {
  if (!player) return;
  saved = { ...player, action: 'idle' };
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    if (!saveError) notify('Penyimpanan tidak tersedia. Progres hanya berlaku selama sesi ini.');
    saveError = true;
  }
}
function stopWalking() {
  path = [];
  destination = null;
  held.clear();
  if (player) player.action = 'idle';
}
function home() {
  stopWalking();
  player = null;
  menu(ui, saved ? () => start({ ...saved }) : null, create, help);
  close();
  resize();
  soundtrack('menu_utama');
}
function create() {
  customize(saved, (avatar, look, name) => {
    start({
      avatar,
      look,
      name,
      layout: 2,
      x: 768,
      y: 1213,
      face: 0,
      action: 'idle',
      stage: 0,
      side: 0,
      xp: 0,
      kp: 0,
      energy: 100,
      coffee: 1,
      meal: 0,
      book: false,
      path: null,
    });
    effect('quest_baru');
  });
}
function start(data) {
  player = data;
  player.look ??= outfit(player.avatar);
  if (player.layout !== 2) {
    // Legacy saves used two rows of three rooms and a single outdoor strip.
    const oldRoom = player.y >= 704 ? 6 : Math.floor(player.y / 352) * 3 + Math.floor(player.x / 512);
    const [ox, oy] = origin(oldRoom);
    player.x = ox + (oldRoom === 6 ? player.x : player.x % 512);
    player.y = oy + (oldRoom === 6 ? player.y - 704 : player.y % 352);
    player.layout = 2;
  }
  if (!passable(player.x, player.y, unlocked(player))) {
    player.x = 768;
    player.y = 1213;
  }
  adventure = story(player, save, walk, map);
  stopWalking();
  nearby = null;
  ui.innerHTML = `
    <div class="profile card">
      ${portrait(player.avatar, 'normal', player.look)}
      <div>
        <div class="line"><span id="name"></span><small id="level"></small></div>
        <div class="line">${icon('stamina')}<div class="meter"><span id="energy"></span></div><small id="count"></small></div>
        <div class="line">${icon('exp')}<div class="meter"><span id="xp"></span></div></div>
        <small id="kp"></small>
      </div>
    </div>
    <div class="area"></div>
    <div class="mission">
      <button class="minimap" aria-label="Peta kampus"><canvas width="420" height="210"></canvas></button>
      <button class="card" id="track"><div class="goal"></div><div id="objective"></div><small id="guide"></small></button>
    </div>
    <button class="prompt"></button>
    <div class="dock">
      <button id="map" title="Peta">${icon('peta')}<kbd>M</kbd></button>
      <button id="log" title="Misi">${icon('quest_log')}<kbd>Q</kbd></button>
      <button id="bag" title="Ransel">${icon('inventory')}<kbd>I</kbd></button>
      <button id="pause" title="Jeda">${icon('pengaturan')}<kbd>Esc</kbd></button>
    </div>`;
  hud = Object.fromEntries(
    [...ui.querySelectorAll('[id], .area, .prompt, .goal, .minimap')].map((el) => [
      el.id || el.classList[0],
      el,
    ]),
  );
  hud.name.textContent = player.name;
  hud.map.onclick = hud.minimap.onclick = map;
  hud.log.onclick = adventure.log;
  hud.bag.onclick = adventure.inventory;
  hud.pause.onclick = pause;
  hud.track.onclick = () => (goal(player) ? walk(goal(player)) : adventure.log());
  hud.prompt.onclick = interact;
  close();
  resize();
  updateHud();
  save();
}
function pause() {
  stopWalking();
  save();
  show(
    'Jeda',
    '<p>' + (saveError ? 'Progres hanya tersedia di sesi ini.' : 'Progres tersimpan otomatis.') + '</p>',
    [
      ['Lanjut bermain', close, true],
      ['Cara bermain', help],
      [
        audible ? 'Matikan suara' : 'Aktifkan suara',
        () => {
          toggleSound();
          pause();
        },
      ],
      ['Kembali ke menu utama', home],
    ],
  );
}
function map() {
  stopWalking();
  campusMap(player, walk);
}
function use(id) {
  const object = targets[id];
  if (!object.stairs) {
    if (object.npc) object.face = 0;
    return adventure.interact(id);
  }
  const current = floorAt(player.y);
  show(
    'Tangga · Lantai ' + current,
    '<p>Pilih lantai tujuan.</p>',
    [1, 2, 3]
      .filter((n) => n !== current)
      .map((n) => [
        'Lantai ' + n,
        () => {
          player.x = object.x;
          player.y = floorY(n) + 408;
          close();
          save();
          updateHud();
        },
      ]),
  );
}
function locked() {
  notify('Ruang Riset terkunci · Selesaikan MQ-03');
  effect('pintu_terkunci');
}
function walk(id, x, y) {
  if (panel.open) close();
  stopWalking();
  if (id) ({ x, y } = targets[id]);
  if (!unlocked(player) && zone(x, y) === 2 && y % 480 < 352) return locked();
  const steps = route(player, x, y, unlocked(player), id ? 51 : 18);
  if (!steps) return notify('Jalur terhalang. Pilih titik lain atau buka peta.');
  path = steps;
  destination = id;
  if (!path.length) arrive();
}
function arrive() {
  const id = destination;
  stopWalking();
  save();
  if (id && distance(targets[id]) < 70) use(id);
}
function distance(obj) {
  return Math.hypot(obj.x - player.x, obj.y - player.y);
}
function interact() {
  stopWalking();
  if (nearby) use(nearby.id);
  else notify('Dekati karakter atau objek dengan tanda misi.');
}
canvas.addEventListener('pointerdown', (e) => {
  if (!player || panel.open) return;
  const { x, y } = worldPoint(canvas, e);
  const target = Object.values(targets).find((o) => {
    if (floorAt(o.y) !== floorAt(player.y)) return false;
    if (o.stairs) return Math.abs(o.x - x) < 43 && Math.abs(o.y - y) < 41;
    const w = o.npc ? 38 : art[o.name].width;
    const h = o.npc ? 60 : art[o.name].height;
    const above = o.id === goal(player) ? 30 : 12;
    return Math.abs(x - o.x) < w / 2 && y > o.y - h - above && y < o.y + 6;
  });
  if (x >= 0 && x < width && y >= 0 && y < height && floorAt(y) === floorAt(player.y))
    walk(target?.id, x, y);
});

const directions = {
  KeyW: [0, -1],
  KeyS: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (panel.open) {
    if (e.repeat && ['Space', 'Escape', 'Enter'].includes(e.code)) e.preventDefault();
    if (e.code === 'Escape') {
      e.preventDefault();
      close();
    }
    return;
  }
  if (!player) {
    if (e.code === 'Enter' && document.activeElement === document.body)
      ui.querySelector('.primary')?.click();
    return;
  }
  const actions = {
    KeyM: map,
    KeyI: adventure.inventory,
    Tab: adventure.inventory,
    KeyQ: adventure.log,
    Escape: pause,
    KeyE: interact,
    Space: interact,
    Enter: interact,
  };
  if (directions[e.code] || e.code.startsWith('Shift')) {
    e.preventDefault();
    if (directions[e.code]) {
      path = [];
      destination = null;
    }
    held.add(e.code);
  } else if (actions[e.code]) {
    e.preventDefault();
    if (!e.repeat) {
      stopWalking();
      actions[e.code]();
    }
  }
});
window.addEventListener('keyup', (e) => held.delete(e.code));
window.addEventListener('blur', stopWalking);
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save();
});
document.addEventListener('click', (e) => {
  if (e.target.closest('button')) effect('menu_pilih');
});

function move(dt) {
  let dx = 0,
    dy = 0;
  const next = path[0];
  if (next && floorAt(next.y) !== floorAt(player.y)) {
    player.x = next.x;
    player.y = next.y;
    path.shift();
    if (!path.length) arrive();
    return;
  }
  if (next) {
    dx = next.x - player.x;
    dy = next.y - player.y;
  } else {
    for (const key of held) {
      if (!directions[key]) continue;
      dx += directions[key][0];
      dy += directions[key][1];
    }
  }
  const length = Math.hypot(dx, dy);
  if (!length && !next) {
    if (player.action !== 'idle') {
      player.action = 'idle';
      save();
    }
    return;
  }
  const run = held.has('ShiftLeft') || held.has('ShiftRight');
  const step = dt * (run ? 206 : next ? 166 : 122);
  const ratio = next && length <= step ? 1 : step / length;
  const x = player.x + dx * ratio,
    y = player.y + dy * ratio;
  const open = unlocked(player);
  const beforeX = player.x,
    beforeY = player.y;
  if (passable(x, player.y, open)) player.x = x;
  if (passable(player.x, y, open)) player.y = y;
  if (!open && zone(x, y) === 2 && y % 480 < 352 && !document.querySelector('#toast').textContent)
    locked();
  if (next && player.x === next.x && player.y === next.y) {
    path.shift();
    if (!path.length) return arrive();
  }
  if (player.x === beforeX && player.y === beforeY) {
    if (next) {
      stopWalking();
      notify('Jalur terhalang. Coba bergerak sedikit.');
    }
    player.action = 'idle';
    return;
  }
  player.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 1) : dy > 0 ? 0 : 3;
  player.action = run ? 'lari' : 'jalan';
  if (clock - lastStep > (run ? 0.21 : 0.34)) {
    lastStep = clock;
    effect('langkah_keramik_' + (1 + Math.floor(Math.random() * 3)));
  }
  if (run) player.energy -= dt * 7;
  if (player.energy <= 0) {
    stopWalking();
    player.x = 760;
    player.y = 1544;
    player.energy = 100;
    save();
    show(
      'Istirahat di selasar',
      '<p>Energi habis. Setelah rehat sebentar di kantin, energimu kembali penuh. Misi dan EXP tersimpan.</p>',
      [['Lanjutkan', close, true]],
    );
  }
}
function updateHud() {
  const here = zone(player.x, player.y);
  const [mission, , task] = stages[player.stage];
  const lv = level(player);
  const floor = floorAt(player.y);
  const hall = player.y < 1440 && player.y % 480 >= 352;
  hud.area.textContent = 'Lt. ' + floor + ' · ' + (hall ? 'Koridor' : rooms[here][0]);
  hud.level.textContent = 'Lv. ' + lv;
  hud.energy.style.width = player.energy + '%';
  hud.energy.style.background = player.energy < 25 ? '#ef6655' : '#52cd78';
  hud.count.textContent = Math.ceil(player.energy);
  hud.xp.style.width = (lv === 4 ? 100 : player.xp % 100) + '%';
  hud.kp.textContent = player.xp + ' EXP · ' + player.kp + ' KP';
  hud.goal.textContent =
    mission === 4
      ? 'Orientasi selesai'
      : 'MQ-0' +
        (mission + 1) +
        ' · ' +
        rooms[targets[goal(player)].room][0] +
        ' · Lt. ' +
        floorOf(targets[goal(player)].room);
  hud.objective.textContent = mission === 4 && player.side === 1 ? 'Sambungkan kabel LAN' : task;
  hud.guide.textContent = path.length
    ? 'Menelusuri rute…'
    : goal(player)
      ? 'Klik untuk menuju lokasi ›'
      : 'Buka jurnal misi ›';
  nearby = Object.values(targets)
    .filter((t) => distance(t) < 66)
    .sort((a, b) => distance(a) - distance(b))[0];
  hud.prompt.textContent = nearby ? 'Spasi · ' + nearby.label : '';
  plan(hud.minimap.firstChild, player, floor, false, path);
}
let lastHud = 0;
function update(dt) {
  clock += dt;
  if (!player) return;
  if (panel.open) {
    stopWalking();
    return;
  }
  updateStudents(dt, player, destination);
  move(dt);
  if (clock - lastHud > 0.075) {
    updateHud();
    lastHud = clock;
  }
}
function render() {
  if (player) drawWorld(ctx, player, clock, goal(player), unlocked(player), path);
  else title(ctx, clock);
}

try {
  const previous = JSON.parse(localStorage.getItem(storageKey));
  if (previous && stages[previous.stage] && ['raden', 'ajeng'].includes(previous.avatar))
    saved = previous;
} catch {
  saved = null;
}
try {
  await Promise.all([loadArt(), document.fonts.load('800 16px Nunito')]);
  setupCampus();
  paintCampus();
  home();
  startLoop({ update, render });
} catch (error) {
  console.error(error);
  ui.textContent = 'Kampus gagal dimuat. Periksa folder Asset dan muat ulang halaman.';
}
