# Gym Business Finance Tracker (Apex Arena)

A premium, highly interactive frontend-only **Gym Business Finance Tracker** built using Vanilla JavaScript, HTML, and CSS. The console is specifically tailored for gym operations and optimized to support three distinct user roles: **Gym Owners**, **Receptionists**, and **Administrators** inside a single responsive view.

---

## ✨ Features

1. **Role-Based Switcher:** Toggle the workspace dynamically to adapt to different user needs:
   - **Gym Owner:** A high-level strategic dashboard showcasing gross income, operating costs, net profits, margin ratios, and trend comparisons. Includes Chart.js graphs displaying revenue comparisons and category allocations.
   - **Receptionist:** A simplified quick cash-box checklist containing touch-friendly presets for immediate logging (Monthly memberships, day passes, juices, personal training sessions) along with receptionist shift totals.
   - **Administrator:** A detailed financial ledger layout displaying all transactions with custom editing, deletion, keyword search filtering, and data export.
2. **Transaction Management (CRUD):** 
   - **Add Income & Expenses:** Log custom transactions through responsive floating sheets with category select, dates, numeric inputs, and custom notes.
   - **Edit Entries:** Modify reference descriptions, categories, payment methods, or amounts inline.
   - **Delete Entries:** Instantly clean up entries with double-check triggers.
3. **Advanced Search & Filtering:** Filter ledger entries instantly by category, income/expense type, or keywords.
4. **Data Reports Export:** Export the complete active transaction ledger database into a standardized CSV report file (`gym_finance_report.csv`).
5. **Localization (INR - ₹):** Displays all figures, tooltips, checkouts, and charts using the Indian Rupee currency standard (`en-IN` formatting).
6. **Double Theme Support:** Includes a light and dark theme toggle in the header.
7. **No Server Setup Required:** Fully client-side application using browser `LocalStorage` to save logs persistently, preloaded with a dynamic gym mock database.

---

## 📁 Project Structure

```text
/
├── index.html       # Dynamic DOM structure & modal templates
├── README.md        # Document setup and launcher guides
├── css/
│   └── styles.css   # Custom typography, layout grids, and animations
└── js/
    ├── storage.js   # LocalStorage CRUD connector & preloaded relative mock database
    ├── ui.js        # View toggling, stat rendering, Chart.js mapping, and toasts alerts
    └── app.js       # Form validation checks, event bindings, and CSV export script
```

---

## 🚀 Setup & Launch Instructions

### Option A: Open directly in Browser (Zero Install)
Double-click the [index.html](index.html) file or drag it directly into any modern web browser (Chrome, Edge, Firefox, or Safari).

### Option B: Launch local HTTP server (Python)
If you want to host it locally to simulate production environments, run this command in your project workspace directory and open `http://localhost:8000`:
```bash
python -m http.server 8000
```
