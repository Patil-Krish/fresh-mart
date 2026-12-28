export interface CouponRule {
  type: "percent" | "flat" | "delivery";
  value: number;
  minOrder: number;
  maxDiscount: number;
  label: string;
}

export const COUPONS: Record<string, CouponRule> = {
  FRESH50: { type: "percent", value: 0.5, minOrder: 299, maxDiscount: 200, label: "50% off (max Rs. 200)" },
  FRESH20: { type: "percent", value: 0.2, minOrder: 300, maxDiscount: 100, label: "20% off (max Rs. 100)" },
  WELCOME20: { type: "percent", value: 0.2, minOrder: 0, maxDiscount: 150, label: "20% welcome discount" },
  FRESH10: { type: "percent", value: 0.1, minOrder: 0, maxDiscount: 100, label: "10% off" },
  FLAT50: { type: "flat", value: 50, minOrder: 500, maxDiscount: 50, label: "Flat Rs. 50 off" },
  FREEDEL: { type: "delivery", value: 25, minOrder: 199, maxDiscount: 25, label: "Free delivery" },
};

export interface OrderTotals {
  valid: boolean;
  code: string;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  totalAmount: number;
  message: string;
}

export function computeOrderTotals(subtotal: number, rawCouponCode?: string): OrderTotals {
  const cleanSubtotal = Math.max(0, Math.round(Number(subtotal) * 100) / 100);
  const deliveryFee = cleanSubtotal > 199 || cleanSubtotal === 0 ? 0 : 25;
  const code = String(rawCouponCode || "").trim().toUpperCase();

  if (!code) {
    return {
      valid: true,
      code: "",
      subtotal: cleanSubtotal,
      discountAmount: 0,
      deliveryFee,
      totalAmount: Math.max(0, Math.round((cleanSubtotal + deliveryFee) * 100) / 100),
      message: "",
    };
  }

  const rule = COUPONS[code];
  if (!rule) {
    return {
      valid: false,
      code: "",
      subtotal: cleanSubtotal,
      discountAmount: 0,
      deliveryFee,
      totalAmount: Math.max(0, Math.round((cleanSubtotal + deliveryFee) * 100) / 100),
      message: "Invalid or expired promo code.",
    };
  }

  if (cleanSubtotal < rule.minOrder) {
    return {
      valid: false,
      code: "",
      subtotal: cleanSubtotal,
      discountAmount: 0,
      deliveryFee,
      totalAmount: Math.max(0, Math.round((cleanSubtotal + deliveryFee) * 100) / 100),
      message: `Minimum order of Rs. ${rule.minOrder} required for ${code}.`,
    };
  }

  let discountAmount = 0;
  let finalDeliveryFee = deliveryFee;
  if (rule.type === "percent") {
    discountAmount = Math.min(rule.maxDiscount, Math.round(cleanSubtotal * rule.value));
  } else if (rule.type === "flat") {
    discountAmount = rule.value;
  } else if (rule.type === "delivery") {
    finalDeliveryFee = 0;
    discountAmount = deliveryFee;
  }

  const totalAmount = Math.max(
    0,
    Math.round((cleanSubtotal - (rule.type === "delivery" ? 0 : discountAmount) + finalDeliveryFee) * 100) / 100
  );
  return {
    valid: true,
    code,
    subtotal: cleanSubtotal,
    discountAmount,
    deliveryFee: finalDeliveryFee,
    totalAmount,
    message: `${code} applied: ${rule.label}!`,
  };
}
