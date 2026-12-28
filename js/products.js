function filterProducts(category) {
  document.querySelectorAll(".product-item").forEach((product) => {
    const shouldShow = category === "all" || product.classList.contains(category);
    product.style.display = shouldShow ? "" : "none";
  });
}
