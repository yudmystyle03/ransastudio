// POST /api/status  { no, aksi: 'cek' | 'batal' | 'terima' | 'ubah', status, resi }
// cek   : pembeli, menanyakan ke DOKU apakah QRIS sudah dibayar (cadangan bila notifikasi terlambat)
// batal : pembeli, membatalkan pesanan yang belum dibayar
// terima: pembeli, menandai paket sudah diterima
// ubah  : admin, mengubah status pesanan yang sudah dibayar
const { Gagal, tangani, pengguna, db, doku, lunasi } = require('./_inti.js');
const PROSES = ['dibayar', 'diproses', 'dikirim', 'masalah', 'diterima', 'selesai'];

module.exports = tangani(async req => {
  const u = await pengguna(req), { no, aksi, status, resi } = req.body || {};
  if (!/^RS-\d{6}-[0-9A-F]{8}$/.test(no || '')) throw new Gagal(400, 'Nomor pesanan tidak valid.');
  const jalan = 'pesanan?no=eq.' + no, ubah = async (dari, isi) => {
    const [p] = await db(`${jalan}&status=in.(${dari})`, { method: 'PATCH', isi });
    if (!p) throw new Gagal(409, 'Status pesanan sudah berubah. Muat ulang halaman.');
    return p;
  };

  if (aksi === 'ubah') {
    if (!(await db('admin?user_id=eq.' + u.id)).length) throw new Gagal(403, 'Khusus admin.');
    if (!PROSES.includes(status)) throw new Gagal(400, 'Status tidak dikenal.');
    const nomor = String(resi || '').trim().slice(0, 60);
    if (status === 'dikirim' && !nomor) throw new Gagal(400, 'Isi nomor resi dulu.');
    return ubah(PROSES, { status, resi: nomor || null });
  }

  const [p] = await db(`${jalan}&user_id=eq.${u.id}`);
  if (!p) throw new Gagal(404, 'Pesanan tidak ditemukan.');
  if (aksi === 'terima') return ubah('dikirim', { status: 'diterima' });
  if (aksi !== 'cek' && aksi !== 'batal') throw new Gagal(400, 'Aksi tidak dikenal.');
  if (!['belum_bayar', 'kedaluwarsa'].includes(p.status)) return p;

  const d = await doku('GET', '/orders/v1/status/' + no), s = d.data.transaction?.status;
  if (d.ok && s === 'SUCCESS') return lunasi(no, d.data.order?.amount);
  if (aksi === 'batal') return ubah('belum_bayar,kedaluwarsa', { status: 'batal' });
  if (p.status === 'belum_bayar' && (s === 'EXPIRED' || Date.now() > Date.parse(p.kedaluwarsa) + 3e5)) return ubah('belum_bayar', { status: 'kedaluwarsa' });
  return p;
});
