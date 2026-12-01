// =================================
// HARGAPASAR ACEH - GRAFIK
// =================================

const WARNA_GRAFIK = [
    '#1b6b4f', '#3fa57a', '#f5b942', '#e2483d',
    '#a83d77', '#e08a3c', '#5b9bd5', '#8a5a2b'
];

document.addEventListener('DOMContentLoaded', async () => {
    const canvas = document.getElementById('hargaChart');
    const filter = document.getElementById('filterKomoditas');
    const pesan = document.getElementById('grafikMessage');

    if (!canvas || !filter) return;

    if (typeof Chart === 'undefined') {
        pesan.textContent =
            'Library grafik gagal dimuat. Periksa koneksi internet Anda.';
        pesan.className = 'message error';
        return;
    }

    Chart.defaults.font.family =
        '"Plus Jakarta Sans", "Segoe UI", Arial, sans-serif';
    Chart.defaults.color = '#66756e';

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

        let chart;

        function tampilkanGrafik() {
            const pilihan = filter.value;
            let labels;
            let values;
            let warna;
            let judul;

            if (pilihan) {
                // Satu komoditas: bandingkan antar pasar
                const data = harga
                    .filter(item => item.nama_komoditas === pilihan)
                    .sort((a, b) => Number(a.harga) - Number(b.harga));

                labels = data.map(item => item.nama_pasar);
                values = data.map(item => Number(item.harga));

                const min = Math.min(...values);
                const max = Math.max(...values);

                warna = values.map(v =>
                    v === min && min !== max ? '#1b6b4f'
                    : v === max && min !== max ? '#e2483d'
                    : '#7fc4a3'
                );

                judul = `Harga ${pilihan} per pasar (Rp)`;

                pesan.textContent = data.length
                    ? 'Hijau tua = termurah, merah = termahal.'
                    : 'Tidak ada data harga untuk komoditas ini.';

            } else {
                // Semua komoditas: rata-rata harga tiap komoditas
                const kelompok = {};

                harga.forEach(item => {
                    (kelompok[item.nama_komoditas] ||= [])
                        .push(Number(item.harga));
                });

                labels = Object.keys(kelompok);
                values = labels.map(nama => {
                    const daftar = kelompok[nama];
                    return Math.round(
                        daftar.reduce((a, b) => a + b, 0) / daftar.length
                    );
                });

                warna = labels.map((_, i) =>
                    WARNA_GRAFIK[i % WARNA_GRAFIK.length]
                );

                judul = 'Rata-rata harga terbaru per komoditas (Rp)';

                pesan.textContent = labels.length
                    ? 'Pilih satu komoditas untuk melihat perbandingan antar pasar.'
                    : 'Belum ada data harga.';
            }

            if (chart) {
                chart.destroy();
            }

            chart = new Chart(canvas, {
                type: 'bar',

                data: {
                    labels,
                    datasets: [{
                        label: judul,
                        data: values,
                        backgroundColor: warna,
                        borderRadius: 10,
                        borderSkipped: false,
                        maxBarThickness: 64
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false,

                    plugins: {
                        legend: { display: false },
                        title: {
                            display: true,
                            text: judul,
                            color: '#1d2b26',
                            font: { size: 15, weight: '700' },
                            padding: { bottom: 18 }
                        },
                        tooltip: {
                            backgroundColor: '#0f4a36',
                            padding: 12,
                            cornerRadius: 10,
                            callbacks: {
                                label: ctx =>
                                    ' ' + formatRupiah(ctx.parsed.y)
                            }
                        }
                    },

                    scales: {
                        x: { grid: { display: false } },
                        y: {
                            beginAtZero: true,
                            grid: { color: '#eee7d6' },
                            border: { display: false },
                            ticks: {
                                callback: value =>
                                    'Rp ' + value.toLocaleString('id-ID')
                            }
                        }
                    }
                }
            });
        }

        filter.addEventListener('change', tampilkanGrafik);
        tampilkanGrafik();

    } catch (error) {
        pesan.textContent = error.message;
        pesan.className = 'message error';
    }
});


// =================================
// GRAFIK RIWAYAT HARGA HARIAN
// =================================

document.addEventListener('DOMContentLoaded', async () => {
    const pasar = document.getElementById('riwayatPasar');
    const komoditas = document.getElementById('riwayatKomoditas');
    const canvas = document.getElementById('riwayatChart');
    const pesan = document.getElementById('riwayatMessage');

    if (!pasar || !komoditas || !canvas || !pesan) return;

    if (typeof Chart === 'undefined') {
        pesan.textContent = 'Library grafik gagal dimuat.';
        return;
    }

    let grafik;
    let nomorRequest = 0;

    try {
        const [daftarPasar, daftarKomoditas] = await Promise.all([
            apiRequest('/pasar'),
            apiRequest('/komoditas')
        ]);

        pasar.innerHTML = daftarPasar.map(item => `
            <option value="${item.id_pasar}">
                ${escapeHtml(item.nama_pasar)}
            </option>
        `).join('');

        komoditas.innerHTML = daftarKomoditas.map(item => `
            <option value="${item.id_komoditas}">
                ${escapeHtml(item.nama_komoditas)}
            </option>
        `).join('');

        pasar.value = '1';
        komoditas.value = '1';

        async function tampilkanRiwayat() {
            const request = ++nomorRequest;
            pesan.textContent = 'Memuat riwayat harga...';

            try {
                const data = await apiRequest(
                    `/riwayat?id_pasar=${pasar.value}&id_komoditas=${komoditas.value}`
                );

                if (request !== nomorRequest) return;

                data.sort((a, b) =>
                    new Date(a.tanggal) - new Date(b.tanggal)
                );

                if (grafik) {
                    grafik.destroy();
                    grafik = null;
                }

                if (!data.length) {
                    pesan.textContent = 'Belum ada riwayat harga.';
                    return;
                }

                grafik = new Chart(canvas, {
                    type: 'line',
                    data: {
                        labels: data.map(item =>
                            formatTanggal(item.tanggal)
                        ),
                        datasets: [{
                            label: 'Rata-rata Harga Harian',
                            data: data.map(item =>
                                Number(item.rata_rata_harga)
                            ),
                            borderColor: '#1b6b4f',
                            backgroundColor: 'rgba(27,107,79,0.12)',
                            borderWidth: 3,
                            pointRadius: 3,
                            tension: 0.3,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                display: true
                            },
                            tooltip: {
                                callbacks: {
                                    label: ctx =>
                                        formatRupiah(ctx.parsed.y)
                                }
                            }
                        },
                        scales: {
                            x: {
                                ticks: {
                                    maxTicksLimit: 8
                                }
                            },
                            y: {
                                ticks: {
                                    callback: value =>
                                        formatRupiah(value)
                                }
                            }
                        }
                    }
                });

                pesan.textContent =
                    `${data.length} hari data harga tersedia.`;

            } catch (error) {
                if (request !== nomorRequest) return;

                if (grafik) {
                    grafik.destroy();
                    grafik = null;
                }

                pesan.textContent = error.message;
            }
        }

        pasar.addEventListener('change', tampilkanRiwayat);
        komoditas.addEventListener('change', tampilkanRiwayat);

        await tampilkanRiwayat();

    } catch (error) {
        pesan.textContent = error.message;
    }
});

