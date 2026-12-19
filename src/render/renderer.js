import { art, actor } from './assets.js';
import {
  entities,
  rooms,
  width,
  height,
  targets,
  zone,
  floorAt,
  floorOf,
  floorY,
  floors,
  landings,
} from '../world/map.js';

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
  c.font = '800 10px Nunito, sans-serif';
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
      if (outside || y >= 1440) {
        const paving = !outside && (y < 1600 || Math.abs(x - 752) < 52);
        tile(art.outside, paving ? 4 : Math.floor(Math.random() * 4), 0, x, y);
        if (
          outside &&
          x % 96 === 0 &&
          y % 96 === 0 &&
          (x < 0 || x >= width || y < 0 || y > height + 72)
        ) {
          c.drawImage(art.pohon_ketapang, x, y - 72);
        }
      } else {
        const room = zone(x, y);
        const localY = y % 480,
          localX = x % 512;
        if (localY >= 352) {
          tile(art.inside, 7, 0, x, y);
        } else if (localY < 64) {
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
  for (let floor = 1; floor <= 3; floor++) {
    const y = floorY(floor);
    for (let col = 0; col < 3; col++) {
      const x = col * 512;
      c.fillStyle = '#50455b';
      for (const edge of [x, x + 512]) {
        c.fillRect(edge - 8, y, 16, 184);
        c.fillRect(edge - 8, y + 272, 16, 80);
      }
      for (const start of [x, x + 288]) c.fillRect(start, y + 340, 224, 12);
      if (col === 0) c.fillRect(-8, y, 16, 352);
      if (col === 2) c.fillRect(width - 8, y, 16, 352);
      sign(c, '↑ ' + rooms[floors[floor - 1][col]][0], x + 256, y + 369);
      c.drawImage(art.tanaman_pot, x + 470, y + 345);
      c.drawImage(art.bangku_taman, x + 325, y + 351);
    }
    c.fillStyle = '#50455b';
    if (floor > 1) c.fillRect(0, y + 465, width, 15);
    c.fillStyle = '#bc6549';
    c.fillRect(0, y + 334, width, 4);
    for (let col = 0; col < 3; col++) {
      c.clearRect(col * 512 + 224, y + 334, 64, 4);
      for (const x of [224, 256]) c.drawImage(art.inside, 224, 0, 32, 4, col * 512 + x, y + 334, 32, 4);
    }
    for (const x of landings) {
      c.fillStyle = '#353549';
      c.fillRect(x - 40, y + 377, 80, 67);
      for (let j = 0; j < 8; j++) {
        c.fillStyle = '#908991';
        c.fillRect(x - 36, y + 381 + j * 7, 72, 6);
        c.fillStyle = '#e3ded3';
        c.fillRect(x - 36, y + 381 + j * 7, 72, 2);
      }
      sign(c, 'Tangga', x, y + 449, '#ffdb71');
    }
    sign(c, 'COAL MILL   /   LT. ' + floor, 768, y + 450);
  }
}

function directions(c, player) {
  if (player.y >= 1440 || player.y % 480 >= 352) return;
  const y = floorY(floorAt(player.y)),
    col = Math.floor(player.x / 512),
    x = col * 512;
  const row = floors[floorAt(player.y) - 1];
  if (col) sign(c, '‹ ' + rooms[row[col - 1]][0], x + 55, y + 152);
  if (col < 2) sign(c, rooms[row[col + 1]][0] + ' ›', x + 457, y + 152);
}

export function drawWorld(c, player, t, goal, unlocked, path) {
  const w = c.canvas.width,
    h = c.canvas.height;
  // Use the same rounded anchor for the camera and actor even at fractional diagonal speeds.
  camera.x = Math.round(player.x) - Math.floor(w / 2);
  camera.y = Math.round(player.y) - Math.floor(h * 0.57);
  const floor = floorAt(player.y);
  const top = floorY(floor);
  const bottom = floor === 1 ? height : top + 480;
  c.fillStyle = '#191f33';
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(-camera.x, -camera.y);
  c.beginPath();
  c.rect(
    -pad,
    top === 0 ? -pad : top,
    width + pad * 2,
    bottom - top + (top === 0 ? pad : 0) + (floor === 1 ? pad : 0),
  );
  c.clip();
  c.drawImage(base, -pad, -pad);
  directions(c, player);
  if (!unlocked && floor === 2) {
    c.fillStyle = '#27203977';
    c.fillRect(1024, top, 512, 352);
    for (const [x, y] of [
      [1024, top + 232],
      [1280, top + 340],
    ]) {
      c.drawImage(art.lock, x - 8, y - 26);
      sign(c, 'MQ-03', x, y + 5);
    }
  }
  c.fillStyle = '#3683e4';
  for (let i = 0; i < path.length; i += 2) c.fillRect(path[i].x - 2, path[i].y - 2, 4, 4);
  const visible = entities.filter(
    (e) =>
      !e.stairs &&
      e.y >= top &&
      e.y < bottom &&
      e.x > camera.x - 64 &&
      e.x < camera.x + w + 64 &&
      e.y >= camera.y &&
      e.y < camera.y + h + 96,
  );
  visible.push(player);
  visible.sort((a, b) => a.y - b.y);
  for (const obj of visible) {
    const x = Math.round(obj.x),
      y = Math.round(obj.y);
    if (obj === player || obj.npc) {
      c.fillStyle = '#3123384a';
      c.fillRect(x - 13, y - 5, 26, 7);
      if (obj === player) actor(c, player.avatar, x, y, t, player.face, player.action, 1, player.look);
      else actor(c, obj.name, x, y, t + (obj.student ?? x) * 0.23, obj.face, obj.action, 1, obj.look);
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
  let target = targets[goal];
  if (target && floorOf(target.room) !== floor) {
    target = { x: player.x < 768 ? landings[0] : landings[1], y: top + 408 };
  }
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
