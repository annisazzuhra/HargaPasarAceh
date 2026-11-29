// =================================
// HARGAPASAR ACEH - HALAMAN DEPAN
// =================================

// Cadangan bila server belum berjalan (harga acuan awal)
const KOMODITAS_CONTOH = [
    { nama: 'Beras',         satuan: 'kg',    kategori: 'Bahan Pokok', harga: 15000 },
    { nama: 'Gula Pasir',    satuan: 'kg',    kategori: 'Bahan Pokok', harga: 18000 },
    { nama: 'Minyak Goreng', satuan: 'liter', kategori: 'Bahan Pokok', harga: 17000 },
    { nama: 'Telur Ayam',    satuan: 'kg',    kategori: 'Protein',     harga: 28000 },
    { nama: 'Daging Ayam',   satuan: 'kg',    kategori: 'Protein',     harga: 38000 },
    { nama: 'Cabai Merah',   satuan: 'kg',    kategori: 'Sayuran',     harga: 45000 },
    { nama: 'Bawang Merah',  satuan: 'kg',    kategori: 'Sayuran',     harga: 35000 },
    { nama: 'Bawang Putih',  satuan: 'kg',    kategori: 'Sayuran',     harga: 40000 }
];

function renderTiles(daftar) {
    const grid = document.getElementById('commodityGrid');

    if (!grid) return;

    grid.innerHTML = daftar.map(item => {
        const ikon = ikonKomoditas(item.nama);

        return `
            <article class="commodity-tile reveal">
                <div class="emoji ${ikon.tone}">${ikon.emoji}</div>
                <h3>${escapeHtml(item.nama)}</h3>
                <div class="cat">${escapeHtml(item.kategori)}</div>
                <div class="price">
                    ${formatRupiah(item.harga)}
                    <small>/ ${escapeHtml(item.satuan)}</small>
                </div>
            </article>
        `;
    }).join('');

    aktifkanReveal();
}

function renderTicker(daftar) {
    const track = document.getElementById('tickerTrack');

    if (!track) return;

    const item = daftar.map(k => `
        <span class="ticker-item">
            ${ikonKomoditas(k.nama).emoji} ${escapeHtml(k.nama)}
            <b>${formatRupiah(k.harga)}/${escapeHtml(k.satuan)}</b>
        </span>
    `).join('');

    // Diduplikasi agar animasi berjalan tanpa putus
    track.innerHTML = item + item;
}

async function muatHalamanDepan() {
    const catatan = document.getElementById('tilesNote');
    let daftar = KOMODITAS_CONTOH;
    let catatanTeks = 'Contoh harga acuan. Daftar & rata-rata terbaru tampil setelah server berjalan.';

    try {
        const harga = await apiRequest('/terbaru');

        const kelompok = {};

        harga.forEach(item => {
            const k = kelompok[item.nama_komoditas] ||
                (kelompok[item.nama_komoditas] =
                    { total: 0, jumlah: 0, satuan: item.satuan });

            k.total += Number(item.harga);
            k.jumlah++;
        });

        const hasil = KOMODITAS_CONTOH
            .filter(item => kelompok[item.nama])
            .map(item => ({
                ...item,
                satuan: kelompok[item.nama].satuan || item.satuan,
                harga: Math.round(
                    kelompok[item.nama].total / kelompok[item.nama].jumlah
                )
            }));

        if (hasil.length > 0) {
            daftar = hasil;
            catatanTeks = 'Rata-rata dari laporan harga terbaru di berbagai pasar.';
        }

    } catch {
        // server belum aktif: tetap pakai data contoh
    }

    if (catatan) catatan.textContent = catatanTeks;

    renderTiles(daftar);
    renderTicker(daftar);
}

document.addEventListener('DOMContentLoaded', muatHalamanDepan);
