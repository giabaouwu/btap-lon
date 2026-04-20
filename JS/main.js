$(document).ready(function() {
    function updateGlobalCartCount() {
        let cart = JSON.parse(localStorage.getItem('cart') || '[]');
        let totalQty = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
        $('#cartCount').text(totalQty);
    }

    updateGlobalCartCount();

    $('.add-to-cart').click(function() {
        setTimeout(() => {
            updateGlobalCartCount();
        }, 100);
    });
});