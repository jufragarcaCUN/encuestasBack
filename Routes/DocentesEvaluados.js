// 📁 Routes/DocentesEvaluados.js
const express = require('express');
const { query } = require('../conexion/Conexion'); // msnodesqlv8 directo (helper query)
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { cedula } = req.body;

    // Validación
    if (!cedula) {
      console.warn('⚠️ No se envió la cédula');
      return res.status(400).json({
        acceso: false,
        mensaje: 'Se requiere la cédula.'
      });
    }

    const cedulaLimpia = String(cedula).trim();
    console.log('📥 Cédula recibida del frontend en DocentesEvaluados.js:', cedulaLimpia);

    // Consulta equivalente al script Python:
    // SELECT DOCENTES, CEDULA_DOCENTE FROM OPERACIONES.JERARQUIA_DOCENTE WHERE CEDULA_LITE = ?
    const filas = await query(
      `
      SELECT
        DOCENTES,
        CEDULA_DOCENTE
      FROM OPERACIONES.JERARQUIA_DOCENTE
      WHERE CEDULA_LITE = ?
      `,
      [cedulaLimpia]
    );

    // Mapeo al formato esperado por el frontend
    const docentes = (filas || []).map(fila => ({
      cedula_docente: String(fila.CEDULA_DOCENTE),
      nombre_docente: fila.DOCENTES
    }));

    console.log('📤 Enviando al frontend:', docentes);
    return res.json(docentes);

  } catch (err) {
    console.error('❌ Error en DocentesEvaluados:', err && err.message ? err.message : err);
    return res.status(500).json({ mensaje: 'Error' });
  }
});

module.exports = router;
