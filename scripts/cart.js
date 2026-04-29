// ---------- GLOBAL VARIABLES ----------
let MENU = [];           // Will be populated from JSON or fallback
let cart = [];
let currentLang = localStorage.getItem('tacoFiesta_lang') || 'en';

// Translations for cart page
const translations = {
  en: {
    cartTitle: "🛒 Your Fiesta Cart 🛒",
    product: "Product",
    price: "Price",
    quantity: "Quantity",
    total: "Total",
    actions: "Actions",
    remove: "Remove",
    cartSummary: "Cart Summary",
    subtotal: "Subtotal",
    tax: "Tax (8%)",
    grandTotal: "Grand Total",
    checkout: "Proceed to Checkout",
    emptyCart: "Your cart is empty! Add some delicious tacos.",
    backToMenu: "← Back to Menu",
    orderPlaced: "🎉 Thank you! Your order has been placed. ¡Buen provecho!",
    navMenu: "Menu", navCatering: "Catering", navParty: "Birthday Fiesta", cartLabel: "Cart"
  },
  es: {
    cartTitle: "🛒 Tu Carrito de Fiesta 🛒",
    product: "Producto",
    price: "Precio",
    quantity: "Cantidad",
    total: "Total",
    actions: "Acciones",
    remove: "Eliminar",
    cartSummary: "Resumen del Pedido",
    subtotal: "Subtotal",
    tax: "Impuesto (8%)",
    grandTotal: "Total Final",
    checkout: "Proceder al Pago",
    emptyCart: "¡Tu carrito está vacío! Agrega tacos deliciosos.",
    backToMenu: "← Volver al Menú",
    orderPlaced: "🎉 ¡Gracias! Tu pedido ha sido realizado. ¡Buen provecho!",
    navMenu: "Menú", navCatering: "Catering", navParty: "Fiesta Cumpleaños", cartLabel: "Carrito"
  },
  it: {
    cartTitle: "🛒 Il Tuo Carrello Fiesta 🛒",
    product: "Prodotto",
    price: "Prezzo",
    quantity: "Quantità",
    total: "Totale",
    actions: "Azioni",
    remove: "Rimuovi",
    cartSummary: "Riepilogo Carrello",
    subtotal: "Subtotale",
    tax: "Tasse (8%)",
    grandTotal: "Totale Generale",
    checkout: "Procedi al Checkout",
    emptyCart: "Il carrello è vuoto! Aggiungi dei tacos deliziosi.",
    backToMenu: "← Torna al Menù",
    orderPlaced: "🎉 Grazie! Il tuo ordine è stato effettuato. ¡Buen provecho!",
    navMenu: "Menu", navCatering: "Catering", navParty: "Festa Compleanno", cartLabel: "Carrello"
  }
};

// Load menu data from JSON (or fallback)
async function loadMenuData() {
  try {
    const response = await fetch('menu.json');
    if (!response.ok) throw new Error();
    MENU = await response.json();
  } catch (error) {
    // Fallback inline data
    MENU = [
      { id: 1, name: { en: "🌮 Classic Tacos al Pastor", es: "🌮 Tacos al Pastor Clásicos", it: "🌮 Tacos al Pastor Classici" }, price: 12.99, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=100&h=100&fit=crop", desc: { en: "Marinated pork", es: "Cerdo adobado", it: "Maiale" } },
      { id: 2, name: { en: "🥑 Super Nachos Fiesta", es: "🥑 Super Nachos Fiesta", it: "🥑 Super Nachos Fiesta" }, price: 14.49, image: "https://images.unsplash.com/photo-1513456852971-30c0b8199ebe?w=100&h=100&fit=crop", desc: { en: "Beans, cheese", es: "Frijoles, queso", it: "Fagioli" } },
      { id: 3, name: { en: "🍗 Pollo Asado Burrito", es: "🍗 Burrito de Pollo Asado", it: "🍗 Burrito di Pollo Asado" }, price: 13.99, image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=100&h=100&fit=crop", desc: { en: "Grilled chicken", es: "Pollo a la parrilla", it: "Pollo" } },
      { id: 4, name: { en: "🐟 Baja Fish Tacos", es: "🐟 Tacos de Pescado", it: "🐟 Tacos di Pesce" }, price: 15.99, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=100&h=100&fit=crop", desc: { en: "Crispy fish", es: "Pescado crujiente", it: "Pesce" } },
      { id: 5, name: { en: "🧀 Quesabirria", es: "🧀 Quesabirria", it: "🧀 Quesabirria" }, price: 16.49, image: "https://images.unsplash.com/photo-1670503737367-78d7bc6ae2fa?w=100&h=100&fit=crop", desc: { en: "Birria tacos", es: "Tacos de birria", it: "Tacos di birria" } },
      { id: 6, name: { en: "🍫 Churros", es: "🍫 Churros", it: "🍫 Churros" }, price: 6.99, image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=100&h=100&fit=crop", desc: { en: "Chocolate dip", es: "Chocolate", it: "Cioccolato" } }
    ];
  }
  loadCartFromStorage();
  renderCartPage();
}

// Cart storage functions
function loadCartFromStorage() {
  const savedCart = localStorage.getItem('tacoFiesta_cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  } else {
    cart = [];
  }
}

function saveCartToStorage() {
  localStorage.setItem('tacoFiesta_cart', JSON.stringify(cart));
  updateCartCounter();
}

function updateCartCounter() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countElements = ['cartCountNav', 'cartCountMobile'];
  countElements.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerText = totalItems;
  });
}

// Helper: get item name in current language
function getItemName(item) {
  if (!item.name) return "Item";
  if (typeof item.name === 'object') {
    return item.name[currentLang] || item.name.en || "Item";
  }
  return item.name;
}

// Render cart page
function renderCartPage() {
  const container = document.getElementById('cartContainer');
  const t = translations[currentLang];
  if (!container) return;

  if (!cart.length) {
    container.innerHTML = `
        <div class="empty-cart">
          <i class="fas fa-shopping-basket"></i>
          <h3>${t.emptyCart}</h3>
          <a href="index.html" class="btn back-to-menu"><i class="fas fa-arrow-left"></i> ${t.backToMenu}</a>
        </div>
      `;
    return;
  }

  // Build cart items HTML
  let itemsHtml = `
      <table class="cart-table">
        <thead>
          <tr><th>${t.product}</th><th>${t.price}</th><th>${t.quantity}</th><th>${t.total}</th><th>${t.actions}</th></tr>
        </thead>
        <tbody>
    `;

  let subtotal = 0;
  cart.forEach((item, idx) => {
    const itemName = getItemName(item);
    const itemPrice = item.price;
    const itemTotal = itemPrice * item.quantity;
    subtotal += itemTotal;
    const imageUrl = item.image || 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=100&h=100&fit=crop';

    itemsHtml += `
        <tr data-idx="${idx}">
          <td data-label="${t.product}">
            <div style="display: flex; align-items: center; gap: 12px;">
              <img src="${imageUrl}" class="cart-item-image" alt="${itemName}">
              <strong>${escapeHtml(itemName)}</strong>
            </div>
          </td>
          <td data-label="${t.price}">$${itemPrice.toFixed(2)}</td>
          <td data-label="${t.quantity}">
            <div class="quantity-control">
              <button class="quantity-btn dec-qty" data-idx="${idx}">-</button>
              <span>${item.quantity}</span>
              <button class="quantity-btn inc-qty" data-idx="${idx}">+</button>
            </div>
          </td>
          <td data-label="${t.total}">$${itemTotal.toFixed(2)}</td>
          <td data-label="${t.actions}">
            <button class="remove-item" data-idx="${idx}"><i class="fas fa-trash-alt"></i> ${t.remove}</button>
          </td>
        </tr>
      `;
  });

  const tax = subtotal * 0.08;
  const grandTotal = subtotal + tax;

  itemsHtml += `
        </tbody>
      </table>
      <div class="cart-summary">
        <h3>${t.cartSummary}</h3>
        <p>${t.subtotal}: <strong>$${subtotal.toFixed(2)}</strong></p>
        <p>${t.tax}: <strong>$${tax.toFixed(2)}</strong></p>
        <hr style="margin: 0.8rem 0; border-color: #ffd9a5;">
        <p class="total-price">${t.grandTotal}: $${grandTotal.toFixed(2)}</p>
        <button id="checkoutBtn" class="btn" style="margin-top: 1rem; background: var(--taco-green);"><i class="fas fa-credit-card"></i> ${t.checkout}</button>
        <div style="margin-top: 1rem;">
          <a href="index.html" class="btn btn-outline" style="background: transparent;"><i class="fas fa-arrow-left"></i> ${t.backToMenu}</a>
        </div>
      </div>
    `;

  container.innerHTML = itemsHtml;

  // Attach event listeners for quantity buttons and remove buttons
  document.querySelectorAll('.dec-qty').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.dataset.idx);
      if (cart[idx].quantity > 1) {
        cart[idx].quantity--;
      } else {
        cart.splice(idx, 1);
      }
      saveCartToStorage();
      renderCartPage();
    });
  });

  document.querySelectorAll('.inc-qty').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.dataset.idx);
      cart[idx].quantity++;
      saveCartToStorage();
      renderCartPage();
    });
  });

  document.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt(btn.dataset.idx);
      cart.splice(idx, 1);
      saveCartToStorage();
      renderCartPage();
    });
  });

  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      alert(t.orderPlaced);
      cart = [];
      saveCartToStorage();
      renderCartPage();
    });
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : (m === '<' ? '&lt;' : '&gt;'));
}

// Apply UI texts (navbar, titles)
function applyUITexts() {
  const t = translations[currentLang];
  document.getElementById('cartPageTitle').innerText = t.cartTitle;
  document.getElementById('navMenuLink').innerText = t.navMenu;
  document.getElementById('navCateringLink').innerText = t.navCatering;
  document.getElementById('navPartyLink').innerText = t.navParty;
  document.getElementById('cartLabel').innerText = t.cartLabel;
  document.getElementById('mobileMenuLink').innerHTML = `<i class="fas fa-utensils"></i> ${t.navMenu}`;
  document.getElementById('mobileCateringLink').innerHTML = `<i class="fas fa-truck"></i> ${t.navCatering}`;
  document.getElementById('mobilePartyLink').innerHTML = `<i class="fas fa-birthday-cake"></i> ${t.navParty}`;
  document.getElementById('mobileCartLink').innerHTML = `<i class="fas fa-shopping-cart"></i> ${t.cartLabel} (<span id="cartCountMobile">0</span>)`;
  const langText = currentLang === 'en' ? '🇬🇧 EN' : (currentLang === 'es' ? '🇪🇸 ES' : '🇮🇹 IT');
  document.getElementById('langBtnTextNav').innerText = langText;
  document.getElementById('langBtnTextMobile').innerText = langText;
  updateCartCounter();
}

// Language switching
function switchLanguage() {
  currentLang = currentLang === 'en' ? 'es' : (currentLang === 'es' ? 'it' : 'en');
  localStorage.setItem('tacoFiesta_lang', currentLang);
  applyUITexts();
  renderCartPage();  // re-render cart with new language
}

// Mobile menu
function initMobileMenu() {
  const hamburger = document.getElementById('hamburgerBtn');
  const mobileNav = document.getElementById('mobileNav');
  const overlay = document.getElementById('overlay');
  const closeBtn = document.getElementById('closeMenuBtn');
  function openMenu() { mobileNav.classList.add('open'); overlay.classList.add('active'); document.body.style.overflow = 'hidden'; }
  function closeMenu() { mobileNav.classList.remove('open'); overlay.classList.remove('active'); document.body.style.overflow = ''; }
  if (hamburger) hamburger.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (overlay) overlay.addEventListener('click', closeMenu);
  document.querySelectorAll('.mobile-nav a').forEach(link => { link.addEventListener('click', closeMenu); });
}

// Sync cart from localStorage whenever page loads (in case cart updated from main page)
window.addEventListener('storage', (e) => {
  if (e.key === 'tacoFiesta_cart') {
    loadCartFromStorage();
    renderCartPage();
  }
});

// Initialize
loadMenuData();
applyUITexts();
initMobileMenu();

// Language buttons
document.getElementById('langButtonNav').addEventListener('click', switchLanguage);
document.getElementById('langButtonMobile').addEventListener('click', switchLanguage);

// Also, when page loads, update cart counter from current cart
updateCartCounter();