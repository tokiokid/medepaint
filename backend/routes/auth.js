const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');



// Registro
router.post('/registro', async (req, res) => {
  const { nombre, correo, contraseña } = req.body;
  if (!nombre || !correo || !contraseña) return res.status(400).json({ error: 'Faltan campos' });

  const hash = await bcrypt.hash(contraseña, 10);
  const sql = 'INSERT INTO usuarios (nombre, correo, contraseña) VALUES (?, ?, ?)';
  db.query(sql, [nombre, correo, hash], (err) => {
    if (err) return res.status(500).json({ error: 'Correo ya registrado' });
    res.json({ message: 'Usuario registrado correctamente' });
  });
});

// Login
router.post('/login', (req, res) => {
  const { correo, contraseña } = req.body;
  const sql = 'SELECT * FROM usuarios WHERE correo = ?';
  db.query(sql, [correo], async (err, results) => {
    if (err || results.length === 0) return res.status(401).json({ error: 'Usuario no encontrado' });

    const usuario = results[0];
    const match = await bcrypt.compare(contraseña, usuario.contraseña);
    if (!match) return res.status(401).json({ error: 'Contraseña incorrecta' });

    res.json({ message: 'Login exitoso', usuario: { id: usuario.id, nombre: usuario.nombre } });
  });
});

router.post('/direccion', (req, res) => {
  const { direccion } = req.body;
  const usuarioId = req.session?.usuario?.id; 

  if (!usuarioId) return res.status(401).json({ error: 'Usuario no autenticado' });

  const sql = 'UPDATE usuarios SET direccion = ? WHERE id = ?';
  db.query(sql, [direccion, usuarioId], (err) => {
    if (err) return res.status(500).json({ error: 'Error al guardar la dirección' });
    res.json({ message: 'Dirección guardada correctamente' });
  });
});

module.exports = router;