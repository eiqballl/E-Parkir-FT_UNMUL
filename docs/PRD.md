# PRD E-PARKIR

Product Requirements Document · Versi 1.1 · 1 Desember 2026

Proyek mata kuliah Sistem Informasi · Target penyelesaian: 12 Desember 2026

## 1. Ringkasan Produk

**E-PARKIR** adalah aplikasi mobile yang membantu mahasiswa Fakultas Teknik Universitas Mulawarman menemukan lahan parkir yang masih tersedia. Aplikasi menampilkan ketersediaan slot di 6 area parkir, peta parkir dalam mode 2D dan 3D, serta tren keramaian per jam setiap hari (mirip fitur "Popular times" di Google Maps), sehingga mahasiswa dapat memutuskan kapan dan ke mana harus parkir atau sekedar cek situasi parkir di sekitar kampus sebelum tiba di kampus.

Tema visual: **E-PARKIR**, dengan warna utama oranye dan dua mode tampilan (terang dan gelap), style glassmorphism yang diinspirasikan dari  Liquid glass milik iOS .

## 2. Latar Belakang dan Masalah

Mahasiswa Fakultas Teknik sering kesulitan mendapat tempat parkir, terutama pada jam sibuk perkuliahan. Mereka harus berkeliling dari satu area ke area lain tanpa tahu mana yang masih kosong, sehingga membuang waktu dan berisiko terlambat masuk kelas.

**Masalah utama:**

- Tidak ada informasi ketersediaan slot parkir yang bisa dilihat sebelum sampai di lokasi.
- Tidak ada gambaran jam mana yang biasanya ramai atau sepi.
- Tidak ada peta blok parkir yang menunjukkan slot mana yang kosong.

## 3. Tujuan dan Metrik Keberhasilan

### 3.1 Tujuan

1. Mempermudah mahasiswa Teknik Unmul mencari lahan parkir lewat aplikasi mobile.
2. Memberikan informasi slot parkir yang jelas per area dan per kendaraan (motor dan mobil).
3. Memberikan prediksi keramaian berdasarkan pola jam harian.

### 3.2 Metrik Keberhasilan

Karena ini proyek mata kuliah, metrik diukur pada tahap uji coba (demo dan pengujian pengguna).

| Metrik | Target |
| --- | --- |
| Mahasiswa dapat melihat status slot sebuah area | Maksimal 3 ketukan dari layar utama |
| Waktu muat layar utama | Kurang dari 3 detik pada jaringan 4G |
| Hasil uji kegunaan (usability test) dengan minimal 5 mahasiswa Teknik | Minimal 80% berhasil menemukan area dengan slot kosong tanpa bantuan |
| Skor kepuasan uji coba (skala 1 sampai 5) | Rata-rata minimal 4 |
| Fitur MVP yang berfungsi saat demo | 100% fitur prioritas Must |

## 4. Target Pengguna

**Pengguna utama:** mahasiswa aktif Fakultas Teknik Universitas Mulawarman yang membawa kendaraan (motor atau mobil) ke kampus dan memiliki akun AIS Unmul.

### Persona

**Raka, 20 tahun, mahasiswa Teknik semester 5, pengendara motor.** Kuliah pukul 08.00 dan sering datang mepet. Ia ingin tahu apakah parkiran Gedung C masih ada tempat sebelum berangkat dari kos, dan jam berapa sebaiknya datang agar tidak berebut slot.

**Dinda, 21 tahun, mahasiswa Teknik semester 7, pengendara mobil.** Parkir mobil terbatas. Ia perlu tahu area mobil mana yang masih tersedia dan jam berapa biasanya penuh agar tidak berkeliling.

## 5. Ruang Lingkup

### 5.1 Dalam Lingkup (MVP)

- Login dengan NIM dan password AIS Unmul (tanpa registrasi).
- Daftar 6 area parkir beserta ketersediaan slot.
- Peta parkir mode 2D dan 3D, dengan blok parkir (1 blok = 1 slot).
- Tren keramaian per jam setiap hari.
- Pengaturan akun, termasuk mode terang dan gelap.

### 5.2 Di Luar Lingkup (Tidak di implementasikan)

- Fitur jarak atau navigasi rute (bukan fokus produk).
- Reservasi atau booking slot.
- Pembayaran parkir.
- Notifikasi slot, area favorit, dan pencatatan nomor plat.
- Panel admin atau petugas (belum diperlukan pada versi ini).
- Registrasi akun baru.
- Area di luar Fakultas Teknik.

## 6. Area Parkir

Aplikasi mencakup 6 area parkir:

| No | Area | Jenis Kendaraan |
| --- | --- | --- |
| 1 | Parkiran Masjaya | Motor |
| 2 | Parkiran Masjaya | Mobil |
| 3 | Parkiran Gedung C | Motor |
| 4 | Parkiran Gedung C | Mobil |
| 5 | Parkiran Gedung D | Motor |
| 6 | Parkiran Gedung D | Mobil |

## 7. Kebutuhan Fungsional

Prioritas memakai skala MoSCoW: **Must** (wajib ada di MVP), **Should** (diusahakan), **Could** (jika waktu cukup).

### F-01 Login (Must)

- Pengguna masuk dengan NIM dan password AIS Unmul.
- Tidak ada halaman atau kolom registrasi.
- Pesan kesalahan yang jelas jika NIM atau password salah.
- Sesi login tetap tersimpan sampai pengguna keluar (logout) atau token kedaluwarsa.
- Tombol tampil/sembunyikan password.

### F-02 Beranda dan Daftar Area (Must)

- Menampilkan 6 area parkir, dikelompokkan atau difilter menurut Motor dan Mobil.
- Setiap kartu menampilkan nama area, jumlah slot kosong dari total slot, dan label status.
- Label status: **Tersedia**, **Hampir Penuh**, dan **Penuh**, masing-masing dengan warna dan ikon berbeda (tidak hanya bergantung pada warna).
- Menampilkan waktu pembaruan data terakhir.

### F-03 Detail Slot Area dan Peta Blok Parkir (Must)

- Setiap area punya halaman detail dengan peta blok parkir.
- **Satu blok mewakili satu slot parkir.**
- Status blok: **Kosong**, **Terisi**. Status area secara keseluruhan dihitung dari persentase blok kosong.
- Ringkasan di atas peta: jumlah slot kosong, terisi, dan total.
- Legenda warna dan ikon status.

### F-04 Peta 2D dan 3D (Must)

- Pengguna dapat berpindah antara mode **2D** dan **3D** lewat tombol pengalih (toggle) yang selalu terlihat.
- Model 3D memakai aset yang sudah disiapkan tim.
- Kedua mode menampilkan 6 area parkir dan statusnya.
- Mengetuk area pada peta membuka detail area (F-03).
- Pada mode 3D, pengguna dapat memutar dan memperbesar tampilan. Jika perangkat tidak mampu, aplikasi menampilkan pesan dan kembali ke 2D.
- Pilihan mode terakhir disimpan di perangkat.

### F-05 Tren Keramaian (Must)

- Setiap area punya grafik batang keramaian per jam untuk satu hari penuh (misalnya 06.00 sampai 21.00), mirip Google Maps. (namun harus masu kke menu detail lanjutan)
- Pengguna dapat memilih hari (Senin sampai Minggu); hari ini ditandai.
- Jam saat ini disorot dan dilengkapi label, misalnya "Sekarang: Ramai".
- Tingkat keramaian: **Sepi**, **Sedang**, **Ramai**.
- Ringkasan teks, misalnya "Biasanya paling sepi pukul 13.00 sampai 15.00".

### F-06 Pengaturan Akun dan Mode Tampilan (Must)

- Menampilkan informasi akun dasar (nama dan NIM dari AIS).
- Pilihan mode tampilan: **Terang**, **Gelap**, dan (opsional) **Ikuti sistem**.
- Pilihan tersimpan dan langsung diterapkan.
- Tombol keluar (logout) dengan konfirmasi.

### F-07 Pembaruan Data Otomatis (Should)

- Data slot diperbarui berkala (polling hanya tiap kali pengguna membutuhkan suatu data) saat layar terbuka.
- Tombol tarik-untuk-muat-ulang (pull to refresh).
- Jika tidak ada koneksi, tampilkan data terakhir yang tersimpan dengan penanda waktu yang sederhana.

### F-08 Layar Pendukung (Should)

- Layar pembuka (splash) dan, bila perlu, orientasi singkat saat pertama kali membuka aplikasi.
- Keadaan kosong, kesalahan, dan memuat (empty, error, loading) untuk setiap layar utama.

## 8. User Stories dan Kriteria Penerimaan

| ID | User Story | Kriteria Penerimaan |
| --- | --- | --- |
| US-01 | Sebagai mahasiswa, saya ingin masuk dengan akun AIS agar tidak perlu membuat akun baru. | Login berhasil dengan NIM dan password valid; tidak ada opsi registrasi; login gagal menampilkan pesan yang jelas. |
| US-02 | Sebagai mahasiswa, saya ingin melihat slot kosong di setiap area agar tahu ke mana harus parkir. | Beranda menampilkan 6 area dengan jumlah slot kosong dan status. |
| US-03 | Sebagai mahasiswa, saya ingin melihat peta blok parkir agar tahu slot mana yang kosong. | Peta blok menampilkan setiap slot dengan status kosong atau terisi. |
| US-04 | Sebagai mahasiswa, saya ingin mengganti peta 2D dan 3D agar mudah memahami lokasi parkir. | Toggle 2D/3D berfungsi tanpa keluar dari halaman peta; pilihan tersimpan. |
| US-05 | Sebagai mahasiswa, saya ingin tahu jam sibuk setiap area agar bisa menentukan waktu berangkat. | Grafik per jam tersedia untuk tiap hari; jam sekarang tersorot. |
| US-06 | Sebagai mahasiswa, saya ingin mengganti mode terang dan gelap agar nyaman dipakai kapan saja. | Mode berubah langsung dan tetap tersimpan setelah aplikasi ditutup. |

## 9. Alur Pengguna Utama

1. Buka aplikasi, lalu layar pembuka.
2. Login dengan NIM dan password AIS.
3. Beranda dengan 6 area parkir (filter Motor/Mobil).
4. Pilih area, lalu detail area: peta blok, jumlah slot, dan tren per jam.
5. Dari tab Peta: pilih mode 2D atau 3D, ketuk area untuk membuka detail.
6. Dari tab Pengaturan: ubah mode terang/gelap atau keluar.

**Navigasi bawah (usulan):** Beranda · Peta · Tren · Pengaturan.

## 10. Logika Status Parkir

Bagian ini merupakan asumsi desain yang dapat disesuaikan.

| Status Area | Aturan (persentase slot kosong) |
| --- | --- |
| Tersedia | Lebih dari 25% slot kosong |
| Hampir Penuh | 1% sampai 25% slot kosong |
| Penuh | 0% slot kosong |

**Tingkat keramaian pada tren** dihitung dari rata-rata persentase keterisian pada jam dan hari yang sama selama beberapa minggu terakhir:

| Tingkat | Rata-rata keterisian |
| --- | --- |
| Sepi | Kurang dari 40% |
| Sedang | 40% sampai 75% |
| Ramai | Lebih dari 75% |

## 11. Kebutuhan Non-Fungsional

- **Kinerja:** layar utama dimuat kurang dari 3 detik; peta 2D dan 3D berjalan lancar pada ponsel kelas menengah.
- **Keamanan:** password AIS tidak pernah disimpan di basis data aplikasi; komunikasi lewat HTTPS; token sesi memiliki masa berlaku; pembatasan percobaan login.
- **Privasi:** hanya NIM dan nama yang disimpan seperlunya; tidak ada pelacakan lokasi pengguna.
- **Ketersediaan:** target uptime server 99% selama masa uji coba.
- **Kegunaan:** antarmuka berbahasa Indonesia; ukuran area sentuh minimal 44 px; kontras teks memenuhi WCAG AA di mode terang dan gelap.
- **Kompatibilitas:** berjalan di Android dan iOS modern, atau peramban seluler jika memakai pendekatan PWA (lihat bagian 13).
- **Keandalan:** tampilan menangani data kosong, koneksi buruk, dan galat server dengan pesan yang jelas.

## 12. Desain UI/UX

### 12.1 Identitas Visual

- **Tema:** E-PARKING.
- **Warna utama:** oranye glossy (gradasi oranye dengan kilau halus pada kartu, tombol utama, dan latar header).
- **Referensi:** aplikasi bergaya oranye yang memiliki style liquid glass, dengan ciri: kartu bersudut membulat, ruang kosong lega, gradasi oranye hangat, tombol utama lebar di bagian bawah layar, ikon sederhana, dan tipografi bersih.
- **Warna status:** Tersedia (hijau), Hampir Penuh (kuning/amber), Penuh (merah), dipasangkan dengan ikon dan label teks agar tidak bergantung pada warna saja.

### 12.2 Mode Terang dan Gelap

| Elemen | Mode Terang | Mode Gelap |
| --- | --- | --- |
| Latar | Putih atau abu sangat muda | Hitam atau abu sangat gelap |
| Kartu | Putih dengan bayangan lembut | Abu gelap dengan tepi tipis |
| Teks utama | Hampir hitam | Hampir putih |
| Aksen | Oranye glossy | Oranye glossy (kecerahan disesuaikan agar tetap nyaman) |

Semua warna dikelola lewat token desain (design tokens) sehingga kedua mode konsisten.

### 12.3 Prinsip Desain

- Sederhana dan fokus pada tugas: mencari parkir secepat mungkin.
- Hindari elemen dekoratif yang tidak berfungsi (banner, border, dan ikon berlebihan yang tidak menambah informasi).
- Satu aksi utama per layar.
- Hierarki jelas: angka slot kosong adalah informasi paling menonjol.
- Gaya glossy dipakai secukupnya agar tetap terbaca.
- Liquid Glass Style Design 

### 12.4 Daftar Layar (usulan)

1. Splash
2. Login
3. Beranda (daftar 6 area)
4. Detail area (peta blok dan jumlah slot)
5. Peta 2D
6. Peta 3D
7. Tren keramaian
8. Pengaturan akun
9. Pengaturan mode tampilan
10. Keadaan kosong, error, dan loading

## 13. Arsitektur dan Teknologi

| Lapisan | Teknologi | Catatan |
| --- | --- | --- |
| Frontend | React (React Native atau React sebagai PWA) | Asumsi: dipastikan tim di awal sprint |
| Backend | Laravel (REST API) | Autentikasi token (misalnya Laravel Sanctum) |
| Basis data | MySQL atau PostgreSQL | Pilih sesuai kebutuhan tim |
| Peta 3D | Aset model 3D yang sudah disiapkan | Dimuat di React (misalnya lewat Three.js atau library setara) |
| Peta 2D | Denah 2D dari area parkir | Bisa berupa SVG interaktif |
| Penjadwalan | Laravel Scheduler | Menghitung agregat tren per jam |

### Integrasi AIS Unmul

Login memakai NIM dan password AIS. untuk saat ini gunakan akun uji (dummy) yang memuat nama dan Nim serta passwordnya di database dummy agar aplikasi tetap dapat didemonstrasikan bila akses AIS belum tersedia.

### Sumber Data Slot Parkir

Sumber data real-time berasal dari footage atau cuplikan kamera CCTV yang kemudian gambar 1 frame (yang di pollingb setiap pengguna membuka lahan) akan di kirimkan model AI vision melalui API untuk mendeteksi jumlah motor atau mobil yan kemudian di kirimkan kembali melalui API untuk di tampilkan di halaman deppan 


## 14. Model Data (Garis Besar)

| Entitas | Atribut Utama |
| --- | --- |
| users | id, nim, nama, preferensi tema, dibuat pada |
| parking\_areas | id, nama, lokasi (Masjaya/Gedung C/Gedung D), jenis kendaraan (motor/mobil), total slot |
| parking\_slots | id, area\_id, kode slot, posisi di peta, status (kosong/terisi), diperbarui pada |
| occupancy\_snapshots | id, area\_id, waktu, jumlah terisi, persentase keterisian |
| hourly\_trends | id, area\_id, hari, jam, rata-rata keterisian, tingkat (sepi/sedang/ramai) |

## 15. Endpoint API (Garis Besar)

| Metode | Endpoint | Fungsi |
| --- | --- | --- |
| POST | /api/login | Login dengan NIM dan password AIS |
| POST | /api/logout | Keluar |
| GET | /api/areas | Daftar 6 area dan ringkasan status |
| GET | /api/areas/{id} | Detail area |
| GET | /api/areas/{id}/slots | Daftar slot dan status untuk peta blok |
| GET | /api/areas/{id}/trends?day= | Tren keramaian per jam untuk hari tertentu |
| GET | /api/me | Informasi akun |
| PUT | /api/me/settings | Menyimpan preferensi mode tampilan |

## 16. Metodologi dan Tools

- **superpowers** (github.com/obra/superpowers): alur kerja pengembangan terstruktur (perencanaan, pengerjaan bertahap, dan pengujian) selama implementasi.
- **ui-ux-pro-max-skill** (github.com/nextlevelbuilder/ui-ux-pro-max-skill): panduan desain UI/UX untuk gaya, tipografi, warna, dan konsistensi tampilan.
- Pengelolaan kode dengan Git dan GitHub.
- Desain dan mockup sebagai acuan implementasi.

## 17. Rencana Pengerjaan hingga 12 Desember 2026

Tenggat diasumsikan 12 Desember 2026. Jadwal berikut dapat disesuaikan dengan jumlah anggota tim.

| Tanggal | Fokus | Hasil |
| --- | --- | --- |
| 1 sampai 2 Des | Finalisasi PRD, desain token, dan pembagian tugas | PRD final, struktur proyek Laravel dan React |
| 3 sampai 5 Des | Backend: autentikasi, area, slot, simulator data | API area dan slot berjalan |
| 3 sampai 6 Des | Frontend: login, beranda, navigasi, tema terang/gelap | Alur login sampai beranda |
| 6 sampai 8 Des | Detail area, peta blok, peta 2D dan 3D | Fitur peta lengkap |
| 8 sampai 9 Des | Tren keramaian per jam | Grafik tren untuk 6 area |
| 9 sampai 10 Des | Pengaturan akun, penanganan error, perapian UI | Semua fitur Must selesai |
| 10 sampai 11 Des | Pengujian dan perbaikan bug, uji coba dengan beberapa mahasiswa | Daftar temuan dan perbaikannya |
| 11 sampai 12 Des | Dokumentasi, demo, dan pengumpulan | Aplikasi, laporan, dan bahan presentasi |

## 18. Asumsi dan Pertanyaan Terbuka

**Asumsi yang dipakai dalam PRD ini:**

1. Tenggat adalah 12 Desember 2026.
2. Frontend memakai React (React Native atau PWA), dengan keputusan akhir di tim.
3. Data slot dan tren pada MVP berasal dari simulator.
4. Integrasi AIS memakai adapter dengan akun uji sebagai cadangan.
5. Ambang status area dan keramaian pada bagian 10.
6. Rentang jam tren 06.00 sampai 18.00.

**Pertanyaan terbuka untuk dikonfirmasi:**

1. Apakah ada akses API atau SSO resmi dari AIS Unmul? 
Jawaban : Tidak ada
2. Dari mana data slot nyata akan berasal setelah tugas ini (sensor, kamera, atau petugas)?
Jawaban : Kamera CCTV, namun dikarenakan kami tidak memmiliki akses langsung ke cctv area parkir sekitar teknik, maka kami mensimulasikan program menggunakan footage cctv dari tempat lain.
3. Apakah dosen pembimbing mensyaratkan format laporan tertentu di luar PRD ini?
Jawaban : Instruksi akan diberikan berupa file dokumen, jika belum diberikan silahkan menanyakan dokumen instruksi tugasnya.
4. Berapa jumlah slot sebenarnya di tiap area?
Jawaban : Untuk setiap area berbeda, akan diinformasikan nantinya, saat masuk ke tahapan ini nantinya silahkan tanyakan kembali untuk jumlah slotnya.

## 20. Kriteria Penerimaan MVP

- [ ] Pengguna dapat login dengan NIM dan password (tanpa registrasi).
- [ ] 6 area parkir tampil dengan jumlah slot kosong dan status.
- [ ] Peta blok parkir menampilkan status tiap slot (1 blok = 1 slot).
- [ ] Peta dapat dialihkan antara 2D dan 3D.
- [ ] Tren keramaian per jam tersedia untuk setiap area dan setiap hari.
- [ ] Mode terang dan gelap berfungsi dan tersimpan.
- [ ] Pengaturan akun dan logout berfungsi.
- [ ] Tidak ada fitur jarak, booking, notifikasi slot, favorit, atau nomor plat.
- [ ] Aplikasi dapat didemonstrasikan dari awal sampai akhir tanpa galat.
