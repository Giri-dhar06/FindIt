// State
let expenses = JSON.parse(localStorage.getItem('trackit_expenses')) || [];
let incomes = JSON.parse(localStorage.getItem('trackit_incomes')) || [];

// DOM Elements
const themeToggleBtn = document.getElementById('theme-toggle');

// Expense Elements
const expenseForm = document.getElementById('expense-form');
const expenseNameInput = document.getElementById('expense-name');
const expenseAmountInput = document.getElementById('expense-amount');
const expenseDateInput = document.getElementById('expense-date');
const expenseListContainer = document.getElementById('expense-list');

const weeklyExpenseEl = document.getElementById('weekly-expense');
const monthlyExpenseEl = document.getElementById('monthly-expense');
const averageExpenseEl = document.getElementById('average-expense');
const mostSpentEl = document.getElementById('most-spent');
const mostSpentDateEl = document.getElementById('most-spent-date');

// Income Elements
const incomeForm = document.getElementById('income-form');
const incomeSourceInput = document.getElementById('income-source');
const incomeAmountInput = document.getElementById('income-amount');
const incomeDateInput = document.getElementById('income-date');
const incomeListContainer = document.getElementById('income-list');

const weeklyIncomeEl = document.getElementById('weekly-income');
const monthlyIncomeEl = document.getElementById('monthly-income');
const averageIncomeEl = document.getElementById('average-income');
const highestIncomeEl = document.getElementById('highest-income');
const highestIncomeDateEl = document.getElementById('highest-income-date');

// Net Summary & Balance Elements
const calcNetBtn = document.getElementById('calc-net-btn');
const netResultCard = document.getElementById('net-result-card');
const netAmountEl = document.getElementById('net-amount');
const netStatusEl = document.getElementById('net-status');
const currentBalanceEl = document.getElementById('current-balance');
const balanceCardEl = document.getElementById('balance-card');

// Set today's date as default in forms
const today = new Date().toISOString().split('T')[0];
expenseDateInput.value = today;
incomeDateInput.value = today;

// Theme Initialization
const savedTheme = localStorage.getItem('trackit_theme') || 'light';
if (savedTheme === 'dark') {
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
} else {
    document.body.classList.add('light-theme');
    document.body.classList.remove('dark-theme');
}

// Theme Toggle
themeToggleBtn.addEventListener('click', () => {
    if (document.body.classList.contains('light-theme')) {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
        localStorage.setItem('trackit_theme', 'dark');
    } else {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
        localStorage.setItem('trackit_theme', 'light');
    }
});

// Format Currency
const formatCurrency = (amount) => {
    return '₹' + parseFloat(amount).toFixed(2);
};

// Add Expense
expenseForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = expenseNameInput.value.trim();
    const amount = parseFloat(expenseAmountInput.value);
    const date = expenseDateInput.value;
    
    if (!name || isNaN(amount) || amount <= 0 || !date) {
        alert("Please enter valid expense details.");
        return;
    }
    
    expenses.push({ id: Date.now().toString(), name, amount, date });
    saveData();
    updateUI();
    
    expenseNameInput.value = '';
    expenseAmountInput.value = '';
    expenseNameInput.focus();
    // Hide net result if open, to encourage recalculation
    netResultCard.style.display = 'none';
});

// Add Income
incomeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const source = incomeSourceInput.value.trim();
    const amount = parseFloat(incomeAmountInput.value);
    const date = incomeDateInput.value;
    
    if (!source || isNaN(amount) || amount <= 0 || !date) {
        alert("Please enter valid income details.");
        return;
    }
    
    incomes.push({ id: Date.now().toString(), source, amount, date });
    saveData();
    updateUI();
    
    incomeSourceInput.value = '';
    incomeAmountInput.value = '';
    incomeSourceInput.focus();
    // Hide net result if open, to encourage recalculation
    netResultCard.style.display = 'none';
});

// Delete item
const deleteExpense = (id) => {
    expenses = expenses.filter(exp => exp.id !== id);
    saveData();
    updateUI();
    netResultCard.style.display = 'none';
};

const deleteIncome = (id) => {
    incomes = incomes.filter(inc => inc.id !== id);
    saveData();
    updateUI();
    netResultCard.style.display = 'none';
};

// Save to LocalStorage
const saveData = () => {
    localStorage.setItem('trackit_expenses', JSON.stringify(expenses));
    localStorage.setItem('trackit_incomes', JSON.stringify(incomes));
};

// Date helpers
const isWithinLast7Days = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays <= 7;
};

const isWithinMonth = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
};

// Update Analytics
const updateAnalytics = () => {
    // --- EXPENSES ---
    if (expenses.length === 0) {
        weeklyExpenseEl.textContent = formatCurrency(0);
        monthlyExpenseEl.textContent = formatCurrency(0);
        averageExpenseEl.textContent = formatCurrency(0);
        mostSpentEl.textContent = 'N/A';
        mostSpentDateEl.textContent = '';
    } else {
        let wExp = 0, mExp = 0, tExp = 0;
        let mostSpentItem = expenses[0];

        expenses.forEach(exp => {
            const amt = parseFloat(exp.amount);
            tExp += amt;
            if (isWithinLast7Days(exp.date)) wExp += amt;
            if (isWithinMonth(exp.date)) mExp += amt;
            if (amt > parseFloat(mostSpentItem.amount)) mostSpentItem = exp;
        });

        weeklyExpenseEl.textContent = formatCurrency(wExp);
        monthlyExpenseEl.textContent = formatCurrency(mExp);
        averageExpenseEl.textContent = formatCurrency(tExp / expenses.length);
        mostSpentEl.textContent = mostSpentItem.name;
        mostSpentDateEl.textContent = formatCurrency(mostSpentItem.amount) + ' on ' + new Date(mostSpentItem.date).toLocaleDateString();
    }

    // --- INCOMES ---
    if (incomes.length === 0) {
        weeklyIncomeEl.textContent = formatCurrency(0);
        monthlyIncomeEl.textContent = formatCurrency(0);
        averageIncomeEl.textContent = formatCurrency(0);
        highestIncomeEl.textContent = 'N/A';
        highestIncomeDateEl.textContent = '';
    } else {
        let wInc = 0, mInc = 0, tInc = 0;
        let highestIncItem = incomes[0];

        incomes.forEach(inc => {
            const amt = parseFloat(inc.amount);
            tInc += amt;
            if (isWithinLast7Days(inc.date)) wInc += amt;
            if (isWithinMonth(inc.date)) mInc += amt;
            if (amt > parseFloat(highestIncItem.amount)) highestIncItem = inc;
        });

        weeklyIncomeEl.textContent = formatCurrency(wInc);
        monthlyIncomeEl.textContent = formatCurrency(mInc);
        averageIncomeEl.textContent = formatCurrency(tInc / incomes.length);
        highestIncomeEl.textContent = highestIncItem.source;
        highestIncomeDateEl.textContent = formatCurrency(highestIncItem.amount) + ' on ' + new Date(highestIncItem.date).toLocaleDateString();
    }

    // --- CURRENT BALANCE ---
    let totalExpAll = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
    let totalIncAll = incomes.reduce((sum, inc) => sum + parseFloat(inc.amount), 0);
    let balance = totalIncAll - totalExpAll;
    
    currentBalanceEl.classList.remove('net-positive', 'net-negative');
    balanceCardEl.classList.remove('negative-balance');
    
    if (balance >= 0) {
        currentBalanceEl.textContent = formatCurrency(balance);
        currentBalanceEl.classList.add('net-positive');
    } else {
        currentBalanceEl.textContent = '-' + formatCurrency(Math.abs(balance));
        currentBalanceEl.classList.add('net-negative');
        balanceCardEl.classList.add('negative-balance');
    }
};

// Render Lists
const createLogItem = (id, name, amount, dateStr, onDelete) => {
    const item = document.createElement('div');
    item.className = 'log-item';
    
    const infoDiv = document.createElement('div');
    infoDiv.className = 'log-info';
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'log-name';
    nameSpan.textContent = name;
    
    const dateSpan = document.createElement('span');
    dateSpan.className = 'log-date';
    dateSpan.textContent = new Date(dateStr).toLocaleDateString();
    
    infoDiv.appendChild(nameSpan);
    infoDiv.appendChild(dateSpan);
    
    const rightDiv = document.createElement('div');
    rightDiv.style.display = 'flex';
    rightDiv.style.alignItems = 'center';
    
    const amountSpan = document.createElement('span');
    amountSpan.className = 'log-amount';
    amountSpan.textContent = formatCurrency(amount);
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '&#10005;';
    deleteBtn.title = 'Delete';
    deleteBtn.onclick = () => onDelete(id);
    
    rightDiv.appendChild(amountSpan);
    rightDiv.appendChild(deleteBtn);
    
    item.appendChild(infoDiv);
    item.appendChild(rightDiv);
    
    return item;
};

const renderLists = () => {
    // Render Expenses
    expenseListContainer.innerHTML = '';
    if (expenses.length === 0) {
        expenseListContainer.innerHTML = `<div class="empty-state"><p>No expenses added yet.</p></div>`;
    } else {
        const sortedExp = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
        sortedExp.forEach(exp => {
            expenseListContainer.appendChild(createLogItem(exp.id, exp.name, exp.amount, exp.date, deleteExpense));
        });
    }

    // Render Incomes
    incomeListContainer.innerHTML = '';
    if (incomes.length === 0) {
        incomeListContainer.innerHTML = `<div class="empty-state"><p>No income added yet.</p></div>`;
    } else {
        const sortedInc = [...incomes].sort((a, b) => new Date(b.date) - new Date(a.date));
        sortedInc.forEach(inc => {
            incomeListContainer.appendChild(createLogItem(inc.id, inc.source, inc.amount, inc.date, deleteIncome));
        });
    }
};

// Calculate Net Weekly Strategy
calcNetBtn.addEventListener('click', () => {
    let wInc = 0;
    let wExp = 0;
    
    incomes.forEach(inc => {
        if (isWithinLast7Days(inc.date)) wInc += parseFloat(inc.amount);
    });
    
    expenses.forEach(exp => {
        if (isWithinLast7Days(exp.date)) wExp += parseFloat(exp.amount);
    });
    
    const net = wInc - wExp;
    
    netAmountEl.textContent = formatCurrency(Math.abs(net));
    
    // Clear previous color classes
    netAmountEl.classList.remove('net-positive', 'net-negative');
    
    if (net > 0) {
        netStatusEl.textContent = 'Great job! You have a profit this week.';
        netAmountEl.textContent = '+' + formatCurrency(net);
        netAmountEl.classList.add('net-positive');
    } else if (net < 0) {
        netStatusEl.textContent = 'Watch out! You are running a loss this week.';
        netAmountEl.textContent = '-' + formatCurrency(Math.abs(net));
        netAmountEl.classList.add('net-negative');
    } else {
        netStatusEl.textContent = 'You broke even this week.';
        netAmountEl.textContent = formatCurrency(0);
    }
    
    netResultCard.style.display = 'block';
});

// Master Update UI function
const updateUI = () => {
    updateAnalytics();
    renderLists();
};

// Initialize
updateUI();
