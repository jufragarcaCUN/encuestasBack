// auth-back/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Ruta base para prueba
app.get('/', (req, res) => {
  res.send('🌍 Backend funcionando correctamente');
});

// ✅ Login (profesor)
const loginRouter = require('./Routes/Login');
app.use('/login', loginRouter);

// ✅ Login Lite
const loginLiteRouter = require('./Routes/loginlite');
app.use('/loginlite', loginLiteRouter);

// ✅ Importación del enrutador para el coordinador.
// Se usa 'const', un nombre de variable y la función 'require' para importar el archivo.
const loginCoordinadorRouter = require('./Routes/LoginCoordinador');
app.use('/LoginCoordinador', loginLiteRouter);

// ✅ Uso del enrutador para una URL específica.
// La ruta es '/loginCoordinador', y usa la variable que acabas de importar.
app.use('/loginCoordinador', loginCoordinadorRouter);

// ✅ Respuestas
const respuestasRouter = require('./Routes/Respuestas');
app.use('/Respuestas', respuestasRouter);

// ✅ Docentes Evaluados
// Se importa y usa la ruta una sola vez para evitar el error de "Identifier has already been declared".
const docentesRouter = require('./Routes/DocentesEvaluados');
app.use('/DocentesEvaluados', docentesRouter);

// ✅ Recibir Encuestas Lite a Docente
const recibeEncuestasRouter = require('./Routes/recibeEncuestasLiteAdocente');
app.use('/recibeEncuestasLiteAdocente', recibeEncuestasRouter);

// ✅ Recibir Encuestas Lite a Docente
const LiteEvaluadosRouter = require('./Routes/LiteEvaluados');
app.use('/LiteEvaluados', LiteEvaluadosRouter);

// ✅ Recibir Encuestas Lite a Docente
const recibeEncuestasLiteAcoordinadorRouter = require('./Routes/recibeEncuestasLiteAcoordinador');
app.use('/recibeEncuestasLiteAcoordinador', recibeEncuestasLiteAcoordinadorRouter);



// ✅ Recibir Encuestas Lite a Docente
const recibeEncuestasCoordinadorAliteRouter = require('./Routes/recibeEncuestasCoordinadorAlite');
app.use('/recibeEncuestasCoordinadorAlite', recibeEncuestasCoordinadorAliteRouter);

// ✅ Recibir Encuestas Lite a Docente
const CargaCoordinadoresRouter = require('./Routes/CargaCoordinadores');
app.use('/CargaCoordinadores', CargaCoordinadoresRouter);


// ✅ Recibir Encuestas de coordinador a coordinador
const recibeEncuestasCoordinadorACoordinadorRouter = require('./Routes/recibeEncuestasCoordinadorACoordinador');
app.use('/recibeEncuestasCoordinadorACoordinador', recibeEncuestasCoordinadorACoordinadorRouter);

// Servidor principal
app.listen(port, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${port}`);
});
