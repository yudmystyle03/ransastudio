// POST /api/doku : notifikasi dari DOKU saat QRIS dibayar.
// Memakai Request standar web karena tanda tangan dihitung dari isi mentah.
import inti from './_inti.js';

export async function POST(request) {
  const isi = await request.text();
  try {
    if (!inti.sahDariDoku(k => request.headers.get(k), '/api/doku', isi)) return Response.json({ pesan: 'Tanda tangan tidak sah.' }, { status: 401 });
    const d = JSON.parse(isi);
    if (d.transaction?.status === 'SUCCESS' && !(await inti.lunasi(d.order?.invoice_number, d.order?.amount))) return Response.json({ pesan: 'Pesanan tidak ditemukan.' }, { status: 404 });
    return Response.json({ pesan: 'OK' });
  } catch (e) {
    console.error(e);
    return Response.json({ pesan: 'Gagal diproses.' }, { status: 500 });
  }
}
