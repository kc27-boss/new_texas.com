
// 1. Shopping cart storage
const CART_KEY = "newTexasCart";

// Get saved products
function getCart() {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

// Save products
function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

// Format prices in Ugandan Shillings
function formatPrice(price) {
    return "UGX " + Number(price).toLocaleString("en-US");
}


// 2. Update cart counter
function updateCartCount() {
    const cart = getCart();

    const count = cart.reduce((total, item) => {
        return total + item.quantity;
    }, 0);

    document.querySelectorAll("#cart-count").forEach(element => {
        element.textContent = count;
    });
}


// 3. Add products to cart
function addToCart(button) {
    const cart = getCart();

    const id = button.dataset.id;

    const existingProduct = cart.find(item => item.id === id);

    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({
            id: id,
            name: button.dataset.name,
            price: Number(button.dataset.price),
            image: button.dataset.image,
            quantity: 1
        });

    }

    saveCart(cart);

    alert("Product added to cart!");
}


// 4. Display products in cart
function renderCart() {
    const container = document.getElementById("cart-items");

    if (!container) return;

    const cart = getCart();

    const emptyCart = document.getElementById("empty-cart");

    container.innerHTML = "";

    emptyCart.hidden = cart.length > 0;

    let subtotal = 0;

    cart.forEach(item => {

        subtotal += item.price * item.quantity;

        const product = document.createElement("div");

        product.className = "d-flex align-items-center gap-3 border-bottom py-3";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;
        image.width = 72;
        image.height = 72;
        image.className = "rounded object-fit-cover";

        const details = document.createElement("div");
        details.className = "flex-grow-1";

        const name = document.createElement("h6");
        name.className = "fw-bold";
        name.textContent = item.name;

        const price = document.createElement("p");
        price.className = "text-primary fw-bold";
        price.textContent = formatPrice(item.price);

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const decrease = document.createElement("button");
        decrease.className = "btn btn-sm btn-outline-secondary me-2";
        decrease.textContent = "-";
        decrease.dataset.action = "decrease";
        decrease.dataset.id = item.id;

        const increase = document.createElement("button");
        increase.className = "btn btn-sm btn-outline-secondary ms-2";
        increase.textContent = "+";
        increase.dataset.action = "increase";
        increase.dataset.id = item.id;

        const remove = document.createElement("button");
        remove.className = "btn btn-outline-danger btn-sm";
        remove.textContent = "Remove";
        remove.dataset.action = "remove";
        remove.dataset.id = item.id;

        details.append(name, price, decrease, quantity, increase);

        product.append(image, details, remove);

        container.appendChild(product);

    });

    document.getElementById("cart-subtotal").textContent = formatPrice(subtotal);

    document.getElementById("cart-total").textContent = formatPrice(subtotal);
}


// 5. Handle button clicks
document.addEventListener("click", function(event) {

    const addButton = event.target.closest(".add-to-cart");

    if (addButton) {
        addToCart(addButton);
        return;
    }

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const cart = getCart();

    const id = button.dataset.id;

    if (button.dataset.action === "remove") {

        saveCart(cart.filter(item => item.id !== id));

    } else {

        const product = cart.find(item => item.id === id);

        if (product) {

            if (button.dataset.action === "increase") {
                product.quantity++;
            }

            if (button.dataset.action === "decrease") {
                product.quantity--;
            }

        }

        saveCart(cart.filter(item => item.quantity > 0));

    }

    renderCart();

});


// 6. Start the shopping cart
updateCartCount();
renderCart();
