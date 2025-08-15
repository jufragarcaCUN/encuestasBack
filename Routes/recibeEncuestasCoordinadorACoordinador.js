// esta linea sirve para: indicar el nombre/propósito del archivo y que es una ruta Node sin Python
// 📁 Routes/recibeEncuestasCoordinadorACoordinador.js — COORDINADOR ➜ COORDINADOR (FULL DEBUG, 0% Python)
// esta linea sirve para: importar Express para crear el router HTTP
const express = require('express');
// esta linea sirve para: instanciar el router de Express donde definiremos el endpoint
const router = express.Router();
// esta linea sirve para: importar la función query (msnodesqlv8) para ejecutar SQL Server desde Node
const { query } = require('../conexion/Conexion'); // msnodesqlv8 helper
// esta linea sirve para: determinar si estamos en modo desarrollo para adjuntar info extra de depuración
const DEV = process.env.NODE_ENV !== 'production';

// esta linea sirve para: loguear que el módulo se cargó y que se usará Node puro sin Python
console.log('🛠️ [BOOT] Cargando ruta /recibeEncuestasCoordinadorACoordinador (Node puro, FULL DEBUG)');

// esta linea sirve para: definir el endpoint POST que recibirá las evaluaciones COORDINADOR → COORDINADOR
router.post('/', async (req, res) => {
  // esta linea sirve para: generar un ID único por petición para correlacionar logs
  const reqId = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  // esta linea sirve para: tomar el tiempo inicial para métricas de rendimiento
  const t0 = Date.now();

  // esta linea sirve para: envolver toda la lógica en un try/catch y capturar errores
  try {
    // esta linea sirve para: separar visualmente los logs de cada request
    console.log(`\n───── 🆕 [Coord→Coord][${reqId}] INICIO ───────────────────────────`);
    // esta linea sirve para: loguear metadata del proceso
    console.log(`[${reqId}] 📦 CWD=${process.cwd()} | Node=${process.version} | PID=${process.pid}`);
    // esta linea sirve para: loguear metadata del cliente que hace la petición
    console.log(`[${reqId}] 🌐 IP=${req.ip} | UA=${req.headers['user-agent']}`);
    // esta linea sirve para: loguear el body recibido truncado a 1k para no saturar
    console.log(`[${reqId}] 📩 Body(len=${JSON.stringify(req.body || {}).length}):`, JSON.stringify(req.body || {}).slice(0, 1000));

    // esta linea sirve para: documentar el formato esperado del body
    // Body esperado: { evaluador, evaluado, respuestas[], observaciones? }
    // esta linea sirve para: obtener la cédula del COORDINADOR (evaluador) como string limpio
    const evaluador = (req.body?.evaluador ?? '').toString().trim();
    // esta linea sirve para: obtener la cédula del COORDINADOR (evaluado) como string limpio
    const evaluado  = (req.body?.evaluado  ?? '').toString().trim();
    // esta linea sirve para: asegurar que las respuestas lleguen como arreglo (o vacío si no llegan)
    const respuestas = Array.isArray(req.body?.respuestas) ? req.body.respuestas : [];
    // esta linea sirve para: obtener observaciones en string (o vacío)
    const observaciones = (req.body?.observaciones ?? '').toString();

    // esta linea sirve para: loguear los valores clave recibidos
    console.log(`[${reqId}] 👤 evaluador(COORD)=${evaluador} | 🎯 evaluado(COORD)=${evaluado} | 🧮 respuestasLen=${respuestas.length} | 📝 obsLen=${observaciones.length}`);

    // esta linea sirve para: indicar el bloque de validación inicial
    // ─────────────────────────────────────────────────────────────
    // 1) Validación básica
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: validar presencia de evaluador, evaluado y al menos una respuesta
    if (!evaluador || !evaluado || respuestas.length === 0) {
      // esta linea sirve para: advertir que faltan datos
      console.warn(`[${reqId}] ❗ Datos incompletos (evaluador/evaluado/respuestas)`);
      // esta linea sirve para: loguear cierre de la petición por 400
      console.log(`───── 🔚 [Coord→Coord][${reqId}] FIN (400) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 400 con detalle y debug en DEV
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: '❌ Datos incompletos: se requiere evaluador, evaluado y al menos una respuesta.',
        debug: DEV ? { evaluador, evaluado, lenRespuestas: respuestas.length } : undefined
      });
    }

    // esta linea sirve para: indicar el bloque de lectura de jerarquía de ambos coordinadores
    // ─────────────────────────────────────────────────────────────
    // 2) Obtener datos de jerarquía (coordinadores evaluador y evaluado)
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: tomar timestamp para medir la primera consulta
    let t1 = Date.now();
    // esta linea sirve para: loguear la consulta del COORDINADOR evaluador
    console.log(`[${reqId}] 🔎 Buscando COORDINADOR_EVALUADOR=${evaluador}`);
    // esta linea sirve para: ejecutar consulta para obtener datos del coordinador evaluador
    const jerEval = await query(`
      SELECT DISTINCT
        COORDINADOR      AS COORDINADOR_NOMBRE,
        CEDULA_COORDINADOR AS CEDULA_COORD
      FROM OPERACIONES.JERARQUIA_DOCENTE
      WHERE CEDULA_COORDINADOR = ?
    `, [evaluador]);
    // esta linea sirve para: loguear el tiempo de la consulta y número de filas
    console.log(`[${reqId}] ⏱️ jerarquía evaluador ms: ${Date.now() - t1} | filas: ${jerEval?.length}`);

    // esta linea sirve para: validar existencia del evaluador
    if (!jerEval?.[0]) {
      // esta linea sirve para: advertir que no existe ese coordinador evaluador
      console.warn(`[${reqId}] 🚫 No se encontró COORDINADOR_EVALUADOR con cédula ${evaluador}`);
      // esta linea sirve para: loguear cierre de la petición por 404
      console.log(`───── 🔚 [Coord→Coord][${reqId}] FIN (404) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 404 con mensaje claro
      return res.status(404).json({
        acceso: false,
        insertado: false,
        mensaje: `No se encontró el COORDINADOR_EVALUADOR con cédula ${evaluador}.`
      });
    }

    // esta linea sirve para: tomar timestamp para medir la segunda consulta
    t1 = Date.now();
    // esta linea sirve para: loguear la consulta del COORDINADOR evaluado
    console.log(`[${reqId}] 🔎 Buscando COORDINADOR_EVALUADO=${evaluado}`);
    // esta linea sirve para: ejecutar consulta para obtener datos del coordinador evaluado
    const jerEvald = await query(`
      SELECT DISTINCT
        COORDINADOR      AS COORDINADOR_NOMBRE,
        CEDULA_COORDINADOR AS CEDULA_COORD
      FROM OPERACIONES.JERARQUIA_DOCENTE
      WHERE CEDULA_COORDINADOR = ?
    `, [evaluado]);
    // esta linea sirve para: loguear el tiempo de la consulta y número de filas
    console.log(`[${reqId}] ⏱️ jerarquía evaluado ms: ${Date.now() - t1} | filas: ${jerEvald?.length}`);

    // esta linea sirve para: validar existencia del evaluado
    if (!jerEvald?.[0]) {
      // esta linea sirve para: advertir que no existe ese coordinador evaluado
      console.warn(`[${reqId}] 🚫 No se encontró COORDINADOR_EVALUADO con cédula ${evaluado}`);
      // esta linea sirve para: loguear cierre de la petición por 404
      console.log(`───── 🔚 [Coord→Coord][${reqId}] FIN (404) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 404 con mensaje claro
      return res.status(404).json({
        acceso: false,
        insertado: false,
        mensaje: `No se encontró el COORDINADOR_EVALUADO con cédula ${evaluado}.`
      });
    }

    // esta linea sirve para: extraer nombres y cédulas de ambos coordinadores
    const COORDINADOR_EVALUADOR = jerEval[0].COORDINADOR_NOMBRE;
    const CEDULA_COORDINADOR_EVALUADOR = jerEval[0].CEDULA_COORD;
    const COORDINADOR_EVALUADO   = jerEvald[0].COORDINADOR_NOMBRE;
    const CEDULA_COORDINADOR_EVALUADO = jerEvald[0].CEDULA_COORD;
    // esta linea sirve para: loguear cabeceras confirmadas
    console.log(`[${reqId}] ✅ Cabeceras:`, {
      COORDINADOR_EVALUADOR, CEDULA_COORDINADOR_EVALUADOR,
      COORDINADOR_EVALUADO,  CEDULA_COORDINADOR_EVALUADO
    });

    // esta linea sirve para: indicar el bloque de lectura de columnas de la tabla destino
    // ─────────────────────────────────────────────────────────────
    // 3) Detectar columnas de la tabla destino
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: definir el esquema de la tabla
    const schema = 'OPERACIONES';
    // esta linea sirve para: definir el nombre de la tabla de destino COORD→COORD
    const table  = 'Evaluacion_Coordinador_A_Coordinador_PRUEBA';

    // esta linea sirve para: tomar timestamp de inicio de lectura de metadatos
    const t2 = Date.now();
    // esta linea sirve para: loguear que se va a leer el INFORMATION_SCHEMA
    console.log(`[${reqId}] 🧩 Leyendo columnas de ${schema}.${table}...`);
    // esta linea sirve para: consultar nombres de columnas y su orden
    const colsDb = await query(`
      SELECT COLUMN_NAME, ORDINAL_POSITION
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION
    `, [schema, table]);
    // esta linea sirve para: loguear el tiempo consumido y cantidad de columnas
    console.log(`[${reqId}] ⏱️ columnas ms: ${Date.now() - t2} | total: ${colsDb?.length}`);

    // esta linea sirve para: verificar que se hayan obtenido columnas
    if (!colsDb?.length) {
      // esta linea sirve para: loguear error si no hay columnas disponibles
      console.error(`[${reqId}] 🛑 No se pudieron leer columnas de la tabla destino`);
      // esta linea sirve para: loguear fin con error 500
      console.log(`───── 💥 [Coord→Coord][${reqId}] FIN (500) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 500 indicando problema de metadatos
      return res.status(500).json({
        acceso: false,
        insertado: false,
        mensaje: `No se pudieron leer columnas de ${schema}.${table}. Verifica permisos y nombre.`
      });
    }

    // esta linea sirve para: declarar el conjunto de columnas fijas que no son preguntas
    const fixedCols = new Set([
      'COORDINADOR_EVALUADOR',
      'CEDULA_COORDINADOR_EVALUADOR',
      'COORDINADOR_EVALUADO',
      'CEDULA_COORDINADOR_EVALUADO',
      'FECHA_EVALUACION',
      'OBSERVACIONES'
    ]);

    // esta linea sirve para: extraer un arreglo plano con los nombres de columnas
    const allColsRaw = colsDb.map(c => c.COLUMN_NAME);
    // esta linea sirve para: loguear una muestra de columnas
    console.log(`[${reqId}] 📚 Todas las columnas (10 primeras):`, allColsRaw.slice(0, 10));

    // esta linea sirve para: filtrar las columnas de preguntas (todo lo que no sea fijo)
    const questionColumns = allColsRaw.filter(c => !fixedCols.has(c?.toUpperCase ? c.toUpperCase() : c));
    // esta linea sirve para: contar las preguntas detectadas
    const preguntasEsperadas = questionColumns.length;
    // esta linea sirve para: loguear el número de preguntas y algunos ejemplos
    console.log(`[${reqId}] 🧮 Preguntas detectadas: ${preguntasEsperadas}`);
    console.log(`[${reqId}] 🧮 Ejemplos de preguntas:`, questionColumns.slice(0, 5), '...');

    // esta linea sirve para: indicar el bloque de normalización y validación de respuestas
    // ─────────────────────────────────────────────────────────────
    // 4) Normalizar y validar respuestas
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: convertir cada respuesta a entero y alertar si alguna no es numérica
    const respuestasNums = respuestas.map((r, i) => {
      const v = parseInt((r?.respuesta ?? r), 10);
      if (Number.isNaN(v)) console.warn(`[${reqId}] ⚠️ Respuesta #${i + 1} no es número:`, r);
      return v;
    });
    // esta linea sirve para: loguear conteo y muestras de respuestas ya normalizadas
    console.log(`[${reqId}] 📊 Respuestas recibidas: ${respuestasNums.length}`);
    console.log(`[${reqId}] 📊 Primeras 3:`, respuestasNums.slice(0, 3), '| Últimas 3:', respuestasNums.slice(-3));

    // esta linea sirve para: validar que la cantidad recibida coincida con las columnas de preguntas
    if (respuestasNums.length !== preguntasEsperadas) {
      // esta linea sirve para: advertir el desajuste de conteo
      console.warn(`[${reqId}] ❌ Mismatch conteo — esperadas=${preguntasEsperadas} / recibidas=${respuestasNums.length}`);
      // esta linea sirve para: loguear fin con 400
      console.log(`───── 🔚 [Coord→Coord][${reqId}] FIN (400) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 400 con detalle
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: `❌ Se esperaban ${preguntasEsperadas} respuestas, se recibieron ${respuestasNums.length}`,
        preguntasEsperadas,
        preguntasRecibidas: respuestasNums.length
      });
    }

    // esta linea sirve para: validar rango permitido (1..6) de las respuestas
    const idxFuera = respuestasNums.findIndex(n => Number.isNaN(n) || n < 1 || n > 6);
    // esta linea sirve para: si hay una respuesta fuera de rango, cortar con 400 y mensaje claro
    if (idxFuera !== -1) {
      console.warn(`[${reqId}] ❌ Respuesta fuera de rango en idx=${idxFuera} valor=${respuestasNums[idxFuera]}`);
      console.log(`───── 🔚 [Coord→Coord][${reqId}] FIN (400) en ${Date.now() - t0}ms ─────\n`);
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: `❌ La respuesta #${idxFuera + 1} es inválida (debe ser 1..6).`
      });
    }

    // esta linea sirve para: indicar el bloque de construcción del INSERT parametrizado
    // ─────────────────────────────────────────────────────────────
    // 5) Armar INSERT (orden EXACTO)
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: definir el orden final de las columnas del INSERT
    const columnasFinales = [
      'COORDINADOR_EVALUADOR',
      'CEDULA_COORDINADOR_EVALUADOR',
      'COORDINADOR_EVALUADO',
      'CEDULA_COORDINADOR_EVALUADO',
      'FECHA_EVALUACION',
      ...questionColumns,
      'OBSERVACIONES'
    ];
    // esta linea sirve para: componer la lista SQL de columnas con corchetes
    const columnasSql = columnasFinales.map(c => `[${c}]`).join(', ');
    // esta linea sirve para: generar el string de placeholders (?) alineado a columnasFinales
    const placeholders = columnasFinales.map(() => '?').join(',');
    // esta linea sirve para: calcular la fecha actual en formato YYYY-MM-DD
    const fecha = new Date().toISOString().slice(0, 10);
    // esta linea sirve para: construir el arreglo de valores en el mismo orden de columnasFinales
    const valores = [
      COORDINADOR_EVALUADOR,
      CEDULA_COORDINADOR_EVALUADOR,
      COORDINADOR_EVALUADO,
      CEDULA_COORDINADOR_EVALUADO,
      fecha,
      ...respuestasNums,
      observaciones
    ];
    // esta linea sirve para: loguear tamaños y ejemplos de los valores construidos
    console.log(`[${reqId}] 🧾 Columnas finales (#): ${columnasFinales.length}`);
    console.log(`[${reqId}] 🧾 Valores (#): ${valores.length}`);
    console.log(`[${reqId}] 🧾 Primeros 6 valores meta:`, valores.slice(0, 6), '... Últimos 3:', valores.slice(-3));

    // esta linea sirve para: indicar el bloque de ejecución del INSERT y confirmación
    // ─────────────────────────────────────────────────────────────
    // 6) INSERT + confirmación
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: tomar timestamp previo a ejecutar el INSERT
    const t3 = Date.now();
    // esta linea sirve para: loguear que se va a realizar el INSERT
    console.log(`[${reqId}] 🚀 Ejecutando INSERT en ${schema}.${table} ...`);
    // esta linea sirve para: ejecutar el INSERT dentro de TRY/CATCH de T-SQL y devolver rows_affected
    const rows = await query(`
      BEGIN TRY
        INSERT INTO ${schema}.${table} (${columnasSql}) VALUES (${placeholders});
        SELECT CAST(@@ROWCOUNT AS INT) AS rows_affected;
      END TRY
      BEGIN CATCH
        DECLARE @msg NVARCHAR(4000) = ERROR_MESSAGE();
        THROW 50001, @msg, 1;
      END CATCH
    `, valores);
    // esta linea sirve para: loguear tiempo del INSERT y respuesta cruda del driver
    console.log(`[${reqId}] ⏱️ INSERT ms: ${Date.now() - t3} | rows raw: ${JSON.stringify(rows)}`);

    // esta linea sirve para: extraer la bandera de filas afectadas para confirmar la inserción
    const rowsAffected = Array.isArray(rows) && rows[0]?.rows_affected;
    // esta linea sirve para: loguear el número de filas afectadas
    console.log(`[${reqId}] ✅ rows_affected:`, rowsAffected);

    // esta linea sirve para: indicar el bloque de respuesta exitosa al frontend
    // ─────────────────────────────────────────────────────────────
    // 7) Responder OK
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: calcular duración total de la petición
    const totalMs = Date.now() - t0;
    // esta linea sirve para: loguear cierre exitoso con 201
    console.log(`🏁 [Coord→Coord][${reqId}] FIN OK (201) en ${totalMs}ms`);
    // esta linea sirve para: responder 201 con datos y debug (si DEV)
    return res.status(201).json({
      acceso: true,
      insertado: rowsAffected === 1,
      mensaje: rowsAffected === 1
        ? '✅ Evaluación registrada correctamente en la base de datos.'
        : '⚠️ No se pudo confirmar el registro (rows_affected != 1), pero no arrojó error SQL.',
      debug: DEV ? {
        preguntasEsperadas,
        preguntasRecibidas: respuestasNums.length,
        ms: { total: totalMs }
      } : undefined,
      // esta linea sirve para: retornar datos útiles al frontend del registro realizado
      coordinador_evaluador: COORDINADOR_EVALUADOR,
      cedula_coordinador_evaluador: CEDULA_COORDINADOR_EVALUADOR,
      coordinador_evaluado: COORDINADOR_EVALUADO,
      cedula_coordinador_evaluado: CEDULA_COORDINADOR_EVALUADO,
      fecha
    });

  // esta linea sirve para: capturar excepciones no controladas y responder 500
  } catch (err) {
    // esta linea sirve para: calcular tiempo total incluso en error
    const totalMs = Date.now() - t0;
    // esta linea sirve para: loguear el error con mensaje y duración
    console.error(`💥 [Coord→Coord][${reqId}] EXCEPCIÓN:`, err?.message || err, '| ms:', totalMs);
    // esta linea sirve para: separar visualmente el cierre con error
    console.log(`───── 💥 [Coord→Coord][${reqId}] FIN (500) ─────\n`);
    // esta linea sirve para: responder 500 con mensaje claro y datos de depuración en DEV
    return res.status(500).json({
      acceso: false,
      insertado: false,
      mensaje: `Error interno del servidor: ${err?.message || err}`,
      debug: DEV ? { ms: { total: totalMs } } : undefined
    });
  }
// esta linea sirve para: cerrar el callback del endpoint POST
});

// esta linea sirve para: exportar el router para montarlo en el servidor principal (app.use)
module.exports = router;
