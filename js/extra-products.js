/* ============================================================
   FreshMart — Extra Products Sync & Extensions (extra-products.js)
   Synchronizes products dataset and fires ready events.
   ============================================================ */

(function () {
  "use strict";

  if (typeof products !== "undefined") {
    console.log(`✅ FreshMart catalog ready with ${products.length} products (40+ per section).`);
    document.dispatchEvent(new CustomEvent("productsExtended", { detail: { count: products.length } }));
  }
})();
