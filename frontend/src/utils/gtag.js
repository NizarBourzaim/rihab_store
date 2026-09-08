export const GA_MEASUREMENT_ID = "G-1K1CB0H2H4";

const pushEvent = (eventName, params = {}) => {
  if (typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };

  window.gtag("event", eventName, params);
};

export const trackEvent = ({ action, category, label, value, ...params }) => {
  pushEvent(action, {
    event_category: category,
    event_label: label,
    value,
    ...params,
  });
};

export const trackAddToCart = (product, size = "") => {
  if (!product) return;

  trackEvent({
    action: "add_to_cart",
    category: "ecommerce",
    label: product.name,
    value: Number(product.price || 0),
    currency: "MAD",
    items: [
      {
        item_id: product._id,
        item_name: product.name,
        item_category: product.category || "product",
        item_variant: size,
        price: Number(product.price || 0),
        quantity: 1,
      },
    ],
  });
};

export const trackPurchase = (items = [], total = 0, orderId = "") => {
  const normalizedItems = items.map((item) => ({
    item_id: item.productId || item._id,
    item_name: item.name,
    item_variant: item.size || "",
    price: Number(item.price || 0),
    quantity: Number(item.qty || 1),
    currency: "MAD",
  }));

  trackEvent({
    action: "purchase",
    category: "ecommerce",
    label: orderId || "purchase",
    value: Number(total || 0),
    currency: "MAD",
    transaction_id: orderId,
    items: normalizedItems,
  });
};
