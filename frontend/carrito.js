const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', (req, res) => {
  const { usuarioId, producto_id, cantidad } = req.body;

  if (!usuarioId || !producto_id || !cantidad) {
    return res.status(400).json({ error: 'Faltan datos para agregar al carrito' });
  }

  // Consultar el precio del producto
  db.query('SELECT precio FROM productos WHERE id = ?', [producto_id], (err, result) => {
    if (err) {
      console.error('Error SQL precio:', err);
      return res.status(500).json({ error: 'Error interno (precio)' });
    }

    if (result.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const precio = result[0].precio;
    const subtotal = precio * cantidad;

    const sql = `
      INSERT INTO carrito (usuario_id, producto_id, cantidad, subtotal)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        cantidad = carrito.cantidad + VALUES(cantidad),
        subtotal = (carrito.cantidad + VALUES(cantidad)) * ?
    `;

    db.query(sql, [usuarioId, producto_id, cantidad, subtotal, precio], (err2) => {
      if (err2) {
        console.error('Error SQL carrito:', err2);
        return res.status(500).json({ error: 'Error al agregar al carrito' });
      }

      res.json({ message: 'Producto agregado al carrito correctamente' });
    });
  });
});

module.exports = router;
