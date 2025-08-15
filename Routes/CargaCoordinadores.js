// 📁 Routes/CargaCoordinadores.js
const express = require('express');
const { query } = require('../conexion/Conexion'); // usa msnodesqlv8 directo
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { cedula } = req.body;

    if (!cedula) {
      console.warn('⚠️ No se envió la cédula');
      return res.status(400).json({
        acceso: false,
        mensaje: 'Se requiere la cédula.'
      });
    }

    const cedulaLimpia = String(cedula).trim();
    console.log('📥 Cédula recibida en CargaCoordinadores.js:', cedulaLimpia);

    // Consulta equivalente, parametrizada con '?'
    const filas = await query(
      `
      SELECT DISTINCT
        CEDULA_COORDINADOR,
        COORDINADOR
      FROM OPERACIONES.JERARQUIA_DOCENTE
      WHERE CEDULA_COORDINADOR <> ?
      `,
      [cedulaLimpia]
    );

    const coordinadores = (filas || []).map(row => ({
      cedula_coordinador: String(row.CEDULA_COORDINADOR),
      nombre_coordinador: row.COORDINADOR
    }));

    console.log('📤 Enviando al frontend:', coordinadores);
    return res.json(coordinadores);
  } catch (err) {
    console.error('❌ Error en CargaCoordinadores:', err && err.message ? err.message : err);
    return res.status(500).json({
      mensaje: 'Error al consultar coordinadores'
    });
  }
});

module.exports = router;
