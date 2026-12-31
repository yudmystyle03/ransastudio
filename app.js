{
const $ = s => document.querySelector(s), { W, sampul, dekat, svg, benda } = GAMBAR;
document.title = TOKO.nama; GAMBAR.beranda();

/* ============ Keadaan ============ */
const KEY = 'ransa-manik-v1';
const S = { cart: {}, f: { q: '', s: '', min: '', max: '', k: '' }, c: { jenis: 'gelang', teks: 'KAMU', palet: ['#e5395f', '#ffc53d', '#3b78e0'], hias: 'huruf', catatan: '' }, lanjut: '' };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const D = { siap: false, user: null, admin: false, alamat: [], pesanan: [], galat: '' };          // data akun
const C = { alamat: null, kunci: '', layanan: null, pilih: '', muat: false, galat: '', kirim: false }; // checkout

const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID'), by = id => PRODUK.find(o => o.id === id), kg = g => g >= 1000 ? (g / 1000).toLocaleString('id-ID') + ' kg' : g + ' g';
const off = o => o.coret > o.harga && o.harga ? Math.round((1 - o.harga / o.coret) * 100) : 0, tutup = o => o.status === 'tutup' || !o.stok;
const pics = o => o.foto?.length ? o.foto.map(f => `<img src="${esc(f)}" alt="${esc(o.nama)}">`) : [sampul(o), dekat(o)];
const semua = () => Object.entries(S.cart).map(([id, v]) => ({ o: by(id), ...v })).filter(l => l.o && l.o.harga != null && !tutup(l.o)).map(l => ({ ...l, n: Math.min(l.n, l.o.stok) }));
const pilihan = () => semua().filter(l => l.pilih), kirimItem = () => pilihan().map(l => ({ id: l.o.id, n: l.n, catatan: l.catatan || '' }));
const jml = (L, f) => L.reduce((a, l) => a + f(l), 0), utama = () => D.alamat.find(a => a.id === C.alamat) || D.alamat[0];
const wa = t => `https://wa.me/${TOKO.wa.replace(/\D/g, '')}?text=${encodeURIComponent(t)}`;
const alamatTeks = a => [a.alamat, a.kecamatan, a.kota, a.provinsi, a.kodepos].filter(Boolean).join(', ');
const T = { lunas: false, status: '', q: '', dari: '', sampai: '', tgl: false }, A = { no: '', status: '', resi: '' }; // saringan transaksi, isian admin
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 3000); };

/* ============ Potongan tampilan ============ */
const I = { back: '<path d="M15 5l-7 7 7 7"/>', nx: '<path d="M9 5l7 7-7 7"/>', cart: '<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="20" r="1.500"/><circle cx="17" cy="20" r="1.500"/>', min: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14M12 5v14"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>', pin: '<path d="M12 21c-5-6-7-9-7-12a7 7 0 0 1 14 0c0 3-2 6-7 12z"/><circle cx="12" cy="9" r="2.500"/>', kal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', salin: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>', qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>', truk: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>', hapus: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', nota: '<path d="M6 4h12v17l-3-2-3 2-3-2-3 2zM9 9h6M9 13h6"/>', kunci: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>', cs: '<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z"/>', keluar: '<path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/>', edit: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', ulang: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>' };
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const GOOGLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M22.500 12.300c0-.8-.1-1.500-.2-2.200H12v4.200h5.900a5 5 0 0 1-2.200 3.300v2.700h3.500c2.100-1.900 3.300-4.700 3.300-8z"/><path fill="#34a853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .7-2.300 1.100-3.800 1.100-2.900 0-5.300-1.900-6.200-4.500H2.200v2.800A11 11 0 0 0 12 23z"/><path fill="#fbbc05" d="M5.800 14.200a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.900z"/><path fill="#ea4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.100-3.100A11 11 0 0 0 2.200 7.100L5.800 10C6.700 7.300 9.100 5.400 12 5.400z"/></svg>';
const bar = (t, back) => { const n = jml(semua(), l => l.n); return `<header class="bar">${back ? `<a class="ico" href="${back}" aria-label="Kembali">${ic('back')}</a>` : ''}${t ? `<h1>${esc(t)}</h1>` : $('#homeTop .brand').outerHTML}${D.admin ? '<span class="pill">Admin</span>' : ''}<a class="ico r" href="#keranjang" aria-label="Keranjang, ${n} barang">${ic('cart')}${n ? `<i>${n}</i>` : ''}</a></header>`; };
const foot = `<div class="lf"><a href="#privasi">Kebijakan privasi</a><a href="#kontak" data-act="contact">Hubungi CS</a><a href="#ketentuan">Syarat dan ketentuan</a><div>© ${new Date().getFullYear()} ${esc(TOKO.nama)}</div></div>`;
const none = (h, t, b = '<a class="btn" href="#katalog">Buka katalog</a>') => `<div class="box empty"><h2>${h}</h2><p>${t}</p>${b}</div>`;
const sample = TOKO.contoh ? '<p class="note">Nama produk, stok, bahan, ukuran, dan gambar masih contoh.</p>' : '';
const demo = AKUN.hidup ? '' : '<p class="warn">Mode pratinjau: akun, pesanan, dan tarif ekspedisi di sini hanya contoh.</p>';
const arrows = `<button class="ico nav prev" data-act="slide" data-d="-1" aria-label="Sebelumnya">${ic('back')}</button><button class="ico nav nxt" data-act="slide" data-d="1" aria-label="Berikutnya">${ic('nx')}</button>`;
const harga = o => o.harga == null ? '<div class="price">Tanya harga</div>' : `<div class="price">${rp(o.harga)}${off(o) ? `<s>${rp(o.coret)}</s>` : ''}</div>`;
const kotakAlamat = a => a ? `<button type="button" class="adr" data-act="pilihAlamat">${ic('pin')}<span><b>${esc(a.nama)}</b><small class="sm">${esc(alamatTeks(a))}</small></span>${ic('nx')}</button>` : `<button type="button" class="adr" data-act="alamatBaru">${ic('pin')}<span><b>Tambah alamat pengiriman</b><small class="sm">Diperlukan untuk menghitung ongkir.</small></span>${ic('nx')}</button>`;
const perluMasuk = () => D.galat ? none('Data akun belum bisa dimuat', esc(D.galat), '<button class="btn" data-act="muatUlang">Coba lagi</button>') : D.siap ? none('Masuk untuk melanjutkan', 'Simpan alamat, pilih ekspedisi, dan lihat status pesanan.', '<button class="btn" data-act="masuk">Masuk atau daftar</button>') : none('Memuat akun…', 'Sebentar ya.', '');
const STATUS = { belum_bayar: 'Menunggu pembayaran', kedaluwarsa: 'Kedaluwarsa', batal: 'Dibatalkan', dibayar: 'Belum diproses', diproses: 'Diproses', dikirim: 'Dikirim', masalah: 'Bermasalah', diterima: 'Diterima', selesai: 'Selesai' };
const PROSES = Object.keys(STATUS).slice(3), lunas = o => PROSES.includes(o.status), jam = (t, m = 'medium') => new Date(t).toLocaleString('id-ID', { dateStyle: m, timeStyle: 'short' });
const lencana = o => `<span class="pill s-${esc(o.status)}">${esc(STATUS[o.status] || o.status)}</span>`;
const hari = t => { const d = new Date(t), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const waktu = o => { const d = Math.max(0, Math.floor((Date.parse(o.kedaluwarsa) - Date.now()) / 1000)); return [d / 3600, d / 60 % 60, d % 60].map(n => String(Math.floor(n)).padStart(2, '0')); };
const jamPasir = o => o.status === 'belum_bayar' ? `<div class="tim" data-exp="${esc(o.no)}" role="timer" aria-label="Batas waktu pembayaran">${waktu(o).map(n => `<b>${n}</b>`).join('<i>:</i>')}</div>` : '';
const gambarItem = i => { const o = by(i.id); return `<span class="pic">${o ? pics(o)[0] : ''}</span>`; };
const waPembeli = o => `https://wa.me/${o.alamat.telepon.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(`Halo ${o.alamat.nama}, ini ${TOKO.nama} tentang pesanan ${o.no}.`)}`;
const saring = () => { const q = T.q.trim().toLowerCase(); return D.pesanan.filter(o => (D.admin || lunas(o) === T.lunas) && (!T.status || !lunas(o) || o.status === T.status) && (!q || [o.no, o.alamat.nama, o.resi, ...o.items.map(i => i.nama)].join(' ').toLowerCase().includes(q)) && (!T.dari || hari(D.admin ? o.dibayar : o.dibuat) >= T.dari) && (!T.sampai || hari(D.admin ? o.dibayar : o.dibuat) <= T.sampai)); };
const daftar = () => { const L = saring(); return (D.admin && L.length ? `<p class="note"><b>${L.length} transaksi</b>, total ${rp(jml(L, o => o.total))} termasuk ongkir.</p>` : '') + (L.map(o => `<article class="box trx"><a class="kiri" href="#t-${esc(o.no)}" aria-label="Lihat pesanan ${esc(o.no)}">${gambarItem(o.items[0])}</a><div><button class="kode" data-act="salinNo" data-no="${esc(o.no)}" aria-label="Salin nomor ${esc(o.no)}">${esc(o.no)}${ic('salin')}</button><h3><a href="#t-${esc(o.no)}">${esc(o.items[0].nama)}${o.items.length > 1 ? ` dan ${o.items.length - 1} lainnya` : ''}</a></h3>${D.admin ? `<span class="sm">Pembeli: ${esc(o.alamat.nama)}, ${esc(o.alamat.kota)}</span>` : ''}<span class="sm">Total</span><b style="font-size:19px">${rp(o.total)}</b><div class="lab">${lencana(o)}<span class="pill">QRIS</span></div></div><div class="kanan">${jamPasir(o)}<span class="sm">${D.admin ? 'Dibayar ' + jam(o.dibayar) : jam(o.dibuat)}</span>${o.status === 'belum_bayar' ? `<button class="btn" data-act="bayar" data-no="${esc(o.no)}">Lanjutkan pembayaran</button>` : `<a class="btn o" href="#t-${esc(o.no)}">Lihat detail</a>`}</div></article>`).join('') || none('Tidak ada transaksi', T.q || T.dari || T.sampai || T.status ? 'Tidak ada yang cocok dengan saringan ini.' : D.admin ? 'Pesanan yang sudah dibayar pembeli akan muncul di sini.' : T.lunas ? 'Belum ada pesanan yang dibayar.' : 'Tidak ada pesanan yang menunggu pembayaran.', D.admin ? '' : undefined)); };
const angka = v => +String(v).replace(/\D/g, '') || 0;

function grid() {
  const f = S.f, q = f.q.trim().toLowerCase(), mn = angka(f.min), mx = angka(f.max) || Infinity, h = o => o.harga ?? Infinity;
  let L = PRODUK.filter(o => (!f.k || o.kategori === f.k) && (o.nama + ' ' + KATEGORI.find(k => k.id === o.kategori)?.nama + ' ' + o.bahan).toLowerCase().includes(q) && (o.harga == null ? !mn && mx === Infinity : o.harga >= mn && o.harga <= mx));
  const s = { murah: (a, b) => h(a) - h(b), mahal: (a, b) => (b.harga ?? -1) - (a.harga ?? -1), laris: (a, b) => b.terjual - a.terjual, hemat: (a, b) => off(b) - off(a), baru: (a, b) => b.baru - a.baru }[f.s]; if (s) L.sort(s);
  return L.map(o => `<a class="box card" href="#p-${o.id}"><div class="pic ${tutup(o) ? 'off' : ''}">${pics(o)[0]}${off(o) ? `<span class="tag d">-${off(o)}%</span>` : ''}${tutup(o) ? '<span class="tag c">Ditutup</span>' : ''}${o.status === 'po' ? '<span class="tag p">PO</span>' : ''}</div><div><h3>${esc(o.nama)}</h3>${harga(o)}<small class="sm">${esc(KATEGORI.find(k => k.id === o.kategori)?.nama)}${o.terjual ? `, ${o.terjual} terjual` : ''}</small></div></a>`).join('') || none('Tidak ada yang cocok', 'Coba kata lain atau longgarkan filter.', '<button class="btn" data-act="reset">Hapus filter</button>');
}
const produkCustom = () => ({ kategori: S.c.jenis, hias: S.c.hias, teks: S.c.teks || ' ', latar: '#fbe3ec', palet: S.c.palet });
const pesanCustom = () => [`Halo ${TOKO.nama}, saya mau pesan custom.`, '', `Jenis: ${KATEGORI.find(k => k.id === S.c.jenis).nama}`, `Warna: ${S.c.palet.map(w => Object.keys(W).find(k => W[k] === w)).join(', ')}`, S.c.hias === 'huruf' ? `Tulisan: ${S.c.teks}` : `Hiasan: ${S.c.hias}`, ...(S.c.catatan ? [`Catatan: ${S.c.catatan}`] : []), '', 'Berapa harganya?'].join('\n');
const tombolCustom = () => TOKO.wa ? `<a class="btn w" target="_blank" rel="noopener" href="${esc(wa(pesanCustom()))}">Tanya harga lewat WhatsApp</a>` : '<p class="warn">Nomor WhatsApp toko belum diisi.</p><button class="btn w" data-act="salinCustom">Salin rancangan</button>';
const pesanOrder = o => [`Halo ${TOKO.nama}, saya ingin bertanya tentang pesanan ini.`, `No. pesanan: ${o.no}`, '', ...o.items.map(i => `- ${i.nama} x${i.n} = ${rp(i.harga * i.n)}${i.catatan ? ` (${i.catatan})` : ''}`), '', `Subtotal: ${rp(o.subtotal)}`, `Ongkir ${o.kurir.kurir} ${o.kurir.layanan}: ${rp(o.ongkir)}`, `Total: ${rp(o.total)}`, `Pembayaran: QRIS, ${STATUS[o.status]}`, '', `Kirim ke: ${o.alamat.nama}, ${o.alamat.telepon}`, alamatTeks(o.alamat)].join('\n');

/* ============ Halaman ============ */
const V = {
  katalog() {
    const bn = PRODUK.filter(o => o.banner);
    return bar() + `<main class="in"><div class="slides" id="sl"><div class="track" tabindex="0" aria-label="Produk pilihan">${bn.map(o => `<a class="ban" href="#p-${o.id}" style="background:${esc(o.latar)}">${pics(o)[0].replace('slice', 'meet')}<div><h2>${esc(o.nama)}</h2><p>${esc(o.info)}</p></div></a>`).join('')}</div>${arrows}<div class="dots">${bn.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div>${sample || '<br>'}
    <div class="chips" role="group" aria-label="Kategori"><button class="chip" data-act="kategori" data-id="" aria-pressed="${!S.f.k}">Semua</button>${KATEGORI.map(k => k.id === 'custom' ? `<a class="chip" href="#custom">${esc(k.nama)}</a>` : `<button class="chip" data-act="kategori" data-id="${k.id}" aria-pressed="${S.f.k === k.id}">${esc(k.nama)}</button>`).join('')}</div>
    <div class="cat"><details class="box flt" ${innerWidth > 860 ? 'open' : ''}><summary>Filter dan urutkan<small>Persempit hasil produk</small></summary><div>
    <label for="fq">Cari produk</label><input id="fq" type="search" data-f="q" placeholder="Contoh: bunga" value="${esc(S.f.q)}">
    <label for="fs">Urutkan</label><select id="fs" data-f="s">${[['', 'Bawaan'], ['murah', 'Termurah'], ['mahal', 'Termahal'], ['laris', 'Terlaris'], ['hemat', 'Diskon terbesar'], ['baru', 'Terbaru']].map(([v, t]) => `<option value="${v}" ${S.f.s === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <label for="fmin">Harga minimum</label><div class="rp"><input id="fmin" data-f="min" inputmode="numeric" placeholder="0" value="${esc(S.f.min)}"></div>
    <label for="fmax">Harga maksimum</label><div class="rp"><input id="fmax" data-f="max" inputmode="numeric" placeholder="100.000" value="${esc(S.f.max)}"></div>
    <button class="btn o w" data-act="reset" style="margin-top:18px">Hapus filter</button></div></details><div class="grid" id="grid">${grid()}</div></div>${foot}</main>`;
  },
  produk(o) {
    const ps = pics(o), t = `Halo ${TOKO.nama}, berapa harga ${o.nama}?`;
    return bar(o.nama, '#katalog') + `<main class="in"><div class="box det"><div class="gal"><div class="slides" id="sl"><div class="track" tabindex="0" aria-label="Gambar produk">${ps.map((x, i) => `<button data-act="zoom" data-i="${i}" aria-label="Perbesar gambar ${i + 1}">${x}</button>`).join('')}</div>${ps.length > 1 ? arrows : ''}</div><div class="th">${ps.map((x, i) => `<button class="${i ? '' : 'on'}" data-act="to" data-i="${i}" aria-label="Gambar ${i + 1}">${x}</button>`).join('')}</div></div>
    <div><b style="color:#b51a4e">${esc(KATEGORI.find(k => k.id === o.kategori)?.nama)}</b><div style="display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin:4px 0 10px"><h2>${esc(o.nama)}</h2>${o.status === 'po' ? '<span class="pill">Pre-order</span>' : tutup(o) ? '<span class="pill">Ditutup</span>' : ''}</div><p>${esc(o.info)}</p>${o.status === 'po' && o.po ? `<p class="warn" style="margin-top:12px">${esc(o.po)}</p>` : ''}
    <div class="box sold"><div class="rowb"><span>Stok <b>${o.stok}</b></span>${o.terjual ? `<b style="color:#b51a4e">${o.terjual} terjual</b>` : ''}</div><div class="meter" style="margin-bottom:0"><i style="width:${o.stok / (o.stok + o.terjual || 1) * 100}%"></i></div></div>
    <div style="zoom:1.35">${harga(o)}</div><div class="buy">${tutup(o) ? '<button class="btn w" disabled style="grid-column:1/-1">Penjualan ditutup</button>' : o.harga == null ? (TOKO.wa ? `<a class="btn w" style="grid-column:1/-1" target="_blank" rel="noopener" href="${esc(wa(t))}">Tanya harga lewat WhatsApp</a>` : '<button class="btn w" style="grid-column:1/-1" data-act="contact">Tanya harga</button>') : `<button class="btn o" data-act="add" data-id="${o.id}">${ic('plus')}Keranjang</button><button class="btn" data-act="buy" data-id="${o.id}">Beli sekarang</button>`}</div>
    <h3>Spesifikasi</h3><div class="box spec">${[['Bahan', o.bahan], ['Ukuran', o.ukuran], ['Berat', kg(o.berat)]].filter(x => x[1]).map(([k, v]) => `<div class="rowb"><span class="sm">${k}</span><b>${esc(v)}</b></div>`).join('')}</div></div></div>${sample}${foot}</main>`;
  },
  custom() {
    const c = S.c;
    return bar('Bikin custom', '#katalog') + `<main class="in"><div class="box cus"><div id="pratinjau">${sampul(produkCustom())}</div><form id="fcus"><h2>Rangkai punyamu</h2><label for="cj">Jenis</label><select id="cj" data-c="jenis">${KATEGORI.filter(k => k.id !== 'custom').map(k => `<option value="${k.id}" ${c.jenis === k.id ? 'selected' : ''}>${esc(k.nama)}</option>`).join('')}</select>
    <label id="lw">Warna (maksimal 5)</label><div class="sw" role="group" aria-labelledby="lw">${Object.entries(W).map(([n, w]) => `<label title="${n}"><input type="checkbox" data-w="${w}" aria-label="${n}" ${c.palet.includes(w) ? 'checked' : ''}><i style="background:${w}"></i></label>`).join('')}</div>
    <label for="ch">Hiasan</label><select id="ch" data-c="hias">${[['huruf', 'Tulisan'], ['bunga', 'Bunga'], ['hati', 'Hati'], ['bintang', 'Bintang']].map(([v, t]) => `<option value="${v}" ${c.hias === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <div id="cteks" ${c.hias === 'huruf' ? '' : 'hidden'}><label for="ct">Tulisan (maksimal 8 huruf)</label><input id="ct" data-c="teks" maxlength="8" value="${esc(c.teks)}"></div>
    <label for="cc">Catatan (opsional)</label><textarea id="cc" data-c="catatan" maxlength="300" placeholder="Ukuran, jumlah, tanggal dibutuhkan">${esc(c.catatan)}</textarea><div id="ckirim" style="margin-top:16px">${tombolCustom()}</div><p class="note">Gambar hanya perkiraan. Harga dan hasil akhir dikonfirmasi toko.</p></form></div>${foot}</main>`;
  },
  keranjang() {
    const L = semua(), P = pilihan(), all = L.length && P.length === L.length;
    return bar('Keranjang', '#katalog') + `<main class="in">${L.length ? `<div class="box all"><label class="chk"><input type="checkbox" id="kall" data-act2="semua" ${all ? 'checked' : ''}>Pilih semua</label><button class="ico" data-act="hapusPilih" aria-label="Hapus barang terpilih" ${P.length ? '' : 'disabled'}>${ic('hapus')}</button></div><div class="two"><div class="box pan">${D.user ? `<h3>Alamat pengiriman</h3>${kotakAlamat(utama())}<div style="height:18px"></div>` : ''}${L.map(l => `<div class="it"><label class="chk"><input type="checkbox" id="k-${l.o.id}" data-act2="pilih" data-id="${l.o.id}" aria-label="Pilih ${esc(l.o.nama)}" ${l.pilih ? 'checked' : ''}></label><a class="pic" href="#p-${l.o.id}" aria-label="${esc(l.o.nama)}">${pics(l.o)[0]}</a><div><b>${esc(l.o.nama)}</b>${harga(l.o)}<div class="qty"><button class="ico" data-act="qty" data-id="${l.o.id}" data-d="-1" aria-label="Kurangi ${esc(l.o.nama)}" ${l.n < 2 ? 'disabled' : ''}>${ic('min')}</button><b>${l.n}</b><button class="ico" data-act="qty" data-id="${l.o.id}" data-d="1" aria-label="Tambah ${esc(l.o.nama)}" ${l.n >= l.o.stok ? 'disabled' : ''}>${ic('plus')}</button></div><input type="text" id="n-${l.o.id}" data-n="${l.o.id}" maxlength="200" aria-label="Catatan ${esc(l.o.nama)}" placeholder="Tambah catatan" value="${esc(l.catatan)}"></div><button class="ico" data-act="buang" data-id="${l.o.id}" aria-label="Hapus ${esc(l.o.nama)}">${ic('hapus')}</button></div>`).join('')}</div><div class="box pan"><h3>Ringkasan pesanan</h3>${ringkas(P)}<div class="rowb tot"><span>Total harga</span><span>${rp(jml(P, l => l.o.harga * l.n))}</span></div><button class="btn w" data-act="checkout" ${P.length ? '' : 'disabled'}>Lanjut ke checkout</button></div></div>` : none('Keranjang masih kosong', 'Pilih aksesori di katalog, lalu tekan Keranjang di halaman produknya.')}${foot}</main>`;
  },
  checkout() {
    const P = pilihan(); if (!P.length) return V.keranjang();
    if (!D.user) return bar('Checkout', '#keranjang') + `<main class="in">${perluMasuk()}${foot}</main>`;
    const a = utama(), k = C.layanan?.find(l => l.id === C.pilih), sub = jml(P, l => l.o.harga * l.n);
    return bar('Checkout', '#keranjang') + `<main class="in">${demo}<div class="two"><div class="box pan"><h3>Alamat pengiriman</h3>${kotakAlamat(a)}<div style="height:18px"></div>${P.map(l => `<div class="it n"><span class="pic">${pics(l.o)[0]}</span><div><b>${esc(l.o.nama)}</b>${harga(l.o)}<span class="sm">Jumlah ${l.n}, ${kg(l.o.berat * l.n)}</span>${l.catatan ? `<span class="sm">Catatan: ${esc(l.catatan)}</span>` : ''}</div></div>`).join('')}<a class="lnk" style="display:inline-block" href="#keranjang">Ubah jumlah di keranjang</a>
    <div class="rowb" style="margin-top:8px"><h3>Ekspedisi</h3>${a ? `<button class="lnk" data-act="ulangOngkir">Muat ulang</button>` : ''}</div>${!a ? '<p class="sm">Tambahkan alamat dulu untuk melihat tarif.</p>' : C.galat ? `<p class="err" role="alert">${esc(C.galat)}</p>` : `<button class="adr" data-act="kurir" ${C.muat ? 'disabled' : ''}>${ic('truk')}<span>${C.muat ? 'Menghitung ongkir…' : k ? `<b>${esc(k.kurir)} ${esc(k.layanan)}</b><small class="sm">${esc(k.estimasi)}</small>` : '<b>Pilih ekspedisi</b>'}</span>${k ? `<b>${rp(k.harga)}</b>` : ''}${ic('nx')}</button>`}</div>
    <div class="box pan"><h3>Ringkasan pesanan</h3>${ringkas(P)}<div class="rowb sum"><span>Ongkir</span><b>${k ? rp(k.harga) : 'Pilih ekspedisi'}</b></div><div class="rowb tot"><span>Total bayar</span><span>${rp(sub + (k?.harga || 0))}</span></div><h3 style="margin-bottom:10px">Metode pembayaran</h3><div class="opt" style="cursor:default" aria-label="Metode pembayaran QRIS">${ic('qr').replace('<svg', '<svg width="24"')}<span><b>QRIS</b><small class="sm">Semua aplikasi bank dan e-wallet</small></span></div><button class="btn w" data-act="buat" ${k && !C.kirim ? '' : 'disabled'}>${C.kirim ? 'Membuat pesanan…' : 'Buat pesanan'}</button><p class="note">Selesaikan pembayaran dalam ${TOKO.batasBayar} menit. Dengan melanjutkan, kamu menyetujui <a href="#ketentuan">syarat dan ketentuan</a>.</p></div></div>${foot}</main>`;
  },
  transaksi() {
    if (!D.user || D.galat) return bar('Transaksi', '#katalog') + `<main class="in"><div class="nar">${perluMasuk()}</div>${foot}</main>`;
    const n = k => D.pesanan.filter(o => k ? o.status === k : lunas(o)).length, chip = (k, t) => `<button class="chip" data-act="tStatus" data-id="${k}" aria-pressed="${T.status === k}">${t}${D.admin ? ` (${n(k)})` : ''}</button>`;
    return bar('Transaksi', '#katalog') + `<main class="in">${demo}${D.admin ? '' : `<div class="tabs"><button data-act="tLunas" data-id="" aria-pressed="${!T.lunas}">Belum dibayar</button><button data-act="tLunas" data-id="1" aria-pressed="${T.lunas}">Sudah dibayar</button></div>`}${D.admin || T.lunas ? `<div class="chips" style="justify-content:center" role="group" aria-label="Status">${chip('', 'Semua')}${PROSES.map(k => chip(k, STATUS[k])).join('')}</div>` : ''}
    <div class="cari"><input id="tq" type="search" data-t="q" placeholder="${D.admin ? 'Cari nomor, nama pembeli, atau resi' : 'Cari transaksi'}" aria-label="Cari transaksi" value="${esc(T.q)}"><button class="ico" data-act="tTgl" aria-label="Saring tanggal" aria-expanded="${T.tgl}">${ic('kal')}</button><button class="ico" data-act="segarkan" aria-label="Muat ulang">${ic('ulang')}</button></div>
    <div class="f2 nar" ${T.tgl ? '' : 'hidden'} style="margin-bottom:18px"><div><label for="td">Dari tanggal</label><input id="td" type="date" data-t="dari" value="${T.dari}"></div><div><label for="ts">Sampai tanggal</label><input id="ts" type="date" data-t="sampai" value="${T.sampai}"></div></div><div id="daftar">${daftar()}</div>${foot}</main>`;
  },
  detail(o) {
    if (!D.user || D.galat) return bar('Transaksi', '#transaksi') + `<main class="in"><div class="nar">${perluMasuk()}</div>${foot}</main>`;
    if (!o) return bar('Transaksi', '#transaksi') + `<main class="in">${none('Transaksi tidak ditemukan', 'Periksa lagi nomor pesanannya.', '<a class="btn" href="#transaksi">Lihat semua transaksi</a>')}${foot}</main>`;
    const a = o.alamat, no = esc(o.no); if (A.no !== o.no) Object.assign(A, { no: o.no, status: o.status, resi: o.resi || '' });
    return bar('Transaksi ' + o.no, '#transaksi') + `<main class="in">${demo}<section class="box pan" style="margin-bottom:16px"><div class="rowb" style="flex-wrap:wrap"><div style="text-align:left"><h2 style="font:800 24px/1.3 Figtree,sans-serif;margin-bottom:8px">${no}</h2>${lencana(o)}</div><div class="duaan"><div><span class="sm">Metode pembayaran</span><b>QRIS</b></div><div><span class="sm">Total pembayaran</span><b style="font-size:19px">${rp(o.total)}</b></div></div></div></section>
    <div class="tiga"><section class="box pan"><h3>Pembeli</h3><b>${esc(a.nama)}</b><span class="sm" style="overflow-wrap:anywhere">${esc(o.email)}</span><span class="sm">${esc(a.telepon)}</span>${D.admin ? `<a class="btn o" style="margin-top:14px" target="_blank" rel="noopener" href="${esc(waPembeli(o))}">Chat pembeli</a>` : ''}</section>
    <section class="box pan"><h3>Rincian pembayaran</h3><div class="rowb sum"><span>Harga produk</span><b>${rp(o.subtotal)}</b></div><div class="rowb sum"><span>Ongkir</span><b>${rp(o.ongkir)}</b></div><div class="rowb tot" style="margin-bottom:0"><span>Total</span><span>${rp(o.total)}</span></div></section>
    <section class="box pan"><h3>Riwayat pembayaran</h3><span class="sm">Pesanan dibuat: ${jam(o.dibuat)}</span><span class="sm">Dibayar: ${o.dibayar ? jam(o.dibayar) : '-'}</span>${o.status === 'belum_bayar' ? `<span class="sm" style="margin:8px 0 6px">Sisa waktu membayar</span>${jamPasir(o)}<div class="acts"><button class="btn" data-act="bayar" data-no="${no}">Lanjutkan pembayaran</button><button class="btn o" data-act="batalkan" data-no="${no}">Batalkan pesanan</button></div>` : ''}${o.status === 'dikirim' && !D.admin ? `<div class="acts"><button class="btn" data-act="terima" data-no="${no}">Paket sudah diterima</button></div>` : ''}</section></div>
    ${D.admin ? `<form class="box pan" id="fadmin" data-no="${no}" style="margin-bottom:16px"><h3>Ubah status pesanan</h3><div class="f2"><div><label for="as">Status</label><select id="as" name="status" data-a="status">${PROSES.map(k => `<option value="${k}" ${A.status === k ? 'selected' : ''}>${STATUS[k]}</option>`).join('')}</select></div><div><label for="ar">Nomor resi</label><input id="ar" name="resi" data-a="resi" maxlength="60" placeholder="Wajib jika status Dikirim" value="${esc(A.resi)}"></div></div><div class="err" id="gal" role="alert" hidden></div><button class="btn" style="margin-top:16px">Simpan perubahan</button></form>` : ''}
    <section class="box pan"><h3>Pengiriman</h3><b>${esc(a.label)}</b><span class="sm">${esc(alamatTeks(a))}</span><span class="sm">${esc(o.kurir.kurir)} ${esc(o.kurir.layanan)}, ${esc(o.kurir.estimasi)}</span>${o.resi ? `<p style="margin-top:8px">Nomor resi: <b>${esc(o.resi)}</b></p>` : ''}<div style="height:16px"></div>${o.items.map(i => `<div class="it n">${gambarItem(i)}<div><b>${esc(i.nama)}</b><span class="sm">Jumlah ${i.n}</span>${i.catatan ? `<span class="sm">Catatan: ${esc(i.catatan)}</span>` : ''}<b>${rp(i.harga * i.n)}</b></div></div>`).join('')}<div class="acts">${D.admin ? '' : `<button class="btn o" data-act="lagi" data-no="${no}">Beli lagi</button>${TOKO.wa ? `<a class="btn o" target="_blank" rel="noopener" href="${esc(wa(pesanOrder(o)))}">Hubungi toko</a>` : ''}`}<button class="btn o" data-act="salin" data-no="${no}">Salin pesanan</button></div></section>${foot}</main>`;
  },
  admin: () => bar('Admin', '#katalog') + `<main class="in"><div class="nar">${!D.user || D.galat ? perluMasuk() : none('Akun ini bukan admin', 'Masuk dengan akun yang sudah didaftarkan sebagai admin.', '<button class="btn" data-act="keluar">Ganti akun</button>')}</div>${foot}</main>`,
  profil() {
    const u = D.user;
    return bar('Profil', '#katalog') + `<main class="in"><div class="nar">${!u ? perluMasuk() : `${demo}<div class="box pan"><div class="ava">${u.foto ? `<img src="${esc(u.foto)}" alt="" referrerpolicy="no-referrer">` : esc(u.nama[0].toUpperCase())}</div><h2 style="text-align:center;font:800 25px/1.3 Figtree,sans-serif;margin-bottom:18px">${esc(u.nama)}</h2><h3>Informasi pribadi</h3><div class="f2" style="margin:0 0 14px"><div><span class="sm">Email</span><span style="overflow-wrap:anywhere">${esc(u.email)}</span></div><div><span class="sm">Telepon</span>${esc(u.telepon) || 'Belum diisi'}</div></div><div class="men"><button data-act="ubahProfil">${ic('edit')}Ubah profil</button><a href="#transaksi">${ic('nota')}Lihat transaksi</a><button data-act="ubahSandi">${ic('kunci')}Ganti kata sandi</button><a href="#alamat">${ic('pin')}Daftar alamat</a><button data-act="contact">${ic('cs')}Hubungi CS</button><button data-act="keluar">${ic('keluar')}Keluar</button></div><p class="note" style="margin-bottom:0">Terdaftar sejak ${new Date(u.sejak).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p></div>`}</div>${foot}</main>`;
  },
  alamat() {
    return bar('Daftar alamat', '#profil') + `<main class="in"><div class="nar">${!D.user || D.galat ? perluMasuk() : `<div style="text-align:right;margin-bottom:16px"><button class="btn" data-act="alamatBaru">${ic('plus')}Tambah alamat</button></div>${D.alamat.map(a => `<article class="box ord"><div style="display:flex;gap:10px;align-items:center"><b>${esc(a.label)}</b>${a.utama ? '<span class="pill">Alamat utama</span>' : ''}</div><b>${esc(a.nama)}</b><span class="sm">${esc(a.telepon)}</span><p>${esc(alamatTeks(a))}</p><div class="acts"><button class="btn o" data-act="alamatUbah" data-id="${a.id}">Ubah</button>${a.utama ? '' : `<button class="btn o" data-act="utamakan" data-id="${a.id}">Jadikan utama</button>`}<button class="btn o" data-act="alamatHapus" data-id="${a.id}">Hapus</button></div></article>`).join('') || none('Belum ada alamat', 'Tambahkan alamat supaya ongkir bisa dihitung.', '')}`}</div>${foot}</main>`;
  },
  privasi: () => bar('Kebijakan privasi', '#katalog') + `<main class="in"><div class="box txt"><p>Berlaku untuk toko online ${esc(TOKO.nama)}.</p><h2>Data yang disimpan</h2><p>Nama, email, nomor telepon, alamat pengiriman, dan riwayat pesanan. Jika masuk dengan Google, kami menerima nama, email, dan foto profil. Isi keranjang disimpan di browser kamu.</p><h2>Penggunaan</h2><p>Data dipakai untuk memproses pesanan. Kode pos, berat, dan nilai barang dikirim ke penyedia ongkir untuk menghitung tarif. Pembayaran QRIS diproses oleh DOKU, yang menerima nama, email, telepon, dan total pesanan. Alamat dan nomor telepon diberikan ke ekspedisi saat paket dikirim.</p><h2>Menghapus data</h2><p>Alamat bisa dihapus di halaman Profil. Untuk menghapus akun, hubungi CS.</p></div>${foot}</main>`,
  ketentuan: () => bar('Syarat dan ketentuan', '#katalog') + `<main class="in"><div class="box txt"><h2 style="margin-top:0">Pesanan</h2><p>Pesanan diproses setelah pembayaran QRIS diterima. Pesanan yang tidak dibayar dalam ${TOKO.batasBayar} menit otomatis kedaluwarsa.</p><h2>Ongkos kirim</h2><p>Ongkir dihitung dari berat barang, alamat tujuan, dan ekspedisi yang dipilih.</p><h2>Pesanan custom</h2><p>Harga dan lama pengerjaan disepakati sebelum dibuat. Gambar pratinjau hanya perkiraan.</p><h2>Barang bermasalah</h2><p>Hubungi CS dengan nomor pesanan dan foto barang untuk dibantu.</p></div>${foot}</main>`
};
function ringkas(P) { const n = jml(P, l => (off(l.o) ? l.o.coret : l.o.harga) * l.n), d = n - jml(P, l => l.o.harga * l.n); return `<div class="rowb sum"><span>Harga produk</span><b>${rp(n)}</b></div>${d ? `<div class="rowb sum"><span>Diskon produk</span><b>-${rp(d)}</b></div>` : ''}<div class="rowb sum"><span>Berat</span><b>${kg(jml(P, l => l.o.berat * l.n))}</b></div>`; }

/* ============ Dialog ============ */
const dlg = (h, z) => { const d = $('#dlg'); d.className = z ? 'z' : ''; d.innerHTML = `<button class="ico x" data-act="close" aria-label="Tutup" style="z-index:2">${ic('x')}</button>` + h; if (!d.open) d.showModal(); };
$('#dlg').addEventListener('close', () => { if (!$('#dlg').open) $('#dlg').innerHTML = ''; });
const tutupDlg = () => $('#dlg').open && $('#dlg').close();
const isian = (id, label, a = '', v = '') => `<label for="${id}">${label}</label><input id="${id}" name="${id}" value="${esc(v)}" required ${a}>`;
const dlgMasuk = (m = 'masuk') => {
  const mati = AKUN.hidup ? '' : 'disabled', g = `<div class="or">atau</div><button type="button" class="btn o w" data-act="google">${GOOGLE}Masuk dengan Google</button>`;
  dlg(`<h2>${{ masuk: 'Masuk untuk melanjutkan', daftar: 'Buat akun', lupa: 'Atur ulang kata sandi' }[m]}</h2><p class="sm">${m === 'lupa' ? 'Kami kirim tautan ke email kamu.' : 'Simpan alamat dan pantau pesananmu.'}</p>${AKUN.hidup ? '' : '<p class="warn">Mode pratinjau: login email dan Google aktif setelah Supabase dihubungkan.</p><button class="btn w" data-act="masukContoh" style="margin-bottom:8px">Masuk sebagai pembeli contoh</button><button class="btn o w" data-act="masukContoh" data-admin="1" style="margin-bottom:6px">Masuk sebagai admin contoh</button>'}
  <form id="f${m}"><fieldset ${mati}>${m === 'daftar' ? isian('anama', 'Nama', 'autocomplete="name" maxlength="80"') : ''}${isian('aemail', 'Email', 'type="email" autocomplete="email"')}${m === 'lupa' ? '' : isian('asandi', 'Kata sandi', `type="password" minlength="8" autocomplete="${m === 'daftar' ? 'new-password' : 'current-password'}"`)}<div class="err" id="gal" role="alert" hidden></div><button class="btn w" style="margin-top:16px">${{ masuk: 'Masuk', daftar: 'Daftar', lupa: 'Kirim tautan' }[m]}</button>${m === 'lupa' ? '' : g}</fieldset></form>
  <div class="rowb">${m === 'masuk' ? '<button class="lnk" data-act="masuk" data-m="lupa">Lupa kata sandi?</button><button class="lnk" data-act="masuk" data-m="daftar">Belum punya akun? Daftar</button>' : '<button class="lnk" data-act="masuk">Kembali ke halaman masuk</button>'}</div>`);
};
const dlgAlamat = (a = {}) => dlg(`<h2>${a.id ? 'Ubah' : 'Tambah'} alamat</h2><form id="falamat" data-id="${esc(a.id)}">${isian('label', 'Label', 'maxlength="30" placeholder="Rumah, kantor"', a.label || 'Rumah')}<div class="f2"><div>${isian('nama', 'Nama penerima', 'maxlength="80" autocomplete="name"', a.nama ?? D.user?.nama)}</div><div>${isian('telepon', 'Telepon', 'type="tel" pattern="[0-9+ \\-]{9,18}" title="9 sampai 18 angka" autocomplete="tel"', a.telepon ?? D.user?.telepon)}</div></div><label for="alamat">Alamat lengkap</label><textarea id="alamat" name="alamat" required minlength="5" maxlength="300" placeholder="Jalan, nomor rumah, RT/RW, kelurahan" autocomplete="street-address">${esc(a.alamat)}</textarea><div class="f2"><div>${isian('kecamatan', 'Kecamatan', 'maxlength="60"', a.kecamatan)}</div><div>${isian('kota', 'Kota atau kabupaten', 'maxlength="60"', a.kota)}</div><div>${isian('provinsi', 'Provinsi', 'maxlength="60"', a.provinsi)}</div><div>${isian('kodepos', 'Kode pos', 'inputmode="numeric" pattern="[0-9]{5}" title="5 angka" autocomplete="postal-code"', a.kodepos)}</div></div><div class="err" id="gal" role="alert" hidden></div><button class="btn w" style="margin-top:18px">Simpan alamat</button></form>`);
const dlgSandi = () => dlg(`<h2>Ganti kata sandi</h2><form id="fsandi">${isian('baru', 'Kata sandi baru', 'type="password" minlength="8" autocomplete="new-password"')}<div class="err" id="gal" role="alert" hidden></div><button class="btn w" style="margin-top:16px">Simpan</button></form>`);
const contact = () => dlg(`<h2>Hubungi ${esc(TOKO.nama)}</h2>${TOKO.wa ? `<p>WhatsApp: +${esc(TOKO.wa)}</p><a class="btn w" href="${esc(wa(`Halo ${TOKO.nama}, saya ingin bertanya.`))}" target="_blank" rel="noopener">Buka WhatsApp</a>` : '<p class="warn">Nomor WhatsApp toko belum diisi.</p>'}${TOKO.email ? `<p style="margin-top:12px">Email: ${esc(TOKO.email)}</p>` : ''}`);
const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { dlg(`<h2>Salin teks ini</h2><textarea id="cp" readonly rows="10">${esc(t)}</textarea>`); $('#cp').select(); } };

/* ============ Akun dan ongkir ============ */
async function muat() {
  D.user = AKUN.user() || null; D.galat = '';
  if (D.user) try { D.admin = await AKUN.adalahAdmin(); [D.alamat, D.pesanan] = await Promise.all([AKUN.alamat(), AKUN.pesanan(D.admin)]); } catch (e) { D.galat = e.message; } else D.admin = false, D.alamat = [], D.pesanan = [], C.alamat = null, Object.assign(T, { status: '', q: '', dari: '', sampai: '', lunas: false });
  D.siap = true;
  if (D.user && S.lanjut) { const l = S.lanjut; S.lanjut = ''; save(); if (location.hash.slice(1) !== l) { location.hash = l; return; } }
  go(true);
}
const muatAlamat = async () => { D.alamat = await AKUN.alamat(); go(true); };
/* ============ Pembayaran ============ */
const pasang = o => { const i = D.pesanan.findIndex(x => x.no === o.no); if (i < 0) D.pesanan.unshift(o); else D.pesanan[i] = o; go(true); };
const cek = async no => { const lama = D.pesanan.find(o => o.no === no)?.status, o = await AKUN.status(no, 'cek'); pasang(o); if (lunas(o) && lama !== o.status) toast('Pembayaran diterima'); return o; };
// Sepulang dari DOKU, status ditanyakan beberapa kali karena konfirmasi bisa terlambat.
async function pantau(no) { for (const d of [0, 5, 10, 20, 30]) { await new Promise(r => setTimeout(r, d * 1000)); if (!D.user) return; try { if ((await cek(no)).status !== 'belum_bayar') return; } catch (e) { console.error(e); } } }
async function segarkan() { if (!D.user) return; D.pesanan = await AKUN.pesanan(D.admin); go(true); if (!D.admin) for (const o of D.pesanan.filter(o => o.status === 'belum_bayar').slice(0, 3)) await cek(o.no); }
function bayar(o) { if (AKUN.hidup) location.href = o.bayar_url; else dlg(`<h2>Bayar ${rp(o.total)} dengan QRIS</h2><p>Di situs asli, tombol ini membuka halaman QRIS DOKU. Setelah dibayar, status pesanan berubah sendiri.</p><p class="warn">Mode pratinjau: tidak ada uang yang berpindah.</p><button class="btn w" data-act="simulasi" data-no="${esc(o.no)}">Simulasikan pembayaran berhasil</button>`); }
let dicek = new Set();
setInterval(() => document.querySelectorAll('[data-exp]').forEach(e => { const o = D.pesanan.find(x => x.no === e.dataset.exp); if (!o) return; const w = waktu(o); e.querySelectorAll('b').forEach((b, i) => { if (b.textContent !== w[i]) b.textContent = w[i]; }); if (w.join('') === '000000' && !dicek.has(o.no)) { dicek.add(o.no); cek(o.no).catch(console.error); } }), 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && /^(transaksi|t-)/.test(cur)) segarkan().catch(console.error); });

let nomor = 0;
async function ongkir(paksa) {
  const a = utama(), it = kirimItem(); if (!D.user || !a || !it.length) return;
  const kunci = a.id + a.kodepos + JSON.stringify(it.map(i => [i.id, i.n])); if (!paksa && kunci === C.kunci) return;
  const ini = ++nomor; Object.assign(C, { kunci, muat: true, galat: '', layanan: null, pilih: paksa ? C.pilih : '' }); go(true);
  try { const d = await AKUN.ongkir(a, it); if (ini !== nomor) return; C.layanan = d.layanan; if (!d.layanan.some(l => l.id === C.pilih)) C.pilih = ''; } catch (e) { if (ini !== nomor) return; C.galat = e.message; }
  C.muat = false; go(true);
}

/* ============ Navigasi ============ */
let cur = null, timer;
function go(tetap) {
  const h = location.hash.slice(1), t = h.startsWith('t-'), p = h.startsWith('p-') && by(h.slice(2)), o = t ? D.pesanan.find(x => x.no === h.slice(2)) : p, v = t ? 'detail' : p ? 'produk' : Object.hasOwn(V, h) && !['produk', 'detail'].includes(h) ? h : '';
  if (h === 'admin' && D.admin) return location.replace('#transaksi');
  if (h === 'kontak') return; const diam = tetap === true && cur === h; cur = h; clearInterval(timer);
  $('#home').hidden = $('#homeTop').hidden = $('#homeFoot').hidden = !!v; $('#shop').hidden = $('#dock').hidden = !v; document.body.className = v ? 'shop' : '';
  document.title = (t ? 'Transaksi ' + h.slice(2) + ' | ' : p ? p.nama + ' | ' : v ? v[0].toUpperCase() + v.slice(1) + ' | ' : '') + TOKO.nama;
  if (v) {
    const fokus = diam && document.activeElement?.id, y = scrollY; $('#shop').innerHTML = V[v](o); if (diam) scrollTo(0, y); if (fokus) document.getElementById(fokus)?.focus({ preventScroll: true });
    const on = ['transaksi', 'detail', 'admin'].includes(v) ? 1 : v === 'profil' || v === 'alamat' ? 2 : ['katalog', 'produk', 'custom'].includes(v) ? 0 : -1; [...$('#dock').children].forEach((a, i) => { a.classList.toggle('on', i === on); i === on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); slides(v === 'katalog');
    if (v === 'checkout') ongkir();
    if (!diam) mintaMasuk();
  }
  if (!diam) scrollTo(0, 0);
}
const mintaMasuk = () => { if ((['transaksi', 'profil', 'alamat', 'checkout', 'admin'].includes(cur) || cur?.startsWith('t-')) && D.siap && !D.user && !D.galat) { S.lanjut = cur; save(); dlgMasuk(); } };
const pelan = matchMedia('(prefers-reduced-motion:reduce)'), tr = () => $('#sl .track'), at = () => Math.round(tr().scrollLeft / tr().clientWidth), to = i => { const t = tr(), n = t.children.length; t.scrollTo({ left: ((i + n) % n) * t.clientWidth, behavior: pelan.matches ? 'auto' : 'smooth' }); };
function slides(auto) {
  const t = tr(); if (!t) return; t.addEventListener('scroll', () => document.querySelectorAll('.dots i,.th button').forEach((d, i) => d.classList.toggle('on', i === at()))); t.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); to(at() + d); } });
  if (auto && !pelan.matches) timer = setInterval(() => { if (tr() && !$('#sl').matches(':hover,:focus-within')) to(at() + 1); }, 6000);
}

/* ============ Aksi ============ */
const taruh = (id, n = 1) => { const o = by(id), l = S.cart[id]; if ((l?.n || 0) + n > o.stok) return false; S.cart[id] = { n: (l?.n || 0) + n, pilih: true, catatan: l?.catatan || '' }; return true; };
const ACT = {
  contact, close: tutupDlg, slide: d => to(at() + +d.d), to: d => to(+d.i), zoom: d => dlg(pics(by(cur.slice(2)))[d.i], 1),
  kat(d) { S.f = { q: '', s: '', min: '', max: '', k: d.id === 'custom' ? '' : d.id }; save(); location.hash = d.id === 'custom' ? 'custom' : 'katalog'; },
  kategori(d) { S.f.k = d.id; save(); document.querySelectorAll('.chip[data-id]').forEach(c => c.setAttribute('aria-pressed', c.dataset.id === d.id)); $('#grid').innerHTML = grid(); },
  reset() { S.f = { q: '', s: '', min: '', max: '', k: '' }; save(); go(true); },
  add(d) { if (!taruh(d.id)) return toast('Jumlah sudah sesuai stok'); save(); go(true); toast(by(d.id).nama + ' masuk keranjang'); },
  buy(d) { Object.values(S.cart).forEach(l => l.pilih = false); if (S.cart[d.id]) S.cart[d.id].pilih = true; else taruh(d.id); save(); location.hash = 'checkout'; },
  checkout() { location.hash = 'checkout'; },
  qty(d) { const l = S.cart[d.id]; l.n = Math.max(1, Math.min(Math.min(l.n, by(d.id).stok) + +d.d, by(d.id).stok)); save(); go(true); },
  buang(d) { delete S.cart[d.id]; save(); go(true); }, hapusPilih() { pilihan().forEach(l => delete S.cart[l.o.id]); save(); go(true); },
  masuk: d => dlgMasuk(d.m), async masukContoh(d) { await AKUN.masukContoh(d.admin); tutupDlg(); }, async google() { await AKUN.google(); }, muatUlang: mulai,
  async keluar() { await AKUN.keluar(); toast('Kamu sudah keluar'); },
  ubahProfil() { dlg(`<h2>Ubah profil</h2><form id="fprofil">${isian('nama', 'Nama', 'maxlength="80"', D.user.nama)}${isian('telepon', 'Telepon', 'type="tel" pattern="[0-9+ \\-]{9,18}" title="9 sampai 18 angka"', D.user.telepon)}<div class="err" id="gal" role="alert" hidden></div><button class="btn w" style="margin-top:16px">Simpan</button></form>`); },
  ubahSandi() { AKUN.hidup ? dlgSandi() : toast('Aktif setelah Supabase dihubungkan'); },
  alamatBaru: () => dlgAlamat(), alamatUbah: d => dlgAlamat(D.alamat.find(a => a.id === d.id)),
  alamatHapus(d) { const a = D.alamat.find(x => x.id === d.id); dlg(`<h2>Hapus alamat ini?</h2><p>${esc(alamatTeks(a))}</p><button class="btn w" data-act="alamatHapusOk" data-id="${a.id}">Hapus alamat</button>`); },
  async alamatHapusOk(d) { await AKUN.hapusAlamat(d.id); tutupDlg(); await muatAlamat(); }, async utamakan(d) { await AKUN.utamakan(d.id); C.alamat = null; await muatAlamat(); },
  pilihAlamat() { dlg(`<h2>Pilih alamat</h2>${D.alamat.map(a => `<button class="opt" data-act="alamatIni" data-id="${a.id}" aria-pressed="${a.id === utama()?.id}"><span><b>${esc(a.label)}, ${esc(a.nama)}</b><small class="sm">${esc(alamatTeks(a))}</small></span></button>`).join('')}<button class="btn o w" data-act="alamatBaru">Tambah alamat</button>`); },
  alamatIni(d) { C.alamat = d.id; tutupDlg(); go(true); }, kurirIni(d) { C.pilih = d.id; tutupDlg(); go(true); },
  ulangOngkir: () => ongkir(true),
  kurir() { const j = [...new Set(C.layanan.map(l => l.jenis))]; dlg(`<h2>Pilih ekspedisi</h2><p class="sm">Ke ${esc(utama().kota)}, ${esc(utama().kodepos)}</p>${AKUN.hidup ? '' : '<p class="warn">Tarif ini contoh, bukan tarif ekspedisi sebenarnya.</p>'}${j.map(k => `<h3>${esc(k)}</h3>` + C.layanan.filter(l => l.jenis === k).map(l => `<button class="opt" data-act="kurirIni" data-id="${esc(l.id)}" aria-pressed="${l.id === C.pilih}"><span><b>${esc(l.kurir)}</b><small class="sm">${esc(l.layanan)}, ${esc(l.estimasi)}</small></span><strong>${rp(l.harga)}</strong></button>`).join('')).join('')}`); },
  async buat() {
    const k = C.layanan.find(l => l.id === C.pilih), it = kirimItem(); C.kirim = true; go(true);
    try {
      const o = await AKUN.pesan(utama(), it, k); it.forEach(i => delete S.cart[i.id]); C.kunci = ''; save(); T.lunas = false; D.pesanan.some(x => x.no === o.no) || D.pesanan.unshift(o);
      if (AKUN.hidup) history.replaceState(null, '', '#transaksi'); else location.hash = 'transaksi'; bayar(o);
    } catch (e) { toast(e.message); setTimeout(() => ongkir(true)); } finally { C.kirim = false; go(true); }
  },
  salin: d => copy(pesanOrder(D.pesanan.find(o => o.no === d.no)), 'Pesanan disalin'), salinNo: d => copy(d.no, 'Nomor pesanan disalin'), segarkan,
  tLunas(d) { T.lunas = !!d.id; T.status = ''; go(true); }, tStatus(d) { T.status = d.id; go(true); }, tTgl() { T.tgl = !T.tgl; if (!T.tgl) T.dari = T.sampai = ''; go(true); },
  async bayar(d) { const o = await cek(d.no); if (o.status === 'belum_bayar') bayar(o); else if (!lunas(o)) toast('Waktu membayar sudah habis. Silakan pesan lagi.'); },
  async simulasi(d) { pasang(await AKUN.status(d.no, 'lunas')); tutupDlg(); T.lunas = true; go(true); toast('Pembayaran diterima'); },
  batalkan(d) { dlg(`<h2>Batalkan pesanan ini?</h2><p>${esc(d.no)} tidak bisa dibayar lagi setelah dibatalkan.</p><button class="btn w" data-act="batalkanOk" data-no="${esc(d.no)}">Batalkan pesanan</button>`); },
  async batalkanOk(d) { const o = await AKUN.status(d.no, 'batal'); tutupDlg(); pasang(o); toast(lunas(o) ? 'Pesanan sudah dibayar, jadi tidak dibatalkan' : 'Pesanan dibatalkan'); }, async terima(d) { pasang(await AKUN.status(d.no, 'terima')); toast('Terima kasih sudah mengonfirmasi'); }, salinCustom: () => copy(pesanCustom(), 'Rancangan disalin'),
  lagi(d) { const n = D.pesanan.find(o => o.no === d.no).items.filter(i => { const o = by(i.id); return o && o.harga != null && !tutup(o) && taruh(i.id, Math.min(i.n, o.stok)); }).length; save(); n ? location.hash = 'keranjang' : toast('Produk tidak tersedia atau stoknya sudah di keranjang'); }
};
const PILIH = { // kotak centang dan radio
  semua(e) { semua().forEach(l => S.cart[l.o.id].pilih = e.checked); save(); go(true); }, pilih(e) { S.cart[e.dataset.id].pilih = e.checked; save(); go(true); },
 
};
const FORM = {
  async fmasuk(f) { await AKUN.masuk(f.aemail, f.asandi); tutupDlg(); },
  async fdaftar(f) { if (await AKUN.daftar(f.anama.trim(), f.aemail, f.asandi)) tutupDlg(); else dlg(`<h2>Cek email kamu</h2><p>Buka tautan konfirmasi yang dikirim ke ${esc(f.aemail)}, lalu masuk.</p>`); },
  async flupa(f) { await AKUN.lupa(f.aemail); dlg(`<h2>Cek email kamu</h2><p>Jika ${esc(f.aemail)} terdaftar, tautan atur ulang sudah dikirim.</p>`); },
  async fadmin(f, el) { const o = await AKUN.status(el.dataset.no, 'ubah', { status: f.status, resi: f.resi.trim() }); A.no = ''; pasang(o); toast('Status pesanan disimpan'); },
  async fsandi(f) { await AKUN.sandi(f.baru); tutupDlg(); toast('Kata sandi diganti'); },
  async fprofil(f) { await AKUN.profil({ nama: f.nama.trim(), telepon: f.telepon.trim() }); tutupDlg(); toast('Profil disimpan'); },
  async falamat(f, el) { const id = el.dataset.id; for (const k in f) f[k] = f[k].trim(); await AKUN.simpanAlamat({ ...f, ...(id ? { id } : { utama: !D.alamat.length }) }); tutupDlg(); const lama = D.alamat.map(a => a.id); await muatAlamat(); if (!id) { C.alamat = D.alamat.find(a => !lama.includes(a.id))?.id; go(true); } toast('Alamat disimpan'); }
};
document.addEventListener('click', async e => {
  const a = e.target.closest('[data-act]'); if (!a) { if (e.target === $('#dlg')) tutupDlg(); return; } if (a.tagName === 'A') e.preventDefault();
  try { await ACT[a.dataset.act](a.dataset); } catch (x) { console.error(x); toast(x.message); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.act2) PILIH[t.dataset.act2](t); else if (t.dataset.w) { const p = [...document.querySelectorAll('[data-w]:checked')].map(x => x.dataset.w); if (!p.length || p.length > 5) { t.checked = !t.checked; return toast(p.length ? 'Maksimal 5 warna' : 'Pilih minimal satu warna'); } S.c.palet = p; ubahCustom(); } });
function ubahCustom() { save(); $('#cteks').hidden = S.c.hias !== 'huruf'; $('#pratinjau').innerHTML = sampul(produkCustom()); $('#ckirim').innerHTML = tombolCustom(); }
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.f) { if (d.f === 'min' || d.f === 'max') { const n = t.value.replace(/\D/g, '').slice(0, 9); t.value = n && (+n).toLocaleString('id-ID'); } S.f[d.f] = t.value; $('#grid').innerHTML = grid(); save(); }
  else if (d.t) { T[d.t] = t.value; $('#daftar').innerHTML = daftar(); } else if (d.a) A[d.a] = t.value;
  else if (d.n) { S.cart[d.n].catatan = t.value; save(); } else if (d.c) { S.c[d.c] = t.value; ubahCustom(); }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, k = FORM[f.id]; if (!k) return; const b = f.querySelector('button.btn:not([type=button])'), g = f.querySelector('#gal'); g.hidden = true; b.disabled = true;
  try { await k(Object.fromEntries(new FormData(f)), f); } catch (x) { g.textContent = x.message; g.hidden = false; } finally { b.disabled = false; }
});
const link = [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['threads', 'Threads']].filter(([k]) => TOKO[k]).map(([k, t]) => `<a href="${esc(TOKO[k])}" target="_blank" rel="noopener">${t}</a>`).join('');
$('#fContact').innerHTML = `<b>Hubungi kami</b><p>${esc(TOKO.alamat) || 'Alamat toko menyusul.'}</p>${TOKO.wa ? `<p>WhatsApp +${esc(TOKO.wa)}</p>` : ''}${link}`;
addEventListener('hashchange', () => { if (location.hash !== '#transaksi') tutupDlg(); go(); });
async function mulai() {
  const balik = /^RS-[0-9A-F-]+$/.exec(new URLSearchParams(location.search).get('bayar') || '')?.[0]; if (balik) history.replaceState(null, '', location.pathname + '#t-' + balik);
  const gagal = new URLSearchParams(location.search).get('error_description'); if (gagal) { toast('Login dibatalkan atau gagal. Coba lagi.'); history.replaceState(null, '', location.pathname + location.hash); }
  D.siap = false; D.galat = ''; go(true);
  try { await AKUN.mulai(muat, dlgSandi); await muat(); mintaMasuk(); if (balik && D.user && !D.admin) pantau(balik); } catch (e) { D.siap = true; D.galat = e.message; go(true); }
}
mulai();
}
