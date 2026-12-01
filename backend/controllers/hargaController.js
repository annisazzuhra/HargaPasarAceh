const db = require('../config/database');
const { HttpError, id, harga } = require('../utils/http');

async function getPasar(req, res) {
  res.json(await db.query('SELECT * FROM pasar ORDER BY nama_pasar'));
}

async function getKomoditas(req, res) {
  res.json(await db.query('SELECT * FROM komoditas ORDER BY nama_komoditas'));
}

async function getHargaTerbaru(req, res) {
  res.json(await db.query(`SELECT v.*, 'terverifikasi' AS status
    FROM vw_harga_terbaru v ORDER BY nama_komoditas, nama_pasar`));
}

async function getRataRata(req, res) {
  res.json(await db.query(`SELECT * FROM vw_rata_rata_harga
    ORDER BY nama_komoditas, nama_pasar`));
}

function optionalId(value, label) {
  return { type: db.oracledb.NUMBER,
    val: value === undefined ? null : id(value, label) };
}

async function getRiwayat(req, res) {
  const binds = {
    pasar: optionalId(req.query.id_pasar, 'ID pasar'),
    komoditas: optionalId(req.query.id_komoditas, 'ID komoditas')
  };
  res.json(await db.query(`SELECT * FROM vw_riwayat_harga
    WHERE (:pasar IS NULL OR id_pasar = :pasar)
      AND (:komoditas IS NULL OR id_komoditas = :komoditas)
    ORDER BY tanggal DESC, id_pasar, id_komoditas
    FETCH FIRST 1000 ROWS ONLY`, binds));
}

async function getLaporanSaya(req, res) {
  res.json(await db.query(`SELECT l.id_laporan, l.id_pasar, l.id_komoditas,
    p.nama_pasar, k.nama_komoditas, k.satuan, l.harga,
    l.tanggal_laporan, l.status
    FROM laporan_harga l JOIN pasar p ON l.id_pasar = p.id_pasar
    JOIN komoditas k ON l.id_komoditas = k.id_komoditas
    WHERE l.id_pengguna = :p_user_id
    ORDER BY l.tanggal_laporan DESC, l.id_laporan DESC`,
    { p_user_id: req.user.id_pengguna }));
}

async function tambahLaporan(req, res) {
  const pasar = id(req.body.id_pasar, 'ID pasar');
  const komoditas = id(req.body.id_komoditas, 'ID komoditas');
  const nilai = harga(req.body.harga);
  const data = await db.transaction(async conn => {
    const result = await conn.execute(`BEGIN
      sp_lapor_harga(:p_user_id, :pasar, :komoditas, :nilai, :laporan);
    END;`, {
      p_user_id: req.user.id_pengguna, pasar, komoditas, nilai,
      laporan: { dir: db.oracledb.BIND_OUT, type: db.oracledb.NUMBER }
    });
    const rows = await db.select(conn, `SELECT * FROM laporan_harga
      WHERE id_laporan = :laporan`, { laporan: result.outBinds.laporan });
    return rows[0];
  });
  res.status(201).json({ message: 'Laporan harga berhasil dikirim', data });
}

async function getLangganan(req, res) {
  res.json(await db.query(`SELECT l.id_langganan, l.id_komoditas,
    k.nama_komoditas, k.satuan, l.tanggal_langganan
    FROM langganan_komoditas l
    JOIN komoditas k ON l.id_komoditas = k.id_komoditas
    WHERE l.id_pengguna = :p_user_id ORDER BY k.nama_komoditas`,
    { p_user_id: req.user.id_pengguna }));
}

async function tambahLangganan(req, res) {
  const komoditas = id(req.body.id_komoditas, 'ID komoditas');
  await db.transaction(conn => conn.execute(`INSERT INTO langganan_komoditas
    (id_pengguna, id_komoditas) VALUES (:p_user_id, :komoditas)`,
    { p_user_id: req.user.id_pengguna, komoditas }));
  res.status(201).json({ message: 'Langganan berhasil ditambahkan' });
}

async function hapusLangganan(req, res) {
  const langganan = id(req.params.id, 'ID langganan');
  await db.transaction(async conn => {
    const r = await conn.execute(`DELETE FROM langganan_komoditas
      WHERE id_langganan = :langganan AND id_pengguna = :p_user_id`,
      { langganan, p_user_id: req.user.id_pengguna });
    if (!r.rowsAffected) throw new HttpError(404, 'Langganan tidak ditemukan');
  });
  res.json({ message: 'Langganan dihapus' });
}

async function getPeringatan(req, res) {
  res.json(await db.query(`SELECT ph.id_peringatan, ph.id_komoditas,
    ph.id_laporan, k.nama_komoditas, ph.pesan,
    ph.tanggal_peringatan, ph.status
    FROM peringatan_harga ph
    JOIN komoditas k ON ph.id_komoditas = k.id_komoditas
    WHERE ph.id_pengguna = :p_user_id
    ORDER BY ph.tanggal_peringatan DESC, ph.id_peringatan DESC`,
    { p_user_id: req.user.id_pengguna }));
}

async function bacaPeringatan(req, res) {
  const peringatan = id(req.params.id, 'ID peringatan');
  await db.transaction(async conn => {
    const r = await conn.execute(`UPDATE peringatan_harga SET status = 'dibaca'
      WHERE id_peringatan = :peringatan AND id_pengguna = :p_user_id`,
      { peringatan, p_user_id: req.user.id_pengguna });
    if (!r.rowsAffected) throw new HttpError(404, 'Peringatan tidak ditemukan');
  });
  res.json({ message: 'Peringatan ditandai dibaca' });
}

async function getLaporanMenunggu(req, res) {
  res.json(await db.query(`SELECT l.id_laporan, l.id_pengguna, u.nama,
    l.id_pasar, p.nama_pasar, l.id_komoditas, k.nama_komoditas,
    l.harga, l.tanggal_laporan, l.status,
    a.harga_pembanding, a.persentase_selisih
    FROM laporan_harga l
    JOIN pengguna u ON l.id_pengguna = u.id_pengguna
    JOIN pasar p ON l.id_pasar = p.id_pasar
    JOIN komoditas k ON l.id_komoditas = k.id_komoditas
    LEFT JOIN log_anomali a ON l.id_laporan = a.id_laporan
    WHERE l.status = 'menunggu'
    ORDER BY l.tanggal_laporan DESC, l.id_laporan DESC`));
}

async function verifikasiLaporan(req, res) {
  const laporan = id(req.params.id, 'ID laporan');
  const keputusan = req.body.keputusan;
  if (!['terverifikasi', 'ditolak'].includes(keputusan)) {
    throw new HttpError(400, 'Keputusan harus terverifikasi atau ditolak');
  }
  const data = await db.transaction(async conn => {
    const ada = await db.select(conn, `SELECT id_laporan FROM laporan_harga
      WHERE id_laporan = :laporan`, { laporan });
    if (!ada.length) throw new HttpError(404, 'Laporan tidak ditemukan');
    await conn.execute(`BEGIN
      sp_verifikasi_laporan(:admin, :laporan, :keputusan);
    END;`, { admin: req.user.id_pengguna, laporan, keputusan });
    const rows = await db.select(conn, `SELECT * FROM laporan_harga
      WHERE id_laporan = :laporan`, { laporan });
    return rows[0];
  });
  res.json({ message: 'Laporan berhasil diproses', data });
}

module.exports = {
  getPasar, getKomoditas, getHargaTerbaru, getRataRata, getRiwayat,
  getLaporanSaya, tambahLaporan, getLangganan, tambahLangganan,
  hapusLangganan, getPeringatan, bacaPeringatan,
  getLaporanMenunggu, verifikasiLaporan
};