/* Semua ilustrasi digambar dari manik: bulat, bunga, hati, bintang, dan huruf. */
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const GAMBAR = (() => {
const ulang = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const f1 = v => +v.toFixed(1), rad = d => d * Math.PI / 180;
const W = { merah: '#e5395f', oranye: '#ff8a3d', kuning: '#ffc53d', hijau: '#3fae6a', toska: '#2fb5b0', biru: '#3b78e0', ungu: '#8a5bd6', pink: '#ff8fb1', putih: '#fff8f2', hitam: '#3a2436' };
const kilau = (r, k = 1) => `<ellipse cx="${f1(-.36 * r * k)}" cy="${f1(-.42 * r * k)}" rx="${f1(.27 * r)}" ry="${f1(.16 * r)}" transform="rotate(-38 ${f1(-.36 * r * k)} ${f1(-.42 * r * k)})" fill="#fff" opacity=".8"/>`;
const teduh = r => `<path d="M${f1(.87 * r)} ${f1(-.5 * r)}A${r} ${r} 0 0 1 ${f1(-.5 * r)} ${f1(.87 * r)}A${f1(1.18 * r)} ${f1(1.18 * r)} 0 0 0 ${f1(.87 * r)} ${f1(-.5 * r)}z" fill="#3a0f3322"/>`;
const HATI = 'M0 .9C-1.2 0-1.05-.85-.5-.85-.2-.85 0-.62 0-.45 0-.62.2-.85.5-.85 1.050-.85 1.200 0 0 .9z';
const manik = (x, y, r, w, jenis = 'bulat', huruf = '') => `<g transform="translate(${f1(x)} ${f1(y)})">` + ({
  bulat: () => `<circle r="${r}" fill="${w}" stroke="#4a194222"/>${teduh(r)}${kilau(r)}`,
  bunga: () => ulang(5, i => { const a = rad(i * 72 - 90); return `<circle cx="${f1(.62 * r * Math.cos(a))}" cy="${f1(.62 * r * Math.sin(a))}" r="${f1(.47 * r)}" fill="${w}" stroke="#4a194222"/>`; }) + `<circle r="${f1(.36 * r)}" fill="${w === W.kuning ? W.merah : W.kuning}"/>${kilau(r * .8, 1.3)}`,
  hati: () => `<path transform="scale(${r * 1.1})" d="${HATI}" fill="${w}"/><path transform="translate(${f1(r * .12)} ${f1(r * .1)}) scale(${r * .9})" d="M0 .9C1.200 0 1.050-.85.5-.85.95-.4.75.3 0 .9z" fill="#3a0f3322"/>${kilau(r, 1.25)}`,
  bintang: () => `<polygon points="${ulang(10, i => { const a = rad(i * 36 - 90), q = r * (i % 2 ? .56 : 1.12); return f1(q * Math.cos(a)) + ',' + f1(q * Math.sin(a)) + ' '; })}" fill="${w}" stroke="${w}" stroke-width="${f1(r * .26)}" stroke-linejoin="round"/>${kilau(r * .7, .8)}`,
  huruf: () => `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" rx="${f1(r * .42)}" fill="#fff" stroke="#4a194244"/><path d="M${f1(-r * .6)} ${f1(r * .86)}h${f1(r * 1.2)}" stroke="#4a194222" stroke-width="${f1(r * .2)}" stroke-linecap="round"/><text y="${f1(r * .5)}" text-anchor="middle" font-family="Titan One,Arial Rounded MT Bold,sans-serif" font-size="${f1(r * 1.4)}" fill="${w}">${esc(huruf)}</text>`
}[jenis] || (() => ''))() + '</g>';
const tali = (d, w = '#7d5a70', t = 2.5) => `<path d="${d}" fill="none" stroke="${w}" stroke-width="${t}" stroke-linecap="round"/>`;
const svg = (isi, v = '0 0 300 300') => `<svg viewBox="${v}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${isi}</svg>`;
const huruf = o => o.hias === 'huruf' ? [...(o.teks || '').toUpperCase()].filter(c => c.trim()) : [];
const tua = o => o.palet.find(w => w !== W.putih && w !== '#f3dfd6') || W.merah;
const aksen = o => o.hias === 'huruf' ? 'hati' : o.hias;

// Lingkar manik: huruf atau hiasan utama selalu di bawah (sisi depan).
const lingkar = (o, cx, cy, R, n, r, besar) => {
  const h = huruf(o), L = Math.max(h.length, 1), g = [];
  for (let i = n - 1; i >= 0; i--) {
    const a = rad(90 + ((L - 1) / 2 - i) * 360 / n), x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), w = o.palet[i % o.palet.length];
    if (h[i]) g.push(manik(x, y, r * 1.02, tua(o), 'huruf', h[i]));
    else if (i === 0 && !h.length) g.push(manik(x, y, besar, o.hias === 'bunga' ? (o.palet.includes(W.putih) ? W.putih : tua(o)) : tua(o), aksen(o)));
    else g.push(!h.length && aksen(o) && besar < 20 && i % 5 === 0 ? manik(x, y, r * 1.25, w, aksen(o)) : manik(x, y, r, w));
  }
  return `<ellipse cx="${cx + 6}" cy="${cy + 9}" rx="${R}" ry="${R}" fill="none" stroke="#4a194218" stroke-width="${r * 2}"/>` + `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#7d5a70" stroke-width="2"/>` + g.join('');
};
const BENDA = {
  gelang: o => lingkar(o, 150, 150, 92, 22, 13, 19),
  cincin: o => lingkar(o, 150, 132, 74, 30, 7.8, 38),
  kalung(o) {
    const h = huruf(o), n = 29, m = 14, awal = m - Math.floor(h.length / 2); let s = tali('M150 -6A112 176 0 0 0 150 0'), g = '';
    const di = i => { const a = rad(200 - i * 220 / (n - 1)); return [150 + 112 * Math.cos(a), 74 + 142 * Math.sin(a)]; };
    for (let i = 0; i < n; i++) { const [x, y] = di(i), k = i - awal; g += h[k] ? manik(x, y, 13, tua(o), 'huruf', h[k]) : manik(x, y, 12, o.palet[i % o.palet.length]); }
    const [ax, ay] = di(0), [bx, by] = di(n - 1);
    s = tali(`M${ax} ${ay}Q52 -4 84 -30M${bx} ${by}Q248 -4 216 -30`);
    return s + g + (h.length ? '' : manik(150, 240, 32, o.hias === 'bunga' ? W.pink : tua(o), aksen(o)));
  },
  anting: o => [92, 208].map(x => tali(`M${x} 84V46a17 17 0 1 0-17 17`, '#9a8a94', 4) + tali(`M${x} 84v130`) + ulang(4, i => manik(x, 96 + i * 27, i % 2 ? 11 : 14, o.palet[i % o.palet.length])) + manik(x, 226, 30, tua(o), aksen(o))).join(''),
  jepit(o) {
    const h = huruf(o), n = Math.max(6, h.length || 0), r = Math.min(20, 232 / n / 2);
    return `<g transform="rotate(-16 150 150)"><rect x="28" y="168" width="244" height="17" rx="8" fill="#4a194222"/><rect x="22" y="156" width="256" height="15" rx="7" fill="#b9aab4"/><rect x="22" y="142" width="256" height="15" rx="7" fill="#dcd1d8"/><circle cx="268" cy="157" r="11" fill="#9a8a94"/>`
      + ulang(n, i => { const x = 150 + (i - (n - 1) / 2) * r * 2.06; return h[i] ? manik(x, 142, r, tua(o), 'huruf', h[i]) : manik(x, 142, r, o.palet[i % o.palet.length]); }) + (h.length ? '' : manik(108, 134, 38, o.hias === 'bunga' ? W.putih : W.kuning, aksen(o))) + '</g>';
  },
  gantungan(o) {
    const h = huruf(o).slice(0, 8), n = h.length || 5, r = Math.min(15, 74 / n);
    return `<g transform="translate(15 6) scale(.9) rotate(8 150 150)"><circle cx="150" cy="52" r="32" fill="none" stroke="#9a8a94" stroke-width="9"/><circle cx="150" cy="52" r="32" fill="none" stroke="#dcd1d8" stroke-width="3"/>` + tali('M150 84v150', '#7d5a70', 3)
      + ulang(n, i => { const y = 100 + r + i * r * 2; return h[i] ? manik(150, y - 6, r, tua(o), 'huruf', h[i]) : manik(150, y - 6, r, o.palet[i % o.palet.length]); }) + manik(150, 100 + n * r * 2 + 26, 34, o.hias === 'bintang' ? W.kuning : tua(o), aksen(o) || 'bulat') + '</g>';
  }
};
const benda = o => (BENDA[o.kategori] || BENDA.gelang)(o);
const sampul = o => svg(`<rect width="300" height="300" fill="${esc(o.latar)}"/>` + benda(o));
const dekat = o => svg(`<rect width="300" height="300" fill="${esc(o.latar)}"/>` + ulang(4, b => tali(`M-20 ${46 + b * 74}q170 ${b % 2 ? -34 : 34} 340 0`) + ulang(7, i => { const x = -8 + i * 53 + (b % 2) * 20, y = 46 + b * 74 + (b % 2 ? -1 : 1) * 17 * Math.sin(Math.PI * (x + 20) / 340); return (i + b) % 4 === 2 ? manik(x, y, 27, tua(o), aksen(o)) : manik(x, y, 25, o.palet[(i + b) % o.palet.length]); })));

/* ---- Ilustrasi beranda ---- */
const V = Object.values(W), semua = [W.merah, W.kuning, W.biru, W.pink, W.toska, W.ungu, W.oranye, W.hijau, W.putih], isi = (id, s) => { document.getElementById(id).innerHTML = s; };
const sepanjang = (titik, r, palet, hiasTiap = 0, jenis = 'bunga') => titik.map(([x, y], i) => hiasTiap && i % hiasTiap === 2 ? manik(x, y, r * 1.35, palet[(i + 1) % palet.length], jenis) : manik(x, y, r, palet[i % palet.length])).join('');
const lengkung = (fx, jarak) => { const p = []; let l = null; for (let t = 0; t <= 1; t += .0006) { const q = fx(t); if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) >= jarak) { p.push(q); l = q; } } return p; };
const beranda = () => {
  const kata = [...'RANSA'];
  document.getElementById('doorA').insertAdjacentHTML('afterbegin', svg(`<rect width="300" height="460" fill="#2b5fc7"/><circle cx="60" cy="80" r="130" fill="#3b78e0"/>` + tali('M-10 330C80 210 200 330 310 170', '#fff', 3)
    + kata.map((h, i) => `<g transform="rotate(${[-14, -6, 4, -8, -20][i]} ${52 + i * 50} ${[270, 256, 258, 246, 214][i]})">${manik(52 + i * 50, [270, 256, 258, 246, 214][i], 25, [W.merah, W.biru, W.hijau, W.ungu, W.oranye][i], 'huruf', h)}</g>`).join('')
    + manik(70, 90, 44, W.kuning) + manik(178, 66, 38, W.pink, 'bunga') + manik(250, 126, 26, W.toska) + manik(126, 166, 25, W.merah, 'hati') + manik(36, 186, 19, W.putih) + manik(232, 316, 36, W.kuning, 'bintang') + manik(80, 350, 32, W.merah) + manik(150, 332, 20, W.oranye) + manik(270, 392, 30, W.pink) + manik(28, 420, 30, W.ungu, 'bunga'), '0 0 300 460'));
  const gantung = (x, y, w, h, p, k) => tali(`M${x - w} ${y}A${w} ${h} 0 0 0 ${x + w} ${y}`, '#7d5a70') + sepanjang(lengkung(t => [x - w * Math.cos(Math.PI * t), y + h * Math.sin(Math.PI * t)], 15), 7.5, p) + manik(x, y + h + 9, 17, p[0], k);
  document.getElementById('doorB').insertAdjacentHTML('afterbegin', svg(`<rect width="300" height="460" fill="#ff8fb1"/>` + [[40, 0], [212, 1]].map(([y, b]) => gantung(58, y, 38, b ? 96 : 104, b ? [W.biru, W.putih] : [W.merah, W.kuning], b ? 'bintang' : 'hati') + gantung(150, y, 40, b ? 84 : 122, b ? [W.hijau, W.kuning, W.putih] : [W.putih, W.ungu], 'bunga') + gantung(243, y, 38, b ? 104 : 88, b ? [W.ungu, W.pink, W.putih] : [W.toska, W.putih], b ? 'hati' : 'bintang') + `<rect x="-5" y="${y - 12}" width="310" height="14" rx="7" fill="#4a1942"/>`).join('') + `<rect y="384" width="300" height="90" fill="#4a1942"/>`, '0 0 300 460'));
  isi('mp', manik(46, 48, 42, W.biru) + manik(120, 58, 34, W.merah, 'hati'));
  const pita = (y, p, k) => ulang(6, i => i === 2 ? manik(78 + i * 21, y + 3, 14, p[1], k) : manik(78 + i * 21, y + [0, 4, 6, 6, 4, 0][i], 11, p[i % p.length]));
  isi('arm', `<path d="M76 300V196c0-30-14-44-12-72 1-14 18-13 22 2l8 30V40c0-19 25-19 26 0v-16c1-19 26-19 27 0v14c1-17 25-17 26 2v24c2-15 23-14 23 4v70c0 26-16 40-16 64v98z" fill="#c98560"/><path d="M120 42v74M147 40v76M173 62v56" stroke="#a96a48" stroke-width="3" stroke-linecap="round"/>` + pita(206, [W.merah, W.putih], 'bunga') + pita(236, [W.biru, W.kuning], 'hati') + pita(266, [W.toska, W.pink, W.putih], 'bintang'));
  const kotak = svg(`<rect width="300" height="300" fill="#4a1942"/>` + ulang(9, k => { const x = 12 + k % 3 * 94, y = 12 + (k / 3 | 0) * 94, w = semua[k], j = ['bulat', 'bunga', 'bulat', 'hati', 'bulat', 'bintang', 'bulat', 'bunga', 'bulat'][k]; return `<rect x="${x}" y="${y}" width="88" height="88" rx="12" fill="#fff" opacity=".16"/>` + [[22, 24], [62, 20], [42, 45], [20, 66], [66, 62]].map(([a, b]) => manik(x + a, y + b, 15, w, j)).join(''); }));
  const tumpuk = svg(`<rect width="300" height="300" fill="#bfe9e4"/>` + lingkar({ palet: [W.merah, W.kuning, W.putih], hias: 'bunga' }, 100, 96, 72, 20, 11, 17) + lingkar({ palet: [W.biru, W.putih], hias: 'bintang' }, 206, 142, 72, 20, 11, 17) + lingkar({ palet: [W.pink, W.ungu, W.pink], hias: 'huruf', teks: 'HAI' }, 106, 214, 72, 20, 11, 17));
  isi('duo', kotak + tumpuk);
  isi('harga', KATEGORI.map((k, i) => `<li><a href="#${k.id === 'custom' ? 'custom' : 'katalog'}" data-act="kat" data-id="${k.id}"><svg viewBox="-16 -16 32 32" aria-hidden="true">${manik(0, 0, 13, semua[i], ['bulat', 'hati', 'bunga', 'bintang'][i % 4])}</svg><b>${esc(k.nama)}</b><span>${esc(k.harga)}</span></a></li>`).join(''));
  isi('hills', '<rect y="96" width="760" height="90" fill="#d1245d"/>' + [3, 2, 1, 0].map(b => ulang(15 + b, i => { const x = i * 54 - b * 13, y = 60 + b * 0 + (3 - b) * 34 - 26 * Math.sin(i * .9 + b); return manik(x, y, 30, [W.merah, W.pink, '#d1245d', '#ff6f98'][(i * 3 + b) % 4], (i + b) % 6 === 3 ? 'bunga' : 'bulat'); })).join('') + '<rect y="168" width="760" height="14" fill="#d1245d"/>');
  const kartu = (x, a, w, s) => `<g transform="translate(${x} 0) rotate(${a} 70 90)"><rect x="6" y="18" width="128" height="156" rx="14" fill="#4a194233"/><rect y="10" width="128" height="156" rx="14" fill="${w}"/><circle cx="64" cy="26" r="6" fill="#4a194244"/>${s}</g>`;
  isi('tiles', kartu(28, -11, '#fff', manik(64, 74, 26, W.pink, 'bunga') + manik(64, 126, 22, W.merah, 'hati')) + kartu(160, 9, '#4a1942', manik(64, 72, 24, W.kuning, 'bintang') + manik(38, 126, 14, W.toska) + manik(66, 130, 14, W.putih) + manik(94, 126, 14, W.pink)));
  isi('row', [['cincin', [W.putih, W.biru], 'bunga'], ['jepit', [W.merah, W.pink, W.ungu], 'bunga'], ['anting', [W.toska, W.putih], 'hati'], ['gantungan', [W.biru, W.hijau, W.merah], 'hati']].map(([kategori, palet, hias], i) => `<g transform="translate(${14 + i * 184} 6) scale(.62)">${benda({ kategori, palet, hias })}</g>`).join(''));
  const jalur = lengkung(t => [-30 + 820 * t, 165 - 105 * Math.sin(t * 9.4 + .4)], 34);
  isi('trail', tali('M' + jalur.map(q => q.map(f1).join(' ')).join('L'), '#fff', 3) + sepanjang(jalur, 17, [W.putih, W.kuning, W.pink, W.putih, W.merah], 7, 'bunga'));
};
return { W, sampul, dekat, benda, svg, beranda };
})();
