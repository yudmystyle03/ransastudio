/* Data toko dan produk. Dipakai oleh halaman (index.html) dan server (folder api). */
const TOKO = {
  nama: 'Ransa Studio',
  wa: '6285854755803',  // nomor WhatsApp format 62
  email: '',
  alamat: '',
  instagram: '',        // tautan lengkap
  tiktok: '',
  threads: '',

  // Login dan penyimpanan pesanan. Selama kosong, situs berjalan dalam mode pratinjau.
  supabaseUrl: '',      // contoh 'https://abcd.supabase.co'
  supabaseKey: '',      // publishable key (boleh terlihat publik)

  // Ongkir. API key Biteship TIDAK ditaruh di sini, tetapi di Environment Variables Vercel.
  asalKodepos: '',      // kode pos tempat barang dikirim
  kurir: 'jne,jnt,sicepat',
  beratKemasan: 50,     // gram

  batasBayar: 60,       // menit, batas waktu membayar QRIS
  contoh: true          // ubah ke false setelah daftar produk diisi data asli
};

const KATEGORI = [
  { id: 'gelang',    nama: 'Gelang',          harga: 'Mulai Rp 20.000' },
  { id: 'kalung',    nama: 'Kalung',          harga: 'Rp 50.000' },
  { id: 'cincin',    nama: 'Cincin',          harga: 'Rp 40.000' },
  { id: 'anting',    nama: 'Anting',          harga: 'Rp 40.000' },
  { id: 'jepit',     nama: 'Jepit rambut',    harga: 'Rp 15.000' },
  { id: 'gantungan', nama: 'Gantungan kunci', harga: 'Rp 10.000' },
  { id: 'custom',    nama: 'Custom',          harga: 'Sesuai desain' }
];

/* harga: null  -> tombol "Tanya harga" lewat WhatsApp
   coret        -> harga sebelum diskon (0 jika tidak ada)
   berat        -> gram, dipakai menghitung ongkir
   status       -> 'ready' | 'po' | 'tutup'
   foto         -> ['foto/a.jpg', 'foto/b.jpg'] menggantikan gambar bawaan
   palet, hias, teks -> hanya untuk gambar bawaan */
const PRODUK = [
  { id: 'gelang-permen', nama: 'Gelang Permen', kategori: 'gelang', harga: 20000, coret: 0, stok: 10, terjual: 0, berat: 30, status: 'ready', baru: 12, banner: true, latar: '#ffd9e4', palet: ['#e5395f', '#ffc53d', '#ff8fb1', '#2fb5b0'], hias: 'bunga', bahan: 'Manik akrilik, tali elastis', ukuran: 'Lingkar 16–18 cm', info: 'Warna permen dengan bunga kecil di sela manik.' },
  { id: 'gelang-nama', nama: 'Gelang Nama', kategori: 'gelang', harga: 25000, coret: 0, stok: 10, terjual: 0, berat: 30, status: 'ready', baru: 11, latar: '#cfe3ff', palet: ['#3b78e0', '#ffc53d', '#fff8f2'], hias: 'huruf', teks: 'RANSA', bahan: 'Manik huruf, tali elastis', ukuran: 'Lingkar 16–18 cm', info: 'Tulis nama yang diinginkan di catatan keranjang.' },
  { id: 'gelang-mutiara', nama: 'Gelang Mutiara', kategori: 'gelang', harga: 30000, coret: 0, stok: 10, terjual: 0, berat: 35, status: 'ready', baru: 4, latar: '#d9c9f2', palet: ['#fff8f2', '#fff8f2', '#f3dfd6'], hias: 'hati', bahan: 'Manik mutiara imitasi, tali elastis', ukuran: 'Lingkar 16–18 cm', info: 'Putih lembut dengan aksen hati, cocok untuk acara.' },
  { id: 'kalung-kebun', nama: 'Kalung Kebun Bunga', kategori: 'kalung', harga: 50000, coret: 0, stok: 8, terjual: 0, berat: 60, status: 'ready', baru: 10, banner: true, latar: '#ffe39a', palet: ['#3fae6a', '#fff8f2', '#ff8fb1'], hias: 'bunga', bahan: 'Manik kaca, kait logam', ukuran: 'Panjang 40 cm + 5 cm', info: 'Untaian hijau dan merah muda dengan liontin bunga.' },
  { id: 'kalung-pelangi', nama: 'Kalung Pelangi', kategori: 'kalung', harga: 50000, coret: 0, stok: 8, terjual: 0, berat: 60, status: 'ready', baru: 6, latar: '#fff', palet: ['#e5395f', '#ff8a3d', '#ffc53d', '#3fae6a', '#3b78e0', '#8a5bd6'], hias: 'hati', bahan: 'Manik kaca, kait logam', ukuran: 'Panjang 40 cm + 5 cm', info: 'Enam warna berurutan dengan liontin hati.' },
  { id: 'cincin-daisy', nama: 'Cincin Daisy', kategori: 'cincin', harga: 40000, coret: 0, stok: 12, terjual: 0, berat: 10, status: 'ready', baru: 9, latar: '#bfe9e4', palet: ['#fff8f2', '#ffc53d'], hias: 'bunga', bahan: 'Manik kaca kecil, senar', ukuran: 'Nomor 12–16', info: 'Satu bunga daisy di tengah lingkar manik putih.' },
  { id: 'cincin-hati', nama: 'Cincin Hati', kategori: 'cincin', harga: 40000, coret: 0, stok: 12, terjual: 0, berat: 10, status: 'ready', baru: 5, latar: '#ffd9e4', palet: ['#e5395f', '#ff8fb1'], hias: 'hati', bahan: 'Manik kaca kecil, senar', ukuran: 'Nomor 12–16', info: 'Lingkar merah muda dengan satu hati besar.' },
  { id: 'anting-bintang', nama: 'Anting Bintang', kategori: 'anting', harga: 40000, coret: 0, stok: 6, terjual: 0, berat: 15, status: 'ready', baru: 8, latar: '#cfe3ff', palet: ['#8a5bd6', '#ff8fb1', '#fff8f2'], hias: 'bintang', bahan: 'Manik akrilik, kait anting', ukuran: 'Panjang 5 cm', info: 'Sepasang juntai ringan dengan bintang di ujungnya.' },
  { id: 'jepit-berry', nama: 'Jepit Rambut Berry', kategori: 'jepit', harga: 15000, coret: 0, stok: 15, terjual: 0, berat: 20, status: 'ready', baru: 7, banner: true, latar: '#d9c9f2', palet: ['#e5395f', '#ff8fb1', '#8a5bd6'], hias: 'bunga', bahan: 'Manik akrilik, jepit logam', ukuran: 'Panjang 6 cm', info: 'Deretan manik berry untuk poni atau sisi rambut.' },
  { id: 'jepit-langit', nama: 'Jepit Rambut Langit', kategori: 'jepit', harga: 15000, coret: 0, stok: 15, terjual: 0, berat: 20, status: 'ready', baru: 3, latar: '#ffe39a', palet: ['#3b78e0', '#2fb5b0', '#fff8f2'], hias: 'bintang', bahan: 'Manik akrilik, jepit logam', ukuran: 'Panjang 6 cm', info: 'Biru, toska, dan putih dengan satu bintang.' },
  { id: 'gantungan-bintang', nama: 'Gantungan Kunci Bintang', kategori: 'gantungan', harga: 10000, coret: 0, stok: 20, terjual: 0, berat: 25, status: 'ready', baru: 2, latar: '#ffd9e4', palet: ['#2fb5b0', '#ffc53d', '#ff8a3d'], hias: 'bintang', bahan: 'Manik akrilik, ring logam', ukuran: 'Panjang 9 cm', info: 'Pemanis tas dan kunci supaya mudah dikenali.' },
  { id: 'gantungan-hati', nama: 'Gantungan Kunci Hati', kategori: 'gantungan', harga: 10000, coret: 0, stok: 20, terjual: 0, berat: 25, status: 'ready', baru: 1, latar: '#bfe9e4', palet: ['#ff8fb1', '#fff8f2', '#e5395f'], hias: 'hati', bahan: 'Manik akrilik, ring logam', ukuran: 'Panjang 9 cm', info: 'Hati merah muda yang pas jadi hadiah kecil.' }
];

if (typeof module !== 'undefined') module.exports = { TOKO, KATEGORI, PRODUK };
