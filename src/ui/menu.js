import { icon } from '../render/assets.js';
import { audible, toggleSound } from '../systems/audio.js';

const glyphs = {
  A: [14, 17, 17, 31, 17, 17, 17],
  B: [30, 17, 17, 30, 17, 17, 30],
  C: [15, 16, 16, 16, 16, 16, 15],
  D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31],
  G: [15, 16, 16, 23, 17, 17, 15],
  I: [31, 4, 4, 4, 4, 4, 31],
  J: [7, 2, 2, 2, 2, 18, 12],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 25, 25, 21, 19, 19, 17],
  R: [30, 17, 17, 30, 20, 18, 17],
  T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14],
  ' ': [],
};
function label(button, title) {
  const canvas = document.createElement('canvas');
  canvas.width = 71;
  canvas.height = 7;
  const c = canvas.getContext('2d');
  c.fillStyle = button.classList.contains('primary') ? '#392638' : '#fff4d7';
  let x = (12 - title.length) * 3;
  for (const letter of title) {
    glyphs[letter].forEach((row, y) => {
      for (let i = 0; i < 5; i++) if (row & (16 >> i)) c.fillRect(x + i, y, 1, 1);
    });
    x += 6;
  }
  button.append(canvas);
}

function tool(group, name, pixels, action) {
  const b = document.createElement('button');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 12;
  const c = canvas.getContext('2d');
  c.fillStyle = '#fff4db';
  for (const [x, y, w, h] of pixels) c.fillRect(x, y, w, h);
  b.title = name;
  b.setAttribute('aria-label', name);
  b.append(canvas);
  b.onclick = action;
  group.append(b);
}

export function menu(ui, resume, create, help) {
  ui.innerHTML =
    '<img class="logo" src="Asset/ui/logo_judul.png" alt="Informatics Explorer">' +
    '<div class="tools"></div><div class="title-menu"></div>' +
    '<div class="location">' +
    icon('peta') +
    ' Kampus B UISI</div>';
  const group = ui.querySelector('.title-menu');
  function entry(text, image, fn, primary = false) {
    const b = document.createElement('button');
    if (primary) b.className = 'primary';
    b.innerHTML = image;
    b.setAttribute('aria-label', text);
    label(b, text);
    b.onclick = fn;
    group.append(b);
  }
  const play = '<span class="play"></span>';
  if (resume) {
    group.classList.add('saved');
    entry('LANJUTKAN', play, resume, true);
    entry('GAME BARU', icon('level_up'), create);
  } else entry('MULAI GAME', play, create, true);
  entry('CARA BERMAIN', icon('quest_log'), help);

  function tools() {
    const group = ui.querySelector('.tools');
    group.replaceChildren();
    const waves = audible
      ? [
          [7, 4, 1, 4],
          [9, 2, 1, 2],
          [10, 4, 1, 4],
          [9, 8, 1, 2],
        ]
      : [
          [7, 4, 1, 1],
          [9, 4, 1, 1],
          [8, 5, 1, 2],
          [7, 7, 1, 1],
          [9, 7, 1, 1],
        ];
    tool(
      group,
      audible ? 'Matikan suara' : 'Aktifkan suara',
      [[0, 4, 5, 4], [3, 3, 2, 6], [4, 2, 2, 8], ...waves],
      () => {
        toggleSound();
        tools();
      },
    );
    if (document.fullscreenEnabled)
      tool(
        group,
        'Layar penuh',
        [
          [0, 0, 5, 2],
          [0, 0, 2, 5],
          [7, 0, 5, 2],
          [10, 0, 2, 5],
          [0, 10, 5, 2],
          [0, 7, 2, 5],
          [7, 10, 5, 2],
          [10, 7, 2, 5],
        ],
        () =>
          document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen(),
      );
  }
  tools();
}
