// ---------- GLOBAL VARIABLES ----------
let MENU = [];           // Will be populated from JSON file
let cart = [];
let cateringRequests = JSON.parse(localStorage.getItem('tacoFiesta_catering')) || [];
let partyBookings = JSON.parse(localStorage.getItem('tacoFiesta_parties')) || [];
let currentLang = localStorage.getItem('tacoFiesta_lang') || 'en';

const translations = {
  en: { navMenu: "Menu", navCatering: "Catering", navParty: "Birthday Fiesta", cartLabel: "Cart", heroTitle: "¡Viva la Fiesta! 🌟", heroText: "Authentic Mexican flavors + vibrant celebrations", heroOrder: "Order Now", heroCatering: "Catering", heroParty: "Book a Party", menuTitle: "🌮 Feast Our Favorites 🌯", viewCart: "View Cart", cateringTitle: "🎉 Catering & Private Parties 🎊", cateringFormTitle: "Catering Request", cateringName: "Your Name", cateringContact: "Email / Phone", cateringDate: "Event Date", cateringGuests: "Number of Guests", cateringNotes: "Special Notes", cateringSubmit: "Request Quote", cateringPending: "📋 Pending Requests:", partyFormTitle: "Birthday Fiesta Package", partyName: "Host Name", partyContact: "Contact", partyDate: "Party Date", partyGuests: "Guests", partyExtras: "Extras", partySubmit: "Reserve Bash", partyUpcoming: "🎈 Upcoming Parties:", cartToast: "✨ Item added to cart!", orderBtnText: "Order Now", loadingError: "⚠️ Failed to load menu. Please refresh the page." },
  es: { navMenu: "Menú", navCatering: "Catering", navParty: "Fiesta Cumpleaños", cartLabel: "Carrito", heroTitle: "¡Viva la Fiesta! 🌟", heroText: "Sabores auténticos mexicanos + celebraciones vibrantes", heroOrder: "Ordenar Ahora", heroCatering: "Catering", heroParty: "Reservar Fiesta", menuTitle: "🌮 Deléitate con Nuestros Favoritos 🌯", viewCart: "Ver Carrito", cateringTitle: "🎉 Catering y Fiestas Privadas 🎊", cateringFormTitle: "Solicitud de Catering", cateringName: "Tu Nombre", cateringContact: "Correo / Teléfono", cateringDate: "Fecha del Evento", cateringGuests: "Número de Invitados", cateringNotes: "Notas Especiales", cateringSubmit: "Solicitar Presupuesto", cateringPending: "📋 Solicitudes Pendientes:", partyFormTitle: "Paquete de Cumpleaños", partyName: "Nombre del Anfitrión", partyContact: "Teléfono / Correo", partyDate: "Fecha de la Fiesta", partyGuests: "Número de Invitados", partyExtras: "Extras", partySubmit: "Reservar Fiesta", partyUpcoming: "🎈 Próximas Fiestas:", cartToast: "✨ ¡Artículo añadido al carrito!", orderBtnText: "Ordenar Ahora", loadingError: "⚠️ Error al cargar el menú. Actualiza la página." },
  it: { navMenu: "Menu", navCatering: "Catering", navParty: "Festa Compleanno", cartLabel: "Carrello", heroTitle: "¡Viva la Fiesta! 🌟", heroText: "Autentici sapori messicani + celebrazioni vibranti", heroOrder: "Ordina Ora", heroCatering: "Catering", heroParty: "Prenota Festa", menuTitle: "🌮 I Nostri Preferiti 🌯", viewCart: "Vedi Carrello", cateringTitle: "🎉 Catering e Feste Private 🎊", cateringFormTitle: "Richiesta Catering", cateringName: "Il tuo Nome", cateringContact: "Email / Telefono", cateringDate: "Data Evento", cateringGuests: "Numero di Ospiti", cateringNotes: "Note Speciali", cateringSubmit: "Richiedi Preventivo", cateringPending: "📋 Richieste in Attesa:", partyFormTitle: "Pacchetto Compleanno", partyName: "Nome dell'Host", partyContact: "Telefono / Email", partyDate: "Data della Festa", partyGuests: "Numero di Ospiti", partyExtras: "Extra", partySubmit: "Prenota Festa", partyUpcoming: "🎈 Prossime Feste:", cartToast: "✨ Articolo aggiunto al carrello!", orderBtnText: "Ordina Ora", loadingError: "⚠️ Impossibile caricare il menu. Aggiorna la pagina." }
};

// ---------- LOAD MENU FROM JSON FILE ----------
async function loadMenuFromJSON() {
  const container = document.getElementById('menuGridContainer');
  try {
    const response = await fetch('data/data.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    MENU = await response.json();
    renderMenu();
  } catch (error) {
    console.warn('Could not load data.json:', error);
  }
}

// Render menu from loaded JSON data
function renderMenu() {
  const container = document.getElementById('menuGridContainer');
  if (!container || !MENU.length) return;

  const t = translations[currentLang];
  const grid = document.createElement('div');
  grid.className = 'menu-grid';

  MENU.forEach(item => {
    const itemName = item.name[currentLang] || item.name.en;
    const itemDesc = item.desc[currentLang] || item.desc.en;
    const card = document.createElement('div');
    card.className = 'menu-card';
    card.innerHTML = `
        <div class="menu-img" style="background-image: url('${item.image}');"></div>
        <div class="menu-info">
          <h3>${escapeHtml(itemName)}</h3>
          <p>${escapeHtml(itemDesc)}</p>
          <div class="price">$${item.price.toFixed(2)}</div>
          <button class="order-btn" data-id="${item.id}"><i class="fas fa-cart-plus"></i> ${t.orderBtnText}</button>
        </div>
      `;
    grid.appendChild(card);
  });

  container.innerHTML = '';
  container.appendChild(grid);

  // Attach event listeners to order buttons
  document.querySelectorAll('.order-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.dataset.id);
      const menuItem = MENU.find(m => m.id === id);
      if (menuItem) addToCart(menuItem);
    });
  });
}

// ---------- CART FUNCTIONS (using localStorage) ----------
function loadCartFromStorage() {
  const saved = localStorage.getItem('tacoFiesta_cart');
  if (saved) cart = JSON.parse(saved);
  else cart = [];
  updateCartCounters();
}

function saveCartToStorage() {
  localStorage.setItem('tacoFiesta_cart', JSON.stringify(cart));
  updateCartCounters();
}

function updateCartCounters() {
  const total = cart.reduce((sum, i) => sum + i.quantity, 0);
  ['cartCountNav', 'cartCountMobile', 'cartCountFooter'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerText = total;
  });
}

function addToCart(menuItem) {
  const existing = cart.find(item => item.id === menuItem.id);
  const itemName = menuItem.name[currentLang] || menuItem.name.en;
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: menuItem.id,
      name: itemName,
      price: menuItem.price,
      quantity: 1,
      image: menuItem.image
    });
  }
  saveCartToStorage();
  showToast(translations[currentLang].cartToast);
}

function showToast(msg) {
  const toast = document.getElementById('cartToast');
  toast.innerText = msg;
  toast.style.opacity = '1';
  setTimeout(() => toast.style.opacity = '0', 1800);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : (m === '<' ? '&lt;' : '&gt;'));
}

// ---------- CATERING & PARTY FUNCTIONS ----------
function updateCateringListUI() {
  const container = document.getElementById('cateringRequestsContainer');
  if (!container) return;
  if (cateringRequests.length === 0) {
    container.innerHTML = "No requests yet.";
  } else {
    container.innerHTML = cateringRequests.map(r => `
        <div class="booking-item">
          <span><strong>${escapeHtml(r.name)}</strong> - ${r.guests} guests on ${r.date}</span>
          <span class="small-badge">Pending</span>
        </div>
      `).join('');
  }
  localStorage.setItem('tacoFiesta_catering', JSON.stringify(cateringRequests));
}

function updatePartyListUI() {
  const container = document.getElementById('partyBookingsContainer');
  if (!container) return;
  if (partyBookings.length === 0) {
    container.innerHTML = "No parties booked yet.";
  } else {
    container.innerHTML = partyBookings.map(p => `
        <div class="booking-item">
          <span>🎉 ${escapeHtml(p.hostName)} · ${p.guests} · ${p.date}</span>
          <span class="small-badge">Confirmed</span>
        </div>
      `).join('');
  }
  localStorage.setItem('tacoFiesta_parties', JSON.stringify(partyBookings));
}

function handleCatering(e) {
  e.preventDefault();
  const name = document.getElementById('caterName').value.trim();
  const contact = document.getElementById('caterContact').value.trim();
  const date = document.getElementById('caterDate').value;
  const guests = document.getElementById('caterGuests').value;
  if (name && contact && date && guests) {
    cateringRequests.unshift({
      id: Date.now(),
      name, contact, date,
      guests: parseInt(guests),
      notes: document.getElementById('caterNotes').value
    });
    updateCateringListUI();
    document.getElementById('cateringForm').reset();
    document.getElementById('cateringStatus').innerHTML = '<span style="color:green;">✅ Request sent!</span>';
    setTimeout(() => document.getElementById('cateringStatus').innerHTML = '', 2000);
  }
}

function handleParty(e) {
  e.preventDefault();
  const host = document.getElementById('partyName').value.trim();
  const contact = document.getElementById('partyContact').value.trim();
  const date = document.getElementById('partyDate').value;
  const guests = document.getElementById('partyGuests').value.trim();
  if (host && contact && date && guests) {
    partyBookings.unshift({
      id: Date.now(),
      hostName: host, contact, date, guests,
      extras: document.getElementById('partyExtras').value
    });
    updatePartyListUI();
    document.getElementById('partyForm').reset();
    document.getElementById('partyStatus').innerHTML = '<span style="color:#2a9d8f;">🎂 Booking confirmed!</span>';
    setTimeout(() => document.getElementById('partyStatus').innerHTML = '', 2000);
  }
}

// ---------- UI & LANGUAGE ----------
function applyUITexts() {
  const t = translations[currentLang];
  document.getElementById('navMenuLink').innerText = t.navMenu;
  document.getElementById('navCateringLink').innerText = t.navCatering;
  document.getElementById('navPartyLink').innerText = t.navParty;
  document.getElementById('cartLabel').innerText = t.cartLabel;
  document.getElementById('heroTitle').innerText = t.heroTitle;
  document.getElementById('heroText').innerText = t.heroText;
  document.getElementById('heroBtnOrder').innerHTML = `<i class="fas fa-utensils"></i> ${t.heroOrder}`;
  document.getElementById('heroBtnCatering').innerHTML = `<i class="fas fa-truck"></i> ${t.heroCatering}`;
  document.getElementById('heroBtnParty').innerHTML = `<i class="fas fa-birthday-cake"></i> ${t.heroParty}`;
  document.getElementById('menuSectionTitle').innerHTML = t.menuTitle;
  document.getElementById('viewCartBtnText').innerHTML = t.viewCart;
  document.getElementById('cateringSectionTitle').innerHTML = t.cateringTitle;
  document.getElementById('cateringFormTitle').innerHTML = `<i class="fas fa-taco"></i> ${t.cateringFormTitle}`;
  document.getElementById('caterNameLabel').innerText = t.cateringName;
  document.getElementById('caterContactLabel').innerText = t.cateringContact;
  document.getElementById('caterDateLabel').innerText = t.cateringDate;
  document.getElementById('caterGuestsLabel').innerText = t.cateringGuests;
  document.getElementById('caterNotesLabel').innerText = t.cateringNotes;
  document.getElementById('caterSubmitBtn').innerHTML = `<i class="fas fa-calendar-check"></i> ${t.cateringSubmit}`;
  document.getElementById('cateringPendingTitle').innerHTML = t.cateringPending;
  document.getElementById('partyFormTitle').innerHTML = `<i class="fas fa-birthday-cake"></i> ${t.partyFormTitle}`;
  document.getElementById('partyNameLabel').innerText = t.partyName;
  document.getElementById('partyContactLabel').innerText = t.partyContact;
  document.getElementById('partyDateLabel').innerText = t.partyDate;
  document.getElementById('partyGuestsLabel').innerText = t.partyGuests;
  document.getElementById('partyExtrasLabel').innerText = t.partyExtras;
  document.getElementById('partySubmitBtn').innerHTML = `<i class="fas fa-party-horn"></i> ${t.partySubmit}`;
  document.getElementById('partyUpcomingTitle').innerHTML = t.partyUpcoming;
  const langText = currentLang === 'en' ? '🇬🇧 EN' : (currentLang === 'es' ? '🇪🇸 ES' : '🇮🇹 IT');
  document.getElementById('langBtnTextNav').innerText = langText;
  document.getElementById('langBtnTextMobile').innerText = langText;
  document.getElementById('mobileMenuLink').innerHTML = `<i class="fas fa-utensils"></i> ${t.navMenu}`;
  document.getElementById('mobileCateringLink').innerHTML = `<i class="fas fa-truck"></i> ${t.navCatering}`;
  document.getElementById('mobilePartyLink').innerHTML = `<i class="fas fa-birthday-cake"></i> ${t.navParty}`;
  document.getElementById('mobileCartLink').innerHTML = `<i class="fas fa-shopping-cart"></i> ${t.cartLabel} (<span id="cartCountMobile">0</span>)`;

  // Re-render menu if already loaded
  if (MENU.length) renderMenu();
}

function initMobileMenu() {
  const hamburger = document.getElementById('hamburgerBtn');
  const mobileNav = document.getElementById('mobileNav');
  const overlay = document.getElementById('overlay');
  const closeBtn = document.getElementById('closeMenuBtn');
  const open = () => { mobileNav.classList.add('open'); overlay.classList.add('active'); document.body.style.overflow = 'hidden'; };
  const close = () => { mobileNav.classList.remove('open'); overlay.classList.remove('active'); document.body.style.overflow = ''; };
  if (hamburger) hamburger.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (overlay) overlay.addEventListener('click', close);
  document.querySelectorAll('.mobile-nav a').forEach(link => link.addEventListener('click', close));
}

function switchLanguage() {
  currentLang = currentLang === 'en' ? 'es' : (currentLang === 'es' ? 'it' : 'en');
  localStorage.setItem('tacoFiesta_lang', currentLang);
  applyUITexts();
}

// Initialize demo data if empty
if (cateringRequests.length === 0) {
  cateringRequests.push({
    id: 999, name: "Carlos Family Reunion", contact: "demo@example.com",
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    guests: 35, notes: "Taco bar"
  });
}
if (partyBookings.length === 0) {
  partyBookings.push({
    id: 888, hostName: "Lucia Mendez", contact: "lucia@example.com",
    date: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    guests: "12 kids, 10 adults", extras: "Piñata + Mariachi"
  });
}

// Initialize everything
loadCartFromStorage();
loadMenuFromJSON();
updateCateringListUI();
updatePartyListUI();
applyUITexts();
initMobileMenu();

// Event listeners
document.getElementById('cateringForm').addEventListener('submit', handleCatering);
document.getElementById('partyForm').addEventListener('submit', handleParty);
document.getElementById('langButtonNav').addEventListener('click', switchLanguage);
document.getElementById('langButtonMobile').addEventListener('click', switchLanguage);

// Set minimum date for date inputs
const today = new Date().toISOString().split('T')[0];
document.querySelectorAll('input[type="date"]').forEach(inp => {
  if (!inp.value) inp.min = today;
});