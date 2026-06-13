/* ==========================================================================
   Gym Business Finance Tracker - UI Controller
   ========================================================================== */

let incomeExpenseChartInstance = null;
let categoryChartInstance = null;

const UIController = {
  // Active Role state
  currentRole: 'Owner',

  // Current transaction being edited (null for new)
  editingTransactionId: null,

  /**
   * Initialize UI bindings
   * @param {string} initialRole - 'Owner' | 'Receptionist' | 'Admin'
   */
  init(initialRole) {
    this.currentRole = initialRole;
    this.updateActiveRoleUI();
    this.updateViews();
    this.bindStaticEvents();
  },

  /**
   * Bind events that don't depend on dynamic content
   */
  bindStaticEvents() {
    // Modal Close button
    document.querySelector('.modal-close-btn').addEventListener('click', () => {
      this.closeModal();
    });

    // Cancel modal button
    document.getElementById('btn-cancel-modal').addEventListener('click', () => {
      this.closeModal();
    });

    // Backdrop click close
    document.getElementById('transaction-modal').addEventListener('click', (e) => {
      if (e.target.id === 'transaction-modal') {
        this.closeModal();
      }
    });

    // Type radio toggle category switcher
    document.querySelectorAll('input[name="tx-type"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        this.updateCategoryDropdown(e.target.value);
      });
    });
  },

  /**
   * Set active view states and triggers dashboard recalculations
   */
  updateActiveRoleUI() {
    document.querySelectorAll('.role-btn').forEach(btn => {
      const role = btn.getAttribute('data-role');
      if (role === this.currentRole) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  },

  /**
   * Switch the visual panel depending on the selected user
   */
  updateViews() {
    const sections = {
      'Owner': '#owner-view',
      'Receptionist': '#receptionist-view',
      'Admin': '#admin-view'
    };

    // Hide all
    Object.values(sections).forEach(selector => {
      document.querySelector(selector).classList.remove('active');
    });

    // Show selected
    document.querySelector(sections[this.currentRole]).classList.add('active');
    
    // Refresh data
    this.refreshAll();
  },

  /**
   * Recalculates stats and repopulates all panels
   */
  refreshAll() {
    const transactions = window.StorageController.getTransactions();
    
    // Refresh individual dashboards based on roles
    this.renderOwnerDashboard(transactions);
    this.renderReceptionistDashboard(transactions);
    this.renderAdminLedger(transactions);
  },

  /* ==========================================================================
     Gym Owner Dashboard Rendering (Metrics & Charts)
     ========================================================================== */
  renderOwnerDashboard(transactions) {
    // 1. Calculate stats (Current Month vs Previous Month for growth trends)
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-11
    
    let totalIncome = 0;
    let totalExpense = 0;
    
    let curMonthIncome = 0;
    let curMonthExpense = 0;
    let prevMonthIncome = 0;
    let prevMonthExpense = 0;

    transactions.forEach(tx => {
      const amount = Number(tx.amount);
      const txDate = new Date(tx.date);
      const txYear = txDate.getFullYear();
      const txMonth = txDate.getMonth();

      // Cumulative totals
      if (tx.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpense += amount;
      }

      // Current Month vs Last Month
      if (txYear === currentYear && txMonth === currentMonth) {
        if (tx.type === 'income') curMonthIncome += amount;
        else curMonthExpense += amount;
      } else if (
        (txMonth === currentMonth - 1 && txYear === currentYear) ||
        (currentMonth === 0 && txMonth === 11 && txYear === currentYear - 1)
      ) {
        if (tx.type === 'income') prevMonthIncome += amount;
        else prevMonthExpense += amount;
      }
    });

    const netProfit = totalIncome - totalExpense;
    const margin = totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(1) : '0.0';

    // Update KPI UI
    document.getElementById('owner-total-income').innerText = this.formatCurrency(totalIncome);
    document.getElementById('owner-total-expense').innerText = this.formatCurrency(totalExpense);
    document.getElementById('owner-net-profit').innerText = this.formatCurrency(netProfit);
    document.getElementById('owner-margin').innerText = `${margin}%`;

    // Visual Trends (Compared to last month)
    this.renderTrendBadge('income-trend', curMonthIncome, prevMonthIncome);
    this.renderTrendBadge('expense-trend', curMonthExpense, prevMonthExpense);
    
    // Net profit trend calculation
    const curMonthNet = curMonthIncome - curMonthExpense;
    const prevMonthNet = prevMonthIncome - prevMonthExpense;
    this.renderTrendBadge('net-trend', curMonthNet, prevMonthNet);

    // 2. Render Chart.js Visuals
    this.renderCharts(transactions, curMonthIncome, curMonthExpense, prevMonthIncome, prevMonthExpense);
  },

  renderTrendBadge(elementId, current, previous) {
    const elem = document.getElementById(elementId);
    if (!elem) return;

    if (previous === 0) {
      elem.className = 'trend-badge up';
      elem.innerHTML = `<span>+100% vs last month</span>`;
      return;
    }

    const percentage = (((current - previous) / Math.abs(previous)) * 100).toFixed(0);
    const sign = percentage >= 0 ? '+' : '';
    
    if (percentage >= 0) {
      elem.className = 'trend-badge up';
      elem.innerHTML = `
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="18 15 12 9 6 15"></polyline></svg>
        <span>${sign}${percentage}% vs last month</span>
      `;
    } else {
      elem.className = 'trend-badge down';
      elem.innerHTML = `
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="6 9 12 15 18 9"></polyline></svg>
        <span>${percentage}% vs last month</span>
      `;
    }
  },

  renderCharts(transactions, curIncome, curExpense, prevIncome, prevExpense) {
    const ctxBar = document.getElementById('incomeExpenseChart');
    const ctxPie = document.getElementById('categoryChart');
    
    if (!ctxBar || !ctxPie) return;

    // Destroy existing charts to prevent overlaps
    if (incomeExpenseChartInstance) incomeExpenseChartInstance.destroy();
    if (categoryChartInstance) categoryChartInstance.destroy();

    // 1. Bar Chart (Month-over-Month Comparisons)
    incomeExpenseChartInstance = new Chart(ctxBar, {
      type: 'bar',
      data: {
        labels: ['Previous Month', 'Current Month'],
        datasets: [
          {
            label: 'Income',
            data: [prevIncome, curIncome],
            backgroundColor: '#10b981',
            borderRadius: 6,
            barThickness: 24
          },
          {
            label: 'Expense',
            data: [prevExpense, curExpense],
            backgroundColor: '#ef4444',
            borderRadius: 6,
            barThickness: 24
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { boxWidth: 12, font: { family: 'Plus Jakarta Sans', weight: 600 } }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: { callback: value => '₹' + value }
          },
          x: { grid: { display: false } }
        }
      }
    });

    // 2. Pie Chart (Income Categories Distribution)
    const categoryTotals = {};
    transactions
      .filter(tx => tx.type === 'income')
      .forEach(tx => {
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + Number(tx.amount);
      });

    const categories = Object.keys(categoryTotals);
    const categoryValues = Object.values(categoryTotals);
    
    const chartColors = ['#2563eb', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

    categoryChartInstance = new Chart(ctxPie, {
      type: 'doughnut',
      data: {
        labels: categories.length ? categories : ['No Data'],
        datasets: [{
          data: categoryValues.length ? categoryValues : [1],
          backgroundColor: categories.length ? chartColors.slice(0, categories.length) : ['#e2e8f0'],
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { boxWidth: 10, padding: 12, font: { family: 'Plus Jakarta Sans', size: 11, weight: 600 } }
          }
        },
        cutout: '65%'
      }
    });
  },

  /* ==========================================================================
     Receptionist Dashboard Rendering (Quick-Logs & Daily shift stats)
     ========================================================================== */
  renderReceptionistDashboard(transactions) {
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Filter transactions recorded today by the receptionist (or anyone else today)
    const todayTransactions = transactions.filter(tx => tx.date === todayStr);

    let shiftIncome = 0;
    let shiftTransactionsCount = 0;

    const tbody = document.getElementById('shift-log-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (todayTransactions.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="4" class="empty-state" style="padding: 24px;">
            <p style="font-size: 13px;">No transactions logged today yet.</p>
          </td>
        </tr>
      `;
    } else {
      todayTransactions.forEach(tx => {
        const amount = Number(tx.amount);
        if (tx.type === 'income') {
          shiftIncome += amount;
        }
        shiftTransactionsCount++;

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td style="font-weight:600;">${tx.description}</td>
          <td><span class="badge-category">${tx.category}</span></td>
          <td><span class="badge-type ${tx.type}">${tx.type === 'income' ? '+' : '-'}${this.formatCurrency(amount)}</span></td>
          <td><span style="font-size: 12px; color: var(--text-light); font-weight: 500;">${tx.paymentMethod}</span></td>
        `;
        tbody.appendChild(tr);
      });
    }

    // Update shift metrics
    document.getElementById('receptionist-today-income').innerText = this.formatCurrency(shiftIncome);
    document.getElementById('receptionist-today-count').innerText = shiftTransactionsCount;
  },

  /**
   * Quick insert action triggered by Receptionist Quick buttons
   */
  logQuickTransaction(presetType) {
    const todayStr = new Date().toISOString().split('T')[0];
    let tx = {};

    switch (presetType) {
      case 'membership':
        tx = {
          description: 'Quick Log - Gym Monthly Membership',
          type: 'income',
          category: 'Membership',
          amount: 60.00,
          paymentMethod: 'Card',
          notes: 'Instant registration renewal.',
          recordedBy: 'Receptionist'
        };
        break;
      case 'day_pass_cash':
        tx = {
          description: 'Quick Log - Guest Day Pass',
          type: 'income',
          category: 'Day Pass',
          amount: 15.00,
          paymentMethod: 'Cash',
          notes: 'Standard walk-in cash ticket.',
          recordedBy: 'Receptionist'
        };
        break;
      case 'pt_session':
        tx = {
          description: 'Quick Log - Personal Training Session',
          type: 'income',
          category: 'PT Session',
          amount: 80.00,
          paymentMethod: 'Card',
          notes: 'Single personal coach billing.',
          recordedBy: 'Receptionist'
        };
        break;
      case 'supplement':
        tx = {
          description: 'Quick Log - Protein Shake',
          type: 'income',
          category: 'Supplement',
          amount: 5.00,
          paymentMethod: 'Cash',
          notes: 'Prepped shake at juice bar.',
          recordedBy: 'Receptionist'
        };
        break;
      default:
        return;
    }

    tx.date = todayStr;
    window.StorageController.saveTransaction(tx);
    this.refreshAll();
    this.showToast(`Logged "${tx.description}" successfully!`, 'success');
  },

  /* ==========================================================================
     Administrator View Rendering (Ledger Grid, Edit, Delete Actions)
     ========================================================================== */
  renderAdminLedger(transactions) {
    const tbody = document.getElementById('ledger-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    // Search and filter logic
    const searchQuery = document.getElementById('ledger-search').value.toLowerCase().trim();
    const filterType = document.getElementById('filter-type').value; // 'all' | 'income' | 'expense'
    const filterCategory = document.getElementById('filter-category').value; // 'all' | categories...

    const filtered = transactions.filter(tx => {
      // Search matches description, category, or notes
      const matchesSearch = 
        tx.description.toLowerCase().includes(searchQuery) ||
        tx.category.toLowerCase().includes(searchQuery) ||
        (tx.notes && tx.notes.toLowerCase().includes(searchQuery)) ||
        tx.recordedBy.toLowerCase().includes(searchQuery) ||
        tx.paymentMethod.toLowerCase().includes(searchQuery);

      const matchesType = filterType === 'all' || tx.type === filterType;
      const matchesCategory = filterCategory === 'all' || tx.category === filterCategory;

      return matchesSearch && matchesType && matchesCategory;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="empty-state">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-inbox"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"></polyline><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>
            <p>No matching transactions found.</p>
          </td>
        </tr>
      `;
      return;
    }

    filtered.forEach(tx => {
      const amount = Number(tx.amount);
      const tr = document.createElement('tr');
      tr.id = `ledger-row-${tx.id}`;
      
      tr.innerHTML = `
        <td style="font-weight:600;">${this.formatDate(tx.date)}</td>
        <td>
          <div style="font-weight: 700; color: var(--text-main);">${tx.description}</div>
          ${tx.notes ? `<div style="font-size: 11px; color: var(--text-light); margin-top: 2px;">${tx.notes}</div>` : ''}
        </td>
        <td><span class="badge-type ${tx.type}">${tx.type === 'income' ? 'Income' : 'Expense'}</span></td>
        <td><span class="badge-category">${tx.category}</span></td>
        <td style="font-weight: 700; font-size:15px; color: ${tx.type === 'income' ? 'var(--success-color)' : 'var(--danger-color)'};">
          ${tx.type === 'income' ? '+' : '-'}${this.formatCurrency(amount)}
        </td>
        <td>
          <div style="font-size: 12px; font-weight:600;">${tx.paymentMethod}</div>
          <div style="font-size: 10px; color: var(--text-light);">Logged by: ${tx.recordedBy}</div>
        </td>
        <td>
          <div class="action-group">
            <button class="btn-icon edit" onclick="UIController.openEditModal('${tx.id}')" title="Edit Transaction">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="btn-icon delete" onclick="UIController.handleDelete('${tx.id}', '${tx.description.replace(/'/g, "\\'")}')" title="Delete Transaction">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  },

  /* ==========================================================================
     Modal Forms Functions
     ========================================================================== */
  openAddModal() {
    this.editingTransactionId = null;
    document.getElementById('modal-title').innerText = 'Add Gym Transaction';
    
    // Reset Form
    document.getElementById('tx-form').reset();
    
    // Set default date to today
    document.getElementById('tx-date').value = new Date().toISOString().split('T')[0];
    
    // Default to income radio
    document.getElementById('tx-type-income').checked = true;
    this.updateCategoryDropdown('income');

    document.getElementById('transaction-modal').classList.add('open');
  },

  openEditModal(id) {
    const transactions = window.StorageController.getTransactions();
    const tx = transactions.find(t => t.id === id);
    if (!tx) return;

    this.editingTransactionId = id;
    document.getElementById('modal-title').innerText = 'Edit Gym Transaction';

    // Populate Fields
    document.getElementById('tx-date').value = tx.date;
    document.getElementById('tx-description').value = tx.description;
    document.getElementById('tx-amount').value = tx.amount;
    document.getElementById('tx-method').value = tx.paymentMethod;
    document.getElementById('tx-notes').value = tx.notes || '';

    if (tx.type === 'income') {
      document.getElementById('tx-type-income').checked = true;
      this.updateCategoryDropdown('income');
    } else {
      document.getElementById('tx-type-expense').checked = true;
      this.updateCategoryDropdown('expense');
    }

    // Set selected category
    document.getElementById('tx-category').value = tx.category;

    // Show modal
    document.getElementById('transaction-modal').classList.add('open');
  },

  closeModal() {
    document.getElementById('transaction-modal').classList.remove('open');
    this.editingTransactionId = null;
  },

  updateCategoryDropdown(type) {
    const dropdown = document.getElementById('tx-category');
    if (!dropdown) return;

    const incomeCategories = ['Membership', 'Day Pass', 'PT Session', 'Supplement', 'Other'];
    const expenseCategories = ['Rent', 'Salaries', 'Utilities', 'Equipment', 'Other'];
    
    const categories = type === 'income' ? incomeCategories : expenseCategories;
    
    dropdown.innerHTML = '';
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.innerText = cat;
      dropdown.appendChild(opt);
    });
  },

  handleDelete(id, description) {
    if (confirm(`Are you sure you want to delete "${description}"?`)) {
      const deleted = window.StorageController.deleteTransaction(id);
      if (deleted) {
        this.refreshAll();
        this.showToast(`Deleted "${description}"`, 'info');
      }
    }
  },

  /* ==========================================================================
     Formatters & Alert Toasts
     ========================================================================== */
  formatCurrency(value) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(value);
  },

  formatDate(dateStr) {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const date = new Date(dateStr);
    // Adjust timezone offset so the date matches calendar visual
    const adjustedDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
    return adjustedDate.toLocaleDateString('en-US', options);
  },

  /**
   * Displays a dynamic toast notification in the bottom right corner
   * @param {string} msg - Message to show
   * @param {string} type - 'success' | 'info' | 'warning'
   */
  showToast(msg, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.position = 'fixed';
      container.style.bottom = '24px';
      container.style.right = '24px';
      container.style.zIndex = '9999';
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = '8px';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Color logic based on toast level
    let borderLeftColor = 'var(--primary-color)';
    let bg = 'var(--bg-secondary)';
    if (type === 'success') borderLeftColor = 'var(--success-color)';
    if (type === 'warning') borderLeftColor = 'var(--warning-color)';
    if (type === 'info') borderLeftColor = 'var(--primary-color)';

    toast.style.backgroundColor = bg;
    toast.style.color = 'var(--text-main)';
    toast.style.padding = '12px 20px';
    toast.style.borderRadius = 'var(--border-radius-md)';
    toast.style.borderLeft = `5px solid ${borderLeftColor}`;
    toast.style.boxShadow = 'var(--shadow-lg)';
    toast.style.fontSize = '13px';
    toast.style.fontWeight = '600';
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.justifyContent = 'space-between';
    toast.style.gap = '12px';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(20px)';
    toast.style.transition = 'all var(--transition-normal)';
    toast.style.minWidth = '280px';
    toast.style.border = `1px solid var(--border-color)`;
    toast.style.borderLeftWidth = '5px';

    toast.innerHTML = `
      <span>${msg}</span>
      <button style="background:none;border:none;cursor:pointer;color:var(--text-light);font-weight:700;" onclick="this.parentElement.remove()">×</button>
    `;

    container.appendChild(toast);
    
    // Trigger animation frame
    setTimeout(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    }, 10);

    // Auto dismiss after 3.5s
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      setTimeout(() => toast.remove(), 250);
    }, 3500);
  }
};

window.UIController = UIController;
