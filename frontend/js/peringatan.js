
// =================================
// LANGGANAN DAN PERINGATAN HARGA
// =================================

document.addEventListener('DOMContentLoaded', async () => {
    cekLogin();
    if (!getToken()) return;

    const form = document.getElementById('langgananForm');
    const pilihan = document.getElementById('pilihanLangganan');
    const tabelLangganan = document.getElementById('langgananTable');
    const tabelPeringatan = document.getElementById('peringatanTable');
    const pesan = document.getElementById('langgananMessage');
    const pesanPeringatan = document.getElementById('peringatanMessage');

    function tampilPesan(elemen, teks, berhasil) {
        elemen.textContent = teks;
        elemen.className = berhasil
            ? 'message success'
            : 'message error';
    }

    // Memuat daftar langganan pengguna
    async function muatLangganan() {
        try {
            const [komoditas, langganan] = await Promise.all([
                apiRequest('/komoditas'),
                apiRequest('/langganan')
            ]);

            const sudahLangganan = new Set(
                langganan.map(item => Number(item.id_komoditas))
            );

            pilihan.innerHTML =
                '<option value="">Pilih Komoditas</option>' +
                komoditas.filter(item =>
                    !sudahLangganan.has(Number(item.id_komoditas))
                ).map(item => `
                    <option value="${Number(item.id_komoditas)}">
                        ${ikonKomoditas(item.nama_komoditas).emoji}
                        ${escapeHtml(item.nama_komoditas)}
                    </option>
                `).join('');

            tabelLangganan.innerHTML = langganan.length
                ? langganan.map(item => `
                    <tr>
                        <td>
                            ${ikonKomoditas(item.nama_komoditas).emoji}
                            ${escapeHtml(item.nama_komoditas)}
                        </td>
                        <td>
                            ${formatTanggal(item.tanggal_langganan)}
                        </td>
                        <td>
                            <button class="btn-outline"
                                data-hapus="${Number(item.id_langganan)}">
                                Berhenti
                            </button>
                        </td>
                    </tr>
                `).join('')
                : '<tr><td colspan="3">Belum ada langganan komoditas.</td></tr>';

        } catch (error) {
            tampilPesan(pesan, error.message, false);
            tabelLangganan.innerHTML =
                '<tr><td colspan="3">Gagal memuat langganan.</td></tr>';
        }
    }

    // Menambahkan langganan
    form.addEventListener('submit', async event => {
        event.preventDefault();

        if (!pilihan.value) return;

        const tombol = form.querySelector('button');
        tombol.disabled = true;

        try {
            await apiRequest('/langganan', {
                method: 'POST',
                body: JSON.stringify({
                    id_komoditas: Number(pilihan.value)
                })
            });

            tampilPesan(pesan, 'Langganan berhasil ditambahkan!', true);
            await muatLangganan();

        } catch (error) {
            tampilPesan(pesan, error.message, false);
        } finally {
            tombol.disabled = false;
        }
    });

    // Menghapus langganan
    tabelLangganan.addEventListener('click', async event => {
        const tombol = event.target.closest('[data-hapus]');
        if (!tombol) return;

        if (!confirm('Berhenti berlangganan komoditas ini?')) return;

        tombol.disabled = true;

        try {
            await apiRequest(`/langganan/${tombol.dataset.hapus}`, {
                method: 'DELETE'
            });

            tampilPesan(pesan, 'Langganan berhasil dihapus.', true);
            await muatLangganan();

        } catch (error) {
            tampilPesan(pesan, error.message, false);
        } finally {
            tombol.disabled = false;
        }
    });

    // Memuat notifikasi kenaikan harga
    async function muatPeringatan() {
        try {
            const data = await apiRequest('/peringatan');

            tabelPeringatan.innerHTML = data.length
                ? data.map(item => `
                    <tr>
                        <td>${escapeHtml(item.nama_komoditas)}</td>
                        <td>${escapeHtml(item.pesan)}</td>
                        <td>${formatTanggal(item.tanggal_peringatan)}</td>
                        <td>
                            <span class="status ${
                                item.status === 'dibaca'
                                    ? 'terverifikasi'
                                    : 'menunggu'
                            }">
                                ${item.status === 'dibaca'
                                    ? 'Dibaca'
                                    : 'Belum Dibaca'}
                            </span>
                        </td>
                        <td>
                            ${item.status === 'belum_dibaca' ? `
                                <button class="btn-outline"
                                    data-baca="${Number(item.id_peringatan)}">
                                    Tandai Dibaca
                                </button>
                            ` : '-'}
                        </td>
                    </tr>
                `).join('')
                : '<tr><td colspan="5">Belum ada peringatan harga.</td></tr>';

        } catch (error) {
            tampilPesan(pesanPeringatan, error.message, false);
            tabelPeringatan.innerHTML =
                '<tr><td colspan="5">Gagal memuat peringatan.</td></tr>';
        }
    }

    // Menandai notifikasi sudah dibaca
    tabelPeringatan.addEventListener('click', async event => {
        const tombol = event.target.closest('[data-baca]');
        if (!tombol) return;

        tombol.disabled = true;

        try {
            await apiRequest(
                `/peringatan/${tombol.dataset.baca}/baca`,
                { method: 'PATCH' }
            );

            tampilPesan(
                pesanPeringatan,
                'Peringatan berhasil ditandai dibaca.',
                true
            );

            await muatPeringatan();

        } catch (error) {
            tampilPesan(pesanPeringatan, error.message, false);
        } finally {
            tombol.disabled = false;
        }
    });

    await Promise.all([
        muatLangganan(),
        muatPeringatan()
    ]);
});
