// 📁 auth-back/conexion/Conexion.js
console.log('🧩 Conexion.js -> usando msnodesqlv8 directo (Windows Auth)');

const sql = require('msnodesqlv8');

// Connection string ODBC (Windows Auth). Cambia a ODBC 18 si lo tienes instalado.
const CONNSTR =
  'Driver={ODBC Driver 17 for SQL Server};' +
  'Server=172.16.1.33;' +
  'Database=CUN_REPOSITORIO;' +
  'Trusted_Connection=Yes;';

// Pequeño helper: ejecuta query con parámetros ? y devuelve recordset como array de filas
function query(text, params = []) {
  return new Promise((resolve, reject) => {
    // msnodesqlv8 soporta params en el mismo orden de los ?
    sql.query(CONNSTR, text, params, (err, rows) => {
      if (err) {
        console.error('🛑 Error query:', err);
        return reject(err);
      }
      resolve(rows); // rows ya es un array de objetos
    });
  });
}

// Ping rápido para debug (opcional)
async function ping() {
  const rows = await query('SELECT SUSER_SNAME() AS whoami, DB_NAME() AS db');
  console.log('👤 Contexto de conexión:', rows[0]);
}

module.exports = { query, ping };


