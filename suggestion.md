# 💡 Tindahan — Feature Suggestions & Improvements

> A curated list of suggested features and improvements based on the current functionality of the Tindahan Store Inventory Management System.

---

## 🔴 High Priority (Core Business Value)

### 1. Receipt Printing / PDF Export
- After completing a sale on the POS page, provide an option to **print or download a receipt** (PDF format).
- Essential for any real-world sari-sari store or retail setup.
- Can use libraries like `react-to-print` or `jsPDF`.

### 2. Barcode Scanner Support on POS
- The `Product` model already has a `barcode` field — wire up a **barcode input on the POS page**.
- Allow staff to scan items directly instead of searching manually.
- Improves speed and accuracy at checkout.

### 3. Dashboard Sales Chart [x] (✅ Done)
- The dashboard currently shows today's sales as a number only.
- Add a **weekly/monthly bar or line chart** (e.g., using Recharts) to visualize revenue trends at a glance.
- No schema changes required — pure UI improvement.

### 4. Utang → Linked to Customer Account
- Currently `Utang` is a standalone model without a proper `Customer` entity.
- Create a `Customer` model (name, phone, total owed history) and **link Utang records to it**.
- Prevents duplicate name confusion and enables per-customer debt tracking.

---

## 🟡 Medium Priority (Usability & Efficiency)

### 5. Cash Drawer / Change Calculator on POS
- Add a **"Customer Paid ₱___"** input field on the POS checkout screen.
- Auto-calculate and display the **change amount**.
- Very common in Filipino sari-sari store setups and expected by cashiers.

### 6. Quick Restock from Low Stock Alert
- From the Dashboard's **Low Stock Alerts** table, add a direct **"Restock" button**.
- Opens a pre-filled stock movement form so staff don't have to navigate to the Stock page manually.
- Reduces friction in daily restocking workflows.

### 7. Sales Void / Refund
- Allow **ADMIN** users to void or partially refund a completed sale.
- Currently there is no way to undo or reverse a transaction.
- Important for handling cashier mistakes or customer returns.

### 8. Expense Tracking
- Add an `Expense` model (e.g., rent, utilities, restocking costs).
- Show **net profit** in the Reports page (Revenue − Expenses), not just gross revenue.
- Gives store owners a clearer picture of actual earnings.

### 9. Customer Search & Filters on Utang
- The Utang page is currently a flat list.
- Add **search by customer name**, filter by status (`UNPAID`, `PARTIAL`, `PAID`), and **sort by due date**.
- Makes debt management much easier as records grow.

---

## 🟢 Low Priority (Polish & Nice-to-Have)

### 10. Product Images [x] (✅ Done)
- Add an optional `image` field to the `Product` model.
- Display product images on the POS screen and product list.
- Helps staff quickly identify items, especially for non-STAFF users.

### 11. Notifications / Alerts Bell [x] (✅ Done)
- Add a **bell icon** in the header/topbar showing unread alerts.
- Trigger alerts for: low stock items, overdue utang, or new user registrations.
- Staff won't need to manually check the dashboard for warnings.

### 12. Dark / Light Mode Toggle
- The app already uses CSS variables — a **theme toggle** is a quick win.
- Allows users to switch between dark and light mode for comfort.
- Enhances the overall premium feel of the UI.

### 13. Audit Log
- Track **who changed what** across the app (product edits, stock adjustments, user changes).
- Extend the existing `StockMovement` pattern to other models.
- Important for accountability in multi-staff environments.

### 14. Reports Export (CSV / PDF) [x] (✅ Done)
- Allow admins to **export sales reports and utang summaries** as CSV or PDF.
- Useful for accounting, tax filing, or sharing with store owners.
- Can use libraries like `csv-writer` or `jsPDF`.

---

## ⭐ Top 3 Recommendations to Implement First

| Priority | Feature | Reason |
|----------|---------|--------|
| 🥇 1st | **Receipt / PDF after Sale** | Most immediately useful for real-world store use |
| 🥈 2nd | **Dashboard Sales Chart** | Biggest visual upgrade with zero schema changes |
| 🥉 3rd | **Cash Change Calculator on POS** | Most practical UX improvement for daily cashier use |

---

*Last updated: 2026-07-25*
