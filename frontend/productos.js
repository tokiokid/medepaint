const contenedor = document.getElementById("productos-container");

function filtrarProductos(categoria) {
  fetch('http://localhost:3000/api/productos')
    .then(res => res.json())
    .then(productos => {
      contenedor.innerHTML = "";
      const filtrados = categoria === "todos"
        ? productos
        : productos.filter(p => p.categoria === categoria);

      filtrados.forEach(producto => {
        const card = document.createElement("div");
        card.className = "col-md-4 mb-4";
        card.innerHTML = `
          <div class="card h-100 shadow-sm">
            <img src="${producto.imagen}" class="card-img-top" alt="${producto.nombre}">
            <div class="card-body d-flex flex-column justify-content-between">
              <h5 class="card-title">${producto.nombre}</h5>
              <p class="card-text text-muted">${producto.descripcion}</p>
              <p class="card-text fw-bold">$${producto.precio.toLocaleString()}</p>
              <button class="btn btn-dark w-100" onclick="agregarAlCarrito(${producto.id})">
                <i class="fa-solid fa-cart-plus me-2"></i>Agregar al Carrito
              </button>
            </div>
          </div>
        `;
        contenedor.appendChild(card);
      });
    });
}

function agregarAlCarrito(id) {
  alert(`Producto ${id} agregado al carrito`);
}

window.onload = () => filtrarProductos('todos');