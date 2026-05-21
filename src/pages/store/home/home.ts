import { PRODUCTS, getCategories } from '../../../data/data';
import type { Product, CartItem } from '../../../types/product';
import type { ICategory } from '../../../types/categoria';

// Referencias al DOM, se capturan los contenedores principales
const categoriasContainer = document.querySelector('.categoriasContainer') as HTMLUListElement;
const contenedorProductos = document.getElementById('contenedorProductos') as HTMLElement;

// FUNCIÓN PARA RENDERIZADO DE CATEGORIAS
function renderCategorias(categorias: ICategory[]) {
    if (!categoriasContainer) return;

    // Empezamos con el botón "Todos los productos" por defecto
    let html = `
        <li>
            <button class="categoryBtn active" data-category="all">
                Todos los productos
            </button>
        </li>
    `;

    // Recorremos el array y agregamos un botón por cada categoría usando su ID en un data-attribute
    categorias.forEach(categoria => {
        html += `
            <li>
                <button class="categoryBtn" data-category="${categoria.id}">
                    ${categoria.nombre}
                </button>
            </li>
        `;
    });

    categoriasContainer.innerHTML = html;
}

// FUNCIÓN PARA RENDERIZADO PRODUCTOS
function renderProductos(productos: Product[]) {
    if (!contenedorProductos) return;

    // Mensaje en caso de búsqueda vacía
    if (productos.length === 0) {
        contenedorProductos.innerHTML = `
            <div class="mensajeBusquedaVacia">
                <p>No se encontraron productos que coincidan con tu búsqueda.</p>
            </div>
        `;
        return;
    }

    let html = '';

    productos.forEach(producto => {
        
        const primeraCategoria = producto.categorias[0]; // Seleccionamos el primer objeto del array categorías
        
        // Validación de seguridad
        const nombreCategoria = primeraCategoria && primeraCategoria.nombre 
            ? primeraCategoria.nombre.toUpperCase() 
            : 'SIN CATEGORÍA';
        
        const precioFormateado = producto.precio.toLocaleString('es-AR'); // Método para formatear números

        // Construimos la tarjeta inyectando las variables
        html += `
            <article class="productCard">
                <img src="/assets/images/${producto.imagen}" alt="${producto.nombre}">
                <span class="productCategory">${nombreCategoria}</span>
                <h3 class="productName">${producto.nombre}</h3>
                <p class="productDesc">${producto.descripcion}</p>
                <div class="productFooter">
                    <span class="productPrice">$${precioFormateado}</span>
                    <button class="addBtn" data-id="${producto.id}">Agregar</button>
                </div>
            </article>
        `;
    });

    contenedorProductos.innerHTML = html;
}

// ESTADO DEL CARRITO
let carrito: CartItem[] = JSON.parse(localStorage.getItem('carrito') || '[]'); // Leemos el LocalStorage. Si no hay nada guardado, inicializamos un array vacío [].

function actualizarContadorCarrito() {
    const contadorElemento = document.querySelector('.contadorCarrito') as HTMLSpanElement;
    if (contadorElemento) {
        const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0); // Método .reduce para sumar la propiedad 'cantidad' de todos los ítems en el array
        contadorElemento.textContent = `(${totalItems})`;
    }
}

// EVENTOS AL CARGAR LA PÁGINA
document.addEventListener('DOMContentLoaded', () => {
    
    // Renderizado
    if (categoriasContainer && contenedorProductos) {
        const categoriasActivas = getCategories();
        renderCategorias(categoriasActivas);
        renderProductos(PRODUCTS);
    } else {
        console.error("Error en el HTML");
    }

    // Buscador de Texto
    const formBuscador = document.querySelector('.buscador') as HTMLFormElement;
    const inputBuscador = document.getElementById('buscarProducto') as HTMLInputElement;

    if (formBuscador && inputBuscador) {
        formBuscador.addEventListener('submit', (e) => {
            e.preventDefault(); // Evitamos que la página se recargue con Enter
        });

        inputBuscador.addEventListener('input', (e) => {  // input reacciona mietras se escribe
            
            const textoBusqueda = (e.target as HTMLInputElement).value.toLowerCase();
            
            const productosFiltrados = PRODUCTS.filter(producto => {  // filter crea una nueva lista según el filtro
                const nombreProducto = producto.nombre.toLowerCase();
                return nombreProducto.includes(textoBusqueda); // includes busca coincidencias parciales en el producto con el texto ingresado
            });
            renderProductos(productosFiltrados);
        });
    }

    // Filtros por Categoría
    if (categoriasContainer) {
        categoriasContainer.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;

            if (target.classList.contains('categoryBtn')) { // Verificamos si hicimos clic en un botón de categoría
                const botones = categoriasContainer.querySelectorAll('.categoryBtn');
                botones.forEach(btn => btn.classList.remove('active')); //Quitamos la clase 'active' a todos...
                target.classList.add('active');                         // ... y se la agregamos al clickeado

                const categoriaId = target.getAttribute('data-category'); // Obtenemos el ID de la categoría a filtrar

                if (categoriaId === 'all') {
                    renderProductos(PRODUCTS); // catálogo completo
                } else {
                    const idNumerico = Number(categoriaId);

                    const productosFiltrados = PRODUCTS.filter(producto => {
                        return producto.categorias.some(cat => cat.id === idNumerico); // Se usa some porque un producto podría tener varias categorías
                    });

                    renderProductos(productosFiltrados);
                }
            }
        });
    }

    actualizarContadorCarrito(); // Llamamos a la función del estado del carrito

    //Agregar productos al carrito
    if (contenedorProductos) {
        contenedorProductos.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;

            if (target.classList.contains('addBtn')) {
                const productoId = Number(target.getAttribute('data-id'));
                
                // Buscamos el objeto producto completo en el array original
                const productoSeleccionado = PRODUCTS.find(p => p.id === productoId);
                
                if (productoSeleccionado) {
                    // Verificamos si ya existe en el carrito
                    const itemExistente = carrito.find(item => item.id === productoId);

                    if (itemExistente) {
                        itemExistente.cantidad += 1; // Si existe, solo incrementamos la cantidad
                    } else {
                        // Si es nuevo, lo agregamos al array extendiendo el objeto con la propiedad cantidad
                        const nuevoItemAlCarrito: CartItem = {...productoSeleccionado, cantidad: 1};
                        carrito.push(nuevoItemAlCarrito);
                    }
                    
                    localStorage.setItem('carrito', JSON.stringify(carrito)); // Guardamos el array actualizado en LocalStorage

                    actualizarContadorCarrito(); // Llamamos a la función para actualizar el número
                }
            }
        });
    }
});