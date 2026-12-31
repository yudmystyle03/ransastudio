/* Akun, alamat, ongkir, dan pesanan.
   Supabase terisi di produk.js -> data asli. Kosong -> mode pratinjau dengan akun contoh. */
const AKUN = (() => {
const hidup = !!(TOKO.supabaseUrl && TOKO.supabaseKey);
const alamatWeb = () => location.origin + location.pathname;

/* ================= Mode asli ================= */
const asli = () => {
  let sb, sesi = null;
  const cek = ({ data, error }) => { if (error) throw new Error(terjemah(error)); return data; };
  const terjemah = e => ({
    invalid_credentials: 'Email atau kata sandi salah.', email_not_confirmed: 'Email belum dikonfirmasi. Buka tautan di email kamu.',
    user_already_exists: 'Email ini sudah terdaftar. Silakan masuk.', weak_password: 'Kata sandi terlalu lemah. Pakai minimal 8 karakter.',
    same_password: 'Kata sandi baru harus berbeda dari yang lama.', over_email_send_rate_limit: 'Terlalu banyak email dikirim. Coba lagi nanti.'
  }[e.code] || (e instanceof TypeError || /fetch/i.test(e.message || '') ? 'Tidak bisa terhubung. Periksa internet kamu.' : 'Permintaan gagal. Coba lagi.'));
  const muatSkrip = () => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js'; s.onload = ok; s.onerror = () => no(new Error('Layanan akun tidak bisa dimuat.')); document.head.append(s); });
  const server = async (jalan, isi) => {
    const { data } = await sb.auth.getSession(); let r;
    try { r = await fetch('api/' + jalan, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (data.session?.access_token || '') }, body: JSON.stringify(isi) }); }
    catch { throw new Error('Tidak bisa terhubung. Periksa internet kamu.'); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.pesan || 'Server sedang bermasalah. Coba lagi.');
    return d;
  };
  return {
    async mulai(saatBerubah, saatPulih) {
      await muatSkrip();
      sb = supabase.createClient(TOKO.supabaseUrl, TOKO.supabaseKey, { auth: { flowType: 'pkce' } });
      // Pekerjaan lain ditunda supaya tidak mengunci pemeriksaan sesi Supabase.
      sb.auth.onAuthStateChange((e, s) => { sesi = s; setTimeout(() => { if (e === 'PASSWORD_RECOVERY') saatPulih(); if (['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(e)) saatBerubah(); }); });
      sesi = (await sb.auth.getSession()).data.session;
    },
    user() {
      const u = sesi?.user, m = u?.user_metadata || {};
      return u && { id: u.id, email: u.email, nama: m.nama || m.full_name || m.name || u.email.split('@')[0], telepon: m.telepon || '', foto: m.avatar_url || '', sejak: u.created_at };
    },
    masuk: async (email, password) => { cek(await sb.auth.signInWithPassword({ email, password })); },
    daftar: async (nama, email, password) => !!cek(await sb.auth.signUp({ email, password, options: { data: { nama }, emailRedirectTo: alamatWeb() } })).session,
    google: async () => { cek(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: alamatWeb() } })); },
    lupa: async email => { cek(await sb.auth.resetPasswordForEmail(email, { redirectTo: alamatWeb() })); },
    sandi: async password => { cek(await sb.auth.updateUser({ password })); },
    profil: async data => { cek(await sb.auth.updateUser({ data })); },
    keluar: async () => { cek(await sb.auth.signOut({ scope: 'local' })); },
    alamat: async () => cek(await sb.from('alamat').select('*').order('utama', { ascending: false }).order('dibuat')),
    async simpanAlamat({ id, ...a }) { cek(id ? await sb.from('alamat').update(a).eq('id', id) : await sb.from('alamat').insert(a)); },
    hapusAlamat: async id => { cek(await sb.from('alamat').delete().eq('id', id)); },
    async utamakan(id) { cek(await sb.from('alamat').update({ utama: true }).eq('id', id)); cek(await sb.from('alamat').update({ utama: false }).neq('id', id).eq('utama', true)); },
    adalahAdmin: async () => !!cek(await sb.from('admin').select('user_id').maybeSingle()),
    pesanan: async admin => cek(await (admin ? sb.from('pesanan').select('*').not('dibayar', 'is', null).order('dibayar', { ascending: false }).limit(500)
      : sb.from('pesanan').select('*').eq('user_id', sesi.user.id).order('dibuat', { ascending: false }).limit(100))),
    ongkir: (a, items) => server('ongkir', { kodepos: a.kodepos, items }),
    pesan: (a, items, kurir) => server('pesan', { alamatId: a.id, items, kurirId: kurir.id }),
    status: (no, aksi, lain) => server('status', { no, aksi, ...lain })
  };
};

/* ================= Mode pratinjau ================= */
const contoh = () => {
  const K = 'ransa-pratinjau-v1', tunda = () => new Promise(r => setTimeout(r, 350)), uid = () => Math.random().toString(36).slice(2);
  let d = { masuk: false, admin: false, profilAdmin: { nama: 'Admin Contoh', telepon: '' }, nama: 'Akun Contoh', telepon: '081200000000', sejak: new Date().toISOString(), pesanan: [], alamat: [
    { id: 'a1', label: 'Rumah', nama: 'Akun Contoh', telepon: '081200000000', alamat: 'Jl. Contoh No. 1', kecamatan: 'Coblong', kota: 'Kota Bandung', provinsi: 'Jawa Barat', kodepos: '40132', utama: true },
    { id: 'a2', label: 'Kantor', nama: 'Akun Contoh', telepon: '081200000000', alamat: 'Jl. Contoh No. 2', kecamatan: 'Sukolilo', kota: 'Kota Surabaya', provinsi: 'Jawa Timur', kodepos: '60111', utama: false }] };
  try { d = { ...d, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch {}
  // Pesanan contoh dari versi lama belum punya batas waktu bayar.
  d.pesanan = d.pesanan.map(o => o.kedaluwarsa ? o : { ...o, status: 'kedaluwarsa', dibayar: null, kedaluwarsa: o.dibuat });
  let ubah = () => {}; const simpan = () => { try { localStorage.setItem(K, JSON.stringify(d)); } catch {} };
  const tarif = (kodepos, items) => {
    const berat = items.reduce((a, i) => a + PRODUK.find(p => p.id === i.id).berat * i.n, TOKO.beratKemasan), kg = Math.max(1, Math.ceil(berat / 1000));
    const z = { 1: 1, 2: 3, 3: 2, 4: 0, 5: 1, 6: 2, 7: 4, 8: 3, 9: 5 }[kodepos[0]] ?? 3;
    const t = (id, kurir, layanan, jenis, dasar, naik, est) => ({ id, kurir, layanan, jenis, harga: (dasar + naik * z) * kg, estimasi: est + ' hari' });
    return { berat, layanan: [t('sicepat:reg', 'SiCepat', 'Reguler', 'Reguler', 9000, 5500, `${1 + (z > 1)}-${2 + z}`), t('jnt:ez', 'J&T', 'EZ', 'Reguler', 9500, 6000, `${2 + (z > 2)}-${3 + z}`), t('jne:reg', 'JNE', 'Reguler', 'Reguler', 10000, 6500, `${1 + (z > 1)}-${2 + z}`), ...(z < 4 ? [t('jne:yes', 'JNE', 'Yakin Esok Sampai', 'Cepat', 18000, 11000, '1')] : [])] };
  };
  return {
    async mulai(f) { ubah = f; },
    user: () => d.masuk && { id: d.admin ? 'admin' : 'contoh', email: (d.admin ? 'admin' : 'contoh') + '@example.com', nama: d.nama, telepon: d.telepon, ...(d.admin && d.profilAdmin), foto: '', sejak: d.sejak },
    adalahAdmin: async () => d.admin,
    async masukContoh(admin) { d.masuk = true; d.admin = !!admin; simpan(); ubah(); },
    async keluar() { d.masuk = false; simpan(); ubah(); },
    async profil(p) { Object.assign(d.admin ? d.profilAdmin : d, p); simpan(); ubah(); },
    alamat: async () => [...d.alamat].sort((a, b) => b.utama - a.utama),
    async simpanAlamat(a) { if (a.id) d.alamat = d.alamat.map(x => x.id === a.id ? { ...x, ...a } : x); else d.alamat.push({ ...a, id: uid() }); simpan(); },
    async hapusAlamat(id) { d.alamat = d.alamat.filter(a => a.id !== id); simpan(); },
    async utamakan(id) { d.alamat.forEach(a => a.utama = a.id === id); simpan(); },
    pesanan: async admin => admin ? d.pesanan.filter(o => o.dibayar).sort((a, b) => b.dibayar.localeCompare(a.dibayar)) : [...d.pesanan],
    async ongkir(a, items) { await tunda(); return tarif(a.kodepos, items); },
    async pesan(a, items, kurir) {
      await tunda();
      const isi = items.map(i => { const p = PRODUK.find(x => x.id === i.id); return { ...i, nama: p.nama, harga: p.harga }; }), subtotal = isi.reduce((s, i) => s + i.harga * i.n, 0);
      const o = { id: uid(), no: 'CONTOH-' + uid().slice(0, 6).toUpperCase(), items: isi, alamat: a, kurir, subtotal, ongkir: kurir.harga, total: subtotal + kurir.harga, email: 'contoh@example.com', status: 'belum_bayar', bayar_url: '', dibayar: null, resi: null, kedaluwarsa: new Date(Date.now() + TOKO.batasBayar * 6e4).toISOString(), dibuat: new Date().toISOString() };
      d.pesanan.unshift(o); simpan(); return o;
    },
    async status(no, aksi, lain = {}) {
      await tunda(); const o = d.pesanan.find(x => x.no === no);
      if (aksi === 'lunas') Object.assign(o, { status: 'dibayar', dibayar: new Date().toISOString() });
      if (aksi === 'batal') o.status = 'batal';
      if (aksi === 'terima') o.status = 'diterima';
      if (aksi === 'cek' && o.status === 'belum_bayar' && Date.now() > Date.parse(o.kedaluwarsa)) o.status = 'kedaluwarsa';
      if (aksi === 'ubah') { if (lain.status === 'dikirim' && !lain.resi) throw new Error('Isi nomor resi dulu.'); Object.assign(o, { status: lain.status, resi: lain.resi || null }); }
      simpan(); return { ...o };
    }
  };
};
return { hidup, ...(hidup ? asli() : contoh()) };
})();
