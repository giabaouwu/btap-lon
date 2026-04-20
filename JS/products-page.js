$(document).ready(function() {
            // Filter buttons
            $('[data-filter]').click(function() {
                const filter = $(this).data('filter');
                $('.btn[data-filter]').removeClass('active');
                $(this).addClass('active');
                
                if (filter === 'all') {
                    $('.product-item').fadeIn(300);
                } else {
                    $('.product-item').each(function() {
                        if ($(this).data('category').includes(filter)) {
                            $(this).fadeIn(300);
                        } else {
                            $(this).fadeOut(300);
                        }
                    });
                }
            });

            // Search functionality
            $('#searchInput').on('keyup', function() {
                const value = $(this).val().toLowerCase();
                $('.product-item').filter(function() {
                    $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1);
                });
            });

            // Add to cart
            $('.add-to-cart').click(function() {
                const product = JSON.parse($(this).attr('data-product'));
                let cart = JSON.parse(localStorage.getItem('cart') || '[]');
                cart.push(product);
                localStorage.setItem('cart', JSON.stringify(cart));
                $('#cartCount').text(cart.length);
                
                $(this).html('<i class="bi bi-check-circle me-1"></i>Đã thêm!');
                $(this).removeClass('btn-primary').addClass('btn-success');
                
                setTimeout(() => {
                    $(this).html('<i class="bi bi-cart-plus me-1"></i>Thêm giỏ');
                    $(this).removeClass('btn-success').addClass('btn-primary');
                }, 2000);
            });

            // Wishlist toggle
            $('.wishlist-btn').click(function(e) {
                e.stopPropagation();
                $(this).find('i').toggleClass('bi-heart bi-heart-fill text-danger');
            });

            // Update cart count from localStorage
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');
            $('#cartCount').text(cart.length);
        });