import { startLoop } from './core/loop.js';
import { art, loadArt, portrait, icon } from './render/assets.js';
import { title } from './render/title.js';
import { drawWorld, paintCampus, worldPoint } from './render/renderer.js';
import { destinations, passable, rooms, route, setupCampus, targets, zone } from './world/map.js';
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
  let avatar = 'raden';
  show(
    'Kartu mahasiswa',
    `
    <div class="row">
      <button class="avatar selected" data-id="raden">${portrait('raden')} Raden</button>
      <button class="avatar" data-id="ajeng">${portrait('ajeng')} Ajeng</button>
    </div>
    <label>Nama panggilan<input maxlength="14" placeholder="Raden" autocomplete="off"></label>
    ${saved ? '<small>Memulai orientasi baru akan mengganti progres di perangkat ini.</small>' : ''}
  `,
    [['Mulai orientasi', begin, true]],
  );
  const input = panel.querySelector('input');
  for (const button of panel.querySelectorAll('.avatar')) {
    button.onclick = () => {
      avatar = button.dataset.id;
      input.placeholder = button.textContent.trim();
      panel.querySelector('.selected').classList.remove('selected');
      button.classList.add('selected');
    };
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter') begin();
  };
  function begin() {
    start({
      name: input.value.trim() || input.placeholder,
      avatar,
      x: 768,
      y: 605,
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
  }
}
function start(data) {
  player = data;
  adventure = story(player, save, walk, map);
  stopWalking();
  nearby = null;
  ui.innerHTML = `
    <div class="profile card">
      ${portrait(player.avatar)}
      <div>
        <div class="line"><span id="name"></span><small id="level"></small></div>
        <div class="line">${icon('stamina')}<div class="meter"><span id="energy"></span></div><small id="count"></small></div>
        <div class="line">${icon('exp')}<div class="meter"><span id="xp"></span></div></div>
        <small id="kp"></small>
      </div>
    </div>
    <div class="area"></div>
    <div class="mission">
      <button class="minimap" aria-label="Peta kampus"><canvas width="120" height="78"></canvas></button>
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
  const here = zone(player.x, player.y);
  const active = targets[goal(player)]?.room;
  const buttons = rooms.map(([name], i) => {
    const label = here === i ? 'Kamu di sini' : i === 2 && !unlocked(player) ? 'Selesaikan MQ-03' : '';
    return (
      '<button>' +
      name +
      (active === i ? '<kbd>Tujuan</kbd>' : '') +
      (label ? '<span>' + label + '</span>' : '') +
      '</button>'
    );
  });
  show(
    'Peta Kampus B',
    '<p>Pilih ruang untuk berjalan ke sana.</p><div class="map">' + buttons.join('') + '</div>',
    goal(player) ? [['Ikuti misi aktif', () => walk(goal(player)), true]] : [],
  );
  panel
    .querySelectorAll('.map button')
    .forEach((b, i) => (b.onclick = () => walk(null, ...destinations[i])));
}
function locked() {
  notify('Ruang Riset terkunci · Selesaikan MQ-03');
  effect('pintu_terkunci');
}
function walk(id, x, y) {
  if (panel.open) close();
  stopWalking();
  if (id) ({ x, y } = targets[id]);
  if (!unlocked(player) && zone(x, y) === 2) return locked();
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
  if (id && distance(targets[id]) < 70) adventure.interact(id);
}
function distance(obj) {
  return Math.hypot(obj.x - player.x, obj.y - player.y);
}
function interact() {
  stopWalking();
  if (nearby) adventure.interact(nearby.id);
  else notify('Dekati karakter atau objek dengan tanda misi.');
}
canvas.addEventListener('pointerdown', (e) => {
  if (!player || panel.open) return;
  const { x, y } = worldPoint(canvas, e);
  const target = Object.values(targets).find((o) => {
    const w = o.npc ? 38 : art[o.name].width;
    const h = o.npc ? 60 : art[o.name].height;
    const above = o.id === goal(player) ? 30 : 12;
    return Math.abs(x - o.x) < w / 2 && y > o.y - h - above && y < o.y + 6;
  });
  if (x >= 0 && x < 1536 && y >= 0 && y < 992) walk(target?.id, x, y);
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
  const step = dt * (run ? 206 : 122);
  const ratio = next && length <= step ? 1 : step / length;
  const x = player.x + dx * ratio,
    y = player.y + dy * ratio;
  const open = unlocked(player);
  const beforeX = player.x,
    beforeY = player.y;
  if (passable(x, player.y, open)) player.x = x;
  if (passable(player.x, y, open)) player.y = y;
  if (!open && zone(x, y) === 2 && !document.querySelector('#toast').textContent) locked();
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
    player.y = 808;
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
  hud.area.textContent = rooms[here][0];
  hud.level.textContent = 'Lv. ' + lv;
  hud.energy.style.width = player.energy + '%';
  hud.energy.style.background = player.energy < 25 ? '#ef6655' : '#52cd78';
  hud.count.textContent = Math.ceil(player.energy);
  hud.xp.style.width = (lv === 4 ? 100 : player.xp % 100) + '%';
  hud.kp.textContent = player.xp + ' EXP · ' + player.kp + ' KP';
  hud.goal.textContent =
    mission === 4
      ? 'Orientasi selesai'
      : 'MQ-0' + (mission + 1) + ' · ' + rooms[targets[goal(player)].room][0];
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
  const c = hud.minimap.firstChild.getContext('2d');
  c.fillStyle = '#29243a';
  c.fillRect(0, 0, 120, 78);
  rooms.forEach((r, i) => {
    c.fillStyle = i === here ? '#377dba' : i === 2 && !unlocked(player) ? '#413f55' : '#646f8a';
    c.fillRect((i % 3) * 40 + 2, Math.floor(i / 3) * 27 + 2, i === 6 ? 116 : 36, i === 6 ? 20 : 23);
  });
  const target = targets[goal(player)];
  if (target) {
    c.fillStyle = '#ffce3c';
    c.fillRect(target.x / 13 - 2, target.y / 13 - 2, 6, 6);
  }
  c.fillStyle = 'white';
  c.fillRect(player.x / 13 - 1, player.y / 13 - 1, 4, 4);
}
let lastHud = 0;
function update(dt) {
  clock += dt;
  if (!player) return;
  if (panel.open) {
    stopWalking();
    return;
  }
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
  await loadArt();
  setupCampus();
  paintCampus();
  home();
  startLoop({ update, render });
} catch (error) {
  console.error(error);
  ui.textContent = 'Kampus gagal dimuat. Periksa folder Asset dan muat ulang halaman.';
}
