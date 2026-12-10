const MENU_STORAGE_KEY = "restoManager.menuItems";
const ORDER_STORAGE_KEY = "restoManager.orders";
const THEME_STORAGE_KEY = "restoManager.theme";
const menuCategories = ["Starters", "Main Course", "Desserts", "Drinks"];
const orderStatuses = ["Pending", "Preparing", "Served", "Cancelled"];
const tableNumbers = [
  "Table 01", "Table 02", "Table 03", "Table 04", "Table 05", "Table 06", "Table 07",
  "Table 08", "Table 09", "Table 10", "Table 11", "Table 12", "Table 13", "Table 14"
];

const initialMenuItems = [
  { id: "menu-001", name: "Truffle Mushroom Pasta", category: "Main Course", price: 18.5, available: true },
  { id: "menu-002", name: "Classic Bistro Burger", category: "Main Course", price: 16, available: true },
  { id: "menu-003", name: "Garden Harvest Salad", category: "Starters", price: 12, available: false },
  { id: "menu-004", name: "Vanilla Bean Cheesecake", category: "Desserts", price: 9.5, available: true },
  { id: "menu-005", name: "House Lemonade", category: "Drinks", price: 5, available: true },
  { id: "menu-006", name: "Crispy Calamari", category: "Starters", price: 13.5, available: true },
  { id: "menu-007", name: "Grilled Atlantic Salmon", category: "Main Course", price: 24.5, available: true },
  { id: "menu-008", name: "Margherita Flatbread", category: "Starters", price: 14, available: true },
  { id: "menu-009", name: "Roasted Tomato Soup", category: "Starters", price: 8.5, available: false },
  { id: "menu-010", name: "Chocolate Lava Cake", category: "Desserts", price: 10.5, available: true },
  { id: "menu-011", name: "Iced Matcha Latte", category: "Drinks", price: 6.5, available: true },
  { id: "menu-012", name: "Garlic Herb Roast Chicken", category: "Main Course", price: 21, available: true }
].map(function (item) {
  return { ...item, isSample: true };
});

const initialOrders = [];

let menuItems = initialMenuItems.map(function (item) {
  return { ...item };
});
let orders = initialOrders.map(function (order) {
  return { ...order };
});
let cartItems = [];

function loadMenuItems() {
  const savedItems = window.localStorage.getItem(MENU_STORAGE_KEY);

  if (savedItems === null) {
    const starterItems = initialMenuItems.map(function (item) {
      return { ...item };
    });
    saveMenuItems(starterItems);
    return starterItems;
  }

  const parsedItems = JSON.parse(savedItems);
  if (!Array.isArray(parsedItems)) {
    throw new Error("Saved menu data must be a list.");
  }

  const itemIds = new Set();
  const itemNames = new Set();
  parsedItems.forEach(function (item) {
    const normalizedName = item && typeof item.name === "string"
      ? item.name.trim().toLowerCase()
      : "";
    const isValidItem = item &&
      typeof item.id === "string" &&
      item.id.length > 0 &&
      normalizedName.length > 0 &&
      menuCategories.includes(item.category) &&
      Number.isFinite(item.price) &&
      item.price > 0 &&
      typeof item.available === "boolean";

    if (!isValidItem || itemIds.has(item.id) || itemNames.has(normalizedName)) {
      throw new Error("Saved menu data contains an invalid or duplicate item.");
    }

    itemIds.add(item.id);
    itemNames.add(normalizedName);
  });

  return parsedItems.map(function (item) {
    const isStarterItem = initialMenuItems.some(function (starterItem) {
      return starterItem.id === item.id;
    });

    return {
      ...item,
      isSample: typeof item.isSample === "boolean" ? item.isSample : isStarterItem
    };
  });
}

function saveMenuItems(items) {
  window.localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(items));
}

function loadOrders() {
  const savedOrders = window.localStorage.getItem(ORDER_STORAGE_KEY);

  if (savedOrders === null) {
    const starterOrders = initialOrders.map(function (order) {
      return { ...order };
    });
    saveOrders(starterOrders);
    return starterOrders;
  }

  const parsedOrders = JSON.parse(savedOrders);
  if (!Array.isArray(parsedOrders)) {
    throw new Error("Saved order data must be a list.");
  }

  const orderIds = new Set();
  parsedOrders.forEach(function (order) {
    const hasValidItems = order && Array.isArray(order.items) && order.items.length > 0 &&
      order.items.every(function (item) {
        return item &&
          typeof item.menuItemId === "string" &&
          typeof item.name === "string" &&
          item.name.trim().length > 0 &&
          Number.isFinite(item.price) &&
          item.price > 0 &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0;
      });
    const isValidOrder = order &&
      typeof order.id === "string" &&
      order.id.length > 0 &&
      typeof order.customer === "string" &&
      order.customer.trim().length > 0 &&
      tableNumbers.includes(order.table) &&
      orderStatuses.includes(order.status) &&
      typeof order.isPaid === "boolean" &&
      typeof order.createdAt === "string" &&
      !Number.isNaN(Date.parse(order.createdAt)) &&
      hasValidItems;

    if (!isValidOrder || orderIds.has(order.id)) {
      throw new Error("Saved order data contains an invalid or duplicate order.");
    }

    orderIds.add(order.id);
  });

  return parsedOrders.map(function (order) {
    return {
      ...order,
      items: order.items.map(function (item) {
        return { ...item };
      })
    };
  });
}

function saveOrders(savedOrders) {
  window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(savedOrders));
}

function loadThemePreference() {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) || "light";
  if (savedTheme !== "light" && savedTheme !== "dark") {
    throw new Error("Saved theme preference is invalid.");
  }
  return savedTheme;
}

function saveThemePreference(theme) {
  if (theme !== "light" && theme !== "dark") {
    throw new Error("Theme must be light or dark.");
  }
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}
