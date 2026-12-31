// POST /api/pesan  { alamatId, items, kurirId }
// Harga dan ongkir dihitung ulang di sini supaya tidak bisa diubah dari browser.
const { randomBytes } = require('crypto');
const { TOKO, Gagal, tangani, pengguna, belanja, tarif, db, doku } = require('./_inti.js');

module.exports = tangani(async req => {
  const u = await pengguna(req), b = req.body || {};
  if (!/^[0-9a-f-]{36}$/i.test(b.alamatId || '')) throw new Gagal(400, 'Pilih alamat pengiriman.');
  const items = belanja(b.items);

  // Dibaca dengan sesi pembeli, jadi RLS memastikan alamat ini miliknya.
  const ra = await fetch(`${TOKO.supabaseUrl}/rest/v1/alamat?id=eq.${b.alamatId}&select=label,nama,telepon,alamat,kecamatan,kota,provinsi,kodepos`,
    { headers: { apikey: TOKO.supabaseKey, Authorization: 'Bearer ' + u.token } });
  const [alamat] = ra.ok ? await ra.json() : [];
  if (!alamat) throw new Gagal(400, 'Alamat tidak ditemukan.');

  const { layanan } = await tarif(alamat.kodepos, items);
  const kurir = layanan.find(l => l.id === b.kurirId);
  if (!kurir) throw new Gagal(409, 'Pilihan ekspedisi berubah. Pilih lagi.');

  const subtotal = items.reduce((a, i) => a + i.harga * i.n, 0), total = subtotal + kurir.harga;
  const tgl = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date()).slice(2).replace(/-/g, '');
  const no = `RS-${tgl}-${randomBytes(4).toString('hex').toUpperCase()}`;
  await db('pesanan', { method: 'POST', isi: { no, user_id: u.id, email: u.email, items, alamat, kurir, subtotal, ongkir: kurir.harga, total,
    kedaluwarsa: new Date(Date.now() + TOKO.batasBayar * 6e4).toISOString() } });

  try {
    const situs = 'https://' + (process.env.SITUS_DOMAIN || process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.host);
    const kembali = `${situs}/?bayar=${no}`;
    const d = await doku('POST', '/checkout/v1/payment', {
      order: { amount: total, invoice_number: no, currency: 'IDR', callback_url: kembali, callback_url_result: kembali, auto_redirect: true },
      payment: { payment_due_date: TOKO.batasBayar, payment_method_types: ['QRIS'] },
      customer: { id: u.id, name: alamat.nama.replace(/[^A-Za-z0-9 ]/g, '').trim().slice(0, 60) || 'Pembeli', email: u.email, phone: alamat.telepon.replace(/\D/g, '').replace(/^0/, '62').slice(0, 16) },
      additional_info: { override_notification_url: situs + '/api/doku' }
    });
    const p = d.data.response?.payment;
    if (!d.ok || !p?.url) { console.error('DOKU', d.status, JSON.stringify(d.data)); throw new Gagal(502, 'QRIS belum bisa dibuat. Coba lagi.'); }
    const w = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(p.expired_date || ''); // waktu WIB
    const [pesanan] = await db('pesanan?no=eq.' + no, { method: 'PATCH', isi: { bayar_url: p.url, ...(w && { kedaluwarsa: `${w[1]}-${w[2]}-${w[3]}T${w[4]}:${w[5]}:${w[6]}+07:00` }) } });
    return pesanan;
  } catch (e) {
    await db(`pesanan?no=eq.${no}&status=eq.belum_bayar`, { method: 'DELETE' }).catch(() => {});
    throw e;
  }
});
