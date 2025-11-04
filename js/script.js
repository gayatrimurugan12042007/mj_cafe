document.addEventListener('DOMContentLoaded', () => {
    // --- Modal Elements ---
    const modal = document.getElementById('customize-modal');
    const closeBtn = document.querySelector('.close-btn');
    const addToCartFinalBtn = document.getElementById('add-to-cart-final');
    // Select all buttons with the class 'btn-add-to-cart' across all pages
    const customizeButtons = document.querySelectorAll('.btn-add-to-cart'); 
    const customItemName = document.getElementById('custom-item-name');
    const customTotal = document.getElementById('custom-total');
    
    // --- Cart/Global State ---
    const cartCountSpan = document.querySelector('.cart-count');
    let cartItemCount = 0;
    let currentBasePrice = 0;

    // Function to calculate and update total price
    function updateCustomTotal() {
        let total = currentBasePrice;
        
        // Check size
        const sizeOption = document.querySelector('#customize-modal input[name="size"]:checked');
        if (sizeOption && sizeOption.value === 'large') {
            total += 3.00; // Large size surcharge
        }

        // Check toppings
        document.querySelectorAll('#customize-modal input[name="topping"]:checked').forEach(() => {
            total += 0.50; // Topping surcharge
        });

        customTotal.textContent = `Total: $${total.toFixed(2)}`;
    }

    // --- Event Listeners for Customization ---

    // 1. Open Modal when "Add to Cart" is clicked
    customizeButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const menuItem = button.closest('.menu-item');
            
            // Extract item name and base price
            const name = menuItem.querySelector('h3').textContent;
            // Get price text, remove '$', convert to float
            const priceText = menuItem.querySelector('.price').textContent.replace('$', ''); 
            
            currentBasePrice = parseFloat(priceText);
            customItemName.textContent = name;
            
            // Reset modal state 
            document.querySelectorAll('#customize-modal input[name="size"]').forEach(radio => radio.checked = (radio.value === 'regular'));
            document.querySelectorAll('#customize-modal input[name="topping"]').forEach(checkbox => checkbox.checked = false);
            const instructionsTextarea = document.getElementById('special-instructions');
            if(instructionsTextarea) instructionsTextarea.value = '';
            
            updateCustomTotal();
            modal.style.display = 'block';
        });
    });

    // 2. Close Modal events
    if (closeBtn) {
        closeBtn.onclick = () => {
            modal.style.display = 'none';
        }
    }
    
    // Close modal if user clicks outside of it
    window.onclick = (event) => {
        if (event.target == modal) {
            modal.style.display = 'none';
        }
    }
    
    // 3. Recalculate total when options change
    document.querySelectorAll('.customization-options input').forEach(input => {
        input.addEventListener('change', updateCustomTotal);
    });

    // 4. Final Add to Cart (Modal) - **UPDATED TO USE FETCH API**
    if (addToCartFinalBtn) {
        addToCartFinalBtn.addEventListener('click', async () => {
            
            // 1. Gather Customization Data
            const selectedSize = document.querySelector('#customize-modal input[name="size"]:checked').value;
            const selectedToppings = Array.from(document.querySelectorAll('#customize-modal input[name="topping"]:checked')).map(cb => cb.value);
            const instructions = document.getElementById('special-instructions').value;
            const finalTotal = parseFloat(customTotal.textContent.replace('Total: $', ''));
            
            const orderItem = {
                name: customItemName.textContent,
                basePrice: currentBasePrice,
                size: selectedSize,
                toppings: selectedToppings,
                instructions: instructions,
                finalPrice: finalTotal
            };

            // Prepare the payload to send to the backend
            const orderPayload = {
                items: [orderItem],
                customerName: 'Guest User',
                total: finalTotal
            };


            try {
                // 2. Send Data to Express Backend
                const response = await fetch('/api/order', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(orderPayload)
                });
                
                const result = await response.json();

                if (response.ok) {
                    // 3. Handle Success
                    cartItemCount++; 
                    cartCountSpan.textContent = cartItemCount;
                    modal.style.display = 'none';
                    
                    // Provide feedback on the corresponding menu item button
                    const correspondingItem = Array.from(customizeButtons).find(btn => 
                        btn.closest('.menu-item').querySelector('h3').textContent === customItemName.textContent
                    );
                    
                    if (correspondingItem) {
                        correspondingItem.textContent = 'Order Sent!';
                        setTimeout(() => {
                            correspondingItem.textContent = 'Add to Cart';
                        }, 2000); 
                    }
                    
                    alert(`Order successful! Order ID: ${result.orderId}`);

                } else {
                    alert(`Order failed: ${result.message}`);
                }

            } catch (error) {
                console.error('Error sending order:', error);
                alert('Could not connect to the server. Please try again.');
            }
        });
    }

    // --- Other Basic Functionality (Rest of your existing code) ---
    
    // Mobile menu toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
        });
    }

    // Menu Page Filtering (menu.html only)
    const categoryButtons = document.querySelectorAll('.menu-categories .category-btn');
    const menuSections = document.querySelectorAll('.menu-section');

    if (categoryButtons.length > 0 && menuSections.length > 0) {
        categoryButtons.forEach(button => {
            button.addEventListener('click', () => {
                categoryButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                const filter = button.dataset.category; 

                menuSections.forEach(section => {
                    // Check if the current section category matches the filter or if filter is 'all'
                    if (filter === 'all' || section.dataset.category === filter) {
                        section.style.display = 'block';
                    } else {
                        section.style.display = 'none';
                    }
                });
            });
        });
    }
});