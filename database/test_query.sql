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


-- =========================================
-- B. PENGUJIAN DATA AWAL
-- =========================================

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


-- =========================================
-- C. PENGUJIAN INDEX
-- =========================================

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
