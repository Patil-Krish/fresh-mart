/* ============================================================
   FreshMart — Coupon & Promo Code Validation Engine (coupon-engine.js)
   TDD Implementation following Test-Driven Development principles.
   ============================================================ */

(function () {
  "use strict";

  const COUPONS = {
    "FRESH20": {
      type: "percentage",
      value: 20,
      minOrder: 300,
      maxDiscount: 100,
      description: "20% off on orders above Rs. 300 (Max discount Rs. 100)"
    },
    "FREEDEL": {
      type: "flat",
      value: 30,
      minOrder: 499,
      description: "Free express delivery on orders above Rs. 499"
    },
    "FLAT50": {
      type: "flat",
      value: 50,
      minOrder: 500,
      description: "Flat Rs. 50 off on orders above Rs. 500"
    }
  };

  /**
   * Applies and validates a coupon code against an order total.
   * @param {string} rawCode - User submitted promo code
   * @param {number} orderTotal - Order subtotal amount
   * @returns {object} { valid: boolean, discount: number, finalTotal: number, message: string }
   */
  function applyCoupon(rawCode, orderTotal) {
    const code = String(rawCode || "").trim().toUpperCase();
    const total = Number(orderTotal) || 0;

    if (!code) {
      return { valid: false, discount: 0, finalTotal: total, message: "Please enter a coupon code." };
    }

    const rule = COUPONS[code];
    if (!rule) {
      return { valid: false, discount: 0, finalTotal: total, message: `Invalid or expired coupon code: ${code}` };
    }

    if (total < rule.minOrder) {
      return {
        valid: false,
        discount: 0,
        finalTotal: total,
        message: `Coupon ${code} requires a minimum order of Rs. ${rule.minOrder}.`
      };
    }

    let discount = 0;
    if (rule.type === "percentage") {
      discount = Math.round((total * rule.value) / 100);
      if (rule.maxDiscount && discount > rule.maxDiscount) {
        discount = rule.maxDiscount;
      }
    } else if (rule.type === "flat") {
      discount = rule.value;
    }

    const finalTotal = Math.max(0, total - discount);

    return {
      valid: true,
      code,
      discount,
      finalTotal,
      message: `Coupon ${code} applied successfully! You saved Rs. ${discount}.`
    };
  }

  const engine = {
    COUPONS,
    applyCoupon
  };

  if (typeof window !== "undefined") {
    window.FreshCouponEngine = engine;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = engine;
  }
})();
