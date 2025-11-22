// auth.js - Registro y login (compatible con /api/auth/registro y /api/auth/login)

// Si ya hay sesión en localStorage, redirigir al carrito
if (localStorage.getItem('usuario')) {
  window.location.href = 'carrito.html';
}

/************************************
 *      REGISTRO DE USUARIO
 ************************************/
const formRegistro = document.querySelector('#form-registro');

formRegistro?.addEventListener('submit', e => {
  e.preventDefault();

  const form = e.target;
  const contraseña = form.contraseña.value;
  const confirmar = form.confirm_password.value;

  // Validación de contraseñas
  if (contraseña !== confirmar) {
    alert('Las contraseñas no coinciden');
    return;
  }

  const data = {
    nombre: form.nombre.value.trim(),
    correo: form.correo.value.trim(),
    contraseña: contraseña
  };

  fetch('http://localhost:3000/api/auth/registro', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
    .then(res => res.json())
    .then(resp => {
      if (resp.message) {
        const toastEl = document.getElementById('registroToast');
        if (toastEl) {
          const toast = new bootstrap.Toast(toastEl);
          toast.show();
        }

        // Redirigir al login
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1500);
      } else {
        alert(resp.error || 'Error desconocido al registrar');
      }
    })
    .catch(err => {
      console.error('Error en registro:', err);
      alert('Error al registrar. Verifica el servidor.');
    });
});

//Login de usuario

const formLogin = document.querySelector('#form-login');

formLogin?.addEventListener('submit', e => {
  e.preventDefault();

  const form = e.target;

  const data = {
    correo: form.correo.value.trim(),
    contraseña: form.contraseña.value
  };

  fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
    .then(res => res.json())
    .then(resp => {
      if (resp.usuario) {
        
        localStorage.setItem('usuario', JSON.stringify(resp.usuario));
        localStorage.setItem('usuarioId', resp.usuario.id);

        // Mostrar mensaje personalizado en el toast si existe
        const toastBody = document.querySelector('#loginToast .toast-body');
        if (toastBody) toastBody.textContent = `¡Bienvenido, ${resp.usuario.nombre}!`;

        const toastEl = document.getElementById('loginToast');
        if (toastEl) {
          const toast = new bootstrap.Toast(toastEl);
          toast.show();
        }

        // Redirigir al carrito después de un breve delay
        setTimeout(() => {
          window.location.href = 'carrito.html';
        }, 1200);

      } else {
        alert(resp.error || 'Error al iniciar sesión');
      }
    })
    .catch(err => {
      console.error('Error en login:', err);
      alert('Error al conectar con el servidor.');
    });
});

// Función de cierre de sesión (opcional, usar desde botón en navbar)
function logout() {
  localStorage.removeItem('usuario');
  localStorage.removeItem('usuarioId');
  window.location.href = 'login.html';
}

// Exponer logout globalmente si lo vas a llamar desde HTML
window.logout = logout;