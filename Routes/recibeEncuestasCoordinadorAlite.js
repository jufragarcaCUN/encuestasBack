// 📁 Routes/recibeEncuestasLiteAcoordinador.js
const express = require('express');
const { query } = require('../conexion/Conexion'); // msnodesqlv8 directo
const router = express.Router();

console.log('🛬 [BACKEND] /recibeEncuestasLiteAcoordinador (sin Python)');

router.post('/', async (req, res) => {
  try {
    const { evaluador, evaluado, respuestas, observaciones } = req.body;

    // ✅ Validación mínima
    if (!evaluador || !evaluado || !Array.isArray(respuestas) || respuestas.length === 0) {
      return res.status(400).json({
        acceso: false,
        mensaje: '❌ Datos incompletos: se requiere evaluador, evaluado y al menos una respuesta.'
      });
    }

    const cedCoord = String(evaluador).trim(); // COORDINADOR (quien responde)
    const cedLite  = String(evaluado).trim();  // LITE (evaluado)
    const obs      = observaciones ? String(observaciones).trim() : '';

    // 1) Validar relación COORDINADOR–LITE en la jerarquía
    const rel = await query(`
      SELECT DISTINCT 
        CEDULA_LITE,
        LITE,
        CEDULA_COORDINADOR,
        COORDINADOR,
        ESCUELA
      FROM OPERACIONES.JERARQUIA_DOCENTE
      WHERE CEDULA_COORDINADOR = ? AND CEDULA_LITE = ?
    `, [cedCoord, cedLite]);

    const rowRel = rel[0];
    if (!rowRel) {
      return res.status(404).json({
        acceso: false,
        mensaje: `No se encontró relación COORDINADOR–LITE para COORDINADOR ${cedCoord} y LITE ${cedLite}`
      });
    }

    const {
      CEDULA_LITE,
      LITE,
      CEDULA_COORDINADOR,
      COORDINADOR,
      ESCUELA
    } = rowRel;

    // 2) Detectar columnas de la tabla destino y separar preguntas
    const schema = 'OPERACIONES';
    const table  = 'Evaluacion_Coordinador_A_LITE_PRUEBA';

    const colsDb = await query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION
    `, [schema, table]);

    if (!colsDb.length) {
      return res.status(500).json({
        acceso: false,
        mensaje: `No se pudieron leer columnas de ${schema}.${table}. Verifica permisos o nombre.`
      });
    }

    const fixedCols = new Set([
      'CEDULA_COORDINADOR',
      'COORDINADOR',
      'ESCUELA',
      'CEDULA_LITE',
      'LITE',
      'FECHA_EVALUACION',
      'OBSERVACIONES'
    ]);

    const allColsRaw = colsDb.map(c => c.COLUMN_NAME);
    const questionColumns = allColsRaw.filter(c => !fixedCols.has(c.toUpperCase ? c.toUpperCase() : c));

    // Normalizar respuestas a enteros
    const respuestasNums = respuestas.map(r => parseInt((r?.respuesta ?? 1), 10));

    if (respuestasNums.length !== questionColumns.length) {
      return res.status(400).json({
        acceso: false,
        mensaje: `La cantidad de respuestas (${respuestasNums.length}) no coincide con las columnas de preguntas (${questionColumns.length}).`
      });
    }

    // 3) Construir INSERT
    const fecha = new Date().toISOString().slice(0, 10);

    const columnasFinales = [
      'CEDULA_COORDINADOR', 'COORDINADOR', 'ESCUELA',
      'CEDULA_LITE', 'LITE', 'FECHA_EVALUACION',
      ...questionColumns,
      'OBSERVACIONES'
    ];

    const columnasSql = columnasFinales.map(c => `[${c}]`).join(', ');
    const placeholders = columnasFinales.map(() => '?').join(',');

    const valores = [
      CEDULA_COORDINADOR,
      COORDINADOR,
      ESCUELA,
      CEDULA_LITE,
      LITE,
      fecha,
      ...respuestasNums,
      obs
    ];

    await query(
      `INSERT INTO ${schema}.${table} (${columnasSql}) VALUES (${placeholders})`,
      valores
    );

    return res.json({
      acceso: true,
      mensaje: '✅ Evaluación registrada correctamente en la base de datos.',
      CEDULA_COORDINADOR,
      COORDINADOR,
      ESCUELA,
      CEDULA_LITE,
      LITE
    });

  } catch (err) {
    console.error('❌ Error en /recibeEncuestasLiteAcoordinador:', err?.message || err);
    return res.status(500).json({ acceso: false, mensaje: 'Error interno del servidor' });
  }
});

module.exports = router;
