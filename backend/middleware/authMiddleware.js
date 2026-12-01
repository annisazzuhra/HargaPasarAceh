
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const { HttpError, wrap } = require('../utils/http');

const verifikasiToken = wrap(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    throw new HttpError(401, 'Silakan login terlebih dahulu');
  }
  let decoded;
  try {
    decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET, {
      algorithms: ['HS256']
    });
  } catch (error) {
    throw new HttpError(401, 'Token tidak valid atau sudah kedaluwarsa');
  }
  if (!Number.isSafeInteger(decoded.id_pengguna) || decoded.id_pengguna <= 0) {
    throw new HttpError(401, 'Token tidak valid');
  }
  const rows = await db.query(
    `SELECT id_pengguna, peran FROM pengguna
     WHERE id_pengguna = :p_user_id`, { p_user_id: decoded.id_pengguna });
  if (!rows.length) throw new HttpError(401, 'Pengguna tidak ditemukan');
  req.user = rows[0];
  next();
});

function hanyaAdmin(req, res, next) {
  if (req.user.peran !== 'admin') {
    return next(new HttpError(403, 'Hanya admin yang dapat mengakses'));
  }
  next();
}

module.exports = verifikasiToken;
module.exports.hanyaAdmin = hanyaAdmin;
