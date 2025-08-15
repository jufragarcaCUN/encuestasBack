// esta linea sirve para: indicar el nombre/propósito del archivo y que es una ruta Node sin Python
// 📁 Routes/LitesPorCoordinador.js — LITEs por COORDINADOR (Node puro)
// esta linea sirve para: importar Express para crear el router HTTP
const express = require('express');
// esta linea sirve para: importar la función query (msnodesqlv8) para ejecutar SQL Server desde Node
const { query } = require('../conexion/Conexion');
// esta linea sirve para: instanciar el router de Express donde definiremos el endpoint
const router = express.Router();

// esta linea sirve para: loguear que el módulo se cargó correctamente
console.log('🛠️ [BOOT] /LitesPorCoordinador cargado');

// esta linea sirve para: definir el endpoint POST que devolverá LITEs asociados a un coordinador
router.post('/', async (req, res) => {
  // esta linea sirve para: generar un ID único por petición para correlacionar logs
  const reqId = `${Date.now()}-${Math.random().toString(16).slice(2,8)}`;
  // esta linea sirve para: tomar el tiempo inicial para métricas de rendimiento
  const t0 = Date.now();
  // esta linea sirve para: envolver la lógica del endpoint en un bloque try/catch
  try {
    // esta linea sirve para: obtener la cédula del coordinador enviada desde el frontend y normalizarla
    const cedulaCoordinador = (req.body?.cedula ?? '').toString().trim();
    // esta linea sirve para: validar que se haya enviado la cédula y responder 400 si falta
    if (!cedulaCoordinador) {
      return res.status(400).json({ acceso:false, mensaje:'Se requiere la cédula.' });
    }

    // esta linea sirve para: ejecutar la consulta que trae los LITEs bajo ese coordinador
    const filas = await query(`
      SELECT DISTINCT CEDULA_LITE, LITE
      FROM OPERACIONES.JERARQUIA_DOCENTE
      WHERE CEDULA_COORDINADOR = ?
      ORDER BY LITE
    `, [cedulaCoordinador]); // esta linea sirve para: pasar la cédula como parámetro seguro a la consulta

    // esta linea sirve para: mapear el resultado SQL al contrato esperado por el frontend
    const lites = (filas || []).map(f => ({
      cedula_lite: String(f.CEDULA_LITE), // esta linea sirve para: asegurar que la cédula sea string
      nombre_lite: f.LITE                  // esta linea sirve para: exponer el nombre del LITE
    }));

    // esta linea sirve para: responder con la lista de LITEs al frontend
    return res.json(lites);
  } catch (err) {
    // esta linea sirve para: loguear cualquier error inesperado con su identificador de petición
    console.error(`[${reqId}] 💥`, err?.message || err);
    // esta linea sirve para: responder 500 en caso de fallo interno
    return res.status(500).json({ acceso:false, mensaje:'Error' });
  }
}); // esta linea sirve para: cerrar la definición del endpoint POST

// esta linea sirve para: exportar el router para que pueda ser montado en app.use(...)
module.exports = router;
