// 📁 Routes/Respuestas.js — DOCENTE ➜ LITE (FULL DEBUG, sin Python)
const express = require('express');
const { query } = require('../conexion/Conexion'); // helper msnodesqlv8
const router = express.Router();

console.log('🛬 [BACKEND] /Respuestas (DOCENTE→LITE) cargado — 100% Node.js, FULL DEBUG');

router.post('/', async (req, res) => {
  const t0 = Date.now();

  try {
    // 0) LOG INICIAL
    console.log('📩 Body recibido (slice 1k):', JSON.stringify(req.body || {}).slice(0, 1000));

    // Acepta { cedula, respuestas[], observaciones? } (preferido)
    // ó compat: { evaluador, respuestas[], observaciones? }
    const cedulaDocente = (req.body?.cedula ?? req.body?.evaluador ?? '').toString().trim();
    const respuestas = Array.isArray(req.body?.respuestas) ? req.body.respuestas : [];
    const observaciones = (req.body?.observaciones ?? '').toString();

    // 1) Validación de presencia
    if (!cedulaDocente || respuestas.length === 0) {
      console.warn('⚠️ Body inválido. Se esperaba {cedula|evaluador, respuestas[], observaciones?}');
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: '❌ Datos incompletos: se requiere cédula del DOCENTE y al menos una respuesta.',
        debug: { cedulaDocente, lenRespuestas: respuestas.length }
      });
    }
    console.log('🪪 CÉDULA_DOCENTE:', cedulaDocente, ' | 📝 Obs len:', observaciones.length);

    // 2) Obtener jerarquía DOCENTE → LITE
    const t1 = Date.now();
    console.log('🔎 Consultando jerarquía para CEDULA_DOCENTE = ?', cedulaDocente);
    const jer = await query(`
      SELECT
        CEDULA_DOCENTE,
        DOCENTES,
        LITE,
        CEDULA_LITE
      FROM OPERACIONES.JERARQUIA_DOCENTE
      WHERE CEDULA_DOCENTE = ?
    `, [cedulaDocente]);
    console.log('⏱️ jerarquía ms:', Date.now() - t1, ' | filas:', jer?.length);

    if (!jer?.[0]) {
      console.warn('🚫 No hay jerarquía para ese DOCENTE:', cedulaDocente);
      return res.status(404).json({
        acceso: false,
        insertado: false,
        mensaje: `No se encontró información jerárquica para la cédula ${cedulaDocente}`
      });
    }

    const { CEDULA_DOCENTE, DOCENTES, LITE, CEDULA_LITE } = jer[0];
    console.log('✅ Jerarquía OK:', { CEDULA_DOCENTE, DOCENTES, LITE, CEDULA_LITE });

    // 3) Detectar columnas de la tabla destino
    const schema = 'OPERACIONES';
    const table  = 'Evaluacion_Docente_A_Lites_PRUEBA'; // SOLO nombre, sin esquema

    const t2 = Date.now();
    console.log(`🧩 Leyendo columnas de ${schema}.${table}...`);
    const colsDb = await query(`
      SELECT COLUMN_NAME, ORDINAL_POSITION
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION
    `, [schema, table]);
    console.log('⏱️ columnas ms:', Date.now() - t2, ' | total:', colsDb?.length);

    if (!colsDb?.length) {
      console.error('🛑 No se pudieron leer columnas de la tabla destino.');
      return res.status(500).json({
        acceso: false,
        insertado: false,
        mensaje: `No se pudieron leer columnas de ${schema}.${table}. Verifica permisos y nombre.`
      });
    }

    // Columnas fijas (NO preguntas) para DOCENTE→LITE
    const fixedCols = new Set([
      'DOCENTES',
      'CEDULA_DOCENTE',
      'LITE',
      'CEDULA_LITE',
      'FECHA_EVALUACION',
      'OBSERVACIONES'
    ]);

    const allColsRaw = colsDb.map(c => c.COLUMN_NAME);
    console.log('📚 Todas las columnas (primeras 10):', allColsRaw.slice(0,10));

    // Preguntas = todas menos las fijas
    const questionColumns = allColsRaw.filter(c => !fixedCols.has(c?.toUpperCase ? c.toUpperCase() : c));
    const preguntasEsperadas = questionColumns.length;
    console.log('🧮 Preguntas detectadas:', preguntasEsperadas);
    console.log('🧮 Algunas columnas de preguntas:', questionColumns.slice(0, 5), '...');

    // 4) Normalizar y validar respuestas
    // Acepta [{respuesta:"4"}, ...] o ["4", ...]
    const respuestasNums = respuestas.map((r, i) => {
      const v = parseInt((r?.respuesta ?? r), 10);
      if (Number.isNaN(v)) console.warn(`⚠️ Respuesta #${i+1} no es número:`, r);
      return v;
    });

    console.log('📊 Respuestas recibidas:', respuestasNums.length);
    console.log('📊 Primeras 3:', respuestasNums.slice(0,3), '| Últimas 3:', respuestasNums.slice(-3));

    if (respuestasNums.length !== preguntasEsperadas) {
      console.warn('❌ Mismatch conteo — esperadas vs recibidas:', preguntasEsperadas, respuestasNums.length);
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: `❌ Se esperaban ${preguntasEsperadas} respuestas, se recibieron ${respuestasNums.length}`,
        preguntasEsperadas,
        preguntasRecibidas: respuestasNums.length
      });
    }

    // Validación de rango (1..6). Ajusta si usas otra escala.
    const idxFuera = respuestasNums.findIndex(n => Number.isNaN(n) || n < 1 || n > 6);
    if (idxFuera !== -1) {
      console.warn('❌ Respuesta fuera de rango en idx:', idxFuera, 'valor:', respuestasNums[idxFuera]);
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: `❌ La respuesta #${idxFuera + 1} es inválida (debe ser 1..6).`
      });
    }

    // 5) Armar INSERT (orden EXACTO)
    const columnasFinales = [
      'DOCENTES',
      'CEDULA_DOCENTE',
      'LITE',
      'CEDULA_LITE',
      'FECHA_EVALUACION',
      ...questionColumns,
      'OBSERVACIONES'
    ];
    const columnasSql = columnasFinales.map(c => `[${c}]`).join(', ');
    const placeholders = columnasFinales.map(() => '?').join(',');
    const fecha = new Date().toISOString().slice(0, 10);

    const valores = [
      DOCENTES,
      CEDULA_DOCENTE,
      LITE,
      CEDULA_LITE,
      fecha,
      ...respuestasNums,
      observaciones
    ];

    console.log('🧾 Columnas finales (#):', columnasFinales.length);
    console.log('🧾 Valores (#):', valores.length);
    console.log('🧾 Primeros valores meta:', valores.slice(0, 6), '... Últimos 3:', valores.slice(-3));

    // 6) INSERT + confirmación
    const t3 = Date.now();
    console.log('🚀 Ejecutando INSERT en', `${schema}.${table} ...`);
    const rows = await query(
      `
      BEGIN TRY
        INSERT INTO ${schema}.${table} (${columnasSql}) VALUES (${placeholders});
        SELECT CAST(@@ROWCOUNT AS INT) AS rows_affected;
      END TRY
      BEGIN CATCH
        DECLARE @msg NVARCHAR(4000) = ERROR_MESSAGE();
        THROW 50001, @msg, 1;
      END CATCH
      `,
      valores
    );
    console.log('⏱️ INSERT ms:', Date.now() - t3, ' | rows raw:', JSON.stringify(rows));

    const rowsAffected = Array.isArray(rows) && rows[0]?.rows_affected;
    console.log('✅ rows_affected:', rowsAffected);

    // 7) Respuesta
    const totalMs = Date.now() - t0;
    console.log('🏁 FIN /Respuestas OK en', totalMs, 'ms');

    return res.status(201).json({
      acceso: true,
      insertado: rowsAffected === 1,
      mensaje: rowsAffected === 1
        ? '✅ Evaluación registrada correctamente en la base de datos.'
        : '⚠️ No se pudo confirmar el registro (rows_affected != 1), pero no arrojó error SQL.',
      debug: {
        preguntasEsperadas,
        preguntasRecibidas: respuestasNums.length,
        ms: { total: totalMs }
      },
      docente: DOCENTES,
      cedula_docente: CEDULA_DOCENTE,
      lite: LITE,
      cedula_lite: CEDULA_LITE
    });

  } catch (err) {
    const totalMs = Date.now() - t0;
    console.error('💥 EXCEPCIÓN /Respuestas:', err?.message || err, '| ms:', totalMs);
    return res.status(500).json({
      acceso: false,
      insertado: false,
      mensaje: `Error interno del servidor: ${err?.message || err}`,
      debug: { ms: { total: totalMs } }
    });
  }
});

module.exports = router;
