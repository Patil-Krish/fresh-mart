const CART_KEY = "freshmartCart";

function getCart() {
  return JSON.parse(localStorage.getItem(CART_KEY)) || [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function addToCart(product, price) {
  const cart = getCart();
  const existingItem = cart.find((item) => item.name === product);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name: product, price: Number(price), quantity: 1 });
  }

  saveCart(cart);
  alert(`${product} added to cart.`);
}
