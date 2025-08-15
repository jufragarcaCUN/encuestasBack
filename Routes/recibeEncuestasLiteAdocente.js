// esta linea sirve para: indicar el nombre/propósito del archivo y que es una ruta Node sin Python
// 📁 Routes/recibeEncuestasLiteAdocente.js — LITE ➜ DOCENTE (FULL DEBUG, 0% Python)
// esta linea sirve para: importar Express para crear el router HTTP
const express = require('express');
// esta linea sirve para: instanciar el router de Express donde definiremos el endpoint
const router = express.Router();
// esta linea sirve para: importar utilidades de ruta/sistema (solo para logs y compatibilidad)
const path = require('path');
// esta linea sirve para: importar la función query (msnodesqlv8) para ejecutar SQL Server desde Node
const { query } = require('../conexion/Conexion'); // msnodesqlv8 helper

// esta linea sirve para: saber si estamos en modo desarrollo (para incluir más info en la respuesta)
const DEV = process.env.NODE_ENV !== 'production';

// esta linea sirve para: dejar un log al iniciar este módulo y confirmar que se cargó la ruta
console.log('🛠️ [BOOT] Cargando ruta /recibeEncuestasLiteAdocente (Node puro, FULL DEBUG)');

// esta linea sirve para: definir el endpoint POST que recibirá las evaluaciones LITE → DOCENTE
router.post('/', async (req, res) => {
  // esta linea sirve para: generar un ID de petición único para seguir el rastro de logs
  const reqId = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  // esta linea sirve para: tomar timestamp inicial y medir tiempos de ejecución
  const t0 = Date.now();

  // esta linea sirve para: capturar errores y responder apropiadamente
  try {
    // esta linea sirve para: separar visualmente los logs al inicio de una nueva petición
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: indicar el bloque de LOG INICIAL
    // 0) LOG INICIAL
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: loguear el inicio de la petición con su reqId
    console.log(`\n───── 🆕 [Lite→Docente][${reqId}] INICIO ───────────────────────────`);
    // esta linea sirve para: loguear datos del proceso (cwd, versión de Node y PID)
    console.log(`[${reqId}] 📦 CWD: ${process.cwd()} | Node: ${process.version} | PID: ${process.pid}`);
    // esta linea sirve para: loguear datos del cliente que hace la petición (IP y User-Agent)
    console.log(`[${reqId}] 🌐 IP=${req.ip} | UA=${req.headers['user-agent']}`);
    // esta linea sirve para: loguear un resumen del body recibido (capado a 1000 chars para no saturar)
    console.log(`[${reqId}] 📩 Body(len=${JSON.stringify(req.body || {}).length}):`,
      JSON.stringify(req.body || {}).slice(0, 1000)
    );

    // esta linea sirve para: documentar el formato de body esperado
    // Body esperado: { evaluador, evaluado, respuestas[], observaciones? }
    // esta linea sirve para: obtener la cédula del LITE (quien evalúa) en string limpio
    const evaluador = (req.body?.evaluador ?? '').toString().trim(); // CÉDULA_LITE (quien evalúa)
    // esta linea sirve para: obtener la cédula del DOCENTE (evaluado) en string limpio
    const evaluado  = (req.body?.evaluado  ?? '').toString().trim(); // CÉDULA_DOCENTE (evaluado)
    // esta linea sirve para: obtener las observaciones en string (vacío si no viene)
    const observaciones = (req.body?.observaciones ?? '').toString();
    // esta linea sirve para: asegurar que respuestas sea un arreglo (o arreglo vacío si no viene)
    const respuestas = Array.isArray(req.body?.respuestas) ? req.body.respuestas : [];

    // esta linea sirve para: loguear las identificaciones del evaluador/evaluado y tamaños
    console.log(`[${reqId}] 👤 evaluador(LITE)=${evaluador} | 🎯 evaluado(DOCENTE)=${evaluado}`);
    // esta linea sirve para: loguear longitud de observaciones y cantidad de respuestas recibidas
    console.log(`[${reqId}] 📝 obsLen=${observaciones.length} | 🧮 respuestasLen=${respuestas.length}`);

    // esta linea sirve para: separar visualmente los bloques en los logs
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: indicar el bloque de VALIDACIÓN BÁSICA
    // 1) Validación básica
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: validar presencia de evaluador, evaluado y respuestas
    if (!evaluador || !evaluado || respuestas.length === 0) {
      // esta linea sirve para: advertir por consola que faltan datos
      console.warn(`[${reqId}] ❗ Datos incompletos`);
      // esta linea sirve para: loguear el cierre de petición con 400 y tiempo total
      console.log(`───── 🔚 [Lite→Docente][${reqId}] FIN (400) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 400 con detalle y debug en DEV
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: '❌ Datos incompletos: se requiere evaluador, evaluado y al menos una respuesta.',
        debug: DEV ? { evaluador, evaluado, lenRespuestas: respuestas.length } : undefined
      });
    }

    // esta linea sirve para: separar visualmente los bloques en los logs
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: indicar el bloque de validación de JERARQUÍA
    // 2) Validar relación JERARQUÍA (DOCENTE ↔ LITE)
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: dejar referencia de la consulta que replica la lógica de Python
    // Usamos la misma consulta que tu script Python:
    // SELECT LITE, COORDINADOR, ESCUELA, PROGRAMA, DOCENTES, CEDULA_DOCENTE
    // FROM OPERACIONES.JERARQUIA_DOCENTE
    // WHERE CEDULA_DOCENTE = ? AND CEDULA_LITE = ?
    // esta linea sirve para: tomar timestamp para medir el tiempo de la consulta de jerarquía
    const t1 = Date.now();
    // esta linea sirve para: loguear los parámetros que se consultarán en jerarquía
    console.log(`[${reqId}] 🔎 Consultando jerarquía DOCENTE=${evaluado} LITE=${evaluador}`);
    // esta linea sirve para: ejecutar la consulta de jerarquía con parámetros
    const jer = await query(`
      SELECT 
        LITE, 
        COORDINADOR, 
        ESCUELA,
        PROGRAMA,
        DOCENTES, 
        CEDULA_DOCENTE
      FROM OPERACIONES.JERARQUIA_DOCENTE
      WHERE CEDULA_DOCENTE = ? AND CEDULA_LITE = ?
    `, [evaluado, evaluador]);
    // esta linea sirve para: loguear el tiempo que tomó la consulta y cuántas filas devolvió
    console.log(`[${reqId}] ⏱️ jerarquía ms: ${Date.now() - t1} | filas: ${jer?.length}`);

    // esta linea sirve para: verificar que exista una relación válida en jerarquía
    if (!jer?.[0]) {
      // esta linea sirve para: advertir en logs que no se encontró relación
      console.warn(`[${reqId}] 🚫 Sin relación DOCENTE–LITE en jerarquía`);
      // esta linea sirve para: loguear cierre de petición 404 con timing
      console.log(`───── 🔚 [Lite→Docente][${reqId}] FIN (404) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 404 indicando que no hay relación docente-lite
      return res.status(404).json({
        acceso: false,
        insertado: false,
        mensaje: `No se encontró relación jerárquica para DOCENTE ${evaluado} y LITE ${evaluador}.`
      });
    }

    // esta linea sirve para: extraer los campos de la fila de jerarquía encontrada
    const { LITE, COORDINADOR, ESCUELA, PROGRAMA, DOCENTES, CEDULA_DOCENTE } = jer[0];
    // esta linea sirve para: loguear los datos clave de jerarquía para seguimiento
    console.log(`[${reqId}] ✅ Jerarquía OK:`, { LITE, COORDINADOR, ESCUELA, PROGRAMA, DOCENTES, CEDULA_DOCENTE });

    // esta linea sirve para: separar visualmente los bloques en los logs
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: indicar el bloque de lectura de columnas destino
    // 3) Detectar columnas de la tabla destino
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: definir el esquema de la tabla de destino
    const schema = 'OPERACIONES';
    // esta linea sirve para: definir el nombre de la tabla de destino (LITE → DOCENTE)
    const table  = 'Evaluacion_Lites_A_Docente_PRUEBA'; // 👈 tabla LITE→DOCENTE (la del script Python)

    // esta linea sirve para: tomar timestamp para medir tiempo de lectura de columnas
    const t2 = Date.now();
    // esta linea sirve para: loguear la lectura de columnas de la tabla completa (para armar el INSERT)
    console.log(`[${reqId}] 🧩 Leyendo columnas de ${schema}.${table}...`);
    // esta linea sirve para: consultar INFORMATION_SCHEMA para obtener columnas y su orden
    const colsDb = await query(`
      SELECT COLUMN_NAME, ORDINAL_POSITION
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION
    `, [schema, table]);
    // esta linea sirve para: loguear el tiempo que tomó y cuántas columnas se obtuvieron
    console.log(`[${reqId}] ⏱️ columnas ms: ${Date.now() - t2} | total: ${colsDb?.length}`);

    // esta linea sirve para: validar que sí se pudieron leer columnas (evitar INSERT a ciegas)
    if (!colsDb?.length) {
      // esta linea sirve para: loguear el fallo de lectura de columnas
      console.error(`[${reqId}] 🛑 No se pudieron leer columnas de la tabla destino`);
      // esta linea sirve para: loguear fin con error 500 y timing
      console.log(`───── 💥 [Lite→Docente][${reqId}] FIN (500) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 500 indicando problema de metadatos
      return res.status(500).json({
        acceso: false,
        insertado: false,
        mensaje: `No se pudieron leer columnas de ${schema}.${table}. Verifica permisos y nombre.`
      });
    }

    // esta linea sirve para: documentar el set de columnas fijas (no son preguntas)
    // Columnas fijas (NO preguntas) para LITE→DOCENTE (según tu Python)
    // Orden esperado por INSERT:
    // [CEDULA_LITE],[LITE],[COORDINADOR],[ESCUELA],[PROGRAMA],
    // [DOCENTES],[CEDULA_DOCENTE],[FECHA_EVALUACION], ...preguntas..., [OBSERVACIONES]
    // esta linea sirve para: declarar el conjunto de campos fijos que se excluyen del bloque de preguntas
    const fixedCols = new Set([
      'CEDULA_LITE',
      'LITE',
      'COORDINADOR',
      'ESCUELA',
      'PROGRAMA',
      'DOCENTES',
      'CEDULA_DOCENTE',
      'FECHA_EVALUACION',
      'OBSERVACIONES'
    ]);

    // esta linea sirve para: transformar el resultado de columnas a un arreglo simple de nombres
    const allColsRaw = colsDb.map(c => c.COLUMN_NAME);
    // esta linea sirve para: loguear una muestra de las primeras columnas obtenidas
    console.log(`[${reqId}] 📚 Todas las columnas (10 primeras):`, allColsRaw.slice(0, 10));

    // esta linea sirve para: calcular las columnas de preguntas excluyendo las fijas
    // Preguntas = todas menos las fijas (respetando el orden de INFORMATION_SCHEMA)
    const questionColumns = allColsRaw.filter(c => !fixedCols.has(c?.toUpperCase ? c.toUpperCase() : c));
    // esta linea sirve para: contar cuántas preguntas detectamos dinámicamente
    const preguntasEsperadas = questionColumns.length;
    // esta linea sirve para: loguear el número de preguntas detectadas
    console.log(`[${reqId}] 🧮 Preguntas detectadas: ${preguntasEsperadas}`);
    // esta linea sirve para: loguear ejemplos de nombres de columnas de preguntas
    console.log(`[${reqId}] 🧮 Ejemplos de columnas de preguntas:`, questionColumns.slice(0, 5), '...');

    // esta linea sirve para: separar visualmente los bloques en los logs
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: indicar el bloque de normalización y validación de respuestas
    // 4) Normalizar y validar respuestas
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: anotar que admitimos respuestas en dos formatos (objeto o string)
    // Acepta [{respuesta:"4"}, ...] o ["4", ...]
    // esta linea sirve para: convertir todas las respuestas a enteros y loguear las no numéricas
    const respuestasNums = respuestas.map((r, i) => {
      const v = parseInt((r?.respuesta ?? r), 10);
      if (Number.isNaN(v)) console.warn(`[${reqId}] ⚠️ Respuesta #${i + 1} no es número:`, r);
      return v;
    });

    // esta linea sirve para: loguear el total de respuestas ya normalizadas
    console.log(`[${reqId}] 📊 Respuestas recibidas: ${respuestasNums.length}`);
    // esta linea sirve para: loguear una muestra (primeras 3 y últimas 3) para inspección rápida
    console.log(`[${reqId}] 📊 Primeras 3:`, respuestasNums.slice(0, 3), '| Últimas 3:', respuestasNums.slice(-3));

    // esta linea sirve para: comprobar que la cantidad recibida coincide con la cantidad esperada por la tabla
    if (respuestasNums.length !== preguntasEsperadas) {
      // esta linea sirve para: advertir el desajuste de conteo esperado vs recibido
      console.warn(`[${reqId}] ❌ Mismatch conteo — esperadas=${preguntasEsperadas} / recibidas=${respuestasNums.length}`);
      // esta linea sirve para: loguear fin con 400 por conteo inválido
      console.log(`───── 🔚 [Lite→Docente][${reqId}] FIN (400) en ${Date.now() - t0}ms ─────\n`);
      // esta linea sirve para: responder 400 con detalle de conteos
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: `❌ Se esperaban ${preguntasEsperadas} respuestas, se recibieron ${respuestasNums.length}`,
        preguntasEsperadas,
        preguntasRecibidas: respuestasNums.length
      });
    }

    // esta linea sirve para: validar que cada respuesta esté dentro del rango 1..6 (ajustable)
    // Validación de rango (1..6). Ajusta si usas otra escala.
    const idxFuera = respuestasNums.findIndex(n => Number.isNaN(n) || n < 1 || n > 6);
    // esta linea sirve para: si hay una respuesta fuera de rango, advertir y cortar con 400
    if (idxFuera !== -1) {
      console.warn(`[${reqId}] ❌ Respuesta fuera de rango en idx=${idxFuera} valor=${respuestasNums[idxFuera]}`);
      console.log(`───── 🔚 [Lite→Docente][${reqId}] FIN (400) en ${Date.now() - t0}ms ─────\n`);
      return res.status(400).json({
        acceso: false,
        insertado: false,
        mensaje: `❌ La respuesta #${idxFuera + 1} es inválida (debe ser 1..6).`
      });
    }

    // esta linea sirve para: separar visualmente los bloques en los logs
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: indicar el bloque de armado del INSERT
    // 5) Armar INSERT (orden EXACTO)
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: construir el array de columnas del INSERT respetando el orden
    const columnasFinales = [
      'CEDULA_LITE',
      'LITE',
      'COORDINADOR',
      'ESCUELA',
      'PROGRAMA',
      'DOCENTES',
      'CEDULA_DOCENTE',
      'FECHA_EVALUACION',
      ...questionColumns,
      'OBSERVACIONES'
    ];
    // esta linea sirve para: crear el string con columnas entre corchetes y separadas por coma
    const columnasSql = columnasFinales.map(c => `[${c}]`).join(', ');
    // esta linea sirve para: generar la lista de placeholders (?) para cada columna
    const placeholders = columnasFinales.map(() => '?').join(',');
    // esta linea sirve para: calcular la fecha actual en formato YYYY-MM-DD
    const fecha = new Date().toISOString().slice(0, 10);

    // esta linea sirve para: construir el arreglo de valores en el mismo orden que columnasFinales
    const valores = [
      evaluador,      // CEDULA_LITE (quien evalúa)
      LITE,           // LITE (nombre)
      COORDINADOR,
      ESCUELA,
      PROGRAMA,
      DOCENTES,       // nombre del docente
      CEDULA_DOCENTE, // cédula del docente (evaluado)
      fecha,
      ...respuestasNums,
      observaciones
    ];

    // esta linea sirve para: loguear el número total de columnas que se insertarán
    console.log(`[${reqId}] 🧾 Columnas finales (#): ${columnasFinales.length}`);
    // esta linea sirve para: loguear el número total de valores que se enviarán
    console.log(`[${reqId}] 🧾 Valores (#): ${valores.length}`);
    // esta linea sirve para: loguear una muestra de los valores (primeros 8 y últimos 3)
    console.log(`[${reqId}] 🧾 Primeros 8 valores meta:`, valores.slice(0, 8), '... Últimos 3:', valores.slice(-3));

    // esta linea sirve para: separar visualmente los bloques en los logs
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: indicar el bloque de ejecución del INSERT y confirmación
    // 6) INSERT + confirmación
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: tomar timestamp para medir el tiempo del INSERT
    const t3 = Date.now();
    // esta linea sirve para: loguear que se procederá a ejecutar el INSERT
    console.log(`[${reqId}] 🚀 Ejecutando INSERT en ${schema}.${table} ...`);
    // esta linea sirve para: ejecutar el INSERT dentro de TRY/CATCH de T-SQL y devolver filas afectadas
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
    // esta linea sirve para: loguear el tiempo que tomó el INSERT y la respuesta cruda
    console.log(`[${reqId}] ⏱️ INSERT ms: ${Date.now() - t3} | rows raw: ${JSON.stringify(rows)}`);

    // esta linea sirve para: extraer la bandera rows_affected de la consulta para saber si insertó
    const rowsAffected = Array.isArray(rows) && rows[0]?.rows_affected;
    // esta linea sirve para: loguear cuántas filas reporta el servidor como afectadas
    console.log(`[${reqId}] ✅ rows_affected:`, rowsAffected);

    // esta linea sirve para: separar visualmente los bloques en los logs
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: indicar el bloque de respuesta exitosa
    // 7) Responder OK
    // ─────────────────────────────────────────────────────────────
    // esta linea sirve para: calcular el tiempo total de la petición
    const totalMs = Date.now() - t0;
    // esta linea sirve para: loguear cierre exitoso con 201 y tiempo total
    console.log(`🏁 [Lite→Docente][${reqId}] FIN OK (201) en ${totalMs}ms`);
    // esta linea sirve para: responder 201 con información clara y debug opcional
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
      // esta linea sirve para: retornar datos útiles al frontend (nombres y cédulas)
      docente: DOCENTES,
      cedula_docente: CEDULA_DOCENTE,
      lite: LITE,
      cedula_lite: evaluador
    });

  // esta linea sirve para: capturar cualquier error de ejecución y responder 500
  } catch (err) {
    // esta linea sirve para: calcular el tiempo total aún en caso de error
    const totalMs = Date.now() - t0;
    // esta linea sirve para: loguear el error con su mensaje y tiempo total
    console.error(`💥 [Lite→Docente][${reqId}] EXCEPCIÓN:`, err?.message || err, '| ms:', totalMs);
    // esta linea sirve para: dejar un separador visual de fin con error
    console.log(`───── 💥 [Lite→Docente][${reqId}] FIN (500) ─────\n`);
    // esta linea sirve para: responder 500 con mensaje y, en DEV, con tiempos
    return res.status(500).json({
      acceso: false,
      insertado: false,
      mensaje: `Error interno del servidor: ${err?.message || err}`,
      debug: DEV ? { ms: { total: totalMs } } : undefined
    });
  }
// esta linea sirve para: cerrar el callback del endpoint POST
});

// esta linea sirve para: exportar el router para que index.js pueda montar la ruta
module.exports = router;
