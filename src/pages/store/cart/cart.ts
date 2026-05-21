import type { CartItem } from '../../../types/product';

// Referencias al DOM, se capturan los contenedores principales
const contenedorItems = document.querySelector('.contenedorItemsCarrito') as HTMLElement;
const precioTotalElemento = document.querySelector('.precioTotal') as HTMLSpanElement;
const btnComprar = document.querySelector('.btnComprar') as HTMLButtonElement;

// Traemos el array guardado desde home.ts
let carrito: CartItem[] = JSON.parse(localStorage.getItem('carrito') || '[]');

// RENDERIZADO DEL CARRITO
function renderCarrito() {
    if (!contenedorItems) return;

    // Si no hay productos, se muestre un mensaje
    if (carrito.length === 0) {
        contenedorItems.innerHTML = '<p class="carritoVacio">El carrito está vacío. ¡Ve al catálogo y agrega productos!</p>';
        if (precioTotalElemento) precioTotalElemento.textContent = '$0';
        return;
    }

    let html = '';
    let totalPrecio = 0; // Acumulador para el precio total

    carrito.forEach(item => { 
        const subtotal = item.precio * item.cantidad; // Subtotal
        totalPrecio += subtotal; // Sumamos al acumulador precio total

        html += `
            <article class="cartItem">
                <div class="cartItemDetalle">
                    <img src="/assets/images/${item.imagen}" alt="${item.nombre}" class="cartItemImg">
                    <div class="cartItemTexto">
                        <h4 class="cartItemNombre">${item.nombre}</h4>
                        <p class="cartItemPrecioUnitario">$${item.precio.toLocaleString('es-AR')} c/u</p>
                    </div>
                </div>
                
                <div class="cartItemControles">
                    <div class="cartItemCantidad">
                        <button class="btnCantidad btnRestar" data-id="${item.id}">-</button>
                        <span class="cantidadNum">${item.cantidad}</span>
                        <button class="btnCantidad btnSumar" data-id="${item.id}">+</button>
                    </div>
                    <span class="cartItemSubtotal">$${subtotal.toLocaleString('es-AR')}</span>
                    <button class="btnEliminar" data-id="${item.id}">Eliminar</button>
                </div>
            </article>
        `;
    });

    contenedorItems.innerHTML = html;

    if (precioTotalElemento) {
        precioTotalElemento.textContent = `$${totalPrecio.toLocaleString('es-AR')}`;
    }
}

// Función para guardar en memoria y renderizar los nuevos cálculos
function guardarYRefrescar() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
    renderCarrito();
}


// EVENTOS DEL CARRITO
document.addEventListener('DOMContentLoaded', () => {
    renderCarrito();

    // Modificación de Cantidades
    if (contenedorItems) {
        contenedorItems.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;
            const productoId = Number(target.getAttribute('data-id'));
            
            if (!productoId) return;

            const item = carrito.find(p => p.id === productoId);

            // SUMAR
            if (target.classList.contains('btnSumar') && item) {
                item.cantidad += 1;
                guardarYRefrescar();
            } 
            
            // RESTAR
            else if (target.classList.contains('btnRestar') && item) {
                item.cantidad -= 1;
                
                // Si baja de 1 unidad, eliminamos el producto del array usando filter
                if (item.cantidad <= 0) {
                    carrito = carrito.filter(p => p.id !== productoId);
                }
                guardarYRefrescar();
            } 
            
            // ELIMINAR
            else if (target.classList.contains('btnEliminar')) {
                carrito = carrito.filter(p => p.id !== productoId); // Reescribimos el array dejando afuera al producto clickeado
                guardarYRefrescar();
            }
        });
    }

    // Finalizar compra
    if (btnComprar) {
        btnComprar.addEventListener('click', () => {
            if (carrito.length === 0) return;

            alert('¡Preparando pedido! Muchas gracias por su compra.');

            // Vaciamos el array local y borramos el registro del LocalStorage
            carrito = [];
            localStorage.removeItem('carrito');
            renderCarrito();
        });
    }
});