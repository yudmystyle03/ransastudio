// Fungsi bersama. Berkas berawalan "_" tidak menjadi endpoint di Vercel.
const { createHash, createHmac, randomUUID, timingSafeEqual } = require('crypto');
const { TOKO, PRODUK } = require('../produk.js');

class Gagal extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }

const tangani = kerja => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ pesan: 'Gunakan metode POST.' });
  try { res.status(200).json(await kerja(req)); }
  catch (e) {
    if (!(e instanceof Gagal)) console.error(e);
    res.status(e.kode || 500).json({ pesan: e instanceof Gagal ? e.message : 'Server sedang bermasalah. Coba lagi.' });
  }
};

// Memastikan permintaan datang dari pembeli yang sudah login.
async function pengguna(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!TOKO.supabaseUrl || !TOKO.supabaseKey) throw new Gagal(500, 'Supabase belum diatur.');
  if (!token) throw new Gagal(401, 'Silakan masuk dulu.');
  const r = await fetch(TOKO.supabaseUrl + '/auth/v1/user', { headers: { apikey: TOKO.supabaseKey, Authorization: 'Bearer ' + token } });
  if (!r.ok) throw new Gagal(401, 'Sesi berakhir. Silakan masuk lagi.');
  return { ...(await r.json()), token };
}

// Harga dan berat selalu diambil dari produk.js, bukan dari browser.
function belanja(items) {
  if (!Array.isArray(items) || !items.length || items.length > 50) throw new Gagal(400, 'Keranjang kosong.');
  const jumlah = new Map();
  return items.map(i => {
    const p = PRODUK.find(x => x.id === i?.id), n = Number(i?.n);
    if (!p || p.harga == null || p.status === 'tutup') throw new Gagal(400, 'Ada produk yang tidak bisa dibeli.');
    if (!Number.isInteger(n) || n < 1) throw new Gagal(400, 'Jumlah barang tidak valid.');
    jumlah.set(p.id, (jumlah.get(p.id) || 0) + n);
    if (jumlah.get(p.id) > p.stok) throw new Gagal(400, `Stok ${p.nama} tidak cukup.`);
    return { id: p.id, nama: p.nama, harga: p.harga, berat: p.berat, n, catatan: String(i.catatan || '').slice(0, 200) };
  });
}

async function tarif(kodepos, barang) {
  if (!/^\d{5}$/.test(String(kodepos))) throw new Gagal(400, 'Kode pos tujuan harus 5 angka.');
  if (!process.env.BITESHIP_API_KEY || !/^\d{5}$/.test(TOKO.asalKodepos)) throw new Gagal(500, 'Ongkir belum diatur oleh toko.');
  const berat = barang.reduce((a, b) => a + b.berat * b.n, TOKO.beratKemasan);
  const nilai = barang.reduce((a, b) => a + b.harga * b.n, 0);
  const r = await fetch('https://api.biteship.com/v1/rates/couriers', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.BITESHIP_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      origin_postal_code: Number(TOKO.asalKodepos), destination_postal_code: Number(kodepos), couriers: TOKO.kurir,
      items: [{ name: 'Aksesori manik-manik', value: nilai, quantity: 1, weight: berat }]
    })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.success) {
    console.error('Biteship', r.status, d.code, d.error || d.message);
    if (d.code === 40001001) throw new Gagal(400, 'Kode pos tujuan tidak dikenali ekspedisi.');
    throw new Gagal(502, 'Tarif ekspedisi belum bisa dimuat. Coba lagi.');
  }
  const layanan = (d.pricing || []).filter(p => p.price > 0).map(p => ({
    id: p.courier_code + ':' + p.courier_service_code,
    kurir: p.courier_name, layanan: p.courier_service_name,
    jenis: p.shipping_type === 'freight' ? 'Kargo' : p.service_type === 'standard' ? 'Reguler' : 'Cepat',
    estimasi: p.shipment_duration_range ? `${p.shipment_duration_range} ${p.shipment_duration_unit === 'hours' ? 'jam' : 'hari'}` : p.duration || '',
    harga: p.price
  })).sort((a, b) => a.harga - b.harga);
  if (!layanan.length) throw new Gagal(404, 'Belum ada ekspedisi untuk alamat ini.');
  return { berat, layanan };
}

// Akses database dengan kunci rahasia. Hanya dipanggil dari server.
async function db(jalan, { method = 'GET', isi } = {}) {
  const kunci = process.env.SUPABASE_SECRET_KEY;
  if (!kunci) throw new Gagal(500, 'Penyimpanan pesanan belum diatur oleh toko.');
  const h = { apikey: kunci, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (!kunci.startsWith('sb_')) h.Authorization = 'Bearer ' + kunci; // kunci service_role lama
  const r = await fetch(TOKO.supabaseUrl + '/rest/v1/' + jalan, { method, headers: h, body: isi && JSON.stringify(isi) });
  if (!r.ok) { console.error('Supabase', method, r.status, await r.text()); throw new Gagal(502, 'Data pesanan belum bisa diproses. Coba lagi.'); }
  return r.status === 204 ? [] : r.json();
}

/* ---------- DOKU ---------- */
const DOKU = () => {
  const { DOKU_CLIENT_ID: id, DOKU_SECRET_KEY: rahasia, DOKU_MODE: mode } = process.env;
  if (!id || !rahasia) throw new Gagal(500, 'Pembayaran belum diatur oleh toko.');
  return { id, rahasia, url: mode === 'production' ? 'https://api.doku.com' : 'https://api-sandbox.doku.com' };
};
const tandaTangan = (rahasia, { id, permintaan, waktu, jalan, isi }) => {
  const bagian = [`Client-Id:${id}`, `Request-Id:${permintaan}`, `Request-Timestamp:${waktu}`, `Request-Target:${jalan}`];
  if (isi != null) bagian.push('Digest:' + createHash('sha256').update(isi).digest('base64'));
  return 'HMACSHA256=' + createHmac('sha256', rahasia).update(bagian.join('\n')).digest('base64');
};
async function doku(method, jalan, data) {
  const { id, rahasia, url } = DOKU(), permintaan = randomUUID(), waktu = new Date().toISOString().slice(0, 19) + 'Z', isi = data && JSON.stringify(data);
  const r = await fetch(url + jalan, { method, body: isi, headers: { 'Content-Type': 'application/json', 'Client-Id': id, 'Request-Id': permintaan, 'Request-Timestamp': waktu, Signature: tandaTangan(rahasia, { id, permintaan, waktu, jalan, isi }) } });
  return { ok: r.ok, status: r.status, data: await r.json().catch(() => ({})) };
}
// Memastikan notifikasi benar-benar dikirim DOKU.
function sahDariDoku(header, jalan, isi) {
  const { id, rahasia } = DOKU();
  if (header('client-id') !== id) return false;
  const a = Buffer.from(header('signature') || ''), b = Buffer.from(tandaTangan(rahasia, { id, permintaan: header('request-id'), waktu: header('request-timestamp'), jalan, isi }));
  return a.length === b.length && timingSafeEqual(a, b);
}

// Menandai lunas. Aman dipanggil berkali-kali: hanya pesanan yang belum lunas yang berubah.
async function lunasi(no, jumlah) {
  const [p] = await db('pesanan?no=eq.' + encodeURIComponent(no));
  if (!p) return null;
  if (Number(jumlah) !== p.total) { console.error('Jumlah tidak cocok', no, jumlah, p.total); return p; }
  if (!['belum_bayar', 'kedaluwarsa', 'batal'].includes(p.status)) return p;
  const [baru] = await db(`pesanan?no=eq.${encodeURIComponent(no)}&status=in.(belum_bayar,kedaluwarsa,batal)`, { method: 'PATCH', isi: { status: 'dibayar', dibayar: new Date().toISOString() } });
  return baru || p;
}

module.exports = { TOKO, Gagal, tangani, pengguna, belanja, tarif, db, doku, sahDariDoku, lunasi };
