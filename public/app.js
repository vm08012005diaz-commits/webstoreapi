const state = {
  products: [],
  cart: null,
  token: localStorage.getItem("accessToken"),
  user: JSON.parse(localStorage.getItem("user") || "null"),
};

const elements = {
  products: document.querySelector("#products-grid"),
  search: document.querySelector("#search-input"),
  account: document.querySelector("#account-button"),
  cartButton: document.querySelector("#cart-button"),
  cartPanel: document.querySelector("#cart-panel"),
  closeCart: document.querySelector("#close-cart"),
  cartItems: document.querySelector("#cart-items"),
  cartCount: document.querySelector("#cart-count"),
  cartTotal: document.querySelector("#cart-total"),
  overlay: document.querySelector("#overlay"),
  authDialog: document.querySelector("#auth-dialog"),
  closeAuth: document.querySelector("#close-auth"),
  loginForm: document.querySelector("#login-form"),
  registerForm: document.querySelector("#register-form"),
  authMessage: document.querySelector("#auth-message"),
  toast: document.querySelector("#toast"),
};

function money(value) {
  return new Intl.NumberFormat("es-HN", { style: "currency", currency: "HNL" }).format(value);
}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;

  const response = await fetch(`/api${path}`, { ...options, headers });
  const body = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    const message = body?.error?.message || "No se pudo completar la solicitud";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return body?.data;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.setTimeout(() => elements.toast.classList.remove("show"), 2400);
}

function renderProducts(products = state.products) {
  if (!products.length) {
    elements.products.innerHTML = '<p class="empty-state">No hay productos disponibles.</p>';
    return;
  }

  elements.products.innerHTML = products.map((product) => {
    const image = product.image_url
      ? `<img src="${product.image_url}" alt="${product.name || "Producto"}">`
      : `<span>${(product.name || "P").charAt(0).toUpperCase()}</span>`;
    return `
      <article class="product-card">
        <div class="product-image">${image}</div>
        <div class="product-content">
          <span class="category">${product.category?.name || "General"}</span>
          <h3>${product.name || "Producto"}</h3>
          <p>${product.description || "Producto disponible en nuestra tienda."}</p>
          <div class="product-footer">
            <strong>${money(product.price)}</strong>
            <button class="add-button" data-product-id="${product.id}" ${product.stock < 1 ? "disabled" : ""}>
              ${product.stock < 1 ? "Agotado" : "Agregar"}
            </button>
          </div>
        </div>
      </article>`;
  }).join("");
}

function renderCart() {
  const items = state.cart?.items || [];
  elements.cartCount.textContent = items.reduce((total, item) => total + item.quantity, 0);
  elements.cartTotal.textContent = money(state.cart?.total || 0);

  if (!state.token) {
    elements.cartItems.innerHTML = '<p class="empty-state">Inicia sesión para ver tu carrito.</p>';
    return;
  }
  if (!items.length) {
    elements.cartItems.innerHTML = '<p class="empty-state">Tu carrito está vacío.</p>';
    return;
  }

  elements.cartItems.innerHTML = items.map((item) => `
    <article class="cart-item">
      <div>
        <h3>${item.product.name}</h3>
        <strong>${money(item.subtotal)}</strong>
        <div class="quantity-control">
          <button type="button" data-action="decrease" data-item-id="${item.id}" data-quantity="${item.quantity}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-item-id="${item.id}" data-quantity="${item.quantity}">+</button>
        </div>
      </div>
      <button class="remove-button" type="button" data-action="remove" data-item-id="${item.id}">Quitar</button>
    </article>`).join("");
}

function updateAccount() {
  elements.account.textContent = state.user ? `Hola, ${state.user.first_name}` : "Iniciar sesión";
}

function openCart() {
  elements.cartPanel.classList.add("open");
  elements.cartPanel.setAttribute("aria-hidden", "false");
  elements.overlay.hidden = false;
}

function closeCart() {
  elements.cartPanel.classList.remove("open");
  elements.cartPanel.setAttribute("aria-hidden", "true");
  elements.overlay.hidden = true;
}

function openAuth(tab = "login") {
  setAuthTab(tab);
  elements.authMessage.textContent = "";
  elements.authDialog.showModal();
}

function setAuthTab(tab) {
  document.querySelectorAll(".auth-tab").forEach((button) => button.classList.toggle("active", button.dataset.tab === tab));
  elements.loginForm.hidden = tab !== "login";
  elements.registerForm.hidden = tab !== "register";
}

async function loadProducts() {
  try {
    state.products = await api("/products");
    renderProducts();
  } catch (error) {
    elements.products.innerHTML = `<p class="empty-state">${error.message}</p>`;
  }
}

async function loadCart() {
  if (!state.token) return renderCart();
  try {
    state.cart = await api("/cart");
    renderCart();
  } catch (error) {
    if (error.status === 401) logout();
    else showToast(error.message);
  }
}

function saveSession(data) {
  state.token = data.accessToken;
  state.user = data.user;
  localStorage.setItem("accessToken", state.token);
  localStorage.setItem("user", JSON.stringify(state.user));
  updateAccount();
}

function logout() {
  state.token = null;
  state.user = null;
  state.cart = null;
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
  updateAccount();
  renderCart();
}

elements.search.addEventListener("input", () => {
  const term = elements.search.value.trim().toLowerCase();
  renderProducts(state.products.filter((product) => `${product.name} ${product.description || ""}`.toLowerCase().includes(term)));
});

elements.products.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-product-id]");
  if (!button) return;
  if (!state.token) return openAuth();
  try {
    state.cart = await api("/cart/items", { method: "POST", body: JSON.stringify({ productId: Number(button.dataset.productId), quantity: 1 }) });
    renderCart();
    showToast("Producto agregado al carrito");
  } catch (error) { showToast(error.message); }
});

elements.cartItems.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const itemId = Number(button.dataset.itemId);
  try {
    if (button.dataset.action === "remove") {
      state.cart = await api(`/cart/items/${itemId}`, { method: "DELETE" });
    } else {
      const change = button.dataset.action === "increase" ? 1 : -1;
      const quantity = Number(button.dataset.quantity) + change;
      if (quantity < 1) return;
      state.cart = await api(`/cart/items/${itemId}`, { method: "PATCH", body: JSON.stringify({ quantity }) });
    }
    renderCart();
  } catch (error) { showToast(error.message); }
});

elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  elements.authMessage.textContent = "";
  const data = Object.fromEntries(new FormData(event.currentTarget));
  try {
    saveSession(await api("/auth/login", { method: "POST", body: JSON.stringify(data) }));
    elements.authDialog.close();
    await loadCart();
    showToast("Sesión iniciada correctamente");
  } catch (error) { elements.authMessage.textContent = error.message; }
});

elements.registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  elements.authMessage.textContent = "";
  const data = Object.fromEntries(new FormData(event.currentTarget));
  if (!data.phone) delete data.phone;
  try {
    await api("/auth/register", { method: "POST", body: JSON.stringify(data) });
    setAuthTab("login");
    elements.loginForm.elements.email.value = data.email;
    elements.authMessage.style.color = "var(--brand)";
    elements.authMessage.textContent = "Cuenta creada. Ya puedes iniciar sesión.";
  } catch (error) {
    elements.authMessage.style.color = "var(--danger)";
    elements.authMessage.textContent = error.message;
  }
});

elements.account.addEventListener("click", () => state.user ? (logout(), showToast("Sesión cerrada")) : openAuth());
elements.cartButton.addEventListener("click", () => { openCart(); loadCart(); });
elements.closeCart.addEventListener("click", closeCart);
elements.overlay.addEventListener("click", closeCart);
elements.closeAuth.addEventListener("click", () => elements.authDialog.close());
document.querySelectorAll(".auth-tab").forEach((button) => button.addEventListener("click", () => setAuthTab(button.dataset.tab)));

updateAccount();
renderCart();
loadProducts();
loadCart();
