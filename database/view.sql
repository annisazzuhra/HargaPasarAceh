-- 1. VIEW HARGA TERBARU
CREATE OR REPLACE VIEW vw_harga_terbaru AS
SELECT
    id_laporan,
    id_pasar,
    nama_pasar,
    id_komoditas,
    nama_komoditas,
    satuan,
    harga,
    tanggal_laporan
FROM (
    SELECT
        l.id_laporan,
        p.id_pasar,
        p.nama_pasar,
        k.id_komoditas,
        k.nama_komoditas,
        k.satuan,
        l.harga,
        l.tanggal_laporan,
        ROW_NUMBER() OVER (
            PARTITION BY
                l.id_pasar,
                l.id_komoditas
            ORDER BY
                l.tanggal_laporan DESC,
                l.id_laporan DESC
        ) AS nomor
    FROM laporan_harga l
    JOIN pasar p
        ON l.id_pasar = p.id_pasar
    JOIN komoditas k
        ON l.id_komoditas = k.id_komoditas
    WHERE l.status = 'terverifikasi'
)
WHERE nomor = 1;

-- 2. VIEW RATA-RATA HARGA 7 HARI TERAKHIR
CREATE OR REPLACE VIEW vw_rata_rata_harga AS
SELECT
    p.id_pasar,
    p.nama_pasar,
    k.id_komoditas,
    k.nama_komoditas,
    k.satuan,
    ROUND(AVG(l.harga), 2) AS rata_rata_harga,
    MIN(l.harga) AS harga_terendah,
    MAX(l.harga) AS harga_tertinggi,
    COUNT(*) AS jumlah_laporan
FROM laporan_harga l
JOIN pasar p
    ON l.id_pasar = p.id_pasar
JOIN komoditas k
    ON l.id_komoditas = k.id_komoditas
WHERE l.status = 'terverifikasi'
  AND l.tanggal_laporan >=
      LOCALTIMESTAMP - INTERVAL '7' DAY
  AND l.tanggal_laporan <= LOCALTIMESTAMP
GROUP BY
    p.id_pasar,
    p.nama_pasar,
    k.id_komoditas,
    k.nama_komoditas,
    k.satuan;


-- 3. VIEW RIWAYAT HARGA HARIAN
CREATE OR REPLACE VIEW vw_riwayat_harga AS
SELECT
    p.id_pasar,
    p.nama_pasar,
    k.id_komoditas,
    k.nama_komoditas,
    k.satuan,
    TRUNC(CAST(l.tanggal_laporan AS DATE))
        AS tanggal,
    ROUND(AVG(l.harga), 2) AS rata_rata_harga,
    MIN(l.harga) AS harga_terendah,
    MAX(l.harga) AS harga_tertinggi,
    COUNT(*) AS jumlah_laporan
FROM laporan_harga l
JOIN pasar p
    ON l.id_pasar = p.id_pasar
JOIN komoditas k
    ON l.id_komoditas = k.id_komoditas
WHERE l.status = 'terverifikasi'
GROUP BY
    p.id_pasar,
    p.nama_pasar,
    k.id_komoditas,
    k.nama_komoditas,
    k.satuan,
    TRUNC(CAST(l.tanggal_laporan AS DATE));
