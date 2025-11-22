const express = require('express');
const router = express.Router();
const db = require('../db');

// Obtener carrito de un usuario
router.get('/:usuarioId', (req, res) => {
  const usuarioId = req.params.usuarioId;
  const sql = `
    SELECT c.producto_id, c.cantidad, c.subtotal,
           p.nombre, p.precio, p.imagen
    FROM carrito c
    JOIN productos p ON c.producto_id = p.id
    WHERE c.usuario_id = ?
  `;
  db.query(sql, [usuarioId], (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener carrito' });
    res.json(results);
  });
});

// Agregar producto al carrito
router.post('/', (req, res) => {
  const { usuarioId, producto_id, cantidad } = req.body;

  if (!usuarioId || !producto_id || !cantidad) {
    return res.status(400).json({ error: 'Faltan datos para agregar al carrito' });
  }

  db.query('SELECT precio FROM productos WHERE id = ?', [producto_id], (err, result) => {
    if (err || result.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });

    const precio = result[0].precio;
    const subtotal = precio * cantidad;

    const sql = `
      INSERT INTO carrito (usuario_id, producto_id, cantidad, subtotal)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        cantidad = cantidad + VALUES(cantidad),
        subtotal = subtotal + VALUES(subtotal)
    `;
    db.query(sql, [usuarioId, producto_id, cantidad, subtotal], (err2) => {
      if (err2) return res.status(500).json({ error: 'Error al agregar al carrito' });
      res.json({ message: 'Producto agregado al carrito correctamente' });
    });
  });
});

module.exports = router;