-- A. PENGUJIAN STRUKTUR DATABASE
-- TES 1: Memeriksa jumlah tabel
SELECT COUNT(*) AS jumlah_tabel
FROM user_tables;


-- TES 2: Memeriksa daftar tabel
SELECT table_name
FROM user_tables
ORDER BY table_name;


-- TES 3: Memeriksa jumlah primary key
SELECT COUNT(*) AS jumlah_primary_key
FROM user_constraints
WHERE constraint_type = 'P';


-- TES 4: Memeriksa jumlah foreign key
SELECT COUNT(*) AS jumlah_foreign_key
FROM user_constraints
WHERE constraint_type = 'R';


-- TES 5: Memeriksa jumlah check constraint
SELECT COUNT(*) AS jumlah_check_constraint
FROM user_constraints
WHERE constraint_type = 'C'
  AND constraint_name LIKE 'CK_%';

-- B. PENGUJIAN DATA AWAL
-- TES 6: Memeriksa jumlah data setiap tabel
SELECT 'PENGGUNA' AS tabel, COUNT(*) AS jumlah
FROM pengguna
UNION ALL
SELECT 'PASAR', COUNT(*) FROM pasar
UNION ALL
SELECT 'KOMODITAS', COUNT(*) FROM komoditas
UNION ALL
SELECT 'HARGA_ACUAN', COUNT(*) FROM harga_acuan
UNION ALL
SELECT 'LAPORAN_HARGA', COUNT(*) FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'LANGGANAN_KOMODITAS', COUNT(*)
FROM langganan_komoditas
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;


-- TES 7: Memeriksa data pasar
SELECT *
FROM pasar
ORDER BY id_pasar;


-- TES 8: Memeriksa data komoditas
SELECT *
FROM komoditas
ORDER BY id_komoditas;


-- TES 9: Memeriksa data harga acuan
SELECT
    p.nama_pasar,
    k.nama_komoditas,
    k.satuan,
    a.harga_referensi,
    a.tanggal_berlaku
FROM harga_acuan a
JOIN pasar p
    ON a.id_pasar = p.id_pasar
JOIN komoditas k
    ON a.id_komoditas = k.id_komoditas
ORDER BY p.nama_pasar, k.nama_komoditas;


-- TES 10: Memeriksa jumlah dan periode laporan
SELECT
    COUNT(*) AS jumlah_laporan,
    MIN(tanggal_laporan) AS tanggal_terawal,
    MAX(tanggal_laporan) AS tanggal_terakhir
FROM laporan_harga;


-- TES 11: Memeriksa distribusi harga simulasi
SELECT
    p.nama_pasar,
    k.nama_komoditas,
    MIN(l.harga) AS harga_terendah,
    ROUND(AVG(l.harga), 2) AS rata_rata_harga,
    MAX(l.harga) AS harga_tertinggi,
    COUNT(*) AS jumlah_laporan
FROM laporan_harga l
JOIN pasar p
    ON l.id_pasar = p.id_pasar
JOIN komoditas k
    ON l.id_komoditas = k.id_komoditas
GROUP BY
    p.nama_pasar,
    k.nama_komoditas
ORDER BY
    p.nama_pasar,
    k.nama_komoditas;


-- TES 12: Memeriksa langganan komoditas
SELECT
    u.nama,
    k.nama_komoditas,
    l.tanggal_langganan
FROM langganan_komoditas l
JOIN pengguna u
    ON l.id_pengguna = u.id_pengguna
JOIN komoditas k
    ON l.id_komoditas = k.id_komoditas
ORDER BY u.nama, k.nama_komoditas;

-- C. PENGUJIAN INDEX
-- TES 13: Memeriksa keberadaan dan status index
SELECT
    index_name,
    table_name,
    status
FROM user_indexes
WHERE index_name = 'IDX_LAPORAN_KOM_PASAR_TGL';


-- TES 14: Memeriksa susunan kolom index
SELECT
    index_name,
    column_name,
    column_position
FROM user_ind_columns
WHERE index_name = 'IDX_LAPORAN_KOM_PASAR_TGL'
ORDER BY column_position;

-- D. PENGUJIAN TRIGGER
-- TES 15: Memeriksa status trigger
SELECT trigger_name, status
FROM user_triggers
WHERE trigger_name = 'TRG_DETEKSI_ANOMALI';


-- TES 16: Memeriksa validitas trigger
SELECT object_name, object_type, status
FROM user_objects
WHERE object_type = 'TRIGGER';


-- TES 17: Memasukkan laporan harga wajar
INSERT INTO laporan_harga (
    id_pengguna,
    id_pasar,
    id_komoditas,
    harga,
    tanggal_laporan
)
SELECT
    u.id_pengguna,
    p.id_pasar,
    k.id_komoditas,
    15500,
    TIMESTAMP '2026-11-28 12:34:56'
FROM pengguna u
CROSS JOIN pasar p
CROSS JOIN komoditas k
WHERE u.email = 'simulasi1@example.invalid'
  AND p.nama_pasar = 'Pasar Peunayong'
  AND k.nama_komoditas = 'Beras';


-- TES 18: Memasukkan laporan harga janggal
INSERT INTO laporan_harga (
    id_pengguna,
    id_pasar,
    id_komoditas,
    harga,
    tanggal_laporan
)
SELECT
    u.id_pengguna,
    p.id_pasar,
    k.id_komoditas,
    45000,
    TIMESTAMP '2026-11-28 12:34:56'
FROM pengguna u
CROSS JOIN pasar p
CROSS JOIN komoditas k
WHERE u.email = 'simulasi1@example.invalid'
  AND p.nama_pasar = 'Pasar Peunayong'
  AND k.nama_komoditas = 'Beras';


-- TES 19: Memeriksa status kedua laporan
SELECT
    l.id_laporan,
    p.nama_pasar,
    k.nama_komoditas,
    l.harga,
    l.status
FROM laporan_harga l
JOIN pasar p
    ON l.id_pasar = p.id_pasar
JOIN komoditas k
    ON l.id_komoditas = k.id_komoditas
WHERE l.tanggal_laporan =
    TIMESTAMP '2026-11-28 12:34:56'
ORDER BY l.harga;


-- TES 20: Memeriksa log anomali
SELECT
    a.id_anomali,
    a.id_laporan,
    a.harga_dilaporkan,
    a.harga_pembanding,
    a.persentase_selisih,
    l.status
FROM log_anomali a
JOIN laporan_harga l
    ON a.id_laporan = l.id_laporan
WHERE l.tanggal_laporan =
    TIMESTAMP '2026-11-28 12:34:56';


-- TES 21: Membatalkan data pengujian trigger
ROLLBACK;

SELECT 'LAPORAN_HARGA' AS tabel, COUNT(*) AS jumlah
FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;

-- E. PENGUJIAN FUNCTION DAN PROCEDURE
-- TES 22: Memeriksa validitas function dan procedure
SELECT object_name, object_type, status
FROM user_objects
WHERE object_name IN (
    'FN_HARGA_PEMBANDING',
    'SP_BUAT_PERINGATAN',
    'SP_LAPOR_HARGA',
    'SP_VERIFIKASI_LAPORAN'
)
ORDER BY object_name;


-- TES 23: Menguji function pembanding harga
SELECT fn_harga_pembanding(
    1,
    1,
    TIMESTAMP '2026-11-28 12:34:56'
) AS harga_pembanding
FROM dual;


-- TES 24: Membuat akun admin simulasi
INSERT INTO pengguna (
    nama,
    email,
    password,
    peran
)
VALUES (
    'Admin Simulasi',
    'admin.simulasi@example.invalid',
    'AKUN_SIMULASI_TIDAK_AKTIF',
    'admin'
);


-- TES 25: Menguji procedure pelaporan harga
DECLARE
    v_id_pengguna NUMBER;
    v_id_laporan NUMBER;
BEGIN
    SELECT id_pengguna
    INTO v_id_pengguna
    FROM pengguna
    WHERE email = 'simulasi1@example.invalid';

    -- Harga wajar
    sp_lapor_harga(
        v_id_pengguna, 1, 1, 15500,
        v_id_laporan,
        TIMESTAMP '2026-11-28 12:34:56'
    );

    -- Harga naik dan menghasilkan peringatan
    sp_lapor_harga(
        v_id_pengguna, 1, 1, 17500,
        v_id_laporan,
        TIMESTAMP '2026-11-28 12:34:56'
    );

    -- Harga janggal terlalu tinggi
    sp_lapor_harga(
        v_id_pengguna, 1, 1, 45000,
        v_id_laporan,
        TIMESTAMP '2026-11-28 12:34:56'
    );

    -- Harga janggal terlalu rendah
    sp_lapor_harga(
        v_id_pengguna, 1, 1, 5000,
        v_id_laporan,
        TIMESTAMP '2026-11-28 12:34:56'
    );
END;
/


-- TES 26: Memeriksa laporan dan jumlah peringatan
SELECT
    l.id_laporan,
    k.nama_komoditas,
    l.harga,
    l.status,
    COUNT(ph.id_peringatan) AS jumlah_peringatan
FROM laporan_harga l
JOIN komoditas k
    ON l.id_komoditas = k.id_komoditas
LEFT JOIN peringatan_harga ph
    ON l.id_laporan = ph.id_laporan
WHERE l.tanggal_laporan =
    TIMESTAMP '2026-11-28 12:34:56'
GROUP BY
    l.id_laporan,
    k.nama_komoditas,
    l.harga,
    l.status
ORDER BY l.harga;


-- TES 27: Menguji verifikasi oleh admin
DECLARE
    v_id_admin NUMBER;
    v_id_laporan_tinggi NUMBER;
    v_id_laporan_rendah NUMBER;
BEGIN
    SELECT id_pengguna
    INTO v_id_admin
    FROM pengguna
    WHERE email = 'admin.simulasi@example.invalid';

    SELECT id_laporan
    INTO v_id_laporan_tinggi
    FROM laporan_harga
    WHERE harga = 45000
      AND tanggal_laporan =
          TIMESTAMP '2026-11-28 12:34:56';

    SELECT id_laporan
    INTO v_id_laporan_rendah
    FROM laporan_harga
    WHERE harga = 5000
      AND tanggal_laporan =
          TIMESTAMP '2026-11-28 12:34:56';

    sp_verifikasi_laporan(
        v_id_admin,
        v_id_laporan_tinggi,
        'terverifikasi'
    );

    sp_verifikasi_laporan(
        v_id_admin,
        v_id_laporan_rendah,
        'ditolak'
    );
END;
/

-- Memeriksa hasil verifikasi admin
SELECT
    l.id_laporan,
    k.nama_komoditas,
    l.harga,
    l.status,
    COUNT(ph.id_peringatan) AS jumlah_peringatan
FROM laporan_harga l
JOIN komoditas k
    ON l.id_komoditas = k.id_komoditas
LEFT JOIN peringatan_harga ph
    ON l.id_laporan = ph.id_laporan
WHERE l.tanggal_laporan =
    TIMESTAMP '2026-11-28 12:34:56'
GROUP BY
    l.id_laporan,
    k.nama_komoditas,
    l.harga,
    l.status
ORDER BY l.harga;


-- TES 28: Memeriksa isi peringatan harga
SELECT
    u.nama,
    k.nama_komoditas,
    ph.pesan,
    ph.status
FROM peringatan_harga ph
JOIN pengguna u
    ON ph.id_pengguna = u.id_pengguna
JOIN komoditas k
    ON ph.id_komoditas = k.id_komoditas
ORDER BY ph.id_peringatan;


-- TES 29: Membatalkan data pengujian procedure
ROLLBACK;

SELECT 'PENGGUNA' AS tabel, COUNT(*) AS jumlah
FROM pengguna
UNION ALL
SELECT 'LAPORAN_HARGA', COUNT(*) FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga;

-- F. PENGUJIAN VIEW
-- TES 30: Memeriksa validitas view
SELECT object_name, object_type, status
FROM user_objects
WHERE object_type = 'VIEW'
ORDER BY object_name;


-- TES 31: Memeriksa view harga terbaru
SELECT *
FROM vw_harga_terbaru
ORDER BY nama_pasar, nama_komoditas;


-- TES 32: Memeriksa rata-rata harga
SELECT *
FROM vw_rata_rata_harga
ORDER BY nama_pasar, nama_komoditas;


-- TES 33: Membandingkan harga beras antar pasar
SELECT
    nama_pasar,
    nama_komoditas,
    rata_rata_harga,
    harga_terendah,
    harga_tertinggi
FROM vw_rata_rata_harga
WHERE nama_komoditas = 'Beras'
ORDER BY rata_rata_harga;


-- TES 34: Memeriksa riwayat harga harian
SELECT
    tanggal,
    nama_pasar,
    nama_komoditas,
    rata_rata_harga,
    jumlah_laporan
FROM vw_riwayat_harga
WHERE nama_komoditas = 'Beras'
  AND nama_pasar = 'Pasar Peunayong'
ORDER BY tanggal;

-- G. PENGUJIAN KONDISI AKHIR DATABASE
-- TES 35: Memastikan jumlah laporan harga
SELECT COUNT(*) AS jumlah_laporan
FROM laporan_harga;


-- TES 36: Memeriksa konsistensi data akhir
SELECT 'PENGGUNA' AS tabel, COUNT(*) AS jumlah
FROM pengguna
UNION ALL
SELECT 'LAPORAN_HARGA', COUNT(*) FROM laporan_harga
UNION ALL
SELECT 'LOG_ANOMALI', COUNT(*) FROM log_anomali
UNION ALL
SELECT 'PERINGATAN_HARGA', COUNT(*)
FROM peringatan_harga
UNION ALL
SELECT 'LANGGANAN_KOMODITAS', COUNT(*)
FROM langganan_komoditas;


-- TES 37: Memastikan tidak ada objek invalid
SELECT object_name, object_type, status
FROM user_objects
WHERE status = 'INVALID';
