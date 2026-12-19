import { art, actor } from './assets.js';
import { entities, rooms, width, height, targets, zone } from '../world/map.js';

const base = document.createElement('canvas');
const pad = 576;
const camera = { x: 0, y: 0 };
export function worldPoint(canvas, event) {
  return {
    x: camera.x + (event.clientX * canvas.width) / canvas.clientWidth,
    y: camera.y + (event.clientY * canvas.height) / canvas.clientHeight,
  };
}

function sign(c, text, x, y, accent = '#fff4d7') {
  c.font = 'bold 11px Consolas, monospace';
  c.textAlign = 'center';
  const half = Math.ceil(c.measureText(text).width / 2) + 6;
  c.fillStyle = '#161932';
  c.fillRect(x - half, y - 12, half * 2, 17);
  c.fillStyle = accent;
  c.fillText(text, x, y);
}

export function paintCampus() {
  base.width = width + pad * 2;
  base.height = height + pad * 2;
  const c = base.getContext('2d');
  c.translate(pad, pad);
  function tile(sheet, sx, sy, x, y) {
    c.drawImage(sheet, sx * 32, sy * 32, 32, 32, x, y, 32, 32);
  }
  for (let y = -pad; y < height + pad; y += 32) {
    for (let x = -pad; x < width + pad; x += 32) {
      const outside = x < 0 || y < 0 || x >= width || y >= height;
      if (outside || y >= 704) {
        const paving = !outside && (y < 864 || Math.abs(x - 752) < 52);
        tile(art.outside, paving ? 4 : Math.floor(Math.random() * 4), 0, x, y);
        if (outside && x % 96 === 0 && y % 96 === 0 && (x < 0 || x >= width || y < 0 || y > height + 72)) {
          c.drawImage(art.pohon_ketapang, x, y - 72);
        }
      } else {
        const room = zone(x, y);
        const localY = y % 352,
          localX = x % 512;
        const entry = y >= 352 && [224, 256].includes(localX);
        if (localY < 64 && !entry) {
          tile(art.inside, [32, 416].includes(localX) ? 1 : 0, 1, x, y);
          if (localY === 0) {
            c.fillStyle = '#50455b';
            c.fillRect(x, y, 32, 7);
          }
        } else {
          tile(art.inside, rooms[room][1], 0, x, y);
          if (localY === 64) {
            c.fillStyle = '#40294423';
            c.fillRect(x, y, 32, 9);
          }
        }
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = (i % 3) * 512,
      y = Math.floor(i / 3) * 352;
    c.fillStyle = '#50455b';
    for (const edge of [x, x + 512]) {
      c.fillRect(edge - 8, y, 16, 184);
      c.fillRect(edge - 8, y + 272, 16, 80);
    }
    for (const start of [x, x + 288]) c.fillRect(start, y + 340, 224, 12);
  }
}

function directions(c, player) {
  const room = zone(player.x, player.y);
  if (room === 6) {
    for (let i = 3; i < 6; i++) sign(c, '↑ ' + rooms[i][0], (i - 3) * 512 + 256, 714);
    return;
  }
  const x = (room % 3) * 512;
  const y = Math.floor(room / 3) * 352;
  if (room >= 3) sign(c, '↑ ' + rooms[room - 3][0], x + 256, y + 54);
  if (room % 3 !== 0) sign(c, '‹ ' + rooms[room - 1][0], x + 57, y + 188);
  if (room % 3 !== 2) sign(c, rooms[room + 1][0] + ' ›', x + 455, y + 188);
  sign(c, '↓ ' + (room < 3 ? rooms[room + 3][0] : 'Selasar'), x + 256, y + 349);
}

export function drawWorld(c, player, t, goal, unlocked, path) {
  const w = c.canvas.width,
    h = c.canvas.height;
  camera.x = Math.round(player.x - w / 2);
  camera.y = Math.round(player.y - h * 0.57);
  c.save();
  c.translate(-camera.x, -camera.y);
  c.drawImage(base, -pad, -pad);
  directions(c, player);
  if (!unlocked) {
    c.fillStyle = '#27203977';
    c.fillRect(1024, 0, 512, 352);
    for (const [x, y] of [
      [1024, 232],
      [1280, 340],
    ]) {
      c.drawImage(art.lock, x - 8, y - 26);
      sign(c, 'MQ-03', x, y + 5);
    }
  }
  c.fillStyle = '#3683e4';
  for (let i = 0; i < path.length; i += 2) c.fillRect(path[i].x - 2, path[i].y - 2, 4, 4);
  const visible = entities.filter(
    (e) => e.x > camera.x - 64 && e.x < camera.x + w + 64 && e.y >= camera.y && e.y < camera.y + h + 96,
  );
  visible.push(player);
  visible.sort((a, b) => a.y - b.y);
  for (const obj of visible) {
    const x = Math.round(obj.x),
      y = Math.round(obj.y);
    if (obj === player || obj.npc) {
      c.fillStyle = '#3123384a';
      c.fillRect(x - 13, y - 5, 26, 7);
      if (obj === player) actor(c, player.avatar, x, y, t, player.face, player.action);
      else actor(c, obj.name, x, y, t + x * 0.03);
    } else {
      const img =
        obj.name === 'rak_server_f0' && Math.floor(t * 2) % 2 ? art.rak_server_f1 : art[obj.name];
      c.drawImage(img, x - img.width / 2, y - img.height);
      if (obj.id === 'drive' && goal === 'drive') c.drawImage(art.drive, x - 12, y - 51, 24, 24);
    }
  }
  for (const obj of visible) {
    if (!obj.id) continue;
    const main = obj.id === goal;
    if (
      !main &&
      !(obj.id === 'ict' && player.stage >= 2 && player.side === 0) &&
      !(obj.id === 'panel' && player.side === 1)
    )
      continue;
    const y = obj.y - (obj.npc ? 60 : art[obj.name].height) - 25;
    const marker = main && ['pitch', 'wali', 'ict'].includes(goal) ? art.finish : art.newQuest;
    c.drawImage(
      marker,
      (Math.floor(t * 5) % 4) * 16,
      0,
      16,
      24,
      obj.x - 8,
      y + Math.round(Math.sin(t * 4) * 2),
      16,
      24,
    );
  }
  c.restore();
  const target = targets[goal];
  if (!target) return;
  const dx = target.x - player.x,
    dy = target.y - player.y;
  const fraction = Math.max(Math.abs(dx) / (w * 0.42), Math.abs(dy) / (h * 0.31));
  if (fraction > 1) {
    const x = Math.round(w / 2 + dx / fraction),
      y = Math.round(h * 0.57 + dy / fraction);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(dy, dx));
    c.beginPath();
    c.moveTo(10, 0);
    c.lineTo(-5, -7);
    c.lineTo(-2, 0);
    c.lineTo(-5, 7);
    c.closePath();
    c.lineWidth = 2;
    c.strokeStyle = '#252238';
    c.stroke();
    c.fillStyle = '#ffcc39';
    c.fill();
    c.restore();
  }
}
