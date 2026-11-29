require('dotenv').config();
const app = require('./app');
const db = require('./config/database');

async function startServer() {
  try {
    const required = ['PORT', 'DB_USER', 'DB_PASSWORD',
      'DB_CONNECT_STRING', 'JWT_SECRET', 'CORS_ORIGIN'];
    for (const key of required) {
      if (!process.env[key]) throw new Error(`Konfigurasi ${key} belum diisi`);
    }
    const port = Number(process.env.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('PORT tidak valid');
    }
    if (process.env.JWT_SECRET.length < 32 ||
        process.env.JWT_SECRET.startsWith('ISI_')) {
      throw new Error('JWT_SECRET harus berupa nilai acak lokal');
    }
    await db.init();
    await db.query('SELECT 1 AS ok FROM dual');
    await db.query('SELECT COUNT(*) AS jumlah FROM laporan_harga');
    const objects = await db.query(`SELECT object_name, status
      FROM user_objects WHERE object_name IN (
        'TRG_DETEKSI_ANOMALI', 'FN_HARGA_PEMBANDING',
        'SP_BUAT_PERINGATAN', 'SP_LAPOR_HARGA', 'SP_VERIFIKASI_LAPORAN',
        'VW_HARGA_TERBARU', 'VW_RATA_RATA_HARGA', 'VW_RIWAYAT_HARGA')`);
    if (objects.length !== 8 || objects.some(o => o.status !== 'VALID')) {
      throw new Error('Objek database belum lengkap atau belum VALID');
    }
    console.log('Koneksi Oracle dan objek database berhasil diperiksa');
    const server = app.listen(port, '127.0.0.1', () => {
      console.log('Server API berjalan di localhost');
    });
    server.on('error', async error => {
      console.error('Server gagal:', error.code || error.name);
      await db.close();
      process.exit(1);
    });
    const stop = () => server.close(async () => {
      await db.close();
      process.exit(0);
    });
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
  } catch (error) {
    console.error('Startup gagal:', error.code || error.message);
    try { await db.close(); } catch (_) {}
    process.exit(1);
  }
}

startServer();