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
