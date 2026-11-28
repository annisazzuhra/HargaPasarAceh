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