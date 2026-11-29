
const db = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { HttpError, teks } = require('../utils/http');

function emailValid(value) {
  const email = teks(value, 'Email', 100).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Format email tidak valid');
  }
  return email;
}

function passwordValid(value, register = false) {
  if (typeof value !== 'string' || !value.length ||
      Buffer.byteLength(value, 'utf8') > 72 ||
      (register && value.length < 8)) {
    throw new HttpError(400,
      'Password harus valid (registrasi min. 8 karakter, maks. 72 byte)');
  }
  return value;
}

async function register(req, res) {
  const nama = teks(req.body.nama, 'Nama', 100);
  const email = emailValid(req.body.email);
  const password = passwordValid(req.body.password, true);
  const hash = await bcrypt.hash(password, 10);

  const data = await db.transaction(async conn => {
    const ada = await db.select(conn,
      'SELECT id_pengguna FROM pengguna WHERE email = :email', { email });
    if (ada.length) throw new HttpError(409, 'Email sudah terdaftar');

    await conn.execute(`INSERT INTO pengguna (nama, email, password, peran)
      VALUES (:nama, :email, :hash, 'pengguna')`, { nama, email, hash });
    const rows = await db.select(conn,
      `SELECT id_pengguna, nama, email, peran FROM pengguna
       WHERE email = :email`, { email });
    return rows[0];
  });
  res.status(201).json({ message: 'Registrasi berhasil', data });
}

async function login(req, res) {
  const email = emailValid(req.body.email);
  const password = passwordValid(req.body.password);
  const rows = await db.query(
    `SELECT id_pengguna, nama, email, password, peran FROM pengguna
     WHERE email = :email`, { email });
  const user = rows[0];
  if (!user || !/^\$2[aby]\$/.test(user.password) ||
      !(await bcrypt.compare(password, user.password))) {
    throw new HttpError(401, 'Email atau password salah');
  }
  const token = jwt.sign({ id_pengguna: user.id_pengguna, peran: user.peran },
    process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '1d' });
  const { password: ignored, ...pengguna } = user;
  res.json({ message: 'Login berhasil', token, pengguna });
}

module.exports = { register, login };
