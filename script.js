
const products = [
  { id: 1, name: "Soft Wool Knit", category: "top", price: 59000, colors: ["Ivory", "Gray", "Black"], sizes: ["Free"] },
  { id: 2, name: "Classic Wide Pants", category: "bottom", price: 79000, colors: ["Black", "Beige"], sizes: ["S", "M", "L"] },
  { id: 3, name: "Minimal Blazer", category: "outer", price: 129000, colors: ["Charcoal", "Brown"], sizes: ["S", "M", "L"] },
  { id: 4, name: "Daily Cotton Shirt", category: "top", price: 49000, colors: ["White", "Blue"], sizes: ["Free"] },
  { id: 5, name: "Modern Leather Bag", category: "accessory", price: 159000, colors: ["Black", "Brown"], sizes: ["Free"] },
  { id: 6, name: "Straight Denim", category: "bottom", price: 69000, colors: ["Blue", "Black"], sizes: ["S", "M", "L"] },
  { id: 7, name: "Light Trench Coat", category: "outer", price: 189000, colors: ["Beige", "Navy"], sizes: ["Free"] },
  { id: 8, name: "Simple Shoulder Bag", category: "accessory", price: 89000, colors: ["Ivory", "Black"], sizes: ["Free"] }
];

const STORAGE_KEY = "forme-shopping-state";

const defaultState = {
  search: "",
  category: "all",
  sort: "default",
  maxPrice: "all",
  wishlist: [],
  cart: []
};

let state = loadState();
let selectedProduct = null;

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...defaultState };
    const parsed = JSON.parse(saved);
    return {
      ...defaultState,
      ...parsed,
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
      cart: Array.isArray(parsed.cart) ? parsed.cart : []
    };
  } catch (error) {
    console.error("저장 데이터 복구 실패:", error);
    return { ...defaultState };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    showToast("변경 사항이 저장되었습니다.");
  } catch (error) {
    console.error("저장 실패:", error);
    showToast("저장에 실패했습니다. 브라우저 설정을 확인해 주세요.");
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

function money(value) {
  return value.toLocaleString("ko-KR") + "원";
}

function getFilteredProducts() {
  let result = products.filter(product => {
    const matchSearch = product.name.toLowerCase()
      .includes(state.search.toLowerCase());
    const matchCategory = state.category === "all" ||
      product.category === state.category;
    const matchPrice = state.maxPrice === "all" ||
      product.price <= Number(state.maxPrice);

    return matchSearch && matchCategory && matchPrice;
  });

  if (state.sort === "low") {
    result.sort((a, b) => a.price - b.price);
  } else if (state.sort === "high") {
    result.sort((a, b) => b.price - a.price);
  }

  return result;
}

function productCard(product) {
  const wished = state.wishlist.includes(product.id);

  return `
    <article class="product-card">
      <div class="product-image">
        <span>FORME</span>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="product-price">${money(product.price)}</p>
        <div class="product-actions">
          <button class="small-button" data-detail="${product.id}">
            상품 상세
          </button>
          <button class="small-button" data-wish="${product.id}"
            aria-pressed="${wished}">
            ${wished ? "♥ 관심 해제" : "♡ 관심상품"}
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts() {
  const list = getFilteredProducts();
  document.getElementById("product-list").innerHTML =
    list.map(productCard).join("");

  document.getElementById("result-count").textContent =
    `총 ${list.length}개의 상품`;

  document.getElementById("empty-message").hidden = list.length > 0;
}

function renderWishlist() {
  const wishedProducts = products.filter(product =>
    state.wishlist.includes(product.id)
  );

  document.getElementById("wishlist-list").innerHTML =
    wishedProducts.map(productCard).join("");

  document.getElementById("wishlist-empty").hidden =
    wishedProducts.length > 0;
}

function renderCart() {
  const cartList = document.getElementById("cart-list");

  cartList.innerHTML = state.cart.map((item, index) => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";

    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${product.name}</strong>
          <span>${item.color} / ${item.size}</span>
          <span>${money(product.price)} × ${item.quantity}</span>
        </div>
        <div class="cart-controls">
          <button data-quantity="${index}" data-change="-1"
            aria-label="수량 줄이기">−</button>
          <span>${item.quantity}</span>
          <button data-quantity="${index}" data-change="1"
            aria-label="수량 늘리기">+</button>
          <button data-remove="${index}" aria-label="상품 삭제">삭제</button>
        </div>
      </div>
    `;
  }).join("");

  const total = state.cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  const count = state.cart.reduce((sum, item) =>
    sum + item.quantity, 0);

  document.getElementById("cart-total").textContent = money(total);
  document.getElementById("cart-count").textContent = count;
  document.getElementById("cart-empty").hidden = state.cart.length > 0;
}

function renderAll() {
  document.getElementById("search-input").value = state.search;
  document.getElementById("sort-select").value = state.sort;
  document.getElementById("max-price").value = state.maxPrice;

  document.querySelectorAll(".category-button").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === state.category
    );
  });

  renderProducts();
  renderWishlist();
  renderCart();
}

function openProduct(id) {
  selectedProduct = products.find(product => product.id === id);
  if (!selectedProduct) return;

  const dialog = document.getElementById("product-dialog");

  document.getElementById("dialog-content").innerHTML = `
    <p class="eyebrow">PRODUCT DETAIL</p>
    <h2 id="dialog-title">${selectedProduct.name}</h2>
    <p>${money(selectedProduct.price)}</p>

    <label for="color-option">컬러 선택</label>
    <select id="color-option">
      ${selectedProduct.colors.map(color =>
        `<option value="${color}">${color}</option>`
      ).join("")}
    </select>

    <label for="size-option">사이즈 선택</label>
    <select id="size-option">
      ${selectedProduct.sizes.map(size =>
        `<option value="${size}">${size}</option>`
      ).join("")}
    </select>

    <button id="add-cart" class="primary-button" type="button">
      장바구니 담기
    </button>
  `;

  if (!dialog.open) dialog.showModal();

  document.getElementById("add-cart").addEventListener("click", () => {
    const color = document.getElementById("color-option").value;
    const size = document.getElementById("size-option").value;

    const existing = state.cart.find(item =>
      item.id === selectedProduct.id &&
      item.color === color &&
      item.size === size
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      state.cart.push({
        id: selectedProduct.id,
        color,
        size,
        quantity: 1
      });
    }

    saveState();
    renderAll();
    dialog.close();
    showToast("장바구니에 상품을 담았습니다.");
  });
}

document.getElementById("dialog-close").addEventListener("click", () => {
  document.getElementById("product-dialog").close();
});

document.getElementById("search-input").addEventListener("input", event => {
  state.search = event.target.value;
  saveState();
  renderProducts();
});

document.getElementById("sort-select").addEventListener("change", event => {
  state.sort = event.target.value;
  saveState();
  renderProducts();
});

document.getElementById("max-price").addEventListener("change", event => {
  state.maxPrice = event.target.value;
  saveState();
  renderProducts();
});

document.getElementById("category-list").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  state.category = button.dataset.category;
  saveState();
  renderAll();
});

document.addEventListener("click", event => {
  const detailButton = event.target.closest("[data-detail]");
  const wishButton = event.target.closest("[data-wish]");
  const removeButton = event.target.closest("[data-remove]");
  const quantityButton = event.target.closest("[data-quantity]");

  if (detailButton) {
    openProduct(Number(detailButton.dataset.detail));
  }

  if (wishButton) {
    const id = Number(wishButton.dataset.wish);

    if (state.wishlist.includes(id)) {
      state.wishlist = state.wishlist.filter(item => item !== id);
      showToast("관심상품에서 삭제했습니다.");
    } else {
      state.wishlist.push(id);
      showToast("관심상품에 추가했습니다.");
    }

    saveState();
    renderAll();
  }

  if (removeButton) {
    const index = Number(removeButton.dataset.remove);
    state.cart.splice(index, 1);
    saveState();
    renderAll();
    showToast("상품을 삭제했습니다.");
  }

  if (quantityButton) {
    const index = Number(quantityButton.dataset.quantity);
    const change = Number(quantityButton.dataset.change);

    if (!state.cart[index]) return;

    state.cart[index].quantity += change;

    if (state.cart[index].quantity <= 0) {
      state.cart.splice(index, 1);
    }

    saveState();
    renderAll();
  }
});

document.getElementById("reset-button").addEventListener("click", () => {
  const confirmed = confirm(
    "관심상품, 장바구니, 검색 및 선택 상태를 모두 초기화할까요?"
  );

  if (!confirmed) return;

  localStorage.removeItem(STORAGE_KEY);
  state = { ...defaultState, wishlist: [], cart: [] };
  renderAll();
  showToast("처음 상태로 초기화했습니다.");
});

window.addEventListener("storage", event => {
  if (event.key === STORAGE_KEY) {
    state = loadState();
    renderAll();
  }
});

renderAll();
