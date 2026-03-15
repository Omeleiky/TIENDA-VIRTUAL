const productContainer = document.getElementById('product-container');
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// 1. Obtener productos de la API
async function fetchProducts() {
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        const products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error("Error cargando productos:", error);
    }
}

// 2. Mostrar productos en el HTML
function displayProducts(products) {
    productContainer.innerHTML = products.map(product => `
        <div class="col-md-4 col-lg-3">
            <div class="card h-100 p-3 shadow-sm">
                <img src="${product.image}" class="product-img" alt="${product.title}">
                <div class="card-body d-flex flex-column">
                    <h6 class="card-title text-truncate">${product.title}</h6>
                    <p class="fw-bold text-primary">$${product.price}</p>
                    <button class="btn btn-outline-primary mt-auto" onclick="showDetails(${product.id})">Ver más</button>
                </div>
            </div>
        </div>
    `).join('');
}

// 3. Ver detalles en modal
async function showDetails(id) {
    const res = await fetch(`https://fakestoreapi.com/products/${id}`);
    const p = await res.json();
    
    document.getElementById('modal-content-details').innerHTML = `
        <div class="modal-header">
            <h5 class="modal-title">${p.title}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body text-center">
            <img src="${p.image}" class="img-fluid mb-3" style="max-height: 250px">
            <p class="text-muted small">${p.description}</p>
            <h3 class="text-success">$${p.price}</h3>
        </div>
        <div class="modal-footer">
            <button class="btn btn-warning" onclick="addToCart(${p.id}, '${p.title}', ${p.price})">Añadir al Carrito 🛒</button>
        </div>
    `;
    new bootstrap.Modal(document.getElementById('productModal')).show();
}

// 4. Lógica del Carrito
function addToCart(id, title, price) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ id, title, price, qty: 1 });
    }
    updateCart();
}

function updateCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    document.getElementById('cart-count').innerText = cart.reduce((acc, item) => acc + item.qty, 0);
    renderCartList();
}

function renderCartList() {
    const list = document.getElementById('cart-items-list');
    let total = 0;
    list.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `
            <div class="list-group-item d-flex justify-content-between align-items-center">
                <div>
                    <h6>${item.title.substring(0, 20)}...</h6>
                    <small>$${item.price} x ${item.qty}</small>
                </div>
                <button class="btn btn-sm btn-danger" onclick="removeFromCart(${item.id})">🗑️</button>
            </div>
        `;
    }).join('');
    document.getElementById('cart-total').innerText = total.toFixed(2);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

// 5. Simular Pago y PDF
function showPaymentForm() {
    if(cart.length === 0) return alert("Carrito vacío");
    bootstrap.Modal.getInstance(document.getElementById('cartModal')).hide();
    new bootstrap.Modal(document.getElementById('paymentModal')).show();
}

document.getElementById('payment-form').onsubmit = function(e) {
    e.preventDefault();
    generateTicket();
};

function generateTicket() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: [80, 150] }); // Formato térmico
    const name = document.getElementById('clientName').value;
    
    doc.setFont("courier", "bold");
    doc.text("SHOPMASTER PREMIUM", 40, 10, { align: "center" });
    doc.setFont("courier", "normal");
    doc.setFontSize(10);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 5, 20);
    doc.text(`Cliente: ${name}`, 5, 25);
    doc.text("--------------------------------", 5, 30);
    
    let y = 35;
    let total = 0;
    cart.forEach(item => {
        doc.text(`${item.qty}x ${item.title.substring(0, 15)}... $${(item.price * item.qty).toFixed(2)}`, 5, y);
        total += item.price * item.qty;
        y += 7;
    });
    
    doc.text("--------------------------------", 5, y);
    doc.text(`TOTAL: $${total.toFixed(2)}`, 5, y + 7);
    doc.text("¡Gracias por su compra!", 40, y + 20, { align: "center" });
    
    doc.save(`Ticket_${name}.pdf`);
    cart = [];
    updateCart();
    location.reload();
}

fetchProducts();
updateCart();