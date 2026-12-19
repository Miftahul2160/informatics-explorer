import { show, panel } from '../ui/panel.js';
import { effect } from './audio.js';

function feedback(text) {
  panel.querySelector('.hint').textContent = text;
  effect('minigame_salah');
}

export function sequence(title, steps, hints, onWin) {
  const order = steps.length === 4 ? [2, 0, 3, 1] : [3, 1, 4, 0, 2];
  show(
    title,
    `
    <p>Pilih blok dari langkah pertama sampai terakhir. Urutan yang benar akan masuk ke program.</p>
    <div class="panel-row stack program"><small>▶ MULAI</small></div>
    <div class="sequence stack"></div><div class="hint" role="status"></div>
  `,
    [],
    true,
  );
  let next = 0;
  for (const index of order) {
    const b = document.createElement('button');
    b.textContent = steps[index];
    b.onclick = () => {
      if (index !== next) return feedback(hints[next]);
      effect('keyboard_mekanikal');
      panel.querySelector('.hint').textContent = '';
      const line = document.createElement('div');
      line.textContent = ++next + '. ' + steps[index];
      panel.querySelector('.program').append(line);
      b.remove();
      if (next === steps.length) onWin();
      else panel.querySelector('.sequence button').focus({ preventScroll: true });
    };
    panel.querySelector('.sequence').append(b);
  }
}

export function classify(onWin) {
  const samples = [
    ['“Portal selalu tertutup setelah aku klik Masuk.”', 'Aplikasi'],
    ['“Laptop tersambung ke Wi-Fi, tapi semua situs gagal dimuat.”', 'Koneksi'],
    ['“Koneksi lancar. Tombol simpan di portal tidak bereaksi.”', 'Aplikasi'],
  ];
  function sample(i) {
    const [text, category] = samples[i];
    function pick(label) {
      if (label !== category)
        return feedback(
          'Perhatikan gejalanya. Gangguan di satu fitur berbeda dengan masalah akses di semua situs.',
        );
      effect('minigame_benar');
      if (i === samples.length - 1) onWin();
      else sample(i + 1);
    }
    show(
      'AI · Label data',
      `
      <p>Beri label contoh laporan untuk data latih Kampus Connect. Tentukan tim yang perlu menanganinya.</p>
      <div class="panel-row"><small>Laporan ${i + 1} dari 3</small><p>${text}</p></div>
      <div class="hint" role="status"></div>`,
      [
        ['Tim aplikasi', () => pick('Aplikasi')],
        ['Tim koneksi', () => pick('Koneksi')],
      ],
      true,
    );
  }
  sample(0);
}

// Each mask describes the open connectors, clockwise from the top.
export function cables(project, onWin) {
  const tiles = project ? [3, 5, 6, 12, 5, 9, 3, 5, 9] : [5, 3, 6, 6, 5, 10, 3, 9, 5];
  show(
    project ? 'Jaringan · Jalur demo' : 'Kabel LAN Putus!',
    `
    <p>Putar kabel dengan klik atau ketuk. Sambungkan port kiri atas ke port kanan bawah.</p>
    <div class="puzzle"></div><div class="hint"></div>`,
    [],
    true,
  );
  const grid = panel.querySelector('.puzzle');
  const directions = ['atas', 'kanan', 'bawah', 'kiri'];
  function draw() {
    const connected = new Set();
    if (tiles[0] & 8) connected.add(0);
    for (const i of connected) {
      const neighbors = [i - 3, i % 3 === 2 ? -1 : i + 1, i + 3, i % 3 === 0 ? -1 : i - 1];
      neighbors.forEach((j, d) => {
        if (tiles[i] & (1 << d) && tiles[j] & (1 << ((d + 2) % 4))) connected.add(j);
      });
    }
    tiles.forEach((mask, i) => {
      const wire = grid.children[i].firstChild;
      wire.classList.toggle('on', connected.has(i));
      wire.replaceChildren();
      const sides = [];
      directions.forEach((dir, d) => {
        if (mask & (1 << d)) {
          const segment = document.createElement('i');
          segment.style.transform = 'rotate(' + d * 90 + 'deg)';
          wire.append(segment);
          sides.push(dir);
        }
      });
      grid.children[i].setAttribute('aria-label', 'Kabel ' + (i + 1) + ' · ' + sides.join(' ke '));
    });
    if (connected.has(8) && tiles[8] & 2) onWin();
  }
  tiles.forEach((mask, i) => {
    const b = document.createElement('button');
    b.innerHTML = '<span class="wire"></span>';
    b.onclick = () => {
      tiles[i] = ((tiles[i] << 1) & 15) | (tiles[i] >> 3);
      effect('kabel_terhubung');
      draw();
    };
    grid.append(b);
  });
  draw();
}
