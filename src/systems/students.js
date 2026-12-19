import { talk, close, notify } from '../ui/panel.js';
import { effect } from './audio.js';

// One short conversation per study partner. Rewards are per person, even after a reload.
const conversations = [
  [
    'Aku sedang mengurutkan daftar buku. Setelah judul diurutkan, bagaimana mencari buku dengan cepat?',
    'Periksa titik tengah lalu persempit rentang',
    'Acak semua judul',
    'Pencarian biner bekerja pada data terurut.',
  ],
  [
    'Referensi tugas ini belum lengkap. Apa yang harus kutambahkan agar sumbernya bisa ditelusuri?',
    'Nama penulis dan tautan',
    'Warna sampul',
    'Pembaca perlu tahu siapa penulisnya dan di mana sumbernya.',
  ],
  [
    'Programku berjalan, tapi hasilnya salah. Apa yang kamu cek dulu?',
    'Nilai variabel di tiap langkah',
    'Ukuran monitor',
    'Coba bandingkan nilai yang muncul dengan hasil yang diharapkan.',
  ],
  [
    'Aku mau menguji pencari ruang. Bagaimana menguji kasus ruang yang tidak terdaftar?',
    'Masukkan kode fiktif',
    'Masukkan kode ruang yang benar',
    'Kita perlu mencoba masukan yang gagal ditemukan.',
  ],
  [
    'Aku melatih pengelompok laporan. Apa yang harus kusisihkan untuk mengukur hasilnya?',
    'Contoh yang belum dilihat model',
    'Salinan data latihan',
    'Uji kemampuan model pada contoh baru.',
  ],
  [
    'Tim kami mengubah fitur di waktu yang sama. Bagaimana melacak revisi?',
    'Gunakan kendali versi',
    'Timpa file teman',
    'Riwayat perubahan memudahkan tim menggabungkan pekerjaan.',
  ],
  [
    'Pendaftaran hackathon besok dibuka. Apa langkah pertama saat menyusun ide?',
    'Tanya calon pengguna soal kesulitannya',
    'Pilih animasi logo',
    'Cari persoalan nyata sebelum merancang solusi.',
  ],
  [
    'Aku butuh pendapat untuk acara komunitas. Bagaimana memilih topik yang disukai anggota?',
    'Buat jajak pendapat',
    'Tebak dari nomor induk',
    'Tanyakan minat langsung ke anggota.',
  ],
  [
    'Ada maba mencari koleksi buku. Kamu ingat di lantai mana perpustakaan kita?',
    'Lantai 1',
    'Lantai 3',
    'Perpustakaan ada di sisi kanan lobi.',
  ],
  [
    'Aku diminta menemui tim ICT. Aku harus ke mana?',
    'Lab di lantai 2',
    'Auditorium di lantai 1',
    'Coba cek penanda Lab di peta lantai 2.',
  ],
  [
    'Aku mau konsultasi soal bug ke dosen. Apa yang sebaiknya kubawa?',
    'Contoh masukan dan hasil yang keliru',
    'Nama berkas saja',
    'Contoh konkret membantu dosen mengulang masalahnya.',
  ],
  [
    'Kalau waktu demo tinggal satu menit, apa yang sebaiknya kutunjukkan?',
    'Satu fitur yang menyelesaikan masalah',
    'Seluruh isi folder proyek',
    'Fokus ke manfaat proyekmu.',
  ],
  [
    'Kedai punya 8 nasi kotak, lalu 3 terjual. Berapa stok yang ditampilkan aplikasi?',
    '5 kotak',
    '11 kotak',
    'Kurangi stok awal dengan jumlah yang terjual.',
  ],
  [
    'Pesanan di kantin diproses dari yang masuk paling awal. Struktur datanya apa?',
    'Antrean',
    'Tumpukan',
    'Yang datang lebih dulu dilayani lebih dulu.',
  ],
  [
    'Aku kebagian mengatur presentasi. Bagaimana kalau koneksi tiba-tiba putus?',
    'Siapkan demo lokal',
    'Hapus salinan lokal',
    'Simpan contoh yang bisa diputar secara luring.',
  ],
  [
    'Temanku sulit membaca slide dari belakang. Apa yang bisa kubantu?',
    'Perbesar huruf dan perkuat kontras',
    'Tambah paragraf',
    'Teks pendek dan jelas lebih mudah dibaca.',
  ],
  [
    'Aku baru belajar perulangan. Berapa kali instruksi diulang untuk setiap item dalam daftar berisi 4 item?',
    '4 kali',
    '3 kali',
    'Satu kali untuk setiap item.',
  ],
  [
    'Tugasnya menampilkan pesan jika nilai minimal 75. Apa nilai 75 termasuk?',
    'Ya, syaratnya ≥ 75',
    'Tidak, harus lebih dari 75',
    'Minimal berarti batasnya ikut dihitung.',
  ],
  [
    'Aku merancang tombol kirim laporan. Bagaimana pengguna tahu laporannya terkirim?',
    'Tampilkan konfirmasi',
    'Kosongkan layar',
    'Beri umpan balik setelah aksi selesai.',
  ],
  [
    'Aku mau menguji prototipe. Bagaimana tahu pengguna memahami alurnya?',
    'Amati mereka mencoba sendiri',
    'Klikkan semuanya untuk mereka',
    'Biarkan pengguna mengambil keputusan sendiri.',
  ],
];

export function meet(npc, p, save, map) {
  const [question, answer, wrong, hint] = conversations[npc.student];
  const done = p.friends?.includes(npc.id);
  function finish() {
    p.friends ??= [];
    if (!p.friends.includes(npc.id)) {
      p.friends.push(npc.id);
      p.kp += 2;
      save();
    }
    effect('minigame_benar');
    talk(
      npc,
      'Betul! ' + hint + ' Terima kasih sudah bantu aku.',
      [
        [
          'Sampai jumpa · +2 KP',
          () => {
            close();
            notify('Teman belajar · ' + p.friends.length + '/20');
          },
          true,
        ],
      ],
      'senang',
    );
  }
  function quiz() {
    const options = [
      [answer, finish],
      [
        wrong,
        () =>
          talk(
            npc,
            hint,
            [
              ['Coba lagi', quiz],
              ['Nanti dulu', close],
            ],
            'bingung',
          ),
      ],
    ];
    if (npc.student % 2) options.reverse();
    talk(npc, question, options);
  }
  const actions = [
    ['Buka denah bersama', map],
    ['Sampai nanti', close],
  ];
  if (!done) actions.unshift(['Ayo diskusi', quiz, true]);
  talk(
    npc,
    done
      ? 'Ketemu lagi! Aku masih ingat pembahasan kita. ' + hint
      : 'Hai, aku ' + npc.label + '. Ada waktu sebentar? Aku ingin tanya pendapatmu.',
    actions,
  );
}
