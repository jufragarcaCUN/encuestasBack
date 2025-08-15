// esta li9nea sirve para: indicar la ruta y nombre del archivo en comentarios de cabecera
// 📁 Routes/Login.js
// esta li9nea sirve para: importar express para poder crear rutas y middlewares
const express = require('express');
// esta li9nea sirve para: importar el helper query que ejecuta SQL vía msnodesqlv8
const { query } = require('../conexion/Conexion'); // usamos msnodesqlv8 directo
// esta li9nea sirve para: crear una instancia de router de Express para agrupar endpoints
const router = express.Router();

// esta li9nea sirve para: dejar rastro en consola de que este router está cargado y cómo se conecta
console.log('➡️ Login.js: usando conexion/Conexion con msnodesqlv8 directo');

// esta li9nea sirve para: documentar que a continuación definimos el endpoint de login
//
// esta li9nea sirve para: documentar el método y la ruta HTTP expuesta
// POST /login
// esta li9nea sirve para: documentar el cuerpo esperado en la petición
// Body: { cedula: string|number, contrasena: string }
// esta li9nea sirve para: separar visualmente la documentación del código
//
/* esta li9nea sirve para: registrar el manejador del endpoint POST / (ruta base del router) */
router.post('/', async (req, res) => {
  // esta li9nea sirve para: iniciar un bloque try/catch y capturar errores del proceso de login
  try {
    // esta li9nea sirve para: extraer cédula y contraseña del cuerpo JSON de la petición
    const { cedula, contrasena } = req.body;

    // esta li9nea sirve para: validar que ambos campos fueron enviados; si no, responder 400
    if (!cedula || !contrasena) {
      // esta li9nea sirve para: devolver un JSON de error por datos faltantes
      return res.status(400).json({ acceso: false, mensaje: 'Se requieren cédula y contraseña.' });
    }

    // esta li9nea sirve para: normalizar la cédula a string y eliminar espacios
    const cedulaLimpia = String(cedula).trim();
    // esta li9nea sirve para: normalizar la contraseña a string y eliminar espacios
    const passLimpia   = String(contrasena).trim();

    // esta li9nea sirve para: ejecutar una consulta parametrizada con '?' que evita inyección SQL
    const rows = await query(
      // esta li9nea sirve para: especificar el SQL que selecciona la primera coincidencia por cédula y contraseña
      `
      SELECT TOP (1) CEDULA, ROL
      FROM [OPERACIONES].[contraseña_evaluacion_operacion]
      WHERE CEDULA = ? AND CONTRASENA = ?
      `,
      // esta li9nea sirve para: enviar los valores ordenados que remplazan los parámetros '?'
      [cedulaLimpia, passLimpia]
    );

    // esta li9nea sirve para: tomar la primera fila devuelta por la consulta (si existe)
    const row = rows[0];
    // esta li9nea sirve para: si no hay fila, devolver 401 indicando credenciales inválidas
    if (!row) {
      return res.status(401).json({ acceso: false, mensaje: 'Cédula o contraseña incorrectos' });
    }

    // esta li9nea sirve para: responder éxito sin exponer la contraseña al cliente
    return res.json({
      // esta li9nea sirve para: bandera de autorización exitosa
      acceso: true,
      // esta li9nea sirve para: mensaje de confirmación para el frontend
      mensaje: 'Inicio de sesión exitoso',
      // esta li9nea sirve para: devolver la cédula obtenida desde la BD
      cedula: row.CEDULA,
      // esta li9nea sirve para: devolver el rol asociado al usuario autenticado
      rol: row.ROL
    });

  // esta li9nea sirve para: capturar cualquier excepción ocurrida en el bloque try
  } catch (err) {
    // esta li9nea sirve para: loguear en consola el error detallado para diagnóstico
    console.error('❌ Error en /login:', err && err.message ? err.message : err);
    // esta li9nea sirve para: devolver un error genérico 500 al cliente
    return res.status(500).json({ acceso: false, mensaje: 'Error interno del servidor' });
  }
// esta li9nea sirve para: cerrar la función async del manejador POST
});

// esta li9nea sirve para: exportar el router para que pueda ser usado en index.js
module.exports = router;
