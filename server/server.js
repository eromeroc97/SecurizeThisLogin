// ⚠️ CÓDIGO INTENCIONALMENTE INSEGURO — NO USAR EN PRODUCCIÓN
const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 3001;

// Inseguro: CORS abierto a todo
app.use(cors({ origin: '*' }));

// (Deliberadamente evitamos body-parser: usaremos GET con querystring)

// Inseguro: credenciales en texto claro en un JSON local
const users = JSON.parse(fs.readFileSync('./users.json', 'utf8'));

// Inseguro: "token" sin firma ni expiración
function makeToken(username) {
  return Buffer.from(`${username}:${Date.now()}`).toString('base64');
}

// Inseguro: Login por GET con credenciales en la URL
app.get('/login', (req, res) => {
  const { username, password } = req.query;
  if (!username || !password) {
    return res.status(400).json({ error: 'Faltan parámetros: username y password' });
  }

  const user = users.find(u => u.username === username);
  if (!user) {
    // Inseguro: permite enumeración de usuarios
    return res.status(404).json({ error: 'Usuario no existe' });
  }

  if (user.password !== password) {
    return res.status(401).json({ error: 'Contraseña incorrecta' });
  }

  const token = makeToken(username);
  // Inseguro: devolvemos el token en el cuerpo; el cliente lo guardará en localStorage
  res.json({ token, username });
});

// Inseguro: Registro por GET escribiendo en JSON
app.get('/register', (req, res) => {
  const { username, password } = req.query;
  if (!username || !password) {
    return res.status(400).json({ error: 'Faltan parámetros: username y password' });
  }

  const exists = users.find(u => u.username === username);
  if (exists) {
    return res.status(409).json({ error: 'Usuario ya existe' });
  }

  const newUser = { username, password };
  users.push(newUser);

  try {
    fs.writeFileSync('./users.json', JSON.stringify(users, null, 2), 'utf8');
  } catch (e) {
    return res.status(500).json({ error: 'No se pudo guardar el usuario' });
  }

  const token = makeToken(username);
  res.json({ token, username });
});

app.listen(PORT, () => {
  console.log(`Insecure auth server en http://localhost:${PORT}`);
});