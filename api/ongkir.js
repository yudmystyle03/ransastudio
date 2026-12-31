// POST /api/ongkir  { kodepos, items: [{ id, n }] }
const { tangani, pengguna, belanja, tarif } = require('./_inti.js');
module.exports = tangani(async req => {
  await pengguna(req);
  return tarif(req.body?.kodepos, belanja(req.body?.items));
});
