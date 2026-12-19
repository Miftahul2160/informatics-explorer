import { effect, soundtrack } from '../systems/audio.js';
import { portrait } from '../render/assets.js';

export const panel = document.querySelector('#panel');
let toastTimer;
export function notify(message, banner) {
  clearTimeout(toastTimer);
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  if (banner) {
    const img = document.createElement('img');
    img.src = 'Asset/ui/banner_' + banner + '.png';
    img.className = 'celebrate';
    img.alt = '';
    toast.prepend(img);
  }
  toastTimer = setTimeout(() => (toast.textContent = ''), 3100);
}

export function close() {
  panel.close();
  panel.replaceChildren();
  soundtrack(document.querySelector('.title-menu') ? 'menu_utama' : 'eksplorasi_kampus');
}

export function show(title, body, actions = [], game = false) {
  notify('');
  panel.innerHTML =
    '<div class="head"><h2></h2><button class="square" aria-label="Tutup">×</button></div>' +
    '<div class="stack">' +
    body +
    '<div class="stack choices"></div></div>';
  panel.querySelector('h2').textContent = title;
  panel.querySelector('.square').onclick = close;
  const choices = panel.querySelector('.choices');
  for (const [name, action, primary] of actions) {
    const button = document.createElement('button');
    button.innerHTML = name;
    if (primary) button.className = 'primary';
    button.onclick = action;
    choices.append(button);
  }
  if (!actions.length) choices.remove();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  const focus = panel.querySelector(
    'input, .choices button, .puzzle button, .sequence button, .map button',
  );
  focus?.focus({ preventScroll: true });
  soundtrack(
    game ? 'minigame' : document.querySelector('.title-menu') ? 'menu_utama' : 'eksplorasi_kampus',
  );
}
panel.addEventListener('cancel', (e) => {
  e.preventDefault();
  close();
});

export function talk(npc, text, actions = [['Sampai nanti', close]], mood = 'normal') {
  effect('dialog_blip');
  show(
    npc.label,
    '<div class="row">' + portrait(npc.name, mood, npc.look) + '<p>' + text + '</p></div>',
    actions,
  );
}

export function help() {
  show(
    'Cara Bermain',
    `
    <p>Bantu mahasiswa baru menemukan ruang dan layanan kampus lewat aplikasi Kampus Connect. Siapkan satu fitur untuk Demo Day!</p>
    <div class="controls">
      <kbd>WASD / ↑↓←→</kbd><span>Jalan · tahan Shift untuk lari</span>
      <kbd>Spasi / E</kbd><span>Bicara atau periksa</span>
      <kbd>Klik / ketuk</kbd><span>Berjalan ke lokasi atau NPC</span>
      <kbd>M / Q</kbd><span>Peta / daftar misi</span>
      <kbd>I / Tab</kbd><span>Ransel dan bekal</span>
      <kbd>Esc</kbd><span>Tutup panel atau jeda</span>
    </div>
    <p>Tangga ada di kedua ujung koridor. Klik misi aktif agar karaktermu berjalan ke tujuan, termasuk pindah lantai. Ajak mahasiswa berdiskusi untuk meraih KP.</p>
  `,
    [['Mengerti', close, true]],
  );
}
