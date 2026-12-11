const products = [
  { id: 1, name: "Механічна клавіатура", price: 2400, category: "Периферія", stock: 7 },
  { id: 2, name: "Ігрова миша", price: 1350, category: "Периферія", stock: 12 },
  { id: 3, name: "Монітор 27 дюймів", price: 8900, category: "Монітори", stock: 0 },
  { id: 4, name: "NVMe SSD 1 ТБ", price: 3100, category: "Комплектуючі", stock: 5 },
  { id: 5, name: "Вебкамера Full HD", price: 1850, category: "Периферія", stock: 0 },
  { id: 6, name: "Блок живлення 750W", price: 3600, category: "Комплектуючі", stock: 4 }
];

let selectedCategory = "Усі";
const cart = [];

const productsListEl = document.querySelector("#products-list");
const totalCatalogPriceEl = document.querySelector("#total-catalog-price");
const categoryFiltersEl = document.querySelector("#category-filters");
const cartItemsEl = document.querySelector("#cart-items");
const cartCountEl = document.querySelector("#cart-count");
const cartTotalPriceEl = document.querySelector("#cart-total-price");
const addProductFormEl = document.querySelector("#add-product-form");

function updateCatalogTotal() {
  const total = products.reduce((sum, item) => sum + item.price * item.stock, 0);
  totalCatalogPriceEl.textContent = `${total} грн`;
}

function renderCategoryFilters() {
  const categories = ["Усі", ...new Set(products.map((item) => item.category))];
  categoryFiltersEl.innerHTML = "";

  categories.forEach((category) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-btn";
    btn.dataset.category = category;
    btn.textContent = category;

    if (category === selectedCategory) {
      btn.classList.add("is-active");
    }

    categoryFiltersEl.appendChild(btn);
  });
}

function renderProducts() {
  productsListEl.innerHTML = "";

  const visibleProducts = selectedCategory === "Усі"
    ? products
    : products.filter((item) => item.category === selectedCategory);

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.id = product.id;

    const isAvailable = product.stock > 0;
    if (!isAvailable) {
      card.classList.add("out-of-stock");
    }

    const title = document.createElement("h3");
    title.className = "product-title";
    title.textContent = product.name;

    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = `Категорія: ${product.category}`;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = `${product.price} грн`;

    const stockBadge = document.createElement("span");
    stockBadge.className = isAvailable ? "stock-label in-stock" : "stock-label no-stock";
    stockBadge.textContent = isAvailable ? `В наявності: ${product.stock} шт.` : "Немає в наявності";

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-primary add-to-cart-btn";
    addBtn.dataset.id = product.id;
    addBtn.textContent = "Додати в кошик";
    addBtn.disabled = !isAvailable;

    card.append(title, category, price, stockBadge, addBtn);
    productsListEl.appendChild(card);
  });

  updateCatalogTotal();
}

function renderCart() {
  cartItemsEl.innerHTML = "";

  if (cart.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "Кошик порожній.";
    cartItemsEl.appendChild(emptyItem);
  } else {
    cart.forEach((entry) => {
      const li = document.createElement("li");
      li.className = "cart-item";

      const info = document.createElement("span");
      info.textContent = `${entry.name} — ${entry.price} грн × ${entry.quantity} шт.`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-danger remove-from-cart-btn";
      removeBtn.dataset.id = entry.id;
      removeBtn.textContent = "Видалити";

      li.append(info, removeBtn);
      cartItemsEl.appendChild(li);
    });
  }

  const totalCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalSum = cart.reduce((sum, entry) => sum + entry.price * entry.quantity, 0);

  cartCountEl.textContent = String(totalCount);
  cartTotalPriceEl.textContent = `${totalSum} грн`;
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product || product.stock <= 0) return;

  const existing = cart.find((entry) => entry.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    });
  }

  renderCart();
}

function removeFromCart(productId) {
  const index = cart.findIndex((entry) => entry.id === productId);
  if (index === -1) return;

  if (cart[index].quantity > 1) {
    cart[index].quantity -= 1;
  } else {
    cart.splice(index, 1);
  }

  renderCart();
}

productsListEl.addEventListener("click", (event) => {
  const button = event.target.closest(".add-to-cart-btn");
  if (!button) return;

  const productId = Number(button.dataset.id);
  addToCart(productId);
});

cartItemsEl.addEventListener("click", (event) => {
  const button = event.target.closest(".remove-from-cart-btn");
  if (!button) return;

  const productId = Number(button.dataset.id);
  removeFromCart(productId);
});

categoryFiltersEl.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;

  selectedCategory = button.dataset.category;
  renderCategoryFilters();
  renderProducts();
});

addProductFormEl.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(addProductFormEl);
  const name = String(formData.get("name")).trim();
  const price = Number(formData.get("price"));
  const category = String(formData.get("category")).trim();
  const stock = Number(formData.get("stock"));

  if (!name || !category || Number.isNaN(price) || Number.isNaN(stock)) return;

  const nextId = products.length > 0
    ? Math.max(...products.map((item) => item.id)) + 1
    : 1;

  products.push({
    id: nextId,
    name,
    price,
    category,
    stock
  });

  addProductFormEl.reset();
  renderCategoryFilters();
  renderProducts();
});

renderCategoryFilters();
renderProducts();