# Mono Media

Website responsif untuk pemeriksaan tautan TikTok, YouTube, dan Instagram. Backend Node.js + Express memvalidasi domain, membatasi request, dan mencoba membaca metadata publik. Website tidak mengklaim mengunduh konten yang API platform tidak izinkan.

## Fungsi yang tersedia
- Antarmuka hitam-putih responsif dan pilihan platform/jenis media.
- `GET /api/health` untuk pemeriksaan backend.
- `POST /api/inspect` untuk validasi tautan dan metadata oEmbed jika tersedia.
- Tautan untuk membuka konten di platform resmi.
- Story menjelaskan batasan API; tidak mengambil story berdasarkan username.

## Batasan penting
TikTok oEmbed dan YouTube oEmbed hanya metadata, bukan API unduhan umum. YouTube tidak menyediakan unduhan file arbitrer melalui API resminya. Instagram Graph API memerlukan otorisasi dan ditujukan untuk akun/media yang dikelola. Tidak ada API publik umum untuk mengambil story orang lain. Karena itu MP3/MP4/story/post downloader lintas akun tidak diimplementasikan. Tidak ada scraping, bypass login, bypass privasi, atau tombol download palsu.

## Jalankan lokal
Butuh Node.js 20+: `npm install` lalu `npm start`, buka `http://localhost:3000`.

## Deploy dari HP Android via Chrome
1. Ekstrak ZIP di HP.
2. Buat repository GitHub di https://github.com/.
3. Buka repository → Add file → Upload files. Unggah isi folder proyek (pastikan `package.json`, `server.js`, dan folder `public` ada di root).
4. Daftar di https://render.com/, pilih New → Web Service, hubungkan repository.
5. Build command: `npm install`; Start command: `npm start`; runtime Node.
6. Deploy dan buka URL HTTPS yang diberikan.
7. Uji `https://ALAMAT-WEBSITE/api/health`.

Alternatif: https://railway.com/ dapat deploy dari GitHub. Paket gratis/kuota berubah; cek harga terbaru di situs resmi sebelum memilih.

## Environment variables
Tidak ada API key yang dibutuhkan untuk pemeriksaan metadata dasar. Hosting biasanya mengatur `PORT` otomatis. Jangan taruh secret di frontend.

## Pengujian
- `/api/health` mengembalikan `ok:true`.
- Coba tautan publik TikTok/YouTube/Instagram.
- URL rusak atau domain tidak didukung harus ditolak.
- Metadata kosong bisa disebabkan pembatasan platform, bukan simulasi hasil.
- Batas API: 30 request/menit/IP.

## Troubleshooting
- Build gagal: pastikan `package.json` berada di root repo.
- Service tidak merespons: cek log; pastikan `npm start`.
- 404: pastikan folder `public` terunggah.
- Metadata kosong: platform mungkin membatasi oEmbed atau URL tidak didukung.
- 429: tunggu satu menit sebelum mencoba lagi.

## Keamanan
Helmet, batas JSON 12 KB, rate limiting, validasi protokol/domain, tidak menerima URL jaringan lokal, tidak ada penyimpanan kredensial, upload, atau proxy URL arbitrer. Untuk produksi besar tambahkan monitoring dan proteksi bot dari penyedia hosting.
