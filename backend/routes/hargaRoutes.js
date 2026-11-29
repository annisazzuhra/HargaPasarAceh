const express = require('express');
const h = require('../controllers/hargaController');
const auth = require('../middleware/authMiddleware');
const { hanyaAdmin } = auth;
const { wrap } = require('../utils/http');
const router = express.Router();

router.get('/pasar', wrap(h.getPasar));
router.get('/komoditas', wrap(h.getKomoditas));
router.get('/terbaru', wrap(h.getHargaTerbaru));
router.get('/rata-rata', wrap(h.getRataRata));
router.get('/riwayat', wrap(h.getRiwayat));
router.post('/laporan', auth, wrap(h.tambahLaporan));
router.get('/laporan-saya', auth, wrap(h.getLaporanSaya));
router.get('/langganan', auth, wrap(h.getLangganan));
router.post('/langganan', auth, wrap(h.tambahLangganan));
router.delete('/langganan/:id', auth, wrap(h.hapusLangganan));
router.get('/peringatan', auth, wrap(h.getPeringatan));
router.patch('/peringatan/:id/baca', auth, wrap(h.bacaPeringatan));
router.get('/admin/laporan-menunggu', auth, hanyaAdmin,
  wrap(h.getLaporanMenunggu));
router.patch('/admin/laporan/:id/verifikasi', auth, hanyaAdmin,
  wrap(h.verifikasiLaporan));

module.exports = router;