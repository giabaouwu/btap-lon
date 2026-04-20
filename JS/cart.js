/**
 * TECHPC SHOP - CART MANAGER v1.1 (Optimized)
 * Hệ thống giỏ hàng chuyên nghiệp sử dụng LocalStorage & Custom Events
 */

class CartManager {
    constructor() {
        this.cartKey = 'techpc_cart_v1';
        this.wishlistKey = 'techpc_wishlist_v1';
        this.cart = [];
        this.wishlist = [];
        this.init();
    }

    init() {
        this.loadCart();
        this.loadWishlist();
        this.bindEvents();
        this.updateCartUI();
        this.syncWishlistButtons();
        
        // Lắng nghe thay đổi từ tab khác (Sync giữa các tab)
        window.addEventListener('storage', (e) => {
            if (e.key === this.cartKey) { this.loadCart(); this.updateCartUI(); }
            if (e.key === this.wishlistKey) { this.loadWishlist(); this.syncWishlistButtons(); }
        });

        console.log('🛒 TechPC Cart System Ready!');
    }

    // --- DATA PERSISTENCE ---
    loadCart() {
        try {
            const data = localStorage.getItem(this.cartKey);
            this.cart = data ? JSON.parse(data) : [];
        } catch (e) { this.cart = []; }
    }

    loadWishlist() {
        try {
            const data = localStorage.getItem(this.wishlistKey);
            this.wishlist = data ? JSON.parse(data) : [];
        } catch (e) { this.wishlist = []; }
    }

    saveCart() { localStorage.setItem(this.cartKey, JSON.stringify(this.cart)); }
    saveWishlist() { localStorage.setItem(this.wishlistKey, JSON.stringify(this.wishlist)); }

    // --- CORE LOGIC ---
    addToCart(productData, quantity = 1) {
        let product = typeof productData === 'string' ? JSON.parse(productData) : productData;
        
        const existingIndex = this.cart.findIndex(item => item.id === product.id);
        if (existingIndex > -1) {
            this.cart[existingIndex].quantity += quantity;
        } else {
            this.cart.push({
                ...product,
                quantity: quantity,
                addedAt: Date.now()
            });
        }

        this.saveCart();
        this.updateCartUI();
        this.showNotification('success', `Đã thêm <b>${product.name}</b> vào giỏ hàng!`);
        return true;
    }

    updateQuantity(productId, newQty) {
        productId = parseInt(productId);
        const item = this.cart.find(i => i.id === productId);
        if (item) {
            if (newQty <= 0) return this.removeFromCart(productId);
            item.quantity = newQty;
            this.saveCart();
            this.updateCartUI();
        }
    }

    removeFromCart(productId) {
        productId = parseInt(productId);
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
        this.updateCartUI();
        this.showNotification('info', 'Đã xóa sản phẩm khỏi giỏ hàng.');
    }

    toggleWishlist(productData, btnElement = null) {
        let product = typeof productData === 'string' ? JSON.parse(productData) : productData;
        const index = this.wishlist.findIndex(item => item.id === product.id);
        
        if (index > -1) {
            this.wishlist.splice(index, 1);
            this.showNotification('info', `Đã xóa khỏi danh sách yêu thích.`);
            if(btnElement) this.updateWishlistBtn(btnElement, false);
        } else {
            this.wishlist.push(product);
            this.showNotification('success', `Đã thêm vào yêu thích! ❤️`);
            if(btnElement) this.updateWishlistBtn(btnElement, true);
        }
        this.saveWishlist();
    }

    // --- UI UPDATES ---
    updateCartUI() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const badges = document.querySelectorAll('.cart-count-badge'); // Sử dụng class thay vì ID để update nhiều nơi
        
        badges.forEach(badge => {
            badge.textContent = totalItems;
            badge.classList.toggle('d-none', totalItems === 0);
        });

        // Phát sự kiện cho các trang chi tiết (ví dụ trang cart.html lắng nghe để render lại list)
        window.dispatchEvent(new CustomEvent('techpc:cartUpdated', { 
            detail: { cart: this.cart, total: totalItems, totalPrice: this.getTotalPrice() } 
        }));
    }

    syncWishlistButtons() {
        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            try {
                const pData = JSON.parse(btn.dataset.product);
                const isFavorite = this.wishlist.some(item => item.id === pData.id);
                this.updateWishlistBtn(btn, isFavorite);
            } catch (e) {}
        });
    }

    updateWishlistBtn(btn, isActive) {
        const icon = btn.querySelector('i');
        if (isActive) {
            icon.className = 'bi bi-heart-fill text-danger';
            btn.classList.add('active');
        } else {
            icon.className = 'bi bi-heart';
            btn.classList.remove('active');
        }
    }

    getTotalPrice() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    }

    // --- INTERACTION & NOTIFICATION ---
    showNotification(type, message) {
        // Xóa thông báo cũ nếu có
        const oldNoti = document.querySelector('.techpc-noti');
        if (oldNoti) oldNoti.remove();

        const noti = document.createElement('div');
        noti.className = `techpc-noti alert alert-${this.getBootstrapType(type)} shadow-lg`;
        noti.innerHTML = `
            <div class="d-flex align-items-center">
                <span class="me-2">${this.getIcon(type)}</span>
                <span>${message}</span>
            </div>
        `;
        document.body.appendChild(noti);

        setTimeout(() => {
            noti.classList.add('hide');
            setTimeout(() => noti.remove(), 500);
        }, 2500);
    }

    getBootstrapType(type) {
        const map = { success: 'success', error: 'danger', warning: 'warning', info: 'dark' };
        return map[type] || 'info';
    }

    getIcon(type) {
        const map = { success: '✅', error: '❌', warning: '⚠️', info: '🔔' };
        return map[type] || 'ℹ️';
    }

    animateButton(btn) {
        const originalContent = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="bi bi-check-circle-fill"></i>';
        btn.classList.replace('btn-primary', 'btn-success');

        setTimeout(() => {
            btn.innerHTML = originalContent;
            btn.disabled = false;
            btn.classList.replace('btn-success', 'btn-primary');
        }, 1000);
    }

    bindEvents() {
        document.addEventListener('click', (e) => {
            // Nút Thêm giỏ hàng
            const addBtn = e.target.closest('.add-to-cart');
            if (addBtn) {
                this.addToCart(addBtn.dataset.product);
                this.animateButton(addBtn);
            }

            // Nút Yêu thích
            const wishBtn = e.target.closest('.wishlist-btn');
            if (wishBtn) {
                this.toggleWishlist(wishBtn.dataset.product, wishBtn);
            }

            // Các nút trong trang giỏ hàng (nếu có)
            if (e.target.matches('.qty-minus')) {
                const id = e.target.dataset.id;
                const input = document.querySelector(`.qty-input[data-id="${id}"]`);
                this.updateQuantity(id, parseInt(input.value) - 1);
            }
            if (e.target.matches('.qty-plus')) {
                const id = e.target.dataset.id;
                const input = document.querySelector(`.qty-input[data-id="${id}"]`);
                this.updateQuantity(id, parseInt(input.value) + 1);
            }
        });
    }
}

// Khởi tạo đối tượng toàn cục
window.TechCart = new CartManager();

// Thêm CSS cho hệ thống thông báo mượt mà
const style = document.createElement('style');
style.textContent = `
    .techpc-noti {
        position: fixed; top: 80px; right: 20px; z-index: 9999;
        min-width: 280px; border: none; border-radius: 12px;
        animation: slideIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        transition: all 0.4s ease;
    }
    .techpc-noti.hide { transform: translateX(120%); opacity: 0; }
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    .add-to-cart, .wishlist-btn { transition: all 0.2s ease; }
    .add-to-cart:active { transform: scale(0.9); }
`;
document.head.appendChild(style);