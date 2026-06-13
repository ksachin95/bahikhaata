/* ==========================================================================
   Gym Business Finance Tracker - Main App Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initial Data Fetch & UI Setup
  const transactions = window.StorageController.getTransactions();
  
  // Set default view to Gym Owner
  window.UIController.init('Owner');

  // 2. Wire Up Role Switching Controls
  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const selectedRole = e.currentTarget.getAttribute('data-role');
      window.UIController.currentRole = selectedRole;
      window.UIController.updateActiveRoleUI();
      window.UIController.updateViews();
      window.UIController.showToast(`Switched view to ${selectedRole}`, 'info');
    });
  });

  // 3. Wire Up Search & Filter Events (Admin Ledger)
  const searchInput = document.getElementById('ledger-search');
  const typeFilter = document.getElementById('filter-type');
  const categoryFilter = document.getElementById('filter-category');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      window.UIController.renderAdminLedger(window.StorageController.getTransactions());
    });
  }

  if (typeFilter) {
    typeFilter.addEventListener('change', () => {
      window.UIController.renderAdminLedger(window.StorageController.getTransactions());
    });
  }

  if (categoryFilter) {
    categoryFilter.addEventListener('change', () => {
      window.UIController.renderAdminLedger(window.StorageController.getTransactions());
    });
  }

  // 4. Wire Up Add Transaction Modal Trigger
  const btnAddTx = document.getElementById('btn-add-transaction');
  if (btnAddTx) {
    btnAddTx.addEventListener('click', () => {
      window.UIController.openAddModal();
    });
  }

  const btnAddTxReceptionist = document.getElementById('btn-add-transaction-rec');
  if (btnAddTxReceptionist) {
    btnAddTxReceptionist.addEventListener('click', () => {
      window.UIController.openAddModal();
    });
  }

  // 5. Form Submissions (Create and Update)
  const txForm = document.getElementById('tx-form');
  if (txForm) {
    txForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const date = document.getElementById('tx-date').value;
      const description = document.getElementById('tx-description').value.trim();
      const amountVal = document.getElementById('tx-amount').value;
      const amount = parseFloat(amountVal);
      const category = document.getElementById('tx-category').value;
      const paymentMethod = document.getElementById('tx-method').value;
      const notes = document.getElementById('tx-notes').value.trim();
      
      // Determine selected type from radios
      const type = document.querySelector('input[name="tx-type"]:checked').value;

      // Validation
      if (!date) {
        window.UIController.showToast('Please select a valid date.', 'warning');
        return;
      }
      if (!description) {
        window.UIController.showToast('Please enter a description.', 'warning');
        return;
      }
      if (isNaN(amount) || amount <= 0) {
        window.UIController.showToast('Please enter a valid amount greater than zero.', 'warning');
        return;
      }

      // Check editing status vs creation status
      let recordId = window.UIController.editingTransactionId;
      let recordedBy = window.UIController.currentRole; // defaults to active dashboard role
      
      if (recordId) {
        // If editing, preserve the original recorder
        const existingTx = window.StorageController.getTransactions().find(t => t.id === recordId);
        if (existingTx) {
          recordedBy = existingTx.recordedBy;
        }
      }

      const txObject = {
        id: recordId, // will be preserved if updating, generated if null
        date,
        description,
        type,
        category,
        amount,
        paymentMethod,
        notes,
        recordedBy
      };

      // Save to database
      window.StorageController.saveTransaction(txObject);
      
      // Close modal
      window.UIController.closeModal();
      
      // Refresh calculations
      window.UIController.refreshAll();

      const actionMsg = recordId ? 'updated' : 'added';
      window.UIController.showToast(`Transaction successfully ${actionMsg}!`, 'success');
    });
  }

  // 6. CSV Export Trigger
  const btnExport = document.getElementById('btn-export-csv');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      const transactions = window.StorageController.getTransactions();
      if (transactions.length === 0) {
        window.UIController.showToast('No transaction data to export.', 'warning');
        return;
      }
      exportToCSV(transactions);
    });
  }

  // 7. Reset System Mock Data Button
  const btnReset = document.getElementById('btn-reset-demo');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Are you sure you want to restore default gym demo records? This will clear your custom entries.')) {
        window.StorageController.resetToMockData();
        window.UIController.refreshAll();
        window.UIController.showToast('Database reset to original demo records!', 'success');
      }
    });
  }
});

/**
 * Downloads transactional tables as a standardized CSV file
 * @param {Array} transactions - List of transactions
 */
function exportToCSV(transactions) {
  const headers = ['Transaction ID', 'Date', 'Description', 'Type', 'Category', 'Amount (₹)', 'Payment Method', 'Notes', 'Recorded By'];
  
  // Map row inputs safely escaping nested commas or speech marks
  const rows = transactions.map(tx => [
    tx.id,
    tx.date,
    `"${tx.description.replace(/"/g, '""')}"`,
    tx.type.toUpperCase(),
    tx.category,
    tx.amount.toFixed(2),
    tx.paymentMethod,
    `"${(tx.notes || '').replace(/"/g, '""')}"`,
    tx.recordedBy
  ]);
  
  const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
    + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `gym_finance_report_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.UIController.showToast('Downloaded finance ledger report CSV.', 'success');
}
