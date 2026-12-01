// =================================
// HARGAPASAR ACEH - DATA HARGA
// =================================

// Sel komoditas: ikon + nama (+ satuan)
function selKomoditas(item) {
    const ikon = ikonKomoditas(item.nama_komoditas);

    return `
        <div class="komoditas-cell">
            <span class="k-ico ${ikon.tone}">${ikon.emoji}</span>
            <div>
                ${escapeHtml(item.nama_komoditas)}
                ${item.satuan ? `<small>per ${escapeHtml(item.satuan)}</small>` : ''}
            </div>
        </div>
    `;
}

function pesanKosong(emoji, judul, teks) {
    return `
        <div class="empty-state">
            <div class="big">${emoji}</div>
            <h3>${judul}</h3>
            <p>${teks}</p>
        </div>
    `;
}


// =================================
// DASHBOARD
// =================================
async function muatDashboard() {
    const tabel = document.getElementById('hargaTable');

    if (!tabel) return;

    // Sapaan pengguna
    const pengguna = getPengguna();
    const sapaan = document.getElementById('sapaan');

    if (sapaan && pengguna && pengguna.nama) {
        sapaan.textContent =
            `Halo, ${pengguna.nama.split(' ')[0]}! 👋`;
    }

    const cari = document.getElementById('cariHarga');
    const filter = document.getElementById('filterDashboard');

    try {
        const [pasar, komoditas, harga] = await Promise.all([
            apiRequest('/pasar'),
            apiRequest('/komoditas'),
            apiRequest('/terbaru')
        ]);

        const isi = (id, nilai) => {
            const el = document.getElementById(id);
            el.textContent = nilai;
            el.classList.remove('skeleton');
        };

        isi('totalPasar', pasar.length);
        isi('totalKomoditas', komoditas.length);
        isi('totalHarga', harga.length);

        komoditas.forEach(item => {
            filter.innerHTML += `
                <option value="${escapeHtml(item.nama_komoditas)}">
                    ${escapeHtml(item.nama_komoditas)}
                </option>
            `;
        });

        function tampilkan() {
            const kata = cari.value.trim().toLowerCase();
            const pilihan = filter.value;

            const data = harga.filter(item =>
                (!pilihan || item.nama_komoditas === pilihan) &&
                (!kata ||
                    item.nama_komoditas.toLowerCase().includes(kata) ||
                    item.nama_pasar.toLowerCase().includes(kata))
            );

            if (data.length === 0) {
                tabel.innerHTML = `
                    <tr><td colspan="5">
                        ${pesanKosong(
                            '🔍',
                            'Data tidak ditemukan',
                            'Coba kata kunci atau komoditas lain.'
                        )}
                    </td></tr>
                `;
                return;
            }

            tabel.innerHTML = data.map(item => `
                <tr>
                    <td>${selKomoditas(item)}</td>
                    <td>📍 ${escapeHtml(item.nama_pasar)}</td>
                    <td class="harga-cell">${formatRupiah(item.harga)}</td>
                    <td>${formatTanggal(item.tanggal_laporan)}</td>
                    <td>
                        <span class="status ${escapeHtml(item.status)}">
                            ${escapeHtml(item.status)}
                        </span>
                    </td>
                </tr>
            `).join('');
        }

        cari.addEventListener('input', tampilkan);
        filter.addEventListener('change', tampilkan);

        if (harga.length === 0) {
            tabel.innerHTML = `
                <tr><td colspan="5">
                    ${pesanKosong(
                        '🧺',
                        'Belum ada data harga',
                        'Jadilah yang pertama melaporkan harga di pasar.'
                    )}
                </td></tr>
            `;
            return;
        }

        tampilkan();

    } catch (error) {
        tabel.innerHTML = `
            <tr><td colspan="5">
                ${pesanKosong('⚠️', 'Data belum bisa dimuat', escapeHtml(error.message))}
            </td></tr>
        `;
    }
}


// =================================
// MEMUAT PILIHAN PASAR DAN KOMODITAS
// =================================
async function muatPilihanLaporan() {
    const selectPasar = document.getElementById('id_pasar');
    const selectKomoditas =
        document.getElementById('id_komoditas');

    if (!selectPasar || !selectKomoditas) return;

    try {
        const [pasar, komoditas] = await Promise.all([
            apiRequest('/pasar'),
            apiRequest('/komoditas')
        ]);

        selectPasar.innerHTML =
            '<option value="">Pilih Pasar</option>';

        selectKomoditas.innerHTML =
            '<option value="">Pilih Komoditas</option>';

        pasar.forEach(item => {
            selectPasar.innerHTML += `
                <option value="${item.id_pasar}">
                    ${escapeHtml(item.nama_pasar)}
                </option>
            `;
        });

        komoditas.forEach(item => {
            const ikon = ikonKomoditas(item.nama_komoditas);

            selectKomoditas.innerHTML += `
                <option value="${item.id_komoditas}">
                    ${ikon.emoji} ${escapeHtml(item.nama_komoditas)} (${escapeHtml(item.satuan)})
                </option>
            `;
        });

    } catch (error) {
        selectPasar.innerHTML =
            '<option value="">Gagal memuat pasar</option>';

        selectKomoditas.innerHTML =
            '<option value="">Gagal memuat komoditas</option>';
    }
}


// =================================
// MENGIRIM LAPORAN HARGA
// =================================
const laporanForm = document.getElementById('laporanForm');

if (laporanForm) {
    cekLogin();
    muatPilihanLaporan();

    laporanForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const pesan = document.getElementById('laporanMessage');
        const tombol = laporanForm.querySelector('button[type="submit"]');

        const id_pasar =
            document.getElementById('id_pasar').value;

        const id_komoditas =
            document.getElementById('id_komoditas').value;

        const harga =
            document.getElementById('harga').value;

        tombol.disabled = true;
        tombol.textContent = 'Mengirim...';

        try {
            await apiRequest('/laporan', {
                method: 'POST',
                body: JSON.stringify({
                    id_pasar,
                    id_komoditas,
                    harga
                })
            });

            pesan.textContent =
                'Terima kasih! Laporan harga berhasil dikirim 🎉';
            pesan.className = 'message success';

            laporanForm.reset();
            await muatRiwayatLaporan();

        } catch (error) {
            pesan.textContent = error.message;
            pesan.className = 'message error';

        } finally {
            tombol.disabled = false;
            tombol.textContent = 'Kirim Laporan';
        }
    });
}


// =================================
// PERBANDINGAN HARGA
// =================================
async function muatPerbandingan() {
    const tabel = document.getElementById('perbandinganTable');
    const filter = document.getElementById('filterPerbandingan');

    if (!tabel || !filter) return;

    try {
        const [harga, komoditas] = await Promise.all([
            apiRequest('/terbaru'),
            apiRequest('/komoditas')
        ]);

        komoditas.forEach(item => {
            filter.innerHTML += `
                <option value="${escapeHtml(item.nama_komoditas)}">
                    ${ikonKomoditas(item.nama_komoditas).emoji}
                    ${escapeHtml(item.nama_komoditas)}
                </option>
            `;
        });

        // Harga termurah dan termahal untuk tiap komoditas
        const batas = {};

        harga.forEach(item => {
            const nilai = Number(item.harga);
            const b = batas[item.nama_komoditas] ||
                (batas[item.nama_komoditas] =
                    { min: nilai, max: nilai, jumlah: 0 });

            b.min = Math.min(b.min, nilai);
            b.max = Math.max(b.max, nilai);
            b.jumlah++;
        });

        function tampilkanHarga() {
            const pilihan = filter.value;

            const data = harga
                .filter(item =>
                    !pilihan || item.nama_komoditas === pilihan
                )
                .sort((a, b) =>
                    a.nama_komoditas.localeCompare(b.nama_komoditas) ||
                    Number(a.harga) - Number(b.harga)
                );

            if (data.length === 0) {
                tabel.innerHTML = `
                    <tr><td colspan="5">
                        ${pesanKosong(
                            '🔍',
                            'Data tidak ditemukan',
                            'Belum ada laporan untuk komoditas ini.'
                        )}
                    </td></tr>
                `;
                return;
            }

            tabel.innerHTML = data.map(item => {
                const nilai = Number(item.harga);
                const b = batas[item.nama_komoditas];
                let label = '';

                if (b.jumlah > 1 && b.min !== b.max) {
                    if (nilai === b.min) {
                        label = '<span class="badge best">⭐ Termurah</span>';
                    } else if (nilai === b.max) {
                        label = '<span class="badge high">🔺 Termahal</span>';
                    }
                }

                return `
                    <tr>
                        <td>📍 ${escapeHtml(item.nama_pasar)}</td>
                        <td>${selKomoditas(item)}</td>
                        <td class="harga-cell">${formatRupiah(nilai)}</td>
                        <td>${label}</td>
                        <td>${formatTanggal(item.tanggal_laporan)}</td>
                    </tr>
                `;
            }).join('');
        }

        filter.addEventListener('change', tampilkanHarga);
        tampilkanHarga();

    } catch (error) {
        tabel.innerHTML = `
            <tr><td colspan="5">
                ${pesanKosong('⚠️', 'Data belum bisa dimuat', escapeHtml(error.message))}
            </td></tr>
        `;
    }
}


// MENJALANKAN FUNGSI SESUAI HALAMAN
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('hargaTable')) {
        muatDashboard();
    }

    if (document.getElementById('perbandinganTable')) {
        muatPerbandingan();
    }
});



// =================================
// RIWAYAT LAPORAN PENGGUNA
// =================================

async function muatRiwayatLaporan() {
    const tabel = document.getElementById('riwayatLaporanTable');

    if (!tabel || !getToken()) return;

    try {
        const data = await apiRequest('/laporan-saya');

        if (data.length === 0) {
            tabel.innerHTML = `
                <tr>
                    <td colspan="5">
                        Belum ada laporan harga.
                    </td>
                </tr>
            `;
            return;
        }

        tabel.innerHTML = data.map(item => `
            <tr>
                <td>${selKomoditas(item)}</td>
                <td>${escapeHtml(item.nama_pasar)}</td>
                <td class="harga-cell">
                    ${formatRupiah(item.harga)}
                </td>
                <td>${formatTanggal(item.tanggal_laporan)}</td>
                <td>
                    <span class="status ${escapeHtml(item.status)}">
                        ${escapeHtml(item.status)}
                    </span>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        tabel.innerHTML = `
            <tr>
                <td colspan="5">
                    ${escapeHtml(error.message)}
                </td>
            </tr>
        `;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    muatRiwayatLaporan();
});
