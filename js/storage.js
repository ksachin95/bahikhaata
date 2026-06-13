/* ==========================================================================
   Gym Business Finance Tracker - Storage Engine
   ========================================================================== */

const STORAGE_KEY = 'gym_tracker_transactions';

/**
 * Generates relative date strings for mock data so charts align with the user's current calendar month.
 * @param {number} daysAgo - Days to subtract from current date.
 * @returns {string} Date string in YYYY-MM-DD format.
 */
function getRelativeDate(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Initial structured mock data for a Gym Business
const MOCK_DATA = [
  {
    id: 'tx-1',
    date: getRelativeDate(0), // Today
    description: 'Monthly Membership - Alex Rivera',
    type: 'income',
    category: 'Membership',
    amount: 60.00,
    paymentMethod: 'Card',
    notes: 'Standard 1-month gym access pass.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-2',
    date: getRelativeDate(0), // Today
    description: 'Whey Protein Tub (Chocolate) & Shaker Cup',
    type: 'income',
    category: 'Supplement',
    amount: 48.50,
    paymentMethod: 'Cash',
    notes: 'Sold at receptionist counter.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-3',
    date: getRelativeDate(1), // Yesterday
    description: 'Water Bottles Restock (Case of 60)',
    type: 'expense',
    category: 'Equipment',
    amount: 35.00,
    paymentMethod: 'Card',
    notes: 'Bought from wholesale distributor for cooler.',
    recordedBy: 'Admin'
  },
  {
    id: 'tx-4',
    date: getRelativeDate(1), // Yesterday
    description: 'Day Pass Walk-in - Jessica Miller',
    type: 'income',
    category: 'Day Pass',
    amount: 15.00,
    paymentMethod: 'Cash',
    notes: 'Guest pass entry.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-5',
    date: getRelativeDate(2),
    description: 'Personal Training Session (5-Pack) - David K.',
    type: 'income',
    category: 'PT Session',
    amount: 250.00,
    paymentMethod: 'Bank Transfer',
    notes: 'Assigned to Coach Marcus.',
    recordedBy: 'Admin'
  },
  {
    id: 'tx-6',
    date: getRelativeDate(4),
    description: 'Electricity & Cooling Bill - Gym Floor',
    type: 'expense',
    category: 'Utilities',
    amount: 340.00,
    paymentMethod: 'Bank Transfer',
    notes: 'Utility bill for heating/cooling main arena.',
    recordedBy: 'Admin'
  },
  {
    id: 'tx-7',
    date: getRelativeDate(5),
    description: 'Membership Renewal - Sarah Connor',
    type: 'income',
    category: 'Membership',
    amount: 60.00,
    paymentMethod: 'Card',
    notes: 'Auto-renewed subscription.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-8',
    date: getRelativeDate(6),
    description: 'Treadmill Lubrication & Belt Calibration Service',
    type: 'expense',
    category: 'Equipment',
    amount: 120.00,
    paymentMethod: 'Card',
    notes: 'Scheduled repair for Treadmill #3.',
    recordedBy: 'Owner'
  },
  {
    id: 'tx-9',
    date: getRelativeDate(10),
    description: 'Trainer Salary - Coach Marcus (Bi-weekly payout)',
    type: 'expense',
    category: 'Salaries',
    amount: 950.00,
    paymentMethod: 'Bank Transfer',
    notes: 'Contract hourly + PT commissions.',
    recordedBy: 'Owner'
  },
  {
    id: 'tx-10',
    date: getRelativeDate(11),
    description: 'Day Pass Walk-in - Liam Johnson',
    type: 'income',
    category: 'Day Pass',
    amount: 15.00,
    paymentMethod: 'Cash',
    notes: 'Guest pass.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-11',
    date: getRelativeDate(12),
    description: 'Monthly Facility Space Rent',
    type: 'expense',
    category: 'Rent',
    amount: 1800.00,
    paymentMethod: 'Bank Transfer',
    notes: 'Commercial lease invoice.',
    recordedBy: 'Admin'
  },
  {
    id: 'tx-12',
    date: getRelativeDate(14),
    description: 'Supplement Sale - Pre-Workout Jar',
    type: 'income',
    category: 'Supplement',
    amount: 32.00,
    paymentMethod: 'Card',
    notes: 'Blue Raspberry flavor.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-13',
    date: getRelativeDate(15),
    description: 'Corporate Group Membership Pack (10 slots)',
    type: 'income',
    category: 'Membership',
    amount: 500.00,
    paymentMethod: 'Bank Transfer',
    notes: 'Apex Software Corporate Gym Account.',
    recordedBy: 'Owner'
  },
  {
    id: 'tx-14',
    date: getRelativeDate(18),
    description: 'Monthly Membership - Chloe Bennett',
    type: 'income',
    category: 'Membership',
    amount: 60.00,
    paymentMethod: 'Card',
    notes: 'Standard plan.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-15',
    date: getRelativeDate(20),
    description: 'Facebook & Instagram Local Ad Campaign',
    type: 'expense',
    category: 'Other',
    amount: 150.00,
    paymentMethod: 'Card',
    notes: 'Ad spend targeting local zip codes for summer signup.',
    recordedBy: 'Admin'
  },
  {
    id: 'tx-16',
    date: getRelativeDate(32), // Last Month
    description: 'Monthly Membership - John Doe',
    type: 'income',
    category: 'Membership',
    amount: 60.00,
    paymentMethod: 'Card',
    notes: 'Prior month subscription.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-17',
    date: getRelativeDate(35), // Last Month
    description: 'PT Session - Emily Watson',
    type: 'income',
    category: 'PT Session',
    amount: 80.00,
    paymentMethod: 'Cash',
    notes: '1-hour PT trial session.',
    recordedBy: 'Receptionist'
  },
  {
    id: 'tx-18',
    date: getRelativeDate(42), // Last Month
    description: 'Monthly Facility Space Rent (May)',
    type: 'expense',
    category: 'Rent',
    amount: 1800.00,
    paymentMethod: 'Bank Transfer',
    notes: 'Prior month rent.',
    recordedBy: 'Admin'
  }
];

/**
 * Storage Controller Object
 */
const StorageController = {
  /**
   * Fetch all transactions from LocalStorage. Initializes with mock data if empty.
   * @returns {Array} List of transaction objects.
   */
  getTransactions() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        // Initialize with default mock data
        this.saveAll(MOCK_DATA);
        return MOCK_DATA;
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Error reading from localStorage, resetting to mock data:', e);
      return MOCK_DATA;
    }
  },

  /**
   * Save a single transaction (handles both create and update).
   * @param {Object} tx - The transaction object.
   * @returns {Object} Saved transaction object.
   */
  saveTransaction(tx) {
    const transactions = this.getTransactions();
    
    if (!tx.id) {
      // Create path: generate random ID prefix + timestamp
      tx.id = `tx-${Math.random().toString(36).substr(2, 9)}-${Date.now()}`;
      transactions.unshift(tx); // Add to beginning
    } else {
      // Update path
      const idx = transactions.findIndex(item => item.id === tx.id);
      if (idx !== -1) {
        transactions[idx] = { ...transactions[idx], ...tx };
      } else {
        transactions.unshift(tx);
      }
    }
    
    this.saveAll(transactions);
    return tx;
  },

  /**
   * Delete a transaction from storage by ID.
   * @param {string} id - The transaction ID to remove.
   * @returns {boolean} True if deleted, false otherwise.
   */
  deleteTransaction(id) {
    const transactions = this.getTransactions();
    const filtered = transactions.filter(tx => tx.id !== id);
    if (filtered.length !== transactions.length) {
      this.saveAll(filtered);
      return true;
    }
    return false;
  },

  /**
   * Save the raw array to LocalStorage.
   * @param {Array} list - Raw transaction array.
   */
  saveAll(list) {
    // Sort transactions by date descending, then ID descending
    list.sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      if (dateB - dateA !== 0) {
        return dateB - dateA;
      }
      return b.id.localeCompare(a.id);
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  },

  /**
   * Reset data back to default mock data.
   */
  resetToMockData() {
    this.saveAll(MOCK_DATA);
    return MOCK_DATA;
  }
};

// Export to window object for other scripts to access
window.StorageController = StorageController;
