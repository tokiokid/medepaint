const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const productosRoutes = require('./routes/productos');



// Middleware
app.use(cors());
app.use(express.json());

// Servir archivos estáticos desde la carpeta frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// API de productos
app.use('/api/productos', productosRoutes);

// Ruta raíz: redirige a productos.html
app.get('/productos', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/productos.html'));
});
// Iniciar servidor
app.listen(3000, () => {
  console.log('Servidor corriendo en http://localhost:3000');
});