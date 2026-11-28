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


-- 2. PROCEDURE PEMBUATAN PERINGATAN
CREATE OR REPLACE PROCEDURE sp_buat_peringatan (
    p_id_laporan IN NUMBER
)
IS
    v_laporan laporan_harga%ROWTYPE;
    v_pembanding NUMBER;
    v_kenaikan NUMBER;
    v_komoditas VARCHAR2(100);
    v_pasar VARCHAR2(100);
    v_pesan VARCHAR2(500);
BEGIN
    SELECT *
    INTO v_laporan
    FROM laporan_harga
    WHERE id_laporan = p_id_laporan;

    IF v_laporan.status <> 'terverifikasi' THEN
        RETURN;
    END IF;

    -- Gunakan pembanding awal jika laporan
    -- sebelumnya tercatat sebagai anomali
    SELECT MAX(harga_pembanding)
    INTO v_pembanding
    FROM log_anomali
    WHERE id_laporan = p_id_laporan;

    IF v_pembanding IS NULL THEN
        v_pembanding := fn_harga_pembanding(
            v_laporan.id_komoditas,
            v_laporan.id_pasar,
            v_laporan.tanggal_laporan
        );
    END IF;

    IF v_pembanding IS NULL
       OR v_pembanding <= 0 THEN
        RETURN;
    END IF;

    v_kenaikan :=
        (v_laporan.harga - v_pembanding)
        / v_pembanding * 100;

    IF v_kenaikan >= 10 THEN

        SELECT nama_komoditas
        INTO v_komoditas
        FROM komoditas
        WHERE id_komoditas =
              v_laporan.id_komoditas;

        SELECT nama_pasar
        INTO v_pasar
        FROM pasar
        WHERE id_pasar = v_laporan.id_pasar;

        v_pesan :=
            'Harga ' || v_komoditas ||
            ' di ' || v_pasar ||
            ' naik sebesar ' ||
            ROUND(v_kenaikan, 2) || '%.' ||
            ' Harga terbaru: Rp' ||
            v_laporan.harga;

        INSERT INTO peringatan_harga (
            id_pengguna,
            id_komoditas,
            id_laporan,
            pesan
        )
        SELECT
            l.id_pengguna,
            l.id_komoditas,
            p_id_laporan,
            v_pesan
        FROM langganan_komoditas l
        WHERE l.id_komoditas =
              v_laporan.id_komoditas
          AND NOT EXISTS (
              SELECT 1
              FROM peringatan_harga ph
              WHERE ph.id_pengguna =
                    l.id_pengguna
                AND ph.id_laporan =
                    p_id_laporan
          );

    END IF;
END sp_buat_peringatan;
/


-- 3. PROCEDURE PELAPORAN HARGA
CREATE OR REPLACE PROCEDURE sp_lapor_harga (
    p_id_pengguna IN NUMBER,
    p_id_pasar IN NUMBER,
    p_id_komoditas IN NUMBER,
    p_harga IN NUMBER,
    p_id_laporan OUT NUMBER,
    p_tanggal_laporan IN TIMESTAMP
        DEFAULT LOCALTIMESTAMP
)
IS
BEGIN
    IF p_harga IS NULL OR p_harga <= 0 THEN
        RAISE_APPLICATION_ERROR(
            -20001,
            'Harga harus lebih besar dari nol.'
        );
    END IF;

    IF p_tanggal_laporan IS NULL
       OR p_tanggal_laporan > LOCALTIMESTAMP THEN
        RAISE_APPLICATION_ERROR(
            -20002,
            'Tanggal laporan tidak valid.'
        );
    END IF;

    INSERT INTO laporan_harga (
        id_pengguna,
        id_pasar,
        id_komoditas,
        harga,
        tanggal_laporan
    )
    VALUES (
        p_id_pengguna,
        p_id_pasar,
        p_id_komoditas,
        p_harga,
        p_tanggal_laporan
    )
    RETURNING id_laporan INTO p_id_laporan;

    -- Trigger otomatis memeriksa kewajaran harga

    -- Membuat peringatan jika memenuhi syarat
    sp_buat_peringatan(p_id_laporan);

END sp_lapor_harga;
/

-- 4. PROCEDURE VERIFIKASI ADMIN
CREATE OR REPLACE PROCEDURE sp_verifikasi_laporan (
    p_id_admin IN NUMBER,
    p_id_laporan IN NUMBER,
    p_keputusan IN VARCHAR2
)
IS
    v_admin NUMBER;
    v_status VARCHAR2(20);
BEGIN
    -- Memastikan pengguna adalah admin
    SELECT COUNT(*)
    INTO v_admin
    FROM pengguna
    WHERE id_pengguna = p_id_admin
      AND peran = 'admin';

    IF v_admin = 0 THEN
        RAISE_APPLICATION_ERROR(
            -20003,
            'Hanya admin yang dapat memverifikasi.'
        );
    END IF;

    -- Memeriksa status dan mengunci laporan
    SELECT status
    INTO v_status
    FROM laporan_harga
    WHERE id_laporan = p_id_laporan
    FOR UPDATE;

    IF v_status <> 'menunggu' THEN
        RAISE_APPLICATION_ERROR(
            -20004,
            'Laporan sudah diproses.'
        );
    END IF;

    IF p_keputusan = 'terverifikasi' THEN

        UPDATE laporan_harga
        SET status = 'terverifikasi'
        WHERE id_laporan = p_id_laporan;

        sp_buat_peringatan(p_id_laporan);

    ELSIF p_keputusan = 'ditolak' THEN

        UPDATE laporan_harga
        SET status = 'ditolak'
        WHERE id_laporan = p_id_laporan;

    ELSE

        RAISE_APPLICATION_ERROR(
            -20005,
            'Keputusan verifikasi tidak valid.'
        );

    END IF;
END sp_verifikasi_laporan;
/

