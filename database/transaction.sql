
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
