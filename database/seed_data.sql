-- 1. DATA PENGGUNA SIMULASI
INSERT INTO pengguna (
    nama, email, password, peran, tanggal_daftar
)
SELECT
    'Pengguna Simulasi ' || LEVEL,
    'simulasi' || LEVEL || '@example.invalid',
    'AKUN_SIMULASI_TIDAK_AKTIF',
    'pengguna',
    TIMESTAMP '2026-10-01 08:00:00'
FROM dual
CONNECT BY LEVEL <= 10;


-- 2. DATA PASAR
INSERT INTO pasar (nama_pasar, kecamatan)
VALUES ('Pasar Peunayong', 'Kuta Alam');

INSERT INTO pasar (nama_pasar, kecamatan)
VALUES ('Pasar Ulee Kareng', 'Ulee Kareng');


-- 3. DATA KOMODITAS
INSERT INTO komoditas (nama_komoditas, satuan, kategori)
VALUES ('Beras', 'kg', 'Sembako');

INSERT INTO komoditas (nama_komoditas, satuan, kategori)
VALUES ('Gula Pasir', 'kg', 'Sembako');

INSERT INTO komoditas (nama_komoditas, satuan, kategori)
VALUES ('Minyak Goreng', 'liter', 'Sembako');

INSERT INTO komoditas (nama_komoditas, satuan, kategori)
VALUES ('Telur Ayam', 'kg', 'Protein');

INSERT INTO komoditas (nama_komoditas, satuan, kategori)
VALUES ('Daging Ayam', 'kg', 'Protein');

INSERT INTO komoditas (nama_komoditas, satuan, kategori)
VALUES ('Cabai Merah', 'kg', 'Bumbu Dapur');

INSERT INTO komoditas (nama_komoditas, satuan, kategori)
VALUES ('Bawang Merah', 'kg', 'Bumbu Dapur');

INSERT INTO komoditas (nama_komoditas, satuan, kategori)
VALUES ('Bawang Putih', 'kg', 'Bumbu Dapur');


-- 4. DATA HARGA ACUAN
INSERT INTO harga_acuan (
    id_komoditas,
    id_pasar,
    harga_referensi,
    tanggal_berlaku,
    sumber_data
)
SELECT
    k.id_komoditas,
    p.id_pasar,
    CASE
        WHEN p.nama_pasar = 'Pasar Peunayong'
        THEN h.harga_peunayong
        ELSE h.harga_ulee_kareng
    END,
    DATE '2026-11-27',
    'Pangan Indonesia (PIHPS BI) - https://panganindonesia.com/harga/kota/banda-aceh/'
FROM komoditas k
JOIN (
    SELECT 'Beras' AS nama, 15500 AS harga_peunayong,
           16200 AS harga_ulee_kareng FROM dual
    UNION ALL
    SELECT 'Gula Pasir', 19500, 20750 FROM dual
    UNION ALL
    SELECT 'Minyak Goreng', 23150, 24000 FROM dual
    UNION ALL
    SELECT 'Telur Ayam', 28900, 27750 FROM dual
    UNION ALL
    SELECT 'Daging Ayam', 45000, 30000 FROM dual
    UNION ALL
    SELECT 'Cabai Merah', 70000, 70000 FROM dual
    UNION ALL
    SELECT 'Bawang Merah', 27500, 35000 FROM dual
    UNION ALL
    SELECT 'Bawang Putih', 34000, 36500 FROM dual
) h ON k.nama_komoditas = h.nama
CROSS JOIN pasar p
WHERE p.nama_pasar IN (
    'Pasar Peunayong',
    'Pasar Ulee Kareng'
);
