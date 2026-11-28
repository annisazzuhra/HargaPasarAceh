-- 1. Memeriksa index sebelum optimisasi
SELECT index_name, column_name, column_position
FROM user_ind_columns
WHERE table_name = 'LAPORAN_HARGA'
ORDER BY index_name, column_position;


-- 2. Memperbarui statistik tabel
BEGIN
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname => 'HARGAPASAR',
        tabname => 'LAPORAN_HARGA',
        cascade => TRUE
    );
END;
/


-- 3. Memeriksa statistik tabel
SELECT table_name, num_rows, last_analyzed
FROM user_tables
WHERE table_name = 'LAPORAN_HARGA';


-- 4. Memeriksa ID pasar
SELECT id_pasar, nama_pasar
FROM pasar;


-- 5. Memeriksa ID komoditas
SELECT id_komoditas, nama_komoditas
FROM komoditas;


-- 6. EXPLAIN PLAN sebelum menggunakan index
EXPLAIN PLAN SET STATEMENT_ID = 'HP_BEFORE' FOR
SELECT id_laporan, harga, tanggal_laporan
FROM laporan_harga
WHERE id_komoditas = 1
AND id_pasar = 1
AND tanggal_laporan >= TIMESTAMP '2026-11-27 00:00:00'
AND tanggal_laporan < TIMESTAMP '2026-11-28 00:00:00';


-- 7. Menampilkan hasil EXPLAIN PLAN sebelum index
SELECT *
FROM TABLE(
    DBMS_XPLAN.DISPLAY(
        'PLAN_TABLE',
        'HP_BEFORE',
        'TYPICAL'
    )
);


-- 8. Membuat composite index
CREATE INDEX idx_laporan_kom_pasar_tgl
ON laporan_harga (
    id_komoditas,
    id_pasar,
    tanggal_laporan
);


-- 9. Memperbarui statistik setelah pembuatan index
BEGIN
    DBMS_STATS.GATHER_TABLE_STATS(
        ownname => 'HARGAPASAR',
        tabname => 'LAPORAN_HARGA',
        cascade => TRUE
    );
END;
/


-- 10. EXPLAIN PLAN sesudah menggunakan index
EXPLAIN PLAN SET STATEMENT_ID = 'HP_AFTER' FOR
SELECT id_laporan, harga, tanggal_laporan
FROM laporan_harga
WHERE id_komoditas = 1
AND id_pasar = 1
AND tanggal_laporan >= TIMESTAMP '2026-11-27 00:00:00'
AND tanggal_laporan < TIMESTAMP '2026-11-28 00:00:00';


-- 11. Menampilkan hasil EXPLAIN PLAN sesudah index
SELECT *
FROM TABLE(
    DBMS_XPLAN.DISPLAY(
        'PLAN_TABLE',
        'HP_AFTER',
        'TYPICAL'
    )
);
