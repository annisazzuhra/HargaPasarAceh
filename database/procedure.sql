-- =========================================
-- HARGAPASAR ACEH
-- Database: Oracle Database XE
-- File: procedure.sql
-- =========================================


-- 1. FUNCTION PEMBANDING HARGA
CREATE OR REPLACE FUNCTION fn_harga_pembanding (
    p_id_komoditas IN NUMBER,
    p_id_pasar IN NUMBER,
    p_tanggal IN TIMESTAMP
)
RETURN NUMBER
IS
    v_pembanding NUMBER;
BEGIN
    SELECT AVG(harga)
    INTO v_pembanding
    FROM laporan_harga
    WHERE id_komoditas = p_id_komoditas
      AND id_pasar = p_id_pasar
      AND status = 'terverifikasi'
      AND tanggal_laporan >=
          p_tanggal - INTERVAL '7' DAY
      AND tanggal_laporan < p_tanggal;

    IF v_pembanding IS NULL THEN
        SELECT MAX(harga_referensi)
            KEEP (
                DENSE_RANK LAST
                ORDER BY tanggal_berlaku
            )
        INTO v_pembanding
        FROM harga_acuan
        WHERE id_komoditas = p_id_komoditas
          AND id_pasar = p_id_pasar
          AND tanggal_berlaku <=
              TRUNC(CAST(p_tanggal AS DATE));
    END IF;

    RETURN v_pembanding;
END fn_harga_pembanding;
/