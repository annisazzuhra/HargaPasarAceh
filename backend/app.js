
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const hargaRoutes = require('./routes/hargaRoutes');

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN
}));

app.use(express.json());

// Halaman utama API
app.get('/', (req, res) => {
    res.json({
        message: 'Selamat datang di API HargaPasar Aceh'
    });
});

// Route autentikasi
app.use('/api/auth', authRoutes);

// Route harga dan pasar
app.use('/api', hargaRoutes);

// Route tidak ditemukan
app.use((req, res) => {
    res.status(404).json({
        message: 'Endpoint tidak ditemukan'
    });
});

// Penanganan kesalahan umum
app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    let status = 500;
    let message = 'Terjadi kesalahan pada server';

    if (
        Number.isInteger(error.status) &&
        error.status >= 400 &&
        error.status < 500
    ) {
        status = error.status;
        message = error.message;
    } else {
        switch (error.errorNum) {
            case 1:
                status = 409;
                message = 'Data sudah terdaftar';
                break;

            case 1400:
            case 2290:
                status = 400;
                message = 'Data yang dimasukkan tidak valid';
                break;

            case 2291:
                status = 400;
                message = 'Data referensi tidak ditemukan';
                break;

            case 2292:
                status = 409;
                message = 'Data masih digunakan';
                break;

            case 20001:
                status = 400;
                message = 'Harga harus lebih besar dari nol';
                break;

            case 20002:
                status = 400;
                message = 'Tanggal laporan tidak valid';
                break;

            case 20003:
                status = 403;
                message = 'Hanya admin yang dapat memverifikasi';
                break;

            case 20004:
                status = 409;
                message = 'Laporan sudah diproses';
                break;

            case 20005:
                status = 400;
                message = 'Keputusan verifikasi tidak valid';
                break;
        }
    }

    if (status === 500) {
        console.error(
            'Server error:',
            error.code || error.name
        );
    }

    res.status(status).json({ message });
});

module.exports = app;
