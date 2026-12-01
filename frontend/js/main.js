// =================================
// HARGAPASAR ACEH - MAIN JAVASCRIPT
// =================================

const API_URL = 'http://localhost:3000/api';

// ---------- Sesi pengguna ----------

function getToken() {
    return localStorage.getItem('token');
}

function getPengguna() {
    try {
        return JSON.parse(localStorage.getItem('pengguna')) || null;
    } catch {
        return null;
    }
}

function cekLogin() {
    if (!getToken()) {
        window.location.href = 'login.html';
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('pengguna');
    window.location.href = 'login.html';
}

// ---------- Format ----------

function formatRupiah(harga) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(harga);
}

function formatTanggal(tanggal) {
    return new Date(tanggal).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

// Mencegah teks dari database disisipkan sebagai HTML
function escapeHtml(teks) {
    return String(teks ?? '').replace(/[&<>"']/g, huruf => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[huruf]));
}

// ---------- Ikon komoditas ----------

const IKON_KOMODITAS = {
    'beras':         { emoji: '🍚', tone: 't-yellow' },
    'gula pasir':    { emoji: '🍬', tone: 't-purple' },
    'minyak goreng': { emoji: '🌻', tone: 't-orange' },
    'telur ayam':    { emoji: '🥚', tone: 't-yellow' },
    'daging ayam':   { emoji: '🍗', tone: 't-orange' },
    'cabai merah':   { emoji: '🌶️', tone: 't-red' },
    'bawang merah':  { emoji: '🧅', tone: 't-purple' },
    'bawang putih':  { emoji: '🧄', tone: 't-green' }
};

function ikonKomoditas(nama) {
    return IKON_KOMODITAS[String(nama).trim().toLowerCase()]
        || { emoji: '🛒', tone: 't-green' };
}

// ---------- API ----------

async function apiRequest(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (getToken()) {
        headers.Authorization = `Bearer ${getToken()}`;
    }

    let response;

    try {
        response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });
    } catch {
        throw new Error(
            'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.'
        );
    }

    let data = null;

    try {
        data = await response.json();
    } catch {
        // respon bukan JSON
    }

    if (!response.ok) {
        throw new Error(
            (data && data.message) || 'Permintaan gagal'
        );
    }

    return data;
}

// ---------- Tampilan ----------

// Menandai menu yang sedang dibuka
function tandaiMenuAktif() {
    const halaman = location.pathname.split('/').pop() || 'index.html';

    document.querySelectorAll('.nav-links a').forEach(link => {
        if (link.getAttribute('href') === halaman) {
            link.classList.add('active');
        }
    });
}

// Elemen dengan class .reveal muncul halus saat discroll
function aktifkanReveal() {
    const items = document.querySelectorAll('.reveal');

    if (!('IntersectionObserver' in window)) {
        items.forEach(el => el.classList.add('show'));
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    items.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
    tandaiMenuAktif();
    aktifkanReveal();
});


// =================================
// MENU KHUSUS ADMIN
// =================================

document.addEventListener('DOMContentLoaded', () => {
    const pengguna = getPengguna();
    const nav = document.querySelector('.nav-links');

    if (!getToken() || pengguna?.peran !== 'admin' || !nav) {
        return;
    }

    if (nav.querySelector('a[href="admin.html"]')) {
        return;
    }

    const tombolKeluar = nav.querySelector('button');

    if (!tombolKeluar) return;

    const link = document.createElement('a');

    link.href = 'admin.html';
    link.textContent = 'Verifikasi';

    nav.insertBefore(link, tombolKeluar);
});
