// Importamos las librerías necesarias
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3000;

/*
Clave secreta para firmar los JWT.
En proyectos reales esto debe ir en variables de entorno (.env)
*/
const SECRET_KEY = 'tuClaveSecretaSuperSegura123';

/*
Simulación de base de datos.
Aquí almacenaremos los usuarios registrados.
Cada usuario tendrá:
{
  username: string,
  password: hashedPassword
}
*/
const users = [];

/*
Middleware para poder leer JSON enviado en el body
*/
app.use(express.json());

/*
Middleware para servir archivos estáticos del frontend
*/
app.use(express.static('public'));

/* ======================================================
ENDPOINT: REGISTRO DE USUARIO
POST /register
====================================================== */

app.post('/register', async (req, res) => {

  const { username, password } = req.body;

  // Validación básica
  if (!username || !password) {
    return res.status(400).json({
      error: 'Debe enviar username y password'
    });
  }

  // Verificar si el usuario ya existe
  const userExists = users.find(u => u.username === username);

  if (userExists) {
    return res.status(409).json({
      error: 'El nombre de usuario ya está en uso.'
    });
  }

  try {

    /*
    Hash de contraseña
    bcrypt genera un hash seguro usando salt rounds
    */
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear nuevo usuario
    const newUser = {
      username,
      password: hashedPassword
    };

    // Guardarlo en el array
    users.push(newUser);

    console.log('Usuario registrado:', newUser);

    res.status(201).json({
      mensaje: 'Usuario registrado exitosamente'
    });

  } catch (error) {

    res.status(500).json({
      error: 'Error al registrar usuario'
    });

  }

});

/* ======================================================
ENDPOINT: LOGIN
POST /login
====================================================== */

app.post('/login', async (req, res) => {

  const { username, password } = req.body;

  // Buscar usuario
  const user = users.find(u => u.username === username);

  if (!user) {
    return res.status(401).json({
      error: 'Credenciales inválidas'
    });
  }

  try {

    /*
    Comparamos la contraseña enviada
    con el hash almacenado
    */
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        error: 'Credenciales inválidas'
      });
    }

    /*
    Creamos el payload del token.
    Nunca incluir contraseñas ni datos sensibles.
    */
    const payload = {
      username: user.username,
      rol: 'usuario'
    };

    /*
    Generamos el token JWT
    expiresIn define la duración del token
    */
    const token = jwt.sign(payload, SECRET_KEY, {
      expiresIn: '1h'
    });

    res.json({ token });

  } catch (error) {

    res.status(500).json({
      error: 'Error en login'
    });

  }

});

/* ======================================================
MIDDLEWARE DE VERIFICACIÓN DE TOKEN
====================================================== */

function verificarToken(req, res, next) {

  /*
  El token se envía en el header Authorization
  Authorization: Bearer TOKEN
  */
  const authHeader = req.headers['authorization'];

  // Si no existe header
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(403).json({
      error: 'Acceso denegado. Se requiere token.'
    });
  }

  // Extraer token
  const token = authHeader.split(' ')[1];

  try {

    /*
    Verificar el token
    */
    const payloadDecodificado = jwt.verify(token, SECRET_KEY);

    /*
    Guardamos los datos del usuario
    en el request
    */
    req.usuario = payloadDecodificado;

    next();

  } catch (error) {

    res.status(403).json({
      error: 'Token inválido o expirado.'
    });

  }

}

/* ======================================================
RUTA PROTEGIDA
====================================================== */

app.get('/perfil', verificarToken, (req, res) => {

  res.json({
    mensaje: 'Acceso concedido al perfil',
    usuario: req.usuario
  });

});

/* ======================================================
INICIAR SERVIDOR
====================================================== */

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});