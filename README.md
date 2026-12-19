# Informatics Explorer

RPG edukasi 2D untuk peramban. Telusuri Kampus B UISI sebagai Raden atau Ajeng, bantu perbaiki Kampus Connect, lalu presentasikan satu fitur di Demo Day.

## Menjalankan

Jalankan dari direktori proyek dengan Python 3.9 atau lebih baru.

```sh
python tools/serve.py
```

Buka [localhost:47311](http://localhost:47311/). Halaman `index.html` dan `game.html` sama-sama memuat game. Server HTTP diperlukan untuk modul JavaScript dan data objek.

## Bermain

- Bergerak dengan WASD atau tombol panah. Tahan Shift untuk berlari.
- Tekan Spasi atau E untuk berinteraksi. Klik atau ketuk lantai, objek, atau NPC untuk berjalan ke sana.
- Klik misi aktif untuk langsung menuju tujuan. Tekan M untuk memilih ruangan, Q untuk jurnal misi, I atau Tab untuk ransel, dan Esc untuk jeda.
- Temui Kaprodi di lobi, teknisi ICT dan Asdos di lab, lalu Dosen Wali. Pilih proyek RPL, Jaringan, atau AI di MQ-03.
- Misi LAN terbuka setelah MQ-01. Keempat misi utama bisa diselesaikan secara mandiri.
- Progres tersimpan di localStorage untuk alamat dan peramban yang sama. Mulai orientasi baru akan mengganti satu slot simpanan. Tantangan yang belum selesai diulang dari awal.

## Distribusi

```sh
python tools/publish.py --zip
python tools/serve.py --root dist
```

Sajikan isi `dist/` dengan hosting statis. Pertahankan huruf kapital pada nama `Asset/`. Grafik, potret, musik, dan efek suara berasal dari folder tersebut. Permainan memakai Canvas 2D dan modul JavaScript bawaan peramban.
