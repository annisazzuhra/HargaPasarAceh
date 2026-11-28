
-- =========================================
-- HARGAPASAR ACEH
-- Database: Oracle Database XE
-- File: transaction.sql
-- Jalankan dengan mode Manual commit
-- =========================================


-- 1. KONDISI AWAL DATABASE
SELECT 'LAPORAN_HARGA' AS tabel, COUNT(*) AS jumlah
FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;


-- 2. SKENARIO ROLLBACK
DECLARE
    v_id_pengguna NUMBER;
    v_id_laporan NUMBER;
BEGIN
    SELECT id_pengguna
    INTO v_id_pengguna
    FROM pengguna
    WHERE email = 'simulasi1@example.invalid';

    -- Harga naik dan menghasilkan peringatan
    sp_lapor_harga(
        v_id_pengguna,
        1,
        1,
        17500,
        v_id_laporan,
        TIMESTAMP '2026-11-28 12:45:00'
    );

    -- Harga janggal dan menghasilkan log anomali
    sp_lapor_harga(
        v_id_pengguna,
        1,
        1,
        45000,
        v_id_laporan,
        TIMESTAMP '2026-11-28 12:45:00'
    );
END;
/


-- 3. KONDISI SEBELUM ROLLBACK
SELECT 'LAPORAN_HARGA' AS tabel, COUNT(*) AS jumlah
FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;


-- 4. MEMBATALKAN TRANSAKSI
ROLLBACK;

-- 5. KONDISI SESUDAH ROLLBACK
SELECT 'LAPORAN_HARGA' AS tabel, COUNT(*) AS jumlah
FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;

-- 6. SKENARIO COMMIT
DECLARE
    v_id_pengguna NUMBER;
    v_id_laporan NUMBER;
BEGIN
    SELECT id_pengguna
    INTO v_id_pengguna
    FROM pengguna
    WHERE email = 'simulasi1@example.invalid';

    sp_lapor_harga(
        v_id_pengguna,
        1,
        1,
        17500,
        v_id_laporan,
        TIMESTAMP '2026-11-28 12:45:01'
    );
END;
/


-- 7. KONDISI SEBELUM COMMIT
SELECT 'LAPORAN_HARGA' AS tabel, COUNT(*) AS jumlah
FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;


-- 8. MENYIMPAN TRANSAKSI
COMMIT;


-- 9. PENGUJIAN SETELAH COMMIT
ROLLBACK;


-- 10. MEMERIKSA DATA SETELAH COMMIT
SELECT 'LAPORAN_HARGA' AS tabel, COUNT(*) AS jumlah
FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;


-- 11. MEMBERSIHKAN PERINGATAN PENGUJIAN
DELETE FROM peringatan_harga
WHERE id_laporan IN (
    SELECT id_laporan
    FROM laporan_harga
    WHERE tanggal_laporan =
        TIMESTAMP '2026-11-28 12:45:01'
      AND harga = 17500
      AND id_pasar = 1
      AND id_komoditas = 1
      AND id_pengguna = (
          SELECT id_pengguna
          FROM pengguna
          WHERE email = 'simulasi1@example.invalid'
      )
);


-- 12. MEMBERSIHKAN LAPORAN PENGUJIAN
DELETE FROM laporan_harga
WHERE tanggal_laporan =
    TIMESTAMP '2026-11-28 12:45:01'
  AND harga = 17500
  AND id_pasar = 1
  AND id_komoditas = 1
  AND id_pengguna = (
      SELECT id_pengguna
      FROM pengguna
      WHERE email = 'simulasi1@example.invalid'
  );


-- 13. MEMERIKSA HASIL PEMBERSIHAN
SELECT 'LAPORAN_HARGA' AS tabel, COUNT(*) AS jumlah
FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;


-- 14. MENYIMPAN PEMBERSIHAN DATA
COMMIT;
