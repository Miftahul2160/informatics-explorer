const extension = new Audio().canPlayType('audio/ogg') ? '.ogg' : '.wav';
const sounds = new Map();
let music;
let scene = 'menu_utama';
let unlocked = false;
export let audible = true;

function clip(path) {
  if (!sounds.has(path)) sounds.set(path, new Audio('Asset/audio/' + path + extension));
  return sounds.get(path);
}

export function effect(name) {
  if (!audible || !unlocked) return;
  const sound = clip('sfx/' + name);
  sound.volume = name.startsWith('langkah') ? 0.16 : 0.4;
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

export function soundtrack(next = scene) {
  scene = next;
  if (!unlocked) return;
  const track = clip('bgm/bgm_' + scene + '_loop');
  if (music !== track) music?.pause();
  music = track;
  music.loop = true;
  music.volume = 0.26;
  if (audible && !document.hidden) music.play().catch(() => {});
  else music.pause();
}

export function toggleSound() {
  audible = !audible;
  soundtrack();
}

function unlock() {
  if (unlocked) return;
  unlocked = true;
  soundtrack();
}

window.addEventListener('pointerdown', unlock, { once: true });
window.addEventListener('keydown', unlock, { once: true });
document.addEventListener('visibilitychange', () => soundtrack());
