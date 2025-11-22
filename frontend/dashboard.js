

const API_BASE = 'http://localhost:3000/api';
const POLL_INTERVAL_MS = 5000; // ajustar según necesidad

// Verificar sesión y elementos del DOM
const usuarioId = localStorage.getItem('usuarioId');
if (!usuarioId) {
  window.location.href = 'login.html';
}

const contenedor = document.getElementById('lista-pedidos');
const btnLogout = document.getElementById('btnLogout');
const pedidoModalEl = document.getElementById('pedidoModal');
const pedidoModal = new bootstrap.Modal(pedidoModalEl);
const pedidoModalBody = document.getElementById('pedidoModalBody');

btnLogout?.addEventListener('click', () => {
  localStorage.removeItem('usuario');
  localStorage.removeItem('usuarioId');
  window.location.href = 'login.html';
});

// Renderizar lista de pedidos
function renderPedidos(pedidos) {
  contenedor.innerHTML = '';

  if (!pedidos || pedidos.length === 0) {
    contenedor.innerHTML = '<p class="text-center">No tienes pedidos registrados.</p>';
    return;
  }

  pedidos.forEach(pedido => {
    let productos = [];
    try {
      productos = typeof pedido.productos === 'string' ? JSON.parse(pedido.productos) : pedido.productos;
    } catch (e) {
      productos = [];
      console.error('Error parseando productos del pedido', pedido.id, e);
    }

    const card = document.createElement('div');
    card.className = 'border-bottom py-3';
    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-start gap-3">
        <div>
          <h5 class="fw-bold mb-1">Pedido #${pedido.id}</h5>
          <div class="text-muted small">${new Date(pedido.fecha).toLocaleString()}</div>
          <div class="mt-2">Total: <span class="text-success fw-bold">$${Number(pedido.total).toLocaleString()}</span></div>
          <div>Estado: <span class="fw-semibold text-warning">${pedido.estado || 'pendiente'}</span></div>
        </div>
        <div class="text-end">
          <button class="btn btn-sm btn-outline-light btn-detalles" data-id="${pedido.id}">Ver detalles</button>
        </div>
      </div>
      <div class="mt-2">
        <small class="text-muted">Productos: ${productos.length}</small>
      </div>
    `;
    contenedor.appendChild(card);
  });

  // Delegación: asignar evento a botones "Ver detalles"
  contenedor.querySelectorAll('.btn-detalles').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      abrirModalPedido(id);
    });
  });
}

// Cargar pedidos desde la API
async function cargarPedidos() {
  try {
    const res = await fetch(`${API_BASE}/pedidos/usuario/${usuarioId}`);
    if (!res.ok) throw new Error('Error al obtener pedidos');
    const pedidos = await res.json();
    renderPedidos(pedidos);
  } catch (err) {
    console.error('Error al cargar pedidos:', err);
    contenedor.innerHTML = '<p class="text-danger text-center">Error al cargar los pedidos.</p>';
  }
}

// Abrir modal con detalle del pedido (requiere GET /api/pedidos/:id en backend)
async function abrirModalPedido(pedidoId) {
  pedidoModalBody.innerHTML = '<div class="text-center">Cargando...</div>';
  pedidoModal.show();

  try {
    const res = await fetch(`${API_BASE}/pedidos/${pedidoId}`);
    if (!res.ok) throw new Error('Error al obtener detalle del pedido');
    const pedido = await res.json();

    let productos = [];
    try {
      productos = typeof pedido.productos === 'string' ? JSON.parse(pedido.productos) : pedido.productos;
    } catch (e) {
      productos = [];
    }

    const direccion = pedido.direccion || pedido.direccion_envio || null;

    pedidoModalBody.innerHTML = `
      <h6 class="fw-bold">Pedido #${pedido.id}</h6>
      <div class="text-muted small mb-2">${new Date(pedido.fecha).toLocaleString()}</div>

      <div class="mb-3">
        <strong>Productos</strong>
        <ul class="list-group list-group-flush mt-2">
          ${productos.map(it => `
            <li class="list-group-item bg-dark text-light d-flex justify-content-between">
              <span>${it.nombre} x${it.cantidad}</span>
              <span>$${(it.subtotal ?? 0).toLocaleString()}</span>
            </li>
          `).join('')}
        </ul>
      </div>

      <div class="mb-2"><strong>Total:</strong> <span class="text-success fw-bold">$${Number(pedido.total).toLocaleString()}</span></div>
      <div class="mb-2"><strong>Estado:</strong> ${pedido.estado || 'pendiente'}</div>

      <div class="mt-3">
        <strong>Dirección de envío</strong>
        <div class="mt-1 text-light">
          ${direccion ? `<div class="small text-break">${direccion}</div>` : '<div class="small text-muted">No se registró dirección</div>'}
        </div>
      </div>
    `;
  } catch (err) {
    console.error('Error cargando detalle del pedido:', err);
    pedidoModalBody.innerHTML = '<div class="text-danger text-center">Error al cargar el detalle del pedido.</div>';
  }
}

// Inicialización: primera carga y polling para ver nuevas órdenes
cargarPedidos();
const poller = setInterval(cargarPedidos, POLL_INTERVAL_MS);
window.addEventListener('beforeunload', () => clearInterval(poller));