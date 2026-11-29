
const oracledb = require('oracledb');

let pool;

async function init() {
  pool = await oracledb.createPool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING,
    poolMin: 1,
    poolMax: 5,
    poolIncrement: 1
  });
}

async function withConnection(work) {
  const conn = await pool.getConnection();

  try {
    return await work(conn);
  } finally {
    await conn.close();
  }
}

async function select(conn, sql, binds = {}) {
  const result = await conn.execute(sql, binds, {
    outFormat: oracledb.OUT_FORMAT_OBJECT,
    autoCommit: false
  });

  return result.rows.map(row => Object.fromEntries(
    Object.entries(row).map(([k, v]) => [k.toLowerCase(), v])
  ));
}

async function query(sql, binds = {}) {
  return withConnection(conn => select(conn, sql, binds));
}

async function transaction(work) {
  return withConnection(async conn => {
    try {
      const data = await work(conn);
      await conn.commit();
      return data;
    } catch (error) {
      await conn.rollback();
      throw error;
    }
  });
}

async function close() {
  if (pool) await pool.close(10);
}

module.exports = {
  init,
  close,
  select,
  query,
  transaction,
  oracledb
};
