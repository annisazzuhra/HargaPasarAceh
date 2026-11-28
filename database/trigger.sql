
-- =========================================
-- HARGAPASAR ACEH
-- Database: Oracle Database XE
-- File: trigger.sql
-- =========================================

CREATE OR REPLACE TRIGGER trg_deteksi_anomali
FOR INSERT ON laporan_harga
COMPOUND TRIGGER

    TYPE t_daftar_id IS TABLE OF NUMBER
        INDEX BY PLS_INTEGER;

    daftar_id t_daftar_id;
    jumlah_data PLS_INTEGER := 0;

    BEFORE EACH ROW IS
    BEGIN
        :NEW.status := 'menunggu';
    END BEFORE EACH ROW;

    AFTER EACH ROW IS
    BEGIN
        jumlah_data := jumlah_data + 1;
        daftar_id(jumlah_data) := :NEW.id_laporan;
    END AFTER EACH ROW;

    AFTER STATEMENT IS
        v_laporan laporan_harga%ROWTYPE;
        v_pembanding NUMBER;
        v_selisih NUMBER;
    BEGIN
        FOR i IN 1 .. jumlah_data LOOP

            SELECT *
            INTO v_laporan
            FROM laporan_harga
            WHERE id_laporan = daftar_id(i);

            -- Menghitung rata-rata 7 hari sebelumnya
            SELECT AVG(harga)
            INTO v_pembanding
            FROM laporan_harga
            WHERE id_komoditas = v_laporan.id_komoditas
              AND id_pasar = v_laporan.id_pasar
              AND status = 'terverifikasi'
              AND tanggal_laporan >=
                  v_laporan.tanggal_laporan
                  - INTERVAL '7' DAY
              AND tanggal_laporan <
                  v_laporan.tanggal_laporan;

            -- Menggunakan harga acuan jika belum ada riwayat
            IF v_pembanding IS NULL THEN
                SELECT MAX(harga_referensi)
                    KEEP (
                        DENSE_RANK LAST
                        ORDER BY tanggal_berlaku
                    )
                INTO v_pembanding
                FROM harga_acuan
                WHERE id_komoditas = v_laporan.id_komoditas
                  AND id_pasar = v_laporan.id_pasar
                  AND tanggal_berlaku <=
                      TRUNC(CAST(
                          v_laporan.tanggal_laporan AS DATE
                      ));
            END IF;

            -- Pemeriksaan kewajaran harga
            IF v_pembanding IS NOT NULL
               AND v_pembanding > 0 THEN

                v_selisih :=
                    ABS(v_laporan.harga - v_pembanding)
                    / v_pembanding * 100;

                IF v_selisih > 20 THEN

                    -- Mencatat harga janggal
                    INSERT INTO log_anomali (
                        id_laporan,
                        harga_dilaporkan,
                        harga_pembanding,
                        persentase_selisih
                    )
                    VALUES (
                        v_laporan.id_laporan,
                        v_laporan.harga,
                        v_pembanding,
                        ROUND(v_selisih, 2)
                    );

                ELSE

                    -- Harga wajar langsung terverifikasi
                    UPDATE laporan_harga
                    SET status = 'terverifikasi'
                    WHERE id_laporan =
                          v_laporan.id_laporan;

                END IF;
            END IF;

        END LOOP;
    END AFTER STATEMENT;

END trg_deteksi_anomali;
/
