
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const wrap = fn => (req, res, next) => {
  Promise.resolve().then(() => fn(req, res, next)).catch(next);
};

function id(value, label = 'ID') {
  if (!(typeof value === 'number' || typeof value === 'string') ||
      !/^[0-9]+$/.test(String(value)) ||
      !Number.isSafeInteger(Number(value)) || Number(value) <= 0) {
    throw new HttpError(400, `${label} tidak valid`);
  }
  return Number(value);
}

function harga(value) {
  if (!(typeof value === 'number' || typeof value === 'string') ||
      !/^\d+(\.\d{1,2})?$/.test(String(value)) ||
      !Number.isFinite(Number(value)) || Number(value) <= 0 ||
      Number(value) > 9999999999.99) {
    throw new HttpError(400, 'Harga tidak valid (maks. 2 desimal)');
  }
  return Number(value);
}

function teks(value, label, max) {
  if (typeof value !== 'string' || !value.trim() ||
      Buffer.byteLength(value.trim(), 'utf8') > max) {
    throw new HttpError(400, `${label} tidak valid`);
  }
  return value.trim();
}

module.exports = { HttpError, wrap, id, harga, teks };
