# Jurnal Helper

Jurnal Helper adalah ekstensi browser untuk membantu mengisi jurnal harian dan mingguan secara otomatis di [Kejar.id](https://app.kejar.id). Ekstensi ini dibuat menggunakan Chrome Extensions Manifest V3 dan tidak memerlukan proses build atau instalasi dependency.

## Fitur

- Mengisi jurnal harian secara otomatis.
- Mengisi jurnal mingguan secara otomatis.
- Mengisi jurnal harian, mingguan, atau keduanya sekaligus.
- Memproses minggu ini saja atau berpindah minggu otomatis setelah jurnal pada minggu aktif dipastikan lengkap.
- Menandatangani jurnal guru secara opsional setelah pemeriksaan dan pengisian jurnal harian serta mingguan selesai.
- Menyimpan kredensial tanda tangan hanya di sesi browser, bukan di penyimpanan permanen.
- Memeriksa jurnal harian dan mingguan yang belum diisi dari tombol **Cek jurnal**.
- Menambahkan jurnal manual berdasarkan nama yang tampil, frekuensi harian/mingguan, jawaban utama, dan isian kolom tambahan.
- Memilih hari global untuk pengerjaan jurnal harian.
- Menyimpan perubahan aturan otomatis saat pengaturan diubah.
- Membuka popup sebagai jendela bebas yang dapat dipindah.
- Mengatur hari pelaksanaan terpisah untuk shalat malam, dhuha, shalat 5 waktu, dan mengaji.
- Mengatur shalat 5 waktu dengan pilihan otomatis, berjamaah, tidak berjamaah, atau tidak melaksanakan.
- Tombol **Pilih Semua / Kosongkan** untuk memilih atau menghapus semua hari sekaligus.
- Hari mengaji yang tidak dipilih otomatis diisi "Tidak Melaksanakan".
- Pilihan hari shalat malam otomatis dinonaktifkan saat memilih "Tidak".
- Mengatur status, hari, jenis saksi, dan nama saksi secara terpisah untuk setiap habit jurnal mingguan.
- Pilihan status mingguan: otomatis, mengerjakan, melaksanakan 2 hari (khusus Puasa Sunnah), salah satu hari (khusus Puasa Sunnah), tidak mengerjakan, dan tidak ada kegiatan.
- Status tidak mengerjakan atau tidak ada kegiatan otomatis menonaktifkan pilihan hari dan saksi.
- Sholat Jumat otomatis terkunci pada hari Jumat saat berstatus melaksanakan.
- Memilih saksi Orang Tua otomatis mengosongkan nama saksi.
- Memilih kecepatan proses: Instan, Cepat, atau Normal.
- Suara chime saat jurnal harian atau mingguan selesai dikerjakan.
- Menonaktifkan ekstensi atau menghentikan proses yang sedang berjalan.
- Menyimpan status aktif dan pilihan kecepatan di penyimpanan browser.

## Persyaratan

- Google Chrome, Microsoft Edge dan Brave versi terbaru.
- Akun dan akses ke `https://app.kejar.id`.
- Git, jika ingin meng-clone project.

## Clone project

Ganti URL contoh di bawah dengan URL repository GitHub project ini:

```bash
git clone https://github.com/Lutfi1919/jurnal-helper-by-bonsap.git
cd REPOSITORY
```

Jika repository bersifat privat, pastikan akun GitHub Anda memiliki akses. Setelah proses clone selesai, folder tersebut berisi file ekstensi yang akan dimuat ke browser.

## Memasang ke Chrome

1. Clone project atau unduh repository sebagai ZIP, lalu ekstrak jika diperlukan.
2. Buka `chrome://extensions` di Chrome.
3. Aktifkan **Developer mode** di bagian kanan atas.
4. Klik **Load unpacked**.
5. Pilih folder project yang berisi `manifest.json`.
6. Pastikan **Jurnal Helper by Bonsap** muncul dalam daftar ekstensi.

## Memasang ke Microsoft Edge

1. Buka `edge://extensions` di Edge.
2. Aktifkan **Developer mode**.
3. Klik **Load unpacked**.
4. Pilih folder project yang berisi `manifest.json`.

## Menggunakan ekstensi

1. Buka dan masuk ke `https://app.kejar.id`.
2. Buka halaman yang memuat tabel jurnal harian atau mingguan.
3. Klik ikon Jurnal Helper di toolbar browser.
4. Pastikan sakelar **Status** dalam keadaan aktif, lalu pilih kecepatan proses.
5. Pilih **Harian**, **Mingguan**, atau **Keduanya**, lalu pilih **Minggu ini** atau **Sampai beres** sebelum menekan **Mulai Isi Jurnal**.
6. Untuk tanda tangan otomatis, aktifkan **Tanda tangan otomatis** di popup lalu isi username dan password akun siswa pada form yang muncul. Kredensial hilang saat browser ditutup.
7. **Cek jurnal** tetap tersedia untuk mengisi jurnal yang belum lengkap pada minggu aktif.
8. Pada **Kustomisasi Aturan > Manual**, masukkan nama jurnal seperti yang tampil di Kejar.id, frekuensi, jawaban utama, dan isian tambahan dengan format `Nama kolom = jawaban` per baris.
9. Klik ikon panah di popup untuk membuka **Jendela bebas** yang dapat digeser. Untuk menghentikan proses, klik **Berhenti**.
10. Setelah proses selesai, periksa kembali entri jurnal di Kejar.id. Tanda tangan yang sudah disimpan tidak dapat diedit kembali di Kejar.id.

Ekstensi hanya berjalan pada halaman `https://app.kejar.id/*`. Jika tombol tidak bekerja setelah ekstensi dipasang atau diperbarui, muat ulang halaman Kejar.id lalu coba lagi.

## Struktur file

- `manifest.json`: konfigurasi ekstensi, izin, dan halaman tempat content script dijalankan.
- `content.js`: otomatisasi pengisian jurnal harian dan mingguan pada halaman Kejar.id.
- `popup.html`: tampilan popup ekstensi.
- `popup.js`: pengaturan status, pilihan kecepatan, dan kontrol proses dari popup.

## Jika ekstensi macet

1. Buka popup ekstensi dan klik **Berhenti**.
2. Tekan **Ctrl + Shift + R** untuk refresh halaman Kejar.id.
3. Jalankan ulang jurnal. Entri yang belum terisi akan diproses kembali.

Untuk melihat penyebab proses macet, buka DevTools pada tab Kejar.id dengan **F12** atau **Ctrl + Shift + J**, lalu cari `[Jurnal Helper]` di Console. Jika proses tertahan lebih dari 15 detik, log `[STUCK]` menampilkan langkah terakhir dan durasinya. Kirim log `[ERROR]` atau `[STUCK]` beserta beberapa log sebelumnya saat meminta bantuan; log mencatat tahap dan nama jurnal, bukan isi jawaban.

## Catatan

Ekstensi mengisi data berdasarkan aturan otomatis di dalam kode. Tinjau kembali pilihan dan hasil jurnal sebelum mengandalkannya sebagai catatan final. Perubahan pada tampilan atau struktur halaman Kejar.id dapat menyebabkan otomatisasi tidak berjalan sebagaimana mestinya.

Jurnal manual dicocokkan dengan teks nama pada halaman. Jawaban utama harus cocok dengan opsi yang tersedia; isian tambahan dicari berdasarkan label, nama, ID, atau placeholder kolom. Popup toolbar bawaan Chrome tetap terikat ke ikon extension; gunakan **Jendela bebas** untuk memindahkannya.

# JANGAN LUPA STAR REPO INI!!!

Auto lintas minggu tersedia melalui pilihan **Sampai beres** di popup. Sebelum pindah, ekstensi memeriksa bahwa jurnal yang dipilih sudah lengkap. Auto tanda tangan memeriksa jurnal harian dan mingguan, lalu menandatangani setelah lengkap.
