const express = require('express');
const router = express.Router();
const db = require('../db');

function isValidNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

router.post('/nuevo', (req, res) => {
  console.log('--- /api/pedidos/nuevo request start ---');
  console.log('Headers:', req.headers);
  console.log('Body raw:', req.body);

  const { usuarioId, productos, total } = req.body || {};

  if (!usuarioId) {
    console.warn('Falta usuarioId');
    return res.status(400).json({ error: 'Falta usuarioId' });
  }
  if (!Array.isArray(productos) || productos.length === 0) {
    console.warn('Productos inválidos:', productos);
    return res.status(400).json({ error: 'Productos inválidos' });
  }
  const totalNum = typeof total === 'string' ? Number(total.replace(/[^\d.-]/g, '')) : total;
  if (!isValidNumber(totalNum)) {
    console.warn('Total inválido:', total);
    return res.status(400).json({ error: 'Total inválido' });
  }

  // Verificar existencia de usuario (útil para errores FK)
  db.query('SELECT id FROM usuarios WHERE id = ?', [usuarioId], (uErr, uRes) => {
    if (uErr) {
      console.error('Error consultando usuario:', uErr);
      return res.status(500).json({ error: 'Error verificando usuario' });
    }
    if (!uRes || uRes.length === 0) {
      console.warn('Usuario no encontrado:', usuarioId);
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const productosJson = JSON.stringify(productos);
    const sql = 'INSERT INTO pedidos (usuario_id, productos, total) VALUES (?, ?, ?)';
    db.query(sql, [usuarioId, productosJson, Math.round(totalNum)], (err, result) => {
      if (err) {
        console.error('SQL INSERT error:', err);
        
        return res.status(500).json({ error: 'Error al guardar el pedido', detail: err.code || err.message });
      }
      console.log('Pedido insertado id:', result.insertId);
      console.log('--- /api/pedidos/nuevo request end ---');
      return res.json({ message: 'Pedido guardado correctamente', pedidoId: result.insertId });
    });
  });
});

module.exports = router;