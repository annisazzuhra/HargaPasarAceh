
document.addEventListener('DOMContentLoaded', async () => {
    cekLogin();

    if (!getToken()) return;

    const pengguna = getPengguna();

    if (pengguna?.peran !== 'admin') {
        alert('Halaman ini hanya dapat diakses oleh admin.');
        window.location.replace('dashboard.html');
        return;
    }

    const tabel = document.getElementById('adminTable');
    const pesan = document.getElementById('adminMessage');

    async function muatLaporan() {
        try {
            const data = await apiRequest('/admin/laporan-menunggu');

            tabel.innerHTML = data.length
                ? data.map(item => `
                    <tr>
                        <td>${escapeHtml(item.nama)}</td>
                        <td>${escapeHtml(item.nama_komoditas)}</td>
                        <td>${escapeHtml(item.nama_pasar)}</td>
                        <td>${formatRupiah(item.harga)}</td>
                        <td>
                            ${item.harga_pembanding == null
                                ? '-'
                                : formatRupiah(item.harga_pembanding)}
                        </td>
                        <td>
                            <span class="status menunggu">
                                ${item.persentase_selisih == null
                                    ? '-'
                                    : Number(item.persentase_selisih)
                                        .toFixed(2) + '%'}
                            </span>
                        </td>
                        <td>${formatTanggal(item.tanggal_laporan)}</td>
                        <td>
                            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                                <button class="btn-primary"
                                    data-id="${Number(item.id_laporan)}"
                                    data-keputusan="terverifikasi">
                                    Setujui
                                </button>

                                <button class="btn-outline"
                                    style="color:#b42318; border-color:#b42318;"
                                    data-id="${Number(item.id_laporan)}"
                                    data-keputusan="ditolak">
                                    Tolak
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')
                : '<tr><td colspan="8">Tidak ada laporan menunggu verifikasi.</td></tr>';

        } catch (error) {
            pesan.textContent = error.message;
            pesan.className = 'message error';

            tabel.innerHTML =
                '<tr><td colspan="8">Gagal memuat laporan.</td></tr>';
        }
    }

    tabel.addEventListener('click', async event => {
        const tombol = event.target.closest('[data-keputusan]');

        if (!tombol) return;

        const id = tombol.dataset.id;
        const keputusan = tombol.dataset.keputusan;

        const konfirmasi = keputusan === 'terverifikasi'
            ? 'Setujui laporan harga ini?'
            : 'Tolak laporan harga ini?';

        if (!confirm(konfirmasi)) return;

        const semuaTombol = tabel.querySelectorAll('button');
        semuaTombol.forEach(btn => btn.disabled = true);

        try {
            await apiRequest(
                `/admin/laporan/${id}/verifikasi`,
                {
                    method: 'PATCH',
                    body: JSON.stringify({ keputusan })
                }
            );

            pesan.textContent = keputusan === 'terverifikasi'
                ? 'Laporan berhasil disetujui.'
                : 'Laporan berhasil ditolak.';

            pesan.className = 'message success';

            await muatLaporan();

        } catch (error) {
            pesan.textContent = error.message;
            pesan.className = 'message error';

        } finally {
            semuaTombol.forEach(btn => btn.disabled = false);
        }
    });

    await muatLaporan();
});
