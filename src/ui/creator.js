import { actor, wardrobe, outfit } from '../render/characters.js';
import { panel, show } from './panel.js';

export function customize(saved, begin) {
  let avatar = 'raden',
    look = outfit(avatar),
    face = 0;
  const labels = { hair: 'Rambut', skin: 'Kulit', shirt: 'Atasan', bottom: 'Bawahan', shoes: 'Sepatu' };
  const selectors = Object.keys(labels)
    .map(
      (key) => `
  <div class="picker" data-key="${key}">
   <small>${labels[key]}</small>
   <button aria-label="${labels[key]} sebelumnya">‹</button>
   <span></span>
   <button aria-label="${labels[key]} berikutnya">›</button>
  </div>`,
    )
    .join('');
  show(
    'Kartu mahasiswa',
    `
   <div class="row">
     <button class="avatar selected" data-id="raden">Raden</button>
     <button class="avatar" data-id="ajeng">Ajeng</button>
   </div>
   <div class="closet">
     <div class="model">
       <canvas width="80" height="80"></canvas>
       <button class="turn">Putar ↻</button>
     </div>
     <div class="options">${selectors}</div>
   </div>
   <label>Nama panggilan<input maxlength="14" placeholder="Raden" autocomplete="off"></label>
   ${saved ? '<small>Memulai orientasi baru akan mengganti progres di perangkat ini.</small>' : ''}
 `,
    [['Mulai orientasi', submit, true]],
  );
  const input = panel.querySelector('input');
  const ctx = panel.querySelector('canvas').getContext('2d');
  const pickers = panel.querySelectorAll('.picker');
  function draw() {
    ctx.clearRect(0, 0, 80, 80);
    ctx.fillStyle = '#5e8c97';
    ctx.fillRect(24, 67, 32, 4);
    actor(ctx, avatar, 40, 69, 0, face, 'idle', 1, look);
    for (const picker of pickers) {
      const key = picker.dataset.key;
      picker.querySelector('span').textContent = wardrobe[key][look[key]];
    }
  }
  panel.querySelector('.turn').onclick = () => {
    face = [2, 0, 3, 1][face];
    draw();
  };
  for (const picker of pickers) {
    const key = picker.dataset.key;
    picker.querySelectorAll('button').forEach((btn, i) => {
      btn.onclick = () => {
        const count = wardrobe[key].length;
        look[key] = (look[key] + count + (i ? 1 : -1)) % count;
        draw();
      };
    });
  }
  for (const button of panel.querySelectorAll('.avatar')) {
    button.onclick = () => {
      avatar = button.dataset.id;
      look = outfit(avatar);
      input.placeholder = button.textContent;
      panel.querySelector('.selected').classList.remove('selected');
      button.classList.add('selected');
      draw();
    };
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter') submit();
  };
  function submit() {
    begin(avatar, look, input.value.trim() || input.placeholder);
  }
  draw();
}
