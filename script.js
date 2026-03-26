const revealElements = document.querySelectorAll(".reveal");
const statNumbers = document.querySelectorAll("[data-count]");
const header = document.querySelector(".site-header");
const nav = document.querySelector(".site-nav");
const navToggle = document.querySelector("[data-nav-toggle]");
const navBackdrop = document.querySelector("[data-nav-backdrop]");
const currentYear = document.querySelector("#current-year");
const rotatingCopy = document.querySelector("#rotating-copy");

const cartStorageKey = "planetaAcaiCart:v1";
const whatsappBaseUrl = "https://wa.me/5519996677694?text=";
const addToCartButtons = document.querySelectorAll("[data-add-to-cart]");
const availableProducts = new Map(
  [...addToCartButtons]
    .map((button) => {
      const { productId, productName, productPrice } = button.dataset;
      const price = Number(productPrice);

      if (!productId || !productName || !Number.isFinite(price) || price < 0) {
        return null;
      }

      return [productId, { name: productName, price }];
    })
    .filter(Boolean)
);
const cartDrawer = document.querySelector("#cart-drawer");
const cartBackdrop = document.querySelector(".cart-backdrop");
const cartItemsContainer = document.querySelector("#cart-items");
const cartEmptyState = document.querySelector("#cart-empty");
const cartCountBadge = document.querySelector("#cart-count");
const cartItemsCount = document.querySelector("#cart-items-count");
const cartTotal = document.querySelector("#cart-total");
const cartCheckout = document.querySelector("#cart-checkout");
const cartClear = document.querySelector("#cart-clear");
const cartToggleButtons = document.querySelectorAll("[data-open-cart]");
const cartCloseButtons = document.querySelectorAll("[data-close-cart]");

const rotatingMessages = [
  "Uma vez que você prova, você volta.",
  "Linha trufada para elevar o ticket e o desejo.",
  "Seu universo de sabores começa aqui."
];

const formatCurrency = (value) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

const safeJsonParse = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
};

const isValidCartItem = (item) => {
  const catalogItem = typeof item?.id === "string" ? availableProducts.get(item.id) : null;

  return (
    !!item &&
    !!catalogItem &&
    item.name === catalogItem.name &&
    Number.isFinite(item.price) &&
    item.price === catalogItem.price &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0 &&
    item.quantity <= 99
  );
};

const loadCart = () => {
  if (!window.localStorage) {
    return [];
  }

  const saved = safeJsonParse(window.localStorage.getItem(cartStorageKey) || "[]");

  if (!Array.isArray(saved)) {
    return [];
  }

  const sanitized = saved
    .filter(isValidCartItem)
    .map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity
    }));

  if (sanitized.length !== saved.length && window.localStorage) {
    window.localStorage.setItem(cartStorageKey, JSON.stringify(sanitized));
  }

  return sanitized;
};

let cart = loadCart();

const saveCart = () => {
  if (!window.localStorage) {
    return;
  }

  window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
};

const getCartTotals = () => {
  return cart.reduce(
    (accumulator, item) => {
      accumulator.items += item.quantity;
      accumulator.total += item.price * item.quantity;
      return accumulator;
    },
    { items: 0, total: 0 }
  );
};

const openCart = () => {
  if (!cartDrawer) {
    return;
  }

  setNavState(false);
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartBackdrop?.removeAttribute("hidden");
  cartToggleButtons.forEach((button) => button.setAttribute("aria-expanded", "true"));
};

const closeCart = () => {
  if (!cartDrawer) {
    return;
  }

  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBackdrop?.setAttribute("hidden", "hidden");
  cartToggleButtons.forEach((button) => button.setAttribute("aria-expanded", "false"));
};

const setNavState = (isOpen) => {
  if (!nav || !navToggle) {
    return;
  }

  nav.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  if (navBackdrop) {
    navBackdrop.hidden = !isOpen;
  }
};

const renderCart = () => {
  const totals = getCartTotals();

  if (cartCountBadge) {
    cartCountBadge.textContent = String(totals.items);
    cartCountBadge.hidden = totals.items === 0;
  }

  if (cartItemsCount) {
    cartItemsCount.textContent = String(totals.items);
  }

  if (cartTotal) {
    cartTotal.textContent = formatCurrency(totals.total);
  }

  if (!cartItemsContainer || !cartEmptyState) {
    return;
  }

  cartItemsContainer.innerHTML = "";
  cartEmptyState.hidden = cart.length > 0;

  cart.forEach((item) => {
    const listItem = document.createElement("li");
    listItem.className = "cart-item";

    const copy = document.createElement("div");
    copy.className = "cart-item__copy";

    const title = document.createElement("strong");
    title.textContent = item.name;

    const unitPrice = document.createElement("span");
    unitPrice.textContent = `${formatCurrency(item.price)} cada`;

    copy.append(title, unitPrice);

    const controls = document.createElement("div");
    controls.className = "cart-item__controls";

    const decreaseButton = document.createElement("button");
    decreaseButton.type = "button";
    decreaseButton.className = "qty-button";
    decreaseButton.dataset.cartAction = "decrease";
    decreaseButton.dataset.cartId = item.id;
    decreaseButton.setAttribute("aria-label", `Diminuir quantidade de ${item.name}`);
    decreaseButton.textContent = "−";

    const quantityValue = document.createElement("span");
    quantityValue.className = "qty-value";
    quantityValue.setAttribute("aria-label", "Quantidade");
    quantityValue.textContent = String(item.quantity);

    const increaseButton = document.createElement("button");
    increaseButton.type = "button";
    increaseButton.className = "qty-button";
    increaseButton.dataset.cartAction = "increase";
    increaseButton.dataset.cartId = item.id;
    increaseButton.setAttribute("aria-label", `Aumentar quantidade de ${item.name}`);
    increaseButton.textContent = "+";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-button";
    removeButton.dataset.cartAction = "remove";
    removeButton.dataset.cartId = item.id;
    removeButton.textContent = "Remover";

    controls.append(decreaseButton, quantityValue, increaseButton, removeButton);
    listItem.append(copy, controls);
    cartItemsContainer.appendChild(listItem);
  });
};

const upsertCartItem = (product) => {
  const catalogItem = availableProducts.get(product.id);

  if (!catalogItem || product.name !== catalogItem.name || product.price !== catalogItem.price) {
    return;
  }

  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity = Math.min(existingItem.quantity + 1, 99);
  } else {
    cart = [...cart, { ...product, quantity: 1 }];
  }

  saveCart();
  renderCart();
  openCart();
};

const updateQuantity = (id, delta) => {
  cart = cart
    .map((item) => {
      if (item.id !== id) {
        return item;
      }

      return { ...item, quantity: Math.min(item.quantity + delta, 99) };
    })
    .filter((item) => item.quantity > 0);

  saveCart();
  renderCart();
};

const removeItem = (id) => {
  cart = cart.filter((item) => item.id !== id);
  saveCart();
  renderCart();
};

const buildWhatsAppMessage = () => {
  const totals = getCartTotals();
  const lines = [
    "Olá! Quero fazer este pedido no Planeta d'Açaí:",
    ""
  ];

  cart.forEach((item) => {
    lines.push(`- ${item.quantity}x ${item.name} - ${formatCurrency(item.price * item.quantity)}`);
  });

  lines.push("");
  lines.push(`Total estimado: ${formatCurrency(totals.total)}`);
  lines.push("\nSe possível, confirmar disponibilidade e forma de entrega ou retirada.");

  return `${whatsappBaseUrl}${encodeURIComponent(lines.join("\n"))}`;
};

addToCartButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const { productId, productName, productPrice } = button.dataset;
    upsertCartItem({
      id: productId,
      name: productName,
      price: Number(productPrice)
    });
  });
});

cartItemsContainer?.addEventListener("click", (event) => {
  const target = event.target;

  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  const { cartAction, cartId } = target.dataset;

  if (!cartAction || !cartId) {
    return;
  }

  if (cartAction === "increase") {
    updateQuantity(cartId, 1);
  }

  if (cartAction === "decrease") {
    updateQuantity(cartId, -1);
  }

  if (cartAction === "remove") {
    removeItem(cartId);
  }
});

cartToggleButtons.forEach((button) => {
  button.addEventListener("click", openCart);
});

cartCloseButtons.forEach((button) => {
  button.addEventListener("click", closeCart);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeCart();
    setNavState(false);
  }
});

navToggle?.addEventListener("click", () => {
  setNavState(!nav.classList.contains("is-open"));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setNavState(false));
});

navBackdrop?.addEventListener("click", () => setNavState(false));

window.addEventListener("resize", () => {
  if (window.innerWidth > 1080) {
    setNavState(false);
  }
});

cartClear?.addEventListener("click", () => {
  if (cart.length === 0) {
    return;
  }

  if (!window.confirm("Deseja limpar todo o carrinho?")) {
    return;
  }

  cart = [];
  saveCart();
  renderCart();
});

cartCheckout?.addEventListener("click", () => {
  if (cart.length === 0) {
    openCart();
    return;
  }

  cart = cart.filter(isValidCartItem);
  saveCart();
  renderCart();

  window.open(buildWhatsAppMessage(), "_blank", "noopener,noreferrer");
});

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.18 }
);

revealElements.forEach((element) => revealObserver.observe(element));

const animateNumber = (element) => {
  const target = Number(element.dataset.count);
  const suffix = target >= 300 ? " ml" : "";
  const duration = 1400;
  const start = performance.now();

  const frame = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const value = Math.floor(progress * target);
    element.textContent = `${value}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(frame);
      return;
    }

    element.textContent = `${target}${suffix}`;
  };

  requestAnimationFrame(frame);
};

const statsObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      animateNumber(entry.target);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.65 }
);

statNumbers.forEach((stat) => statsObserver.observe(stat));

let rotatingIndex = 0;

if (rotatingCopy) {
  window.setInterval(() => {
    rotatingIndex = (rotatingIndex + 1) % rotatingMessages.length;
    rotatingCopy.textContent = rotatingMessages[rotatingIndex];
  }, 3200);
}

const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 16);
};

updateHeader();
closeCart();
setNavState(false);
window.addEventListener("scroll", updateHeader, { passive: true });

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

renderCart();
