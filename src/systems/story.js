import { meet } from './students.js';
import { targets } from '../world/map.js';
import { panel, show, close, talk, notify } from '../ui/panel.js';
import { effect } from './audio.js';
import { sequence, classify, cables } from './challenges.js';
import { item } from '../render/assets.js';

export const missions = [
  'Selamat Datang di Informatika!',
  'Kode yang Tersesat',
  'Pilih Jalur Spesialisasimu',
  'Showcase Proyek Akhir',
];
export const stages = [
  [0, 'kaprodi', 'Temui Bu Rini di lobi'],
  [0, 'ict', 'Temui teknisi di Lab Komputer'],
  [1, 'asdos', 'Bicara dengan Kak Dita di lab'],
  [1, 'drive', 'Cari flashdisk di meja baca'],
  [1, 'pc', 'Perbaiki program di lab'],
  [2, 'wali', 'Pilih jalur bersama Pak Adi'],
  [3, 'project', 'Buat fitur di Ruang Riset'],
  [3, 'pitch', 'Presentasi di Auditorium'],
  [4, null, 'Demo Day selesai!'],
];
const paths = {
  RPL: [
    'Rekayasa Perangkat Lunak',
    'Antrean konsultasi',
    'Bagaimana mencegah dua orang mendapat nomor antrean yang sama?',
    ['Bagikan nomor sebelum memeriksa antrean', 'Simpan nomor baru sebelum membagikannya'],
    1,
    'Simpan perubahan antrean sebelum pengguna berikutnya mengambil nomor.',
  ],
  Jaringan: [
    'Jaringan & Keamanan Siber',
    'Jalur koneksi demo',
    'Apa yang membuat jalur ke layar demo berhasil?',
    ['Setiap sambungan terhubung sampai tujuan', 'Semua kabel harus menghadap ke kanan'],
    0,
    'Lihat lagi arah port di setiap belokan. Sinyal perlu jalur utuh sampai layar.',
  ],
  AI: [
    'AI & Sistem Cerdas',
    'Penyortir laporan',
    'Kenapa contoh laporan perlu label yang konsisten?',
    ['Agar teks laporan lebih singkat', 'Agar model bisa belajar pola tiap kategori'],
    1,
    'Label memberi contoh hubungan antara isi laporan dengan tim tujuan.',
  ],
};
export const level = (p) => Math.min(4, 1 + Math.floor(p.xp / 100));
export const unlocked = (p) => p.stage >= 6 && level(p) >= 3;
export const goal = (p) => stages[p.stage][1] || (p.side === 1 ? 'panel' : null);

export function story(p, save, walk, map) {
  function reward(message, sound = 'item_ditemukan', banner) {
    save();
    close();
    effect(sound);
    notify(message, banner);
  }
  function progress(message, points = 0) {
    const previous = stages[p.stage][0];
    p.stage++;
    p.kp += points;
    const complete = previous !== stages[p.stage][0];
    if (complete) p.xp += 100;
    const gain = (complete ? ' · +100 EXP' : '') + (points ? ' · +' + points + ' KP' : '');
    const newQuest = p.stage === 1 || p.stage === 3;
    const banner = complete ? 'level_up' : newQuest ? 'quest_baru' : null;
    reward(message + gain, complete ? 'level_up' : newQuest ? 'quest_baru' : 'minigame_benar', banner);
  }
  function log() {
    const [active, id, objective] = stages[p.stage];
    const html = missions
      .map((title, i) => {
        const status =
          i < active ? 'Selesai · +100 EXP' : i === active ? objective : 'Terbuka di Lv. ' + (i + 1);
        return '<div><h3>MQ-0' + (i + 1) + ' · ' + title + '</h3><small>' + status + '</small></div>';
      })
      .join('');
    const side = [
      'Temui teknisi setelah MQ-01',
      'Sambungkan panel di Lab Komputer',
      'Selesai · +35 EXP · +10 KP',
    ][p.side];
    const choices = [];
    if (id) choices.push(['Pergi ke tujuan utama', () => walk(id), true]);
    if (p.stage >= 2 && p.side < 2)
      choices.push(['Pergi ke misi LAN', () => walk(p.side ? 'panel' : 'ict')]);
    show(
      'Jurnal misi',
      html +
        '<div><h3>SQ-01 · Kabel LAN Putus!</h3><small>' +
        side +
        '</small></div>' +
        '<small>Teman belajar · ' +
        (p.friends?.length ?? 0) +
        '/20 diskusi selesai</small>',
      choices,
    );
  }
  function inventory() {
    const items = [['kartu_mahasiswa', 'Kartu mahasiswa']];
    if (p.stage >= 4) items.push(['flashdisk_materi_praktikum', 'Flashdisk praktikum']);
    if (p.book) items.push(['buku_referensi_algoritma', 'Buku algoritma']);
    if (p.side === 1) items.push(['kabel_lan', 'Kabel LAN']);
    if (p.path) items.push(['kunci_ruangan', 'Kunci Ruang Riset']);
    if (p.stage >= 7) items.push(['laptop', paths[p.path][1]]);
    if (p.stage === 8) items.push([p.medal, 'Medali Demo Day']);
    const choices = [];
    for (const [key, name, value] of [
      ['coffee', 'Kopi', 35],
      ['meal', 'Nasi kotak', 65],
    ]) {
      if (!p[key]) continue;
      const asset = key === 'coffee' ? 'kopi' : 'nasi_kotak';
      choices.push([
        item(asset) + name + ' × ' + p[key] + ' · +' + value + ' energi',
        () => {
          if (p.energy >= 100) {
            panel.querySelector('.hint').textContent = 'Energi sudah penuh.';
            return;
          }
          p.energy = Math.min(100, p.energy + value);
          p[key]--;
          reward('Energi pulih · ' + Math.ceil(p.energy) + '/100', 'minum_kopi_stamina');
        },
      ]);
    }
    show(
      'Ransel · ' + Math.ceil(p.energy) + '/100 energi',
      '<small>' +
        p.xp +
        ' EXP · ' +
        p.kp +
        ' Knowledge Points</small>' +
        items.map(([img, name]) => '<div class="row">' + item(img) + name + '</div>').join('') +
        '<div class="hint"></div>',
      choices,
    );
  }

  function finale() {
    p.kp += 10;
    const medal = p.kp >= 75 ? 'Emas' : p.kp >= 70 ? 'Perak' : 'Perunggu';
    p.medal = { Emas: 'badge_sangat_baik', Perak: 'badge_baik', Perunggu: 'badge_cukup' }[medal];
    p.stage = 8;
    p.xp += 100;
    save();
    effect('quest_selesai');
    show(
      'Demo Day berhasil!',
      `
      <img class="medal celebrate" src="Asset/items/${p.medal}.png" alt="">
      <h3>Medali ${medal} · ${p.path}</h3>
      <p>“${paths[p.path][1]}” resmi masuk Kampus Connect. Angkatan berikutnya akan mencoba fitur buatanmu saat orientasi!</p>
      <div class="panel-row">4/4 misi utama · ${p.xp} EXP · ${p.kp} KP</div>
      <p>${p.side === 2 ? 'Tim ICT juga mencatat bantuanmu memulihkan jaringan lab.' : 'Teknisi ICT masih menunggu bantuan di lab kalau kamu ingin lanjut menjelajah.'}</p>
    `,
      [['Jelajahi kampus', close, true]],
    );
  }

  function pitch() {
    const [, title, question, options, correct, hint] = paths[p.path];
    show(
      'Demo Day · ' + title,
      '<p>' + question + '</p><div class="hint" role="status"></div>',
      options.map((text, index) => [
        text,
        () => {
          if (index === correct) return finale();
          effect('minigame_salah');
          panel.querySelector('.hint').textContent = hint;
        },
      ]),
    );
  }

  function project() {
    const win = () => {
      p.energy = Math.max(1, p.energy - 12);
      progress('Prototipe siap didemokan!', 20);
    };
    if (p.path === 'AI') return classify(win);
    if (p.path === 'Jaringan') return cables(true, win);
    sequence(
      'RPL · Antrean konsultasi',
      [
        'Baca nomor terakhir',
        'Tambah satu ke nomor itu',
        'Simpan nomor baru',
        'Kirim tiket ke mahasiswa',
      ],
      [
        'Nomor awal ada di catatan antrean.',
        'Buat nomor berikutnya dulu.',
        'Cegah nomor ganda dengan menyimpan hasil.',
      ],
      win,
    );
  }

  function choosePath() {
    const tip =
      p.kp >= 40
        ? 'Kamu sudah mengumpulkan banyak contoh masalah kampus.'
        : 'Mulailah dari masalah yang paling ingin kamu pecahkan.';
    talk(
      targets.wali,
      tip + ' Pilih satu fitur Kampus Connect untuk kamu kerjakan di Ruang Riset.',
      Object.entries(paths).map(([key, [title, feature]]) => [
        title + ' · ' + feature,
        () => {
          show(
            'Proyek ' + key,
            '<p>' +
              feature +
              ' akan menjadi proyek Demo Day kamu. Jalur ini berlaku sampai presentasi akhir.</p>',
            [
              [
                'Pilih ' + key,
                () => {
                  p.path = key;
                  progress('Ruang Riset terbuka · ' + key, 10);
                },
                true,
              ],
              ['Lihat pilihan lain', choosePath],
            ],
          );
        },
      ]),
    );
  }

  function debug() {
    sequence(
      'Debug · Pencari ruang',
      [
        'Baca kode ruangan',
        'Cari kode di daftar kampus',
        'Periksa apakah kode ditemukan',
        'Jika ada, ambil lokasi. Jika tidak, buat pesan galat',
        'Tampilkan hasil ke pengguna',
      ],
      [
        'Mulai dari masukan pengguna.',
        'Gunakan kode untuk mencari data.',
        'Periksa hasil pencarian sebelum mengambil lokasi.',
        'Tentukan jawaban untuk kedua kemungkinan.',
      ],
      () => {
        p.energy = Math.max(1, p.energy - 10);
        progress('Pencari ruang aktif kembali!', 20);
      },
    );
  }

  function interact(id) {
    const obj = targets[id];
    if (obj.student !== undefined) return meet(obj, p, save, map);
    const speak = (text, actions, mood) => talk(obj, text, actions, mood);
    if (id === 'board') return log();
    if (id === 'plan') return map();
    if (id === 'food')
      return show(
        'Kedai Bu Sari',
        '<p>Bekal gratis untuk peserta orientasi. Kamu bisa membawa satu porsi setiap jenis.</p>',
        [
          [
            'Ambil kopi dan nasi kotak',
            () => {
              p.coffee = Math.max(1, p.coffee);
              p.meal = 1;
              reward('Bekal masuk ransel');
            },
            true,
          ],
          [
            'Istirahat',
            () => {
              p.energy = 100;
              reward('Energi penuh');
            },
          ],
        ],
      );
    if (id === 'rest') {
      p.energy = 100;
      return reward('Energi penuh');
    }
    if (id === 'book') {
      return show(
        'Catatan algoritma',
        '<p>Baca masukan → cari data → periksa hasil → tentukan respons → tampilkan. Selalu siapkan jawaban saat data tidak ditemukan.</p>',
        p.book
          ? [['Tutup', close]]
          : [
              [
                'Pinjam buku · +5 KP',
                () => {
                  p.book = true;
                  p.kp += 5;
                  reward('Buku masuk ransel');
                },
              ],
            ],
      );
    }
    if (id === 'kaprodi' && p.stage === 0)
      return speak(
        'Selamat datang! Aplikasi orientasi Kampus Connect mendadak gagal mencari ruangan. Demo Day sudah dekat. Bisa bantu tim ICT di lab lantai 2?',
        [['Siap, Bu! Mulai orientasi', () => progress('MQ-01 · Temui teknisi ICT'), true]],
      );
    if (id === 'ict' && p.stage === 1)
      return speak(
        'Tiap komputer di lab terhubung ke server. Situsnya terbuka, tapi pencari ruang menampilkan lokasi yang salah. Apa yang kamu periksa dulu?',
        [
          ['Logika pencarian dan data ruang', () => progress('Tepat! Temui Kak Dita', 10), true],
          [
            'Kabel layar',
            () =>
              speak(
                'Layar sudah menampilkan situs. Coba periksa program yang memilih lokasi ruang.',
                [['Lanjut ke Kak Dita', () => progress('Orientasi lab selesai')]],
                'bingung',
              ),
          ],
        ],
      );
    if (id === 'ict' && p.stage >= 2 && !p.side)
      return speak(
        'Satu meja praktikum juga kehilangan koneksi. Mau bantu sambungkan jalur di panel sebelah kanan lab?',
        [
          [
            'Ambil kabel LAN',
            () => {
              p.side = 1;
              reward('SQ-01 · Periksa panel LAN', 'quest_baru');
            },
          ],
          ['Nanti dulu', close],
        ],
      );
    if (id === 'panel' && p.side === 1)
      return cables(false, () => {
        p.side = 2;
        p.xp += 35;
        p.kp += 10;
        p.coffee++;
        reward('LAN aktif · +35 EXP · +10 KP · Kopi', 'quest_selesai', 'quest_selesai');
      });
    if (id === 'asdos' && p.stage === 2)
      return speak(
        'Urutan programnya kacau! Salinan materi ada di flashdisk biru. Tadi aku belajar di meja kiri perpustakaan. Cari di sana, lalu buka komputer praktikum di sini.',
        [['Cari flashdisk', () => progress('MQ-02 · Ke perpustakaan'), true]],
        'bingung',
      );
    if (id === 'drive' && p.stage === 3)
      return show(
        'Flashdisk ditemukan!',
        item('flashdisk_materi_praktikum') +
          '<p>Ada berkas pencari_ruang di sini. Bawa ke komputer praktikum di sisi kanan lab.</p>',
        [['Simpan ke ransel', () => progress('Flashdisk tersimpan'), true]],
      );
    if (id === 'pc' && p.stage === 4) return debug();
    if (id === 'wali' && p.stage === 5) return choosePath();
    if (id === 'project' && p.stage === 6) return project();
    if (id === 'pitch' && p.stage === 7)
      return talk(
        targets.kaprodi,
        'Pak Adi dan tim himpunan sudah hadir. Tunjukkan fitur “' +
          paths[p.path][1] +
          '” dan jelaskan keputusanmu.',
        [['Mulai presentasi', pitch, true]],
        'senang',
      );
    const tips = {
      kaprodi:
        'Kampus Connect dibuat untuk membantu mahasiswa baru. Setiap fitur berawal dari masalah kecil di sini.',
      asdos: 'Butuh petunjuk? Baca buku algoritma di meja kanan perpustakaan.',
      ict:
        p.side === 2
          ? 'Semua meja sudah tersambung. Terima kasih!'
          : 'Panel LAN ada di pojok kanan atas lab.',
      wali: 'Temui Kak Dita di lab untuk latihan sebelum Demo Day. Ruang Riset ada di lantai 2.',
      nina: 'Flashdisk biru? Coba lihat meja di sebelah kiri. Aku juga menaruh buku algoritma di meja kanan.',
      kahim:
        'Kami mengadakan hackathon untuk menguji ide. Mulai dari satu masalah teman sekelas, lalu buat prototipe kecil.',
      tendik: 'Papan kiri memuat misi aktif. Denah di kanan bisa memandumu langsung ke ruangan.',
      bayu: 'Kalau capek, ambil bekal di kedai. Kopi dan nasi kotak bisa disimpan di ransel.',
    };
    if (obj.npc) {
      const links = {
        kaprodi: ['Lihat jurnal misi', log],
        tendik: ['Lihat denah', map],
        asdos: ['Ke buku algoritma', () => walk('book')],
        ict: ['Lihat panel', () => walk('panel')],
        nina: ['Lihat meja baca', () => walk('drive')],
        bayu: ['Mampir ke kedai', () => walk('food')],
        wali: ['Ke auditorium', () => walk('pitch')],
        kahim: ['Temui Dosen Wali', () => walk('wali')],
      };
      return speak(tips[id], [links[id], ['Sampai nanti', close]]);
    }
    const notes = {
      drive:
        p.stage >= 4
          ? 'Flashdisk sudah kamu ambil.'
          : 'Catatan praktikum milik Kak Dita. Temui dia di lab.',
      panel:
        p.side === 2
          ? 'Semua port aktif.'
          : 'Minta tugas perbaikan dari teknisi ICT setelah orientasi lab.',
      pc:
        p.stage >= 5
          ? 'Pencari ruang sudah aktif.'
          : 'Komputer menunggu flashdisk materi dari misi Kak Dita.',
      project: 'Prototipe sudah siap. Podium ada di Auditorium lantai 1.',
      pitch:
        p.stage === 8
          ? 'Demo Day selesai. Medali ada di ransel.'
          : 'Sesi dibuka setelah prototipe selesai di Level 4.',
    };
    show(obj.label, '<p>' + notes[id] + '</p>', [['Mengerti', close]]);
  }
  return { interact, log, inventory };
}
