// Esta linea sirve para importar el módulo 'express'.
const express = require('express');
// Esta linea sirve para importar el módulo 'child_process' y su función 'spawn'.
const { spawn } = require('child_process');

// Esta linea sirve para crear un nuevo router de express.
const router = express.Router();

// Esta linea sirve para definir una ruta POST en la raíz del router.
router.post('/', (req, res) => {
  // Esta linea sirve para extraer 'cedula' y 'contrasena' del cuerpo de la petición.
  const { cedula, contrasena } = req.body;

  // Esta linea sirve para validar si la cédula o la contraseña están ausentes.
  if (typeof cedula === 'undefined' || typeof contrasena === 'undefined') {
    // Esta linea sirve para imprimir una advertencia en la consola.
    console.warn('⚠️ Faltan campos requeridos:', { cedula, contrasena });
    // Esta linea sirve para enviar una respuesta de error 400.
    return res.status(400).json({
      // Esta linea sirve para indicar que el acceso es falso.
      acceso: false,
      // Esta linea sirve para enviar un mensaje de error al cliente.
      mensaje: 'Se requieren cédula y contraseña.'
    });
  }

  // Esta linea sirve para registrar en la consola los datos recibidos.
  console.log('📥 Datos recibidos del frontend en loginlite:', { cedula, contrasena });

  // Esta linea sirve para ejecutar un script de Python con la cédula y la contraseña como argumentos.
  const python = spawn('python', ['./conexion/ConsultasLite.py', cedula, contrasena]);

  // Esta linea sirve para inicializar una variable para almacenar la salida estándar del script.
  let salida = '';
  // Esta linea sirve para inicializar una variable para almacenar los errores del script.
  let error = '';

  // Esta linea sirve para capturar los datos de la salida estándar del proceso Python.
  python.stdout.on('data', (data) => {
    // Esta linea sirve para concatenar los datos a la variable 'salida'.
    salida += data.toString();
    // Esta linea sirve para registrar la salida en la consola.
    console.log('📤 STDOUT Python:', data.toString());
  });

  // Esta linea sirve para capturar los datos de la salida de error del proceso Python.
  python.stderr.on('data', (data) => {
    // Esta linea sirve para concatenar los datos de error a la variable 'error'.
    error += data.toString();
    // Esta linea sirve para registrar el error en la consola.
    console.error('🛑 STDERR Python:', data.toString());
  });

  // Esta linea sirve para manejar el evento cuando el proceso Python se cierra.
  python.on('close', (code) => {
    // Esta linea sirve para registrar el código de salida del proceso.
    console.log(`📦 Código de salida del proceso Python: ${code}`);

    // Esta linea sirve para verificar si el código de salida no es 0 o si hubo errores.
    if (code !== 0 || error) {
      // Esta linea sirve para registrar el error en la consola.
      console.error('❌ Error en Python:', error || salida);
      // Esta linea sirve para enviar una respuesta de error 500 al cliente.
      return res.status(500).json({
        // Esta linea sirve para indicar que el acceso es falso.
        acceso: false,
        // Esta linea sirve para enviar un mensaje de error.
        mensaje: 'Error al ejecutar el script de Python'
      });
    }

    // Esta linea sirve para verificar si la salida del script está vacía.
    if (!salida.trim()) {
      // Esta linea sirve para registrar una advertencia en la consola.
      console.warn('⚠️ El script no devolvió nada.');
      // Esta linea sirve para enviar una respuesta de error 500.
      return res.status(500).json({
        // Esta linea sirve para indicar que el acceso es falso.
        acceso: false,
        // Esta linea sirve para enviar un mensaje de error.
        mensaje: 'Respuesta vacía del script Python'
      });
    }

    try {
      // Esta linea sirve para intentar parsear la salida como JSON.
      const respuesta = JSON.parse(salida);

      // Esta linea sirve para enviar la respuesta JSON al cliente.
      return res.json(respuesta);
    } catch (e) {
      // Esta linea sirve para capturar errores de parseo JSON.
      console.error('❌ Error al parsear JSON:', e);
      // Esta linea sirve para registrar la salida completa que falló.
      console.error('📄 Salida completa que falló:', salida);
      // Esta linea sirve para enviar una respuesta de error 500.
      return res.status(500).json({
        // Esta linea sirve para indicar que el acceso es falso.
        acceso: false,
        // Esta linea sirve para enviar un mensaje de error.
        mensaje: 'Respuesta inválida del script Python'
      });
    }
  });
});

// Esta linea sirve para exportar el router para que pueda ser usado en otros archivos.
module.exports = router;