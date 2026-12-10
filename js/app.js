const categoryFilter = document.getElementById("categoryFilter");
const menuItemCategory = document.getElementById("menuItemCategory");
const menuSearch = document.getElementById("menuSearch");
const menuSort = document.getElementById("menuSort");
const menuTableBody = document.getElementById("menuTableBody");
const menuEmptyState = document.getElementById("menuEmptyState");
const menuItemForm = document.getElementById("menuItemForm");
const menuFormFeedback = document.getElementById("menuFormFeedback");
const menuNameInput = document.getElementById("menuItemName");
const menuCategoryInput = document.getElementById("menuItemCategory");
const menuPriceInput = document.getElementById("menuItemPrice");
const menuAvailabilityInput = document.getElementById("menuItemAvailable");
const menuNameError = document.getElementById("menuNameError");
const menuCategoryError = document.getElementById("menuCategoryError");
const menuPriceError = document.getElementById("menuPriceError");

const orderForm = document.getElementById("orderForm");
const customerNameInput = document.getElementById("customerName");
const tableNumberInput = document.getElementById("tableNumber");
const orderMenuItemInput = document.getElementById("orderMenuItem");
const orderQuantityInput = document.getElementById("orderQuantity");
const orderStatusInput = document.getElementById("orderStatus");
const orderCartBody = document.getElementById("orderCartBody");
const orderCartTable = document.getElementById("orderCartTable");
const orderCartEmptyState = document.getElementById("orderCartEmptyState");
const orderCartFeedback = document.getElementById("orderCartFeedback");
const orderFormFeedback = document.getElementById("orderFormFeedback");
const ordersTableBody = document.getElementById("ordersTableBody");
const ordersEmptyState = document.getElementById("ordersEmptyState");
const orderSearch = document.getElementById("orderSearch");
const orderStatusFilter = document.getElementById("orderStatusFilter");
const confirmationDialog = document.getElementById("confirmationDialog");
const confirmationTitle = document.getElementById("confirmationTitle");
const confirmationMessage = document.getElementById("confirmationMessage");
const confirmationCancelButton = document.getElementById("cancelConfirmationButton");
const confirmActionButton = document.getElementById("confirmActionButton");

const currentDate = new Date();
document.getElementById("todayDate").textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric"
}).format(currentDate);
document.getElementById("currentYear").textContent = currentDate.getFullYear();

menuCategories.forEach(function (category) {
  const filterOption = document.createElement("option");
  filterOption.value = category;
  filterOption.textContent = category;
  categoryFilter.appendChild(filterOption);

  const formOption = document.createElement("option");
  formOption.value = category;
  formOption.textContent = category;
  menuItemCategory.appendChild(formOption);
});

tableNumbers.forEach(function (tableNumber) {
  const tableOption = document.createElement("option");
  tableOption.value = tableNumber;
  tableOption.textContent = tableNumber;
  tableNumberInput.appendChild(tableOption);
});

let editingItemId = null;
let editingOrderId = null;
let selectedOrderId = null;
let pendingConfirmationAction = null;

try {
  menuItems = loadMenuItems();
} catch (error) {
  menuItems = initialMenuItems.map(function (item) {
    return { ...item };
  });
  showToast("Saved menu data could not be loaded: " + error.message);
}

try {
  orders = loadOrders();
} catch (error) {
  orders = initialOrders.map(function (order) {
    return { ...order };
  });
  showToast("Saved orders could not be loaded: " + error.message);
}

function formatCountLabel(count, singularLabel, pluralLabel) {
  return count + " " + (count === 1 ? singularLabel : pluralLabel);
}

function updateMenuCounts(visibleCount) {
  const counts = getMenuItemCounts(menuItems);

  document.getElementById("menuNavCount").textContent = counts.total;
  document.getElementById("menuHeadingCount").textContent = counts.total;
  document.getElementById("availableMenuItemsCount").textContent = counts.available;
  document.getElementById("unavailableMenuItemsCount").textContent = counts.unavailable;
  document.getElementById("availableMenuItemsUnit").textContent =
    counts.available === 1 ? "item" : "items";

  if (visibleCount === counts.total) {
    document.getElementById("menuItemsSummary").textContent =
      "Showing " + formatCountLabel(counts.total, "menu item", "menu items");
  } else {
    document.getElementById("menuItemsSummary").textContent =
      "Showing " + visibleCount + " of " + formatCountLabel(counts.total, "menu item", "menu items");
  }
}

function createMenuItemRow(item) {
  const row = document.createElement("tr");
  row.dataset.itemId = item.id;
  row.dataset.category = item.category;
  row.dataset.price = item.price;

  const itemCell = document.createElement("td");
  const itemDetails = document.createElement("span");
  const itemName = document.createElement("strong");
  const itemDescription = document.createElement("small");
  const thumbnail = document.createElement("span");
  const iconByCategory = {
    Starters: "🥗",
    "Main Course": "🍽",
    Desserts: "🍰",
    Drinks: "🥤"
  };

  itemCell.className = "menu-item-cell";
  itemDetails.className = "menu-item-details";
  itemName.textContent = item.name;
  itemDescription.textContent = item.isSample ? "Sample data" : "Menu item";
  thumbnail.className = "food-thumb";
  thumbnail.textContent = iconByCategory[item.category];
  thumbnail.setAttribute("aria-hidden", "true");
  itemDetails.append(itemName, itemDescription);
  itemCell.append(thumbnail, itemDetails);

  const categoryCell = document.createElement("td");
  const categoryPill = document.createElement("span");
  categoryPill.className = "category-pill";
  categoryPill.textContent = item.category;
  categoryCell.appendChild(categoryPill);

  const availabilityButton = document.createElement("button");
  const availabilityStatus = document.createElement("span");
  const availabilityDot = document.createElement("i");
  availabilityButton.type = "button";
  availabilityButton.id = "toggleAvailability-" + item.id;
  availabilityButton.className = item.available
    ? "availability available availability-toggle-button"
    : "availability unavailable availability-toggle-button";
  availabilityButton.setAttribute("aria-pressed", String(item.available));
  availabilityButton.setAttribute(
    "aria-label",
    "Mark " + item.name + " as " + (item.available ? "unavailable" : "available")
  );
  availabilityStatus.textContent = item.available ? "Available" : "Unavailable";
  availabilityButton.append(availabilityDot, availabilityStatus);
  availabilityButton.addEventListener("click", function () {
    toggleMenuItemAvailability(item.id);
  });

  const actionsCell = document.createElement("td");
  const actionButtons = document.createElement("div");
  const editButton = document.createElement("button");
  const deleteButton = document.createElement("button");

  actionButtons.className = "menu-row-actions";
  editButton.type = "button";
  editButton.id = "editMenuItem-" + item.id;
  editButton.className = "more-button edit-menu-button";
  editButton.textContent = "✎";
  editButton.setAttribute("aria-label", "Edit " + item.name);
  editButton.addEventListener("click", function () {
    startEditingMenuItem(item.id);
  });

  deleteButton.type = "button";
  deleteButton.id = "deleteMenuItem-" + item.id;
  deleteButton.className = "more-button delete-menu-button";
  deleteButton.textContent = "×";
  deleteButton.setAttribute("aria-label", "Delete " + item.name);
  deleteButton.addEventListener("click", function () {
    askToDeleteMenuItem(item);
  });

  actionButtons.append(editButton, deleteButton);
  actionsCell.appendChild(actionButtons);

  row.append(
    itemCell,
    categoryCell,
    createTableCell("money-cell", formatCurrency(item.price)),
    createTableCell("", ""),
    actionsCell
  );
  row.cells[3].appendChild(availabilityButton);

  return row;
}

function populateOrderMenuSelector() {
  const previousSelection = orderMenuItemInput.value;
  const availableItems = menuItems.filter(function (item) {
    return item.available;
  });

  orderMenuItemInput.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = availableItems.length > 0
    ? "Select an available item"
    : "No available menu items";
  orderMenuItemInput.appendChild(placeholder);

  availableItems.forEach(function (item) {
    const option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.name + " — " + formatCurrencyCAD(item.price);
    orderMenuItemInput.appendChild(option);
  });

  orderMenuItemInput.disabled = availableItems.length === 0;
  if (availableItems.some(function (item) {
    return item.id === previousSelection;
  })) {
    orderMenuItemInput.value = previousSelection;
  }
}

function renderMenuItems() {
  const visibleItems = getVisibleMenuItems(
    menuItems,
    menuSearch.value,
    categoryFilter.value,
    menuSort.value
  );

  menuTableBody.replaceChildren();
  visibleItems.forEach(function (item) {
    menuTableBody.appendChild(createMenuItemRow(item));
  });

  if (visibleItems.length === 0) {
    menuEmptyState.textContent = menuItems.length === 0
      ? "No menu items yet. Add an item using the form."
      : "No menu items match your search and category filters.";
  }
  menuEmptyState.hidden = visibleItems.length > 0;
  updateMenuCounts(visibleItems.length);
  populateOrderMenuSelector();
  updateDashboardStats();
}

function saveMenuChanges(nextItems, successMessage) {
  try {
    saveMenuItems(nextItems);
  } catch (error) {
    showToast("Could not save menu changes: " + error.message);
    return false;
  }

  menuItems = nextItems;
  renderMenuItems();
  if (successMessage) {
    showToast(successMessage);
  }
  return true;
}

function clearMenuErrors() {
  menuNameError.textContent = "";
  menuCategoryError.textContent = "";
  menuPriceError.textContent = "";
  menuNameInput.removeAttribute("aria-invalid");
  menuCategoryInput.removeAttribute("aria-invalid");
  menuPriceInput.removeAttribute("aria-invalid");
}

function setMenuSaveButtonText(label) {
  const saveButton = document.getElementById("saveMenuItemButton");
  const arrow = document.createElement("span");

  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";
  saveButton.replaceChildren(document.createTextNode(label + " "), arrow);
}

function resetMenuForm() {
  menuItemForm.reset();
  editingItemId = null;
  clearMenuErrors();
  showFormFeedback(menuFormFeedback, "", false);
  document.getElementById("menuFormTitle").textContent = "Add or edit menu item";
  setMenuSaveButtonText("Save menu item");
  document.getElementById("resetMenuFormButton").textContent = "Clear form";
}

function startEditingMenuItem(itemId) {
  const item = menuItems.find(function (menuItem) {
    return menuItem.id === itemId;
  });

  if (!item) {
    showToast("That menu item could not be found.");
    return;
  }

  editingItemId = item.id;
  menuNameInput.value = item.name;
  menuCategoryInput.value = item.category;
  menuPriceInput.value = item.price;
  menuAvailabilityInput.checked = item.available;
  clearMenuErrors();
  showFormFeedback(menuFormFeedback, "", false);
  document.getElementById("menuFormTitle").textContent = "Edit menu item";
  setMenuSaveButtonText("Update menu item");
  document.getElementById("resetMenuFormButton").textContent = "Cancel editing";
  menuItemForm.scrollIntoView({ behavior: "smooth", block: "center" });
  menuNameInput.focus({ preventScroll: true });
}

function updateMenuItemFromForm(event) {
  event.preventDefault();

  const values = {
    name: menuNameInput.value,
    category: menuCategoryInput.value,
    price: Number(menuPriceInput.value),
    available: menuAvailabilityInput.checked
  };
  const errors = validateMenuItem(values, menuItems, editingItemId);

  menuNameError.textContent = errors.name || "";
  menuCategoryError.textContent = errors.category || "";
  menuPriceError.textContent = errors.price || "";
  menuNameInput.setAttribute("aria-invalid", String(Boolean(errors.name)));
  menuCategoryInput.setAttribute("aria-invalid", String(Boolean(errors.category)));
  menuPriceInput.setAttribute("aria-invalid", String(Boolean(errors.price)));

  if (Object.keys(errors).length > 0) {
    showFormFeedback(menuFormFeedback, "Please fix the highlighted fields.", true);
    return;
  }

  const wasEditing = editingItemId !== null;
  const nextItems = wasEditing
    ? updateMenuItem(menuItems, editingItemId, values)
    : addMenuItem(menuItems, values);
  const successMessage = wasEditing ? "Menu item updated." : "Menu item added.";

  if (saveMenuChanges(nextItems, successMessage)) {
    resetMenuForm();
    menuSearch.value = "";
    categoryFilter.value = "";
    renderMenuItems();
  } else {
    showFormFeedback(menuFormFeedback, "Changes could not be saved. Please try again.", true);
  }
}

function toggleMenuItemAvailability(itemId) {
  const nextItems = menuItems.map(function (item) {
    if (item.id !== itemId) {
      return item;
    }

    return { ...item, available: !item.available };
  });

  saveMenuChanges(nextItems, "Menu item availability updated.");
}

function openConfirmationDialog(title, message, confirmText, action, cancelText) {
  confirmationTitle.textContent = title;
  confirmationMessage.textContent = message;
  confirmActionButton.textContent = confirmText;
  confirmationCancelButton.textContent = cancelText || "Cancel";
  pendingConfirmationAction = action;
  confirmationDialog.returnValue = "";
  confirmationDialog.showModal();
}

function askToDeleteMenuItem(item) {
  openConfirmationDialog(
    "Delete menu item?",
    "Are you sure you want to delete " + item.name + "? This cannot be undone.",
    "Delete item",
    function () {
      const nextItems = removeMenuItem(menuItems, item.id);
      if (saveMenuChanges(nextItems, "Menu item deleted.") && editingItemId === item.id) {
        resetMenuForm();
      }
    }
  );
}

function updateDashboardStats() {
  const menuCounts = getMenuItemCounts(menuItems);
  const orderStats = getDashboardOrderStats(orders);

  document.getElementById("totalRevenueValue").textContent = formatCurrencyCAD(orderStats.revenue);
  document.getElementById("totalOrdersValue").textContent = orderStats.totalOrders;
  document.getElementById("availableMenuItemsCount").textContent = menuCounts.available;
  document.getElementById("unavailableMenuItemsCount").textContent = menuCounts.unavailable;
  document.getElementById("averagePaidOrderValue").textContent =
    formatCurrencyCAD(orderStats.averageOrderValue);
  document.getElementById("ordersInProgressCount").textContent = orderStats.ordersInProgress;
  document.getElementById("ordersInProgressLabel").textContent =
    orderStats.ordersInProgress === 1 ? "order in progress" : "orders in progress";
  document.getElementById("ordersInProgressBreakdown").textContent =
    orderStats.pendingCount + " pending · " + orderStats.preparingCount + " preparing";
  document.getElementById("servedOrdersCount").textContent = orderStats.servedCount;
  document.getElementById("servedOrdersLabel").textContent =
    orderStats.servedCount === 1 ? "served order" : "served orders";
  document.getElementById("cancelledOrdersCount").textContent = orderStats.cancelledCount;
  document.getElementById("cancelledOrdersLabel").textContent =
    orderStats.cancelledCount === 1 ? "cancelled order" : "cancelled orders";
  document.getElementById("unpaidOrdersCount").textContent = orderStats.unpaidOrderCount;
  document.getElementById("ordersNavCount").textContent = orderStats.ordersInProgress;
  document.getElementById("ordersNavCount").setAttribute(
    "aria-label",
    formatCountLabel(orderStats.ordersInProgress, "active order", "active orders")
  );
  document.getElementById("ordersInProgressBadge").textContent =
    orderStats.ordersInProgress + " in progress";

  renderRecentOrders();
}

function createStatusPill(status, extraClass) {
  const pill = document.createElement("span");
  pill.className = "status-pill status-" + status.toLowerCase() + (extraClass ? " " + extraClass : "");
  pill.textContent = status;
  return pill;
}

function createPaymentStatusPill(order) {
  const paymentStatus = createStatusPill(order.isPaid ? "Paid" : "Unpaid");
  if (order.isPaid && order.status === "Cancelled") {
    paymentStatus.textContent = "Paid · Cancelled";
  }
  return paymentStatus;
}

function getCustomerInitials(customerName) {
  return customerName.trim().split(/\s+/).slice(0, 2).map(function (part) {
    return part.charAt(0).toUpperCase();
  }).join("");
}

function createRecentOrderRow(order, index) {
  const row = document.createElement("tr");
  const customerCell = document.createElement("td");
  const customerGroup = document.createElement("span");
  const avatar = document.createElement("span");
  const total = calculateOrderBill(order.items).total;
  const avatarClasses = ["avatar-peach", "avatar-lavender", "avatar-mint", "avatar-blue"];

  row.appendChild(createTableCell("order-id", "#" + order.id));
  customerGroup.className = "customer-cell";
  avatar.className = "customer-avatar " + avatarClasses[index % avatarClasses.length];
  avatar.textContent = getCustomerInitials(order.customer);
  customerGroup.append(avatar, document.createTextNode(order.customer));
  customerCell.appendChild(customerGroup);
  row.append(customerCell);
  row.appendChild(createTableCell("", formatCountLabel(getOrderItemCount(order.items), "item", "items")));
  row.appendChild(createTableCell("money-cell", formatCurrencyCAD(total)));
  const statusCell = document.createElement("td");
  statusCell.appendChild(createStatusPill(order.status));
  row.append(statusCell);
  const paymentCell = document.createElement("td");
  paymentCell.appendChild(createPaymentStatusPill(order));
  row.append(paymentCell);

  return row;
}

function createTableCell(className, text) {
  const cell = document.createElement("td");
  if (className) {
    cell.className = className;
  }
  cell.textContent = text;
  return cell;
}

function renderRecentOrders() {
  const recentOrders = getRecentOrders(orders, 4);
  const recentOrdersBody = document.getElementById("recentOrdersBody");

  recentOrdersBody.replaceChildren();
  recentOrders.forEach(function (order, index) {
    recentOrdersBody.appendChild(createRecentOrderRow(order, index));
  });

  document.getElementById("recentOrdersEmptyState").hidden = recentOrders.length > 0;
  document.getElementById("recentOrdersSummary").textContent =
    "Showing " + recentOrders.length + " of " + formatCountLabel(orders.length, "order", "orders");
}

function renderOrderMenuRow(order) {
  const row = document.createElement("tr");
  row.dataset.orderId = order.id;
  row.appendChild(createTableCell("order-id", "#" + order.id));

  const customerCell = document.createElement("td");
  const customerDetails = document.createElement("span");
  const customerName = document.createElement("strong");
  const tableName = document.createElement("small");
  customerDetails.className = "order-customer-details";
  customerName.textContent = order.customer;
  tableName.textContent = order.table;
  customerDetails.append(customerName, tableName);
  customerCell.appendChild(customerDetails);
  row.append(customerCell);
  row.appendChild(createTableCell("", formatCountLabel(getOrderItemCount(order.items), "item", "items")));
  row.appendChild(createTableCell("money-cell", formatCurrencyCAD(calculateOrderBill(order.items).total)));

  const statusCell = document.createElement("td");
  const statusSelect = document.createElement("select");
  statusSelect.id = "orderStatus-" + order.id;
  statusSelect.className = "order-status-select status-" + order.status.toLowerCase();
  statusSelect.setAttribute("aria-label", "Status for order " + order.id);
  orderStatuses.forEach(function (status) {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = status;
    statusSelect.appendChild(option);
  });
  statusSelect.value = order.status;
  statusSelect.addEventListener("change", function () {
    saveOrderStatus(order.id, statusSelect.value);
  });
  statusCell.appendChild(statusSelect);
  row.append(statusCell);

  const paymentCell = document.createElement("td");
  paymentCell.appendChild(createPaymentStatusPill(order));
  row.append(paymentCell);

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");
  actions.className = "order-row-actions";
  actions.append(
    createOrderActionButton("viewOrder-" + order.id, "View", "View bill for order " + order.id, function () {
      viewOrder(order.id);
    }),
    createOrderActionButton("editOrder-" + order.id, "Edit", "Edit order " + order.id, function () {
      startEditingOrder(order.id);
    }, order.isPaid),
    createOrderActionButton("deleteOrder-" + order.id, "Delete", "Delete order " + order.id, function () {
      askToDeleteOrder(order);
    })
  );
  actionsCell.appendChild(actions);
  row.append(actionsCell);

  return row;
}

function createOrderActionButton(id, label, accessibleName, action, isDisabled) {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className = "order-action-button";
  button.textContent = label;
  button.setAttribute("aria-label", accessibleName);
  button.disabled = Boolean(isDisabled);
  button.addEventListener("click", action);
  return button;
}

function renderOrdersTable() {
  const visibleOrders = getVisibleOrders(orders, orderSearch.value, orderStatusFilter.value);
  ordersTableBody.replaceChildren();
  visibleOrders.forEach(function (order) {
    ordersTableBody.appendChild(renderOrderMenuRow(order));
  });

  if (visibleOrders.length === 0) {
    ordersEmptyState.textContent = orders.length === 0
      ? "No orders yet. Create your first order above."
      : "No orders match your search and status filter.";
  }
  ordersEmptyState.hidden = visibleOrders.length > 0;
  document.getElementById("ordersListSummary").textContent =
    "Showing " + visibleOrders.length + " of " + formatCountLabel(orders.length, "order", "orders");
}

function renderCart() {
  orderCartBody.replaceChildren();
  cartItems.forEach(function (item, index) {
    const row = document.createElement("tr");
    const itemCell = document.createElement("td");
    const itemName = document.createElement("strong");
    const savedPriceNote = document.createElement("small");
    const quantityCell = document.createElement("td");
    const quantityInput = document.createElement("input");
    const removeCell = document.createElement("td");
    const removeButton = document.createElement("button");

    itemName.textContent = item.name;
    savedPriceNote.textContent = "Price saved for this order";
    itemCell.append(itemName, savedPriceNote);
    quantityInput.type = "number";
    quantityInput.id = "cartQuantity-" + index;
    quantityInput.className = "cart-quantity-input";
    quantityInput.min = "1";
    quantityInput.step = "1";
    quantityInput.value = item.quantity;
    quantityInput.setAttribute("aria-label", "Quantity for " + item.name);
    quantityInput.addEventListener("change", function () {
      updateCartQuantity(index, quantityInput);
    });
    quantityCell.appendChild(quantityInput);

    row.append(
      itemCell,
      quantityCell,
      createTableCell("", formatCurrencyCAD(item.price)),
      createTableCell("money-cell", formatCurrencyCAD(item.price * item.quantity))
    );

    removeButton.type = "button";
    removeButton.id = "removeCartItem-" + index;
    removeButton.className = "remove-item-button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", "Remove " + item.name + " from cart");
    removeButton.addEventListener("click", function () {
      removeCartItem(index);
    });
    removeCell.appendChild(removeButton);
    row.appendChild(removeCell);
    orderCartBody.appendChild(row);
  });

  const cartCount = getOrderItemCount(cartItems);
  document.getElementById("cartItemCount").textContent =
    cartCount + (cartCount === 1 ? " item" : " items");
  orderCartTable.hidden = cartItems.length === 0;
  orderCartEmptyState.hidden = cartItems.length > 0;
  updateBillingCard();
}

function updateCartQuantity(index, quantityInput) {
  const quantity = Number(quantityInput.value);
  if (!Number.isInteger(quantity) || quantity <= 0) {
    showFormFeedback(orderCartFeedback, "Quantity must be a whole number greater than zero.", true);
    quantityInput.value = cartItems[index].quantity;
    return;
  }

  cartItems[index] = { ...cartItems[index], quantity: quantity };
  showFormFeedback(orderCartFeedback, "", false);
  if (editingOrderId === null) {
    selectedOrderId = null;
  }
  renderCart();
}

function removeCartItem(index) {
  cartItems.splice(index, 1);
  if (editingOrderId === null) {
    selectedOrderId = null;
  }
  showFormFeedback(orderCartFeedback, "", false);
  renderCart();
}

function updateBillingCard() {
  const savedOrder = orders.find(function (order) {
    return order.id === selectedOrderId;
  });
  const isEditingSelectedOrder = savedOrder && editingOrderId === savedOrder.id;
  const billItems = savedOrder && !isEditingSelectedOrder ? savedOrder.items : cartItems;
  const bill = calculateOrderBill(billItems);
  const contextLabel = document.getElementById("billingContextLabel");
  const reference = document.getElementById("billingOrderRef");
  const customerLabel = document.getElementById("billingCustomerName");
  const paymentStatus = document.getElementById("billingPaymentStatus");
  const checkoutButton = document.getElementById("checkoutButton");
  const printButton = document.getElementById("printBillButton");

  document.getElementById("billingSubtotal").textContent = formatCurrencyCAD(bill.subtotal);
  document.getElementById("billingGst").textContent = formatCurrencyCAD(bill.gst);
  document.getElementById("billingQst").textContent = formatCurrencyCAD(bill.qst);
  document.getElementById("billingTax").textContent = formatCurrencyCAD(bill.totalTax);
  document.getElementById("billingTotal").textContent = formatCurrencyCAD(bill.total);

  if (isEditingSelectedOrder) {
    contextLabel.textContent = "Editing unsaved changes";
    reference.textContent = "Editing #" + savedOrder.id;
    customerLabel.textContent = customerNameInput.value.trim()
      ? "Customer: " + customerNameInput.value.trim()
      : "Customer not set";
    paymentStatus.textContent = "Unsaved edits · not checked out";
    paymentStatus.className = "billing-payment-status status-pill status-unpaid";
  } else if (savedOrder) {
    contextLabel.textContent = "Saved order";
    reference.textContent = "#" + savedOrder.id;
    customerLabel.textContent = savedOrder.customer + " · " + savedOrder.table;
    paymentStatus.textContent = savedOrder.isPaid ? "Paid" : "Unpaid";
    paymentStatus.className = savedOrder.isPaid
      ? "billing-payment-status status-pill status-paid"
      : "billing-payment-status status-pill status-unpaid";
    if (savedOrder.status === "Cancelled") {
      paymentStatus.textContent += " · Cancelled";
    }
  } else if (editingOrderId) {
    contextLabel.textContent = "Editing unsaved changes";
    reference.textContent = "Editing #" + editingOrderId;
    customerLabel.textContent = customerNameInput.value.trim()
      ? "Customer: " + customerNameInput.value.trim()
      : "Customer not set";
    paymentStatus.textContent = "Unsaved changes";
    paymentStatus.className = "billing-payment-status status-pill status-unpaid";
  } else {
    contextLabel.textContent = "Current draft cart";
    reference.textContent = "Draft cart";
    customerLabel.textContent = customerNameInput.value.trim()
      ? "Customer: " + customerNameInput.value.trim()
      : "";
    paymentStatus.textContent = "Draft · not saved";
    paymentStatus.className = "billing-payment-status status-pill status-unpaid";
  }
  customerLabel.hidden = customerLabel.textContent.length === 0;

  checkoutButton.disabled = !savedOrder || savedOrder.isPaid ||
    savedOrder.status === "Cancelled" || Boolean(isEditingSelectedOrder);
  if (savedOrder && savedOrder.isPaid) {
    checkoutButton.textContent = "Paid";
  } else if (savedOrder && savedOrder.status === "Cancelled") {
    checkoutButton.textContent = "Cancelled order";
  } else if (isEditingSelectedOrder) {
    checkoutButton.textContent = "Save changes first";
  } else if (!savedOrder) {
    checkoutButton.textContent = "Save order to check out";
  } else {
    checkoutButton.textContent = "Mark as paid";
  }

  printButton.disabled = !savedOrder || Boolean(isEditingSelectedOrder);
}

function showOrderErrors(errors) {
  const customerError = document.getElementById("customerNameError");
  const tableError = document.getElementById("tableNumberError");
  const statusError = document.getElementById("orderStatusError");

  customerError.textContent = errors.customer || "";
  tableError.textContent = errors.table || "";
  statusError.textContent = errors.status || "";
  customerNameInput.setAttribute("aria-invalid", String(Boolean(errors.customer)));
  tableNumberInput.setAttribute("aria-invalid", String(Boolean(errors.table)));
  orderStatusInput.setAttribute("aria-invalid", String(Boolean(errors.status)));
}

function clearOrderErrors() {
  showOrderErrors({});
  showFormFeedback(orderFormFeedback, "", false);
  showFormFeedback(orderCartFeedback, "", false);
}

function resetOrderForm(clearSelectedOrder) {
  orderForm.reset();
  editingOrderId = null;
  cartItems = [];
  if (clearSelectedOrder) {
    selectedOrderId = null;
  }
  clearOrderErrors();
  document.getElementById("orderBuilderTitle").textContent = "Create an order";
  document.getElementById("orderFormModeLabel").textContent = "NEW ORDER";
  document.getElementById("placeOrderButton").textContent = "Create order";
  document.getElementById("cancelOrderEditButton").hidden = true;
  renderCart();
}

function persistOrderChanges(nextOrders) {
  try {
    saveOrders(nextOrders);
  } catch (error) {
    showToast("Could not save order changes: " + error.message);
    return false;
  }

  orders = nextOrders;
  renderOrdersTable();
  updateDashboardStats();
  updateBillingCard();
  return true;
}

function submitOrder(event) {
  event.preventDefault();

  const values = {
    customer: customerNameInput.value,
    table: tableNumberInput.value,
    items: cartItems.map(function (item) {
      return { ...item };
    }),
    status: orderStatusInput.value
  };
  const errors = validateOrder(values);
  showOrderErrors(errors);

  if (errors.items) {
    showFormFeedback(orderCartFeedback, errors.items, true);
  } else {
    showFormFeedback(orderCartFeedback, "", false);
  }

  if (Object.keys(errors).length > 0) {
    showFormFeedback(orderFormFeedback, "Please complete the order details and add valid items.", true);
    return;
  }

  const isEditing = editingOrderId !== null;
  let savedOrderId = editingOrderId;
  let nextOrders;
  if (isEditing) {
    nextOrders = updateOrder(orders, editingOrderId, values);
  } else {
    const newOrder = createOrder(values, orders);
    savedOrderId = newOrder.id;
    nextOrders = addOrder(orders, newOrder);
  }

  if (!persistOrderChanges(nextOrders)) {
    showFormFeedback(orderFormFeedback, "Order could not be saved. Please try again.", true);
    return;
  }

  selectedOrderId = savedOrderId;
  resetOrderForm(false);
  showToast(isEditing ? "Order updated." : "Order created.");
}

function startEditingOrder(orderId) {
  const order = orders.find(function (savedOrder) {
    return savedOrder.id === orderId;
  });

  if (!order) {
    showToast("That order could not be found.");
    return;
  }
  if (order.isPaid) {
    showToast("Paid orders cannot be edited.");
    return;
  }

  editingOrderId = order.id;
  selectedOrderId = order.id;
  customerNameInput.value = order.customer;
  tableNumberInput.value = order.table;
  orderStatusInput.value = order.status;
  cartItems = order.items.map(function (item) {
    return { ...item };
  });
  clearOrderErrors();
  document.getElementById("orderBuilderTitle").textContent = "Edit order";
  document.getElementById("orderFormModeLabel").textContent = "#" + order.id;
  document.getElementById("placeOrderButton").textContent = "Save changes";
  document.getElementById("cancelOrderEditButton").hidden = false;
  renderCart();
  document.getElementById("orderBuilderTitle").scrollIntoView({ behavior: "smooth", block: "center" });
  customerNameInput.focus({ preventScroll: true });
}

function cancelOrderEditing() {
  const orderId = editingOrderId;
  resetOrderForm(false);
  selectedOrderId = orderId;
}

function viewOrder(orderId) {
  if (editingOrderId !== null && editingOrderId !== orderId) {
    showToast("Save or cancel the current order edit first.");
    return;
  }

  selectedOrderId = orderId;
  updateBillingCard();
  document.getElementById("billing").scrollIntoView({ behavior: "smooth", block: "center" });
}

function saveOrderStatus(orderId, status) {
  if (!orderStatuses.includes(status)) {
    showToast("Choose a valid order status.");
    renderOrdersTable();
    return;
  }

  const order = orders.find(function (savedOrder) {
    return savedOrder.id === orderId;
  });
  if (!order) {
    showToast("That order could not be found.");
    renderOrdersTable();
    return;
  }

  if (order.isPaid && status === "Cancelled" && order.status !== "Cancelled") {
    const paidTotal = formatCurrencyCAD(calculateOrderBill(order.items).total);
    openConfirmationDialog(
      "Cancel paid order?",
      "This order is already paid. Cancelling it will remove " + paidTotal +
        " from dashboard revenue. Continue?",
      "Cancel paid order",
      function () {
        applyOrderStatusChange(orderId, status);
      }
    );
    renderOrdersTable();
    return;
  }

  applyOrderStatusChange(orderId, status);
}

function applyOrderStatusChange(orderId, status) {
  const nextOrders = updateOrderStatus(orders, orderId, status);
  if (persistOrderChanges(nextOrders)) {
    if (editingOrderId === orderId) {
      orderStatusInput.value = status;
    }
    showToast("Order status updated.");
  } else {
    renderOrdersTable();
  }
}

function askToDeleteOrder(order) {
  let confirmationMessage = "Delete order #" + order.id + " for " + order.customer +
    "? This cannot be undone.";
  if (order.isPaid && order.status !== "Cancelled") {
    const paidTotal = formatCurrencyCAD(calculateOrderBill(order.items).total);
    confirmationMessage = "This paid order contributes " + paidTotal +
      " to dashboard revenue. Deleting it removes that revenue and its order history. Continue?";
  } else if (order.isPaid) {
    confirmationMessage = "This paid order is cancelled and excluded from dashboard revenue. " +
      "Deleting it permanently removes its order history. Continue?";
  }

  openConfirmationDialog(
    "Delete order?",
    confirmationMessage,
    "Delete order",
    function () {
      const nextOrders = removeOrder(orders, order.id);
      if (persistOrderChanges(nextOrders)) {
        if (editingOrderId === order.id) {
          resetOrderForm(false);
        }
        if (selectedOrderId === order.id) {
          selectedOrderId = null;
        }
        updateBillingCard();
        showToast("Order deleted.");
      }
    }
  );
}

function checkoutSelectedOrder() {
  const order = orders.find(function (savedOrder) {
    return savedOrder.id === selectedOrderId;
  });

  if (!order) {
    showToast("Create or select a saved order before checkout.");
    return;
  }
  if (order.isPaid) {
    showToast("This order has already been paid.");
    return;
  }
  if (order.status === "Cancelled") {
    showToast("Cancelled orders cannot be checked out.");
    return;
  }

  const nextOrders = markOrderAsPaid(orders, order.id);
  if (persistOrderChanges(nextOrders)) {
    showToast("Payment recorded. The order is marked as paid.");
  }
}

function updateThemeToggle(isDark) {
  document.body.classList.toggle("dark-mode", isDark);
  document.getElementById("themeIcon").textContent = isDark ? "☀" : "☾";
  document.getElementById("themeToggle").setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

function initializeThemePreference() {
  try {
    updateThemeToggle(loadThemePreference() === "dark");
  } catch (error) {
    updateThemeToggle(false);
    showToast("Theme preference could not be loaded: " + error.message);
  }
}

function updateNavigationFromHash() {
  const activeLink = Array.from(navLinks).find(function (link) {
    return link.hash === window.location.hash;
  });

  if (activeLink) {
    activateNavigation(activeLink);
  }
}

function closeMobileNavigation() {
  document.body.classList.remove("nav-open");
  document.getElementById("mobileMenuToggle").setAttribute("aria-expanded", "false");
}

function activateNavigation(link) {
  navLinks.forEach(function (navLink) {
    navLink.classList.remove("is-active");
  });
  link.classList.add("is-active");
  currentPageLabel.textContent = pageNames[link.hash.slice(1)];
  closeMobileNavigation();
}

function addOrderFormItem() {
  const menuItemId = orderMenuItemInput.value;
  const menuItem = menuItems.find(function (item) {
    return item.id === menuItemId;
  });
  const quantity = Number(orderQuantityInput.value);

  if (!menuItem || !menuItem.available) {
    showFormFeedback(orderCartFeedback, "Choose a currently available menu item.", true);
    return;
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    showFormFeedback(orderCartFeedback, "Quantity must be a whole number greater than zero.", true);
    orderQuantityInput.focus();
    return;
  }

  const existingLine = cartItems.find(function (item) {
    return item.menuItemId === menuItem.id && item.price === menuItem.price;
  });
  if (existingLine) {
    existingLine.quantity += quantity;
  } else {
    cartItems.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: quantity
    });
  }

  if (editingOrderId === null) {
    selectedOrderId = null;
  }
  orderMenuItemInput.value = "";
  orderQuantityInput.value = "1";
  showFormFeedback(orderCartFeedback, "", false);
  renderCart();
}

const navLinks = document.querySelectorAll(".nav-link");
const currentPageLabel = document.getElementById("currentPageLabel");
const pageNames = {
  dashboard: "Dashboard",
  menu: "Menu",
  orders: "Orders",
  billing: "Billing"
};

document.getElementById("addMenuItemButton").addEventListener("click", function () {
  if (editingItemId !== null) {
    resetMenuForm();
  }
  menuNameInput.focus();
});
menuSearch.addEventListener("input", renderMenuItems);
categoryFilter.addEventListener("change", renderMenuItems);
menuSort.addEventListener("change", renderMenuItems);
menuItemForm.addEventListener("submit", updateMenuItemFromForm);
document.getElementById("resetMenuFormButton").addEventListener("click", function () {
  openConfirmationDialog(
    editingItemId ? "Cancel editing?" : "Clear this form?",
    editingItemId
      ? "Your changes to this menu item will be discarded."
      : "Your unsaved menu item details will be cleared.",
    editingItemId ? "Discard changes" : "Clear form",
    resetMenuForm,
    "Keep editing"
  );
});
document.getElementById("addOrderItemButton").addEventListener("click", addOrderFormItem);
orderForm.addEventListener("submit", submitOrder);
customerNameInput.addEventListener("input", updateBillingCard);
orderSearch.addEventListener("input", renderOrdersTable);
orderStatusFilter.addEventListener("change", renderOrdersTable);
document.getElementById("cancelOrderEditButton").addEventListener("click", cancelOrderEditing);
document.getElementById("checkoutButton").addEventListener("click", checkoutSelectedOrder);
document.getElementById("printBillButton").addEventListener("click", function () {
  if (selectedOrderId && editingOrderId === null) {
    window.print();
  }
});
confirmationCancelButton.addEventListener("click", function (event) {
  event.preventDefault();
  pendingConfirmationAction = null;
  confirmationDialog.close("cancel");
});
confirmActionButton.addEventListener("click", function (event) {
  event.preventDefault();
  const action = pendingConfirmationAction;
  pendingConfirmationAction = null;
  confirmationDialog.close("confirm");
  if (action) {
    action();
  }
});
confirmationDialog.addEventListener("cancel", function () {
  pendingConfirmationAction = null;
});
confirmationDialog.addEventListener("close", function () {
  pendingConfirmationAction = null;
});

navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    activateNavigation(link);
  });
});
window.addEventListener("hashchange", updateNavigationFromHash);
document.getElementById("brandHomeLink").addEventListener("click", function () {
  activateNavigation(document.getElementById("nav-dashboard"));
});
document.querySelectorAll("[data-scroll-to]").forEach(function (button) {
  button.addEventListener("click", function () {
    if (button.id === "dashboardNewOrderButton") {
      document.getElementById("orderBuilderTitle").scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById("nav-orders").click();
      customerNameInput.focus({ preventScroll: true });
      return;
    }

    document.getElementById(button.dataset.scrollTo).scrollIntoView({ behavior: "smooth" });
    document.getElementById("nav-orders").click();
  });
});
document.getElementById("viewAllOrdersLink").addEventListener("click", function () {
  document.getElementById("nav-orders").click();
});
document.getElementById("mobileMenuToggle").addEventListener("click", function () {
  const isOpen = document.body.classList.toggle("nav-open");
  this.setAttribute("aria-expanded", String(isOpen));
});
document.getElementById("sidebarScrim").addEventListener("click", closeMobileNavigation);
document.getElementById("themeToggle").addEventListener("click", function () {
  const isDark = !document.body.classList.contains("dark-mode");
  updateThemeToggle(isDark);
  try {
    saveThemePreference(isDark ? "dark" : "light");
  } catch (error) {
    showToast("Theme changed but could not be saved: " + error.message);
  }
});
document.getElementById("profileButton").addEventListener("click", function () {
  showToast("Profile settings will be available in a later phase.");
});

function initializeOrderForm() {
  orderStatusInput.value = "Pending";
}

initializeThemePreference();
renderMenuItems();
renderCart();
renderOrdersTable();
initializeOrderForm();
updateNavigationFromHash();
