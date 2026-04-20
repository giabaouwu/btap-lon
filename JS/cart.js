const formatVND = (number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number);
};

function normalizeCart() {
    let rawCart = JSON.parse(localStorage.getItem('cart') || '[]');
    let mergedCart = [];
    
    rawCart.forEach(item => {
        let existingItem = mergedCart.find(i => i.id === item.id);
        if (existingItem) {
            existingItem.quantity += (item.quantity || 1);
        } else {
            item.quantity = item.quantity || 1;
            mergedCart.push(item);
        }
    });
    
    localStorage.setItem('cart', JSON.stringify(mergedCart));
    return mergedCart;
}

function renderCart() {
    let cart = normalizeCart();
    const container = document.getElementById('cart-items-container');
    const contentRow = document.getElementById('cart-content');
    const emptyMsg = document.getElementById('empty-cart-msg');
    
    let totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').innerText = totalItems;

    if (cart.length === 0) {
        contentRow.style.display = 'none';
        emptyMsg.style.display = 'block';
        return;
    } else {
        contentRow.style.display = 'flex';
        emptyMsg.style.display = 'none';
    }

    let html = '';
    let totalPrice = 0;

    cart.forEach((item, index) => {
        let subtotal = item.price * item.quantity;
        totalPrice += subtotal;


        let correctImgPath = `../IMG/pc${item.id}.png`;

        html += `
            <div class="d-flex align-items-center p-4 ${index !== cart.length - 1 ? 'border-bottom' : ''}">
                <img src="${correctImgPath}" alt="${item.name}" class="cart-item-img shadow-sm me-3 border">
                
                <div class="flex-grow-1">
                    <h6 class="fw-bold mb-1 text-dark">${item.name}</h6>
                    <span class="badge bg-light text-dark border mb-2">${item.category || 'PC'}</span>
                    <div class="text-primary fw-bold">${formatVND(item.price)}</div>
                </div>
                
                <div class="d-flex align-items-center bg-light border rounded px-2 py-1 mx-4 shadow-sm">
                    <button class="btn btn-sm btn-link text-dark text-decoration-none qty-btn" onclick="updateQty(${item.id}, -1)">
                        <i class="bi bi-dash"></i>
                    </button>
                    <input type="text" class="qty-input bg-transparent border-0 fw-bold" value="${item.quantity}" readonly>
                    <button class="btn btn-sm btn-link text-dark text-decoration-none qty-btn" onclick="updateQty(${item.id}, 1)">
                        <i class="bi bi-plus"></i>
                    </button>
                </div>
                
                <div class="text-end" style="min-width: 120px;">
                    <div class="fw-bold text-danger mb-2">${formatVND(subtotal)}</div>
                    <button class="btn btn-sm btn-outline-danger" onclick="removeItem(${item.id})">
                        <i class="bi bi-trash3 me-1"></i>Xóa
                    </button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
    document.getElementById('cart-subtotal').innerText = formatVND(totalPrice);
    document.getElementById('cart-total').innerText = formatVND(totalPrice);
}

function updateQty(id, change) {
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    let itemIndex = cart.findIndex(i => i.id === id);
    
    if (itemIndex !== -1) {
        cart[itemIndex].quantity += change;
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
    }
}

function removeItem(id) {
    let cart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart = cart.filter(i => i.id !== id);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
}

document.addEventListener('DOMContentLoaded', renderCart);