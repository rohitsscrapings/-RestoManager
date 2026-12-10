function showToast(message) {
  const toast = document.getElementById("toastMessage");

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 2800);
}

function showFormFeedback(element, message, isError) {
  element.textContent = message;
  element.classList.toggle("is-error", Boolean(isError));
}

function validateMenuItem(values, items, editingItemId) {
  const errors = {};
  const normalizedName = values.name.trim().toLowerCase();
  const hasDuplicateName = items.some(function (item) {
    return item.id !== editingItemId && item.name.trim().toLowerCase() === normalizedName;
  });

  if (!normalizedName) {
    errors.name = "Enter a name for this item.";
  } else if (hasDuplicateName) {
    errors.name = "A menu item with this name already exists.";
  }

  if (!menuCategories.includes(values.category)) {
    errors.category = "Choose a valid category.";
  }

  if (!Number.isFinite(values.price) || values.price <= 0) {
    errors.price = "Enter a price greater than $0.";
  }

  return errors;
}

function createMenuItemId(items) {
  let newId = "";

  do {
    newId = "menu-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  } while (items.some(function (item) {
    return item.id === newId;
  }));

  return newId;
}

function createMenuItem(values, items) {
  return {
    id: createMenuItemId(items),
    name: values.name.trim(),
    category: values.category,
    price: values.price,
    available: values.available,
    isSample: false
  };
}

function addMenuItem(items, values) {
  return items.concat(createMenuItem(values, items));
}

function updateMenuItem(items, itemId, values) {
  return items.map(function (item) {
    if (item.id !== itemId) {
      return item;
    }

    return {
      id: item.id,
      name: values.name.trim(),
      category: values.category,
      price: values.price,
      available: values.available,
      isSample: false
    };
  });
}

function removeMenuItem(items, itemId) {
  return items.filter(function (item) {
    return item.id !== itemId;
  });
}

function getVisibleMenuItems(items, searchTerm, category, sortOrder) {
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const visibleItems = items.filter(function (item) {
    const matchesSearch = item.name.toLowerCase().includes(normalizedSearch) ||
      item.category.toLowerCase().includes(normalizedSearch);
    const matchesCategory = !category || item.category === category;
    return matchesSearch && matchesCategory;
  });

  visibleItems.sort(function (firstItem, secondItem) {
    if (sortOrder === "price-low") {
      return firstItem.price - secondItem.price;
    }

    if (sortOrder === "price-high") {
      return secondItem.price - firstItem.price;
    }

    return firstItem.name.localeCompare(secondItem.name);
  });

  return visibleItems;
}

function getMenuItemCounts(items) {
  const availableCount = items.filter(function (item) {
    return item.available;
  }).length;

  return {
    total: items.length,
    available: availableCount,
    unavailable: items.length - availableCount
  };
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(amount);
}

function validateOrder(values) {
  const errors = {};

  if (typeof values.customer !== "string" || values.customer.trim().length === 0) {
    errors.customer = "Enter the customer name.";
  }

  if (!tableNumbers.includes(values.table)) {
    errors.table = "Choose a table number.";
  }

  if (!Array.isArray(values.items) || values.items.length === 0) {
    errors.items = "Add at least one available menu item.";
  } else if (values.items.some(function (item) {
    return !Number.isInteger(item.quantity) || item.quantity <= 0 ||
      !Number.isFinite(item.price) || item.price <= 0;
  })) {
    errors.items = "Order quantities and prices must be valid.";
  }

  if (!orderStatuses.includes(values.status)) {
    errors.status = "Choose a valid order status.";
  }

  return errors;
}

function createOrderId(orders) {
  let newId = "";

  do {
    newId = "RM-" + Date.now().toString(36).toUpperCase() +
      "-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  } while (orders.some(function (order) {
    return order.id === newId;
  }));

  return newId;
}

function createOrder(values, orders) {
  const timestamp = new Date().toISOString();

  return {
    id: createOrderId(orders),
    customer: values.customer.trim(),
    table: values.table,
    // Keep each item's name and price as they were when the order was created.
    items: values.items.map(function (item) {
      return { ...item };
    }),
    status: values.status,
    isPaid: false,
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

function addOrder(orders, order) {
  return orders.concat(order);
}

function updateOrder(orders, orderId, values) {
  return orders.map(function (order) {
    if (order.id !== orderId) {
      return order;
    }

    return {
      ...order,
      customer: values.customer.trim(),
      table: values.table,
      items: values.items.map(function (item) {
        return { ...item };
      }),
      status: values.status,
      updatedAt: new Date().toISOString()
    };
  });
}

function removeOrder(orders, orderId) {
  return orders.filter(function (order) {
    return order.id !== orderId;
  });
}

function updateOrderStatus(orders, orderId, status) {
  return orders.map(function (order) {
    if (order.id !== orderId) {
      return order;
    }

    return {
      ...order,
      status: status,
      updatedAt: new Date().toISOString()
    };
  });
}

function markOrderAsPaid(orders, orderId) {
  return orders.map(function (order) {
    if (order.id !== orderId || order.isPaid) {
      return order;
    }

    return {
      ...order,
      isPaid: true,
      paidAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  });
}

function getVisibleOrders(orders, searchTerm, status) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  return orders.filter(function (order) {
    const searchableText = [
      order.id,
      order.customer,
      order.table,
      ...order.items.map(function (item) {
        return item.name;
      })
    ].join(" ").toLowerCase();
    const matchesSearch = searchableText.includes(normalizedSearch);
    const matchesStatus = !status || order.status === status;
    return matchesSearch && matchesStatus;
  }).sort(function (firstOrder, secondOrder) {
    return Date.parse(secondOrder.createdAt) - Date.parse(firstOrder.createdAt);
  });
}

function roundCurrency(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function calculateOrderBill(items) {
  const subtotal = roundCurrency(items.reduce(function (sum, item) {
    return sum + item.price * item.quantity;
  }, 0));
  // Round each tax separately before adding them to the final amount.
  const gst = roundCurrency(subtotal * 0.05);
  const qst = roundCurrency(subtotal * 0.09975);
  const totalTax = roundCurrency(gst + qst);
  const total = roundCurrency(subtotal + gst + qst);

  return { subtotal: subtotal, gst: gst, qst: qst, totalTax: totalTax, total: total };
}

function getOrderItemCount(items) {
  return items.reduce(function (count, item) {
    return count + item.quantity;
  }, 0);
}

function getDashboardOrderStats(orders) {
  const paidOrders = orders.filter(function (order) {
    return order.isPaid && order.status !== "Cancelled";
  });
  const revenue = roundCurrency(paidOrders.reduce(function (total, order) {
    return total + calculateOrderBill(order.items).total;
  }, 0));
  const pendingCount = orders.filter(function (order) {
    return order.status === "Pending";
  }).length;
  const preparingCount = orders.filter(function (order) {
    return order.status === "Preparing";
  }).length;

  return {
    totalOrders: orders.length,
    revenue: revenue,
    averageOrderValue: paidOrders.length > 0 ? roundCurrency(revenue / paidOrders.length) : 0,
    paidOrderCount: paidOrders.length,
    unpaidOrderCount: orders.filter(function (order) {
      return !order.isPaid && order.status !== "Cancelled";
    }).length,
    pendingCount: pendingCount,
    preparingCount: preparingCount,
    ordersInProgress: pendingCount + preparingCount,
    servedCount: orders.filter(function (order) {
      return order.status === "Served";
    }).length,
    cancelledCount: orders.filter(function (order) {
      return order.status === "Cancelled";
    }).length
  };
}

function getRecentOrders(orders, limit) {
  return orders.slice().sort(function (firstOrder, secondOrder) {
    return Date.parse(secondOrder.createdAt) - Date.parse(firstOrder.createdAt);
  }).slice(0, limit);
}

function formatCurrencyCAD(amount) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}
