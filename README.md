# Ransa Studio

Toko aksesori manik-manik. Halaman: HTML, CSS, dan JavaScript tanpa build. Server: dua fungsi Node.js di Vercel. Akun dan database: Supabase. Ongkir: Biteship. Pembayaran: QRIS lewat DOKU.

## Isi folder
| Berkas | Fungsi |
| --- | --- |
| `produk.js` | Data toko, kategori, produk, harga, berat |
| `index.html`, `app.js`, `akun.js`, `gambar.js` | Tampilan dan alur toko |
| `api/ongkir.js` | Mengambil tarif ekspedisi dari Biteship |
| `api/pesan.js` | Menghitung ulang total, menyimpan pesanan, membuat QRIS DOKU |
| `api/doku.mjs` | Menerima notifikasi DOKU dan menandai pesanan lunas |
| `api/status.js` | Cek pembayaran, batalkan, terima paket, dan ubah status oleh admin |
| `supabase.sql` | Tabel alamat, pesanan, dan admin beserta aturan aksesnya |

## Mencoba di komputer
Buka `index.html`. Selama Supabase belum diisi, situs memakai akun, tarif, dan pembayaran contoh. Pilih "pembeli contoh" atau "admin contoh" saat masuk.

## Mengaktifkan login, ongkir, dan pesanan
### 1. Supabase
1. Buat project di supabase.com.
2. Buka SQL Editor, tempel isi `supabase.sql`, lalu Run.
3. Salin Project URL dan publishable key ke `supabaseUrl` dan `supabaseKey` di `produk.js`.
4. Siapkan secret key untuk langkah 5. Jangan ditaruh di `produk.js`.

### 2. Login Google
1. Di Google Cloud, buat OAuth client ID jenis Web application.
2. Authorized JavaScript origins: alamat situs, misalnya `https://ransa.vercel.app`.
3. Authorized redirect URIs: alamat callback yang tertulis di halaman provider Google di Supabase.
4. Tempel Client ID dan Client Secret di halaman provider Google itu, lalu aktifkan.
5. Di Supabase, bagian Authentication > URL Configuration, isi Site URL dan Redirect URLs dengan alamat situs.

### 3. Biteship
1. Daftar di biteship.com dan buat API key.
2. Aktifkan ekspedisi yang dipakai, lalu samakan daftarnya di `kurir` (`produk.js`).
3. Isi `asalKodepos` dengan kode pos tempat barang dikirim.
4. Isi `berat` tiap produk dengan benar karena ongkir dihitung dari situ.

### 4. DOKU
1. Daftar di DOKU dan aktifkan QRIS.
2. Salin Client ID dan Secret Key dari DOKU Back Office.
3. Mulai dengan `DOKU_MODE=sandbox` untuk uji coba. Setelah lancar, ganti Client ID dan Secret Key ke milik production, lalu isi `DOKU_MODE=production`.

Alamat notifikasi (`/api/doku`) dikirim otomatis setiap membuat QRIS.

### 5. Vercel
1. Unggah folder ini ke GitHub, lalu impor di Vercel. Framework Preset: Other. Build Command kosong.
2. Di Settings > Environment Variables, isi `BITESHIP_API_KEY`, `SUPABASE_SECRET_KEY`, `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`, dan `DOKU_MODE`.
3. Deploy ulang.

### 6. Akun admin
1. Daftar atau masuk di situs dengan email yang akan jadi admin.
2. Di SQL Editor Supabase, jalankan:
   `insert into public.admin select id from auth.users where email = 'emailkamu@gmail.com';`
3. Muat ulang situs, lalu buka `alamat-situs/#admin`.

## Mengelola pesanan
Halaman Transaksi milik admin menampilkan semua pesanan yang sudah dibayar pembeli. Buka detailnya untuk mengubah status dan mengisi nomor resi. Pembeli melihat perubahannya di halaman Transaksi mereka.

## Batasan
- Stok di `produk.js` tidak berkurang otomatis.
- Pengembalian dana dilakukan dari dashboard DOKU, bukan dari situs.
- Setelah data produk asli, ubah `contoh` menjadi `false`.
