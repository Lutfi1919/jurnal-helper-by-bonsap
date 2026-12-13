# Jurnal Helper

Jurnal Helper adalah ekstensi browser untuk mengisi jurnal harian dan mingguan secara otomatis di [Kejar.id](https://app.kejar.id). Ekstensi menggunakan Chrome Extensions Manifest V3 dan tidak memerlukan proses build atau dependency.

Versi manifest saat ini: **2.1**.

## Pembaruan Utama

- Mendukung pengisian harian, mingguan, atau keduanya dalam satu klik.
- Menambahkan mode **1 Minggu** dan **Semua Minggu**.
- Memindahkan proses ke minggu berikutnya secara otomatis setelah minggu aktif terverifikasi lengkap.
- Mendukung mode **Islam** dan **Kristen**, beserta validasi jenis agama pada halaman aktif.
- Menambahkan aturan khusus untuk jurnal Agama Kristen, baik harian maupun mingguan.
- Menambahkan **Tanda Tangan Otomatis** siswa setelah jurnal yang dipilih lengkap dan tervalidasi.
- Menambahkan pemulihan workflow singkat setelah reload atau perpindahan minggu.
- Menambahkan widget proses mengambang, ringkasan progres, suara chime, dan kontrol berhenti.
- Menambahkan log diagnostik untuk menemukan proses yang macet.
- Memperbaiki pemeriksaan entri kosong, tanggal yang belum terbuka, dan status tanda tangan yang sudah tersimpan.

## Fitur

- Mengisi jurnal harian dan jurnal mingguan secara otomatis.
- Memproses satu minggu aktif atau lintas-minggu hingga batas proses tercapai.
- Memeriksa entri harian dan mingguan yang belum terisi melalui **Cek jurnal**.
- Memastikan jurnal lengkap sebelum pindah minggu atau melakukan tanda tangan otomatis.
- Menghentikan proses lebih awal jika tanggal belum terbuka atau minggu sudah ditandatangani tetapi masih ada entri terkunci.
- Mendukung aturan harian untuk shalat malam, dhuha, shalat lima waktu, mengaji, dan hari global.
- Mendukung status, hari, jenis saksi, dan nama saksi untuk setiap habit mingguan.
- Mendukung status Puasa Sunnah: otomatis, melaksanakan 2 hari, salah satu hari, tidak mengerjakan, atau tidak ada kegiatan.
- Mengunci Sholat Jumat pada hari Jumat saat status melaksanakan.
- Menonaktifkan pilihan hari dan saksi untuk status tidak mengerjakan atau tidak ada kegiatan.
- Menambahkan jurnal manual berdasarkan nama, frekuensi, jawaban utama, dan isian `Nama kolom = jawaban`.
- Menyimpan perubahan aturan otomatis saat pengaturan diubah.
- Membuka popup sebagai jendela bebas yang dapat dipindahkan.
- Memilih kecepatan **Instan**, **Cepat**, atau **Normal**.
- Menonaktifkan ekstensi atau menghentikan proses yang sedang berjalan.

### Aturan Agama Kristen

Pilih mode **Kristen** pada pengaturan untuk memakai aturan khusus Kristen. Pengaturan harian mencakup tidur, bangun, renungan pagi, doa siang, doa Alkitab, makan seimbang, minum air, grooming, dan berbincang dengan anggota keluarga. Pengaturan mingguan mencakup ibadah gereja, catatan khotbah, aktivitas fisik, perawatan diri, mencuci baju, membantu memasak, dan membersihkan rumah.

Ekstensi akan menolak melanjutkan jika mode agama yang dipilih tidak cocok dengan penanda yang ditemukan pada halaman jurnal.

### Tanda Tangan Otomatis

Aktifkan **Tanda tangan otomatis** pada popup, lalu isi username dan password akun siswa. Ekstensi menandatangani jurnal setelah pemeriksaan harian dan mingguan dinyatakan lengkap.

- Kredensial tidak disimpan secara permanen jika pilihan **Ingat kredensial** tidak aktif.
- Jika **Ingat kredensial** aktif, username dan password disimpan di `chrome.storage.local` pada browser.
- Tanda tangan yang sudah tersimpan dideteksi dan dilewati agar tidak ditandatangani ulang.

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

## Menggunakan Ekstensi

1. Masuk ke `https://app.kejar.id` dan buka halaman tabel jurnal.
2. Klik ikon Jurnal Helper pada toolbar browser.
3. Aktifkan sakelar **Status** dan pilih kecepatan proses.
4. Pilih **Harian**, **Mingguan**, atau **Keduanya**.
5. Pilih **1 Minggu** untuk memproses minggu aktif atau **Semua Minggu** untuk lintas-minggu otomatis.
6. Klik tombol mulai yang sesuai, lalu pantau widget proses.
7. Untuk memakai Tanda Tangan Otomatis, aktifkan opsi tersebut dan isi kredensial siswa.
8. Gunakan **Cek jurnal** untuk memeriksa dan mengisi entri yang belum lengkap pada minggu aktif.
9. Buka **Kustomisasi Aturan** untuk mengatur hari, habit mingguan, mode agama, atau jurnal manual.
10. Klik ikon panah pada popup untuk membuka jendela bebas yang dapat dipindahkan.

Setelah proses selesai, periksa kembali entri jurnal di Kejar.id. Tanda tangan yang sudah disimpan tidak dapat diedit kembali.

Ekstensi hanya berjalan pada halaman `https://app.kejar.id/*`. Jika tombol tidak bekerja setelah ekstensi dipasang atau diperbarui, muat ulang halaman Kejar.id lalu coba lagi.

## Struktur File

- `manifest.json`: konfigurasi Manifest V3, izin, content script, dan popup.
- `content.js`: deteksi halaman, pemeriksaan kelengkapan, pengisian, lintas-minggu, diagnostik, pemulihan, dan tanda tangan.
- `popup.html`: tampilan popup dan jendela bebas.
- `popup.js`: status, kecepatan, mode minggu, kredensial, dan kontrol proses.
- `settings.html`: tampilan aturan harian, mingguan, Kristen, dan jurnal manual.
- `settings.js`: penyimpanan serta sinkronisasi aturan pengaturan.
- `icons/`: ikon ekstensi.
- `README.md`: dokumentasi project.

## Jika ekstensi macet

1. Buka popup ekstensi dan klik **Berhenti**.
2. Tekan **Ctrl + Shift + R** untuk refresh halaman Kejar.id.
3. Jalankan ulang jurnal. Entri yang belum terisi akan diproses kembali.

Untuk melihat penyebab proses macet, buka DevTools pada tab Kejar.id dengan **F12** atau **Ctrl + Shift + J**, lalu cari `[Jurnal Helper]`, `[JurnalHelper][ERROR]`, atau `[Jurnal Helper][STUCK]` di Console. Jika proses tertahan lebih dari 15 detik, log watchdog menampilkan langkah terakhir, durasi proses, dan ID run.

## Catatan

Ekstensi mengisi data berdasarkan aturan otomatis di dalam kode. Tinjau kembali pilihan dan hasil jurnal sebelum mengandalkannya sebagai catatan final. Perubahan pada tampilan atau struktur halaman Kejar.id dapat menyebabkan otomatisasi tidak berjalan sebagaimana mestinya.

Jurnal manual dicocokkan dengan nama yang tampil pada halaman. Jawaban utama harus cocok dengan opsi tersedia, sedangkan isian tambahan dicari berdasarkan label, nama, ID, atau placeholder kolom.

**JANGAN LUPA STAR REPO INI!**
