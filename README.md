# RestoManager — Restaurant Management System

**College:** TAV College

**Student:** Rohit Buram (2420029)

**Project:** College JavaScript team project

## Team members

| Name | Student ID | Role |
|---|---:|---|
| Rohit Buram | 2420029 | Lead Developer and System Integration |
| Ramandeep Kaur Vajhrana | 2320203 | AI-Assisted Collaboration and Feature Demonstration |

See [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for the final team responsibilities and development attribution.

## Project overview

RestoManager is a browser-based restaurant management interface for maintaining a menu, creating and tracking table orders, and calculating customer bills. It demonstrates how a restaurant can keep menu availability and order details together instead of relying on separate paper notes or spreadsheets, which can become inconsistent and make totals harder to verify.

The application is a front-end project. Menu items, orders, and the theme preference are stored in the browser using `localStorage`.

## Links

- **Live application:** [restomanager-gamma.vercel.app](https://restomanager-gamma.vercel.app/)
- **GitHub repository:** [github.com/rohitsscrapings/-RestoManager](https://github.com/rohitsscrapings/-RestoManager)

## Main features

- **Dashboard:** Shows revenue from paid, non-cancelled orders, order totals and activity, available menu item counts, average paid order value, and recent orders.
- **Menu management:** Add, edit, and delete menu items; set availability; search by name or category; filter by category; and sort by name or price.
- **Order management:** Create, view, edit, and delete customer orders with table numbers and Pending, Preparing, Served, or Cancelled statuses.
- **Shopping cart:** Add available menu items, change quantities, and remove cart lines. Saved order lines retain their item name and price if the menu later changes.
- **Billing:** View a saved order or draft cart, review tax totals in CAD, mark an eligible order as paid, and print a bill.
- **Search and filtering:** Search orders and filter them by status; combine menu search with category filters.
- **Validation and confirmations:** Validate menu and order forms, prevent duplicate menu names, and confirm deletions and revenue-affecting actions on paid orders.
- **Dark mode:** Toggle the color theme; the preference is saved in the current browser.
- **Responsive interface:** Layout and navigation adapt to desktop, tablet, and mobile screens.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- Browser `localStorage`
- Git and GitHub
- GitHub Copilot
- Vercel

The application does not require JavaScript frameworks, a backend, or npm packages.

## Project structure

```text
RestoManager/
├── index.html
├── README.md
├── CONTRIBUTIONS.md
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── data.js
│   └── functions.js
├── images/                 # Currently empty
└── screenshots/
    ├── 01-dashboard.webp
    ├── 02-menu-management.webp
    ├── 03-order-creation-cart.webp
    ├── 04-saved-orders.webp
    ├── 05-billing-tax-breakdown.webp
    ├── 06-dark-mode.webp
    └── 07-mobile-interface.webp
```

### JavaScript file responsibilities

- **`js/data.js`** — Defines the starter menu data, shared menu/order/cart state, storage keys, and `localStorage` load/save functions.
- **`js/functions.js`** — Provides reusable validation, menu and order data operations, search/filter/sort helpers, bill and dashboard calculations, and currency formatting.
- **`js/app.js`** — Connects the data and helpers to the page: renders records, handles form submissions and button events, updates dashboard and billing displays, and manages navigation and theme controls.

The scripts are loaded from `index.html` in dependency order with `defer`.

## Run locally

1. Clone the repository:

   ```bash
   git clone https://github.com/rohitsscrapings/-RestoManager.git
   cd ./-RestoManager
   ```

2. Open `index.html` in a browser.

   Alternatively, serve the folder with Python's built-in static file server:

   ```bash
   python -m http.server 8000
   ```

   Then visit [http://localhost:8000](http://localhost:8000). On Windows, `py -m http.server 8000` can be used if the `python` command is unavailable.

No npm installation, build step, or backend setup is required.

## JavaScript concepts demonstrated

- **Arrays and objects:** Menu items and orders are represented as arrays of objects, with order lines storing a snapshot of item names and prices.
- **Functions:** Reusable functions handle validation, record operations, calculations, filtering, and formatting.
- **Conditions:** Form validation, availability, order status, checkout eligibility, and singular/plural labels use conditional logic.
- **Loops and array methods:** Iteration and methods such as `map`, `filter`, `find`, `some`, and `reduce` support rendering and calculations.
- **DOM manipulation:** JavaScript creates and updates table rows, status controls, dashboard values, and feedback messages.
- **Event handling:** Forms, navigation links, search fields, filters, cart controls, confirmation dialogs, checkout, and theme controls respond to user events.

## Billing calculations

The bill is calculated from the order subtotal. GST and QST are each calculated from that subtotal and rounded separately to two decimal places. The total is the subtotal plus the two rounded tax amounts.

- GST: **5%**
- QST: **9.975%**
- Example for a **$100.00 CAD** subtotal: GST **$5.00**, QST **$9.98**, total tax **$14.98**, and final total **$114.98 CAD**.

## Screenshots

The following images are in the repository's `screenshots/` directory:

### Dashboard

![RestoManager dashboard](screenshots/01-dashboard.webp)

### Menu management

![Menu management](screenshots/02-menu-management.webp)

### Order creation and cart

![Order creation and shopping cart](screenshots/03-order-creation-cart.webp)

### Saved orders

![Saved orders](screenshots/04-saved-orders.webp)

### Billing and tax breakdown

![Billing and tax breakdown](screenshots/05-billing-tax-breakdown.webp)

### Dark mode

![RestoManager in dark mode](screenshots/06-dark-mode.webp)

### Mobile interface

![RestoManager mobile interface](screenshots/07-mobile-interface.webp)

## Testing summary

Manual browser regression checks and JavaScript syntax checks have been completed during development. Checks included:

- Menu add, edit, delete, availability changes, duplicate-name validation, search, category filtering, and price sorting.
- Cart additions, quantity changes, and removals; order creation, editing, status changes, filtering, and deletion.
- Billing arithmetic, checkout, duplicate-payment prevention, paid-order protections, and dashboard counters.
- Menu, order, and theme persistence across refreshes using browser `localStorage`.
- Navigation, dark-mode contrast and persistence, empty states, invalid inputs, and safe rendering of user-entered text.
- Responsive layouts at **390px, 768px, and 1440px**, with no horizontal page overflow in the tested browser.
- `node --check` syntax checks for `js/data.js`, `js/functions.js`, and `js/app.js`; no browser console or page errors were observed in the tested flows.

These are development checks, not a claim of exhaustive testing across every browser or physical device.

## Limitations

- Data is stored in `localStorage` for the current browser and origin. It is not synchronized across browsers, devices, or users, and clearing site data removes it.
- Checkout is simulated by marking an order as paid; it does not process a real payment.
- There is no shared backend, database, or authentication system.

## AI assistance

The team reports collaborating using ChatGPT. GitHub Copilot also assisted development. Rohit Buram led the implementation of the complete application, and Ramandeep Kaur Vajhrana's responsibilities are documented for the final demonstration in [CONTRIBUTIONS.md](CONTRIBUTIONS.md). This documentation does not claim that Ramandeep independently implemented features or made GitHub commits.
