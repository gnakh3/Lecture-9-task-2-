const fetchBtn = document.getElementById('fetchProductsBtn');
const itemsContainer = document.getElementById('itemsContainer');
const promoInput = document.getElementById('promoCode');
const applyPromoBtn = document.getElementById('applyPromoBtn');
const promoMessage = document.getElementById('promoMessage');
const buyBtn = document.getElementById('buyBtn');
const statusMessage = document.getElementById('statusMessage');
const cartTotal = document.getElementById('cartTotal');

let cartItems = [];
let promoActive = false;
let currentPromo = null;

function displayMessage(elem, msg, type) {
    elem.textContent = msg;
    elem.className = 'info ' + type;
}

function clearMsg(elem) {
    elem.textContent = '';
    elem.className = 'info';
}

function renderItems() {
    itemsContainer.innerHTML = '';
    cartItems.forEach(product => {
        const price = parseFloat(product.price).toFixed(2);
        const discounted = (price * 0.9).toFixed(2);

        const itemDiv = document.createElement('div');
        itemDiv.className = 'item';

        const nameDiv = document.createElement('div');
        nameDiv.className = 'item-name';
        nameDiv.textContent = product.title;

        const priceDiv = document.createElement('div');
        priceDiv.className = 'item-price';

        if (promoActive) {
            const oldSpan = document.createElement('span');
            oldSpan.className = 'old-price';
            oldSpan.textContent = '$' + price;

            const newSpan = document.createElement('span');
            newSpan.className = 'new-price';
            newSpan.textContent = ' $' + discounted;

            priceDiv.appendChild(oldSpan);
            priceDiv.appendChild(document.createElement('br')); // line break
            priceDiv.appendChild(newSpan);
        } else {
            priceDiv.textContent = '$' + price;
        }

        itemDiv.appendChild(nameDiv);
        itemDiv.appendChild(priceDiv);
        itemsContainer.appendChild(itemDiv);
    });
}

function updateTotal() {
    let total = cartItems.reduce((sum, item) => sum + parseFloat(item.price), 0);
    if (promoActive) total *= 0.9;
    cartTotal.textContent = total.toFixed(2);
}

fetchBtn.addEventListener('click', async () => {
    clearMsg(statusMessage);
    itemsContainer.innerHTML = 'Loading items...';
    try {
        const response = await axios.get('https://fakestoreapi.com/products?limit=5');
        cartItems = response.data;
        renderItems();
        updateTotal();
        clearMsg(promoMessage);
    } catch (err) {
        console.error(err);
        displayMessage(statusMessage, 'Failed to fetch items.', 'error');
        itemsContainer.innerHTML = '';
    }
});

applyPromoBtn.addEventListener('click', () => {
    const code = promoInput.value.trim();
    if (/^PROMO-[A-Z0-9]{4}$/.test(code)) {
        displayMessage(promoMessage, 'Promo applied! 10% discount.', 'success');
        promoActive = true;
        currentPromo = code;
    } else {
        displayMessage(promoMessage, 'Invalid promo code.', 'error');
        promoActive = false;
        currentPromo = null;
    }
    if (cartItems.length) {
        renderItems();
        updateTotal();
    }
});

buyBtn.addEventListener('click', async () => {
    if (!cartItems.length) {
        displayMessage(statusMessage, 'Load products first.', 'error');
        return;
    }

    const order = {
        products: cartItems.map(p => ({
            id: p.id,
            title: p.title,
            price: parseFloat(p.price).toFixed(2)
        })),
        promo: currentPromo,
        total: parseFloat(cartItems.reduce((sum, p) => sum + parseFloat(p.price), 0) * (promoActive ? 0.9 : 1)).toFixed(2)
    };

    displayMessage(statusMessage, 'Placing your order...', 'info');

    try {
        const res = await axios.post('https://jsonplaceholder.typicode.com/posts', order);
        displayMessage(statusMessage, `Order successful! ID: ${res.data.id}`, 'success');
        console.log('Order response:', res.data);
    } catch (err) {
        console.error(err);
        displayMessage(statusMessage, 'Order failed.', 'error');
    }
});
