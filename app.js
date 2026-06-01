// State management
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzdzbteBQqbkfh8VEmxMbbxgHAb_abATkP98x11OGS9VjQLvaNf7zQgOLWjGkbbswO-LQ/exec";

let transactions = JSON.parse(localStorage.getItem('damar_transactions')) || [];
let partners = JSON.parse(localStorage.getItem('damar_partners')) || [
    { name: 'DADEN', modal: 8961157, percent: 20 },
    { name: 'BAPAK', modal: 8961157, percent: 20 },
    { name: 'MARDI', modal: 8961157, percent: 20 },
    { name: 'HAMDAN', modal: 8961157, percent: 20 },
    { name: 'RAMDANI', modal: 8961157, percent: 20 }
];
// Database Version Control (Pembaruan Paksa)
const DB_VERSION = "1.2";
let customers = JSON.parse(localStorage.getItem('damar_customers')) || [];
let currentCustomerFilter = 'all';

if (localStorage.getItem('damar_db_version') !== DB_VERSION) {
    console.log("Migrasi Database ke v1.2...");
    const template = {
        phone: "", address: "", bandwidth: "", username: "", password: "",
        techInfo: "", sn: "", routerModel: "", installDate: "", dueDate: "", monthlyFee: ""
    };

    customers = [
        { name: 'AAM', service: 'HOTSPOT', ...template },
        { name: 'ADE', service: 'PPPOE', ...template },
        { name: 'ADIT', service: 'PPPOE', ...template },
        { name: 'ANI', service: 'PPPOE', ...template },
        { name: 'ANOK', service: 'PPPOE', ...template },
        { name: 'BADOT', service: 'PPPOE', ...template },
        { name: 'DADUN', service: 'PPPOE', ...template },
        { name: 'DIKI', service: 'PPPOE', ...template },
        { name: 'HASANAH/MANOL', service: 'PPPOE', ...template },
        { name: 'HENDRA', service: 'PPPOE', ...template },
        { name: 'INTAN', service: 'PPPOE', ...template },
        { name: 'IPANG', service: 'PPPOE', ...template },
        { name: 'IRMAN', service: 'PPPOE', ...template },
        { name: 'ISMAT', service: 'PPPOE', ...template },
        { name: 'IWAN', service: 'PPPOE', ...template },
        { name: 'JALU', service: 'PPPOE', ...template },
        { name: 'NEDI', service: 'PPPOE', ...template },
        { name: 'SITI', service: 'STATIC', ...template },
        { name: 'SUNAR', service: 'PPPOE', ...template },
        { name: 'SUSI', service: 'PPPOE', ...template },
        { name: 'UBAD', service: 'PPPOE', ...template },
        { name: 'ULE', service: 'PPPOE', ...template },
        { name: 'YETI', service: 'PPPOE', ...template },
        { name: 'YUNI', service: 'PPPOE', ...template },
        { name: 'AI N', service: 'HOTSPOT', ...template },
        { name: 'EUIS', service: 'PPPOE', ...template },
        { name: 'IJAR', service: 'HOTSPOT', ...template },
        { name: 'MIA', service: 'PPPOE', ...template },
        { name: 'RATNASARI', service: 'PPPOE', ...template },
        { name: 'SAMSI', service: 'PPPOE', ...template },
        { name: 'UTAI', service: 'PPPOE', ...template },
        { name: 'AIDAH', service: 'PPPOE', ...template },
        { name: 'ALDIANSYAH', service: 'PPPOE', ...template },
        { name: 'AMAT', service: 'PPPOE', ...template },
        { name: 'AMEL', service: 'PPPOE', ...template },
        { name: 'AYEP', service: 'PPPOE', ...template },
        { name: 'AYU', service: 'PPPOE', ...template },
        { name: 'BUDI', service: 'PPPOE', ...template },
        { name: 'ERUS', service: 'PPPOE', ...template },
        { name: 'INDAH', service: 'PPPOE', ...template },
        { name: 'JAHIDIN', service: 'PPPOE', ...template },
        { name: 'MEMEN', service: 'PPPOE', ...template },
        { name: 'SANTI', service: 'PPPOE', ...template },
        { name: 'UMEL', service: 'PPPOE', ...template },
        { name: 'ZAMAL', service: 'STATIC', ...template },
        { name: 'EMPUD', service: 'PPPOE', ...template },
        { name: 'NITA/NIZAM', service: 'PPPOE', ...template },
        { name: 'SUMARNO', service: 'PPPOE', ...template },
        { name: 'SITI/RIJAN', service: 'PPPOE', ...template },
        { name: 'MINA', service: 'PPPOE', ...template },
        { name: 'EDUT', service: 'PPPOE', ...template }
    ];
    localStorage.setItem('damar_customers', JSON.stringify(customers));
    localStorage.setItem('damar_db_version', DB_VERSION);
}

function getFilteredTransactions() {
    const picker = document.getElementById('report-period-picker');
    if (!picker || !picker.value) return transactions;
    const [selYear, selMonth] = picker.value.split('-');
    return transactions.filter(t => {
        if (!t.date) return false;
        const [tYear, tMonth] = t.date.split('-');
        return tYear === selYear && tMonth === selMonth;
    });
}

window.refreshAllViews = function() {
    updateDashboard();
    renderTransactions();
    renderPartners();
    updateCustomerList();
}

// Theme management
function initTheme() {
    const savedTheme = localStorage.getItem('damar_theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    const selector = document.getElementById('theme-selector');
    if (selector) selector.value = savedTheme;
}

window.changeTheme = function(newTheme) {
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('damar_theme', newTheme);
}

// Security & Authentication Configuration
const DEFAULT_USER = "admin";
const DEFAULT_PASS = "damar123";

if (!localStorage.getItem('damar_username')) {
    localStorage.setItem('damar_username', DEFAULT_USER);
}
if (!localStorage.getItem('damar_password')) {
    localStorage.setItem('damar_password', DEFAULT_PASS);
}

function checkAuth() {
    const isSessionAuth = sessionStorage.getItem('damar_authenticated') === 'true';
    const rememberUntil = localStorage.getItem('damar_remember_until');
    const isRemembered = rememberUntil && new Date(rememberUntil) > new Date();

    if (isSessionAuth || isRemembered) {
        showDashboardContent();
        return true;
    } else {
        showLoginScreen();
        return false;
    }
}

function showDashboardContent() {
    const loginScreen = document.getElementById('login-screen');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (loginScreen) loginScreen.style.display = 'none';
    if (sidebar) sidebar.style.display = 'flex';
    if (mainContent) mainContent.style.display = 'block';
}

function showLoginScreen() {
    const loginScreen = document.getElementById('login-screen');
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');
    
    if (loginScreen) loginScreen.style.display = 'flex';
    if (sidebar) sidebar.style.display = 'none';
    if (mainContent) mainContent.style.display = 'none';
}

function initDashboard() {
    const now = new Date();
    const monthStr = (now.getMonth() + 1).toString().padStart(2, '0');
    const picker = document.getElementById('report-period-picker');
    if (picker && !picker.value) picker.value = `${now.getFullYear()}-${monthStr}`;

    updateDashboard();
    renderTransactions();
    renderPartners();
    updateCustomerList();
    populateCustomerSelect();
    syncWithSheets(); // Tarik data dari cloud saat start

    const dateInput = document.getElementById('input-date');
    if (dateInput) dateInput.valueAsDate = now;
}

function setupLoginListeners() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    const changeForm = document.getElementById('change-password-form');
    if (changeForm) {
        changeForm.addEventListener('submit', handleChangePassword);
    }
    
    const resetForm = document.getElementById('reset-password-form');
    if (resetForm) {
        resetForm.addEventListener('submit', handleResetPassword);
    }
}

function handleLogin(e) {
    e.preventDefault();
    const userIn = document.getElementById('login-username').value.trim();
    const passIn = document.getElementById('login-password').value;
    const rememberIn = document.getElementById('login-remember').checked;
    
    const savedUser = localStorage.getItem('damar_username') || DEFAULT_USER;
    const savedPass = localStorage.getItem('damar_password') || DEFAULT_PASS;
    const errorEl = document.getElementById('login-error');
    
    if (userIn === savedUser && passIn === savedPass) {
        if (errorEl) errorEl.style.display = 'none';
        
        sessionStorage.setItem('damar_authenticated', 'true');
        
        if (rememberIn) {
            const expiry = new Date();
            expiry.setDate(expiry.getDate() + 7);
            localStorage.setItem('damar_remember_until', expiry.toISOString());
        } else {
            localStorage.removeItem('damar_remember_until');
        }
        
        showDashboardContent();
        initDashboard();
        
        if (window.lucide) window.lucide.createIcons();
    } else {
        if (errorEl) {
            errorEl.innerText = "Username atau kata sandi salah!";
            errorEl.style.display = 'block';
            
            errorEl.style.animation = 'none';
            errorEl.offsetHeight; // trigger reflow
            errorEl.style.animation = 'shake 0.4s ease-in-out';
        }
    }
}

window.logout = function() {
    const modal = document.getElementById('logout-confirm-modal');
    if (modal) {
        modal.style.display = 'flex';
        if (window.lucide) window.lucide.createIcons();
    }
}

window.closeLogoutModal = function() {
    const modal = document.getElementById('logout-confirm-modal');
    if (modal) modal.style.display = 'none';
}

window.confirmLogout = function() {
    sessionStorage.removeItem('damar_authenticated');
    localStorage.removeItem('damar_remember_until');
    
    const loginForm = document.getElementById('login-form');
    if (loginForm) loginForm.reset();
    
    closeLogoutModal();
    showLoginScreen();
}

window.toggleLoginPassword = function() {
    const passInput = document.getElementById('login-password');
    const toggleIcon = document.getElementById('password-toggle-icon');
    
    if (passInput) {
        if (passInput.type === "password") {
            passInput.type = "text";
            toggleIcon.setAttribute('data-lucide', 'eye-off');
        } else {
            passInput.type = "password";
            toggleIcon.setAttribute('data-lucide', 'eye');
        }
        if (window.lucide) window.lucide.createIcons();
    }
}

window.openChangePasswordModal = function() {
    const modal = document.getElementById('change-password-modal');
    const userField = document.getElementById('change-username');
    const savedUser = localStorage.getItem('damar_username') || DEFAULT_USER;
    
    if (userField) userField.value = savedUser;
    if (modal) modal.style.display = 'flex';
    
    const currPass = document.getElementById('current-password-input');
    const newPass = document.getElementById('new-password-input');
    const errEl = document.getElementById('change-password-error');
    if (currPass) currPass.value = '';
    if (newPass) newPass.value = '';
    if (errEl) errEl.style.display = 'none';
}

window.closeChangePasswordModal = function() {
    const modal = document.getElementById('change-password-modal');
    if (modal) modal.style.display = 'none';
}

function handleChangePassword(e) {
    e.preventDefault();
    const newUsername = document.getElementById('change-username').value.trim();
    const currentPassword = document.getElementById('current-password-input').value;
    const newPassword = document.getElementById('new-password-input').value;
    
    const savedUser = localStorage.getItem('damar_username') || DEFAULT_USER;
    const savedPass = localStorage.getItem('damar_password') || DEFAULT_PASS;
    const errorEl = document.getElementById('change-password-error');
    
    if (currentPassword === savedPass) {
        if (errorEl) errorEl.style.display = 'none';
        
        localStorage.setItem('damar_username', newUsername);
        localStorage.setItem('damar_password', newPassword);
        
        alert("Nama pengguna dan kata sandi berhasil diperbarui!");
        closeChangePasswordModal();
    } else {
        if (errorEl) {
            errorEl.innerText = "Sandi saat ini salah!";
            errorEl.style.display = 'block';
            
            errorEl.style.animation = 'none';
            errorEl.offsetHeight; // trigger reflow
            errorEl.style.animation = 'shake 0.4s ease-in-out';
        }
    }
}

// Credential Recovery (Forgot Password) Flow
const MASTER_KEY = "damar999";

window.openResetModal = function(e) {
    if (e) e.preventDefault();
    const modal = document.getElementById('reset-password-modal');
    if (modal) modal.style.display = 'flex';
    
    const keyInput = document.getElementById('master-key-input');
    const errEl = document.getElementById('reset-password-error');
    if (keyInput) keyInput.value = '';
    if (errEl) errEl.style.display = 'none';
}

window.closeResetModal = function() {
    const modal = document.getElementById('reset-password-modal');
    if (modal) modal.style.display = 'none';
}

function handleResetPassword(e) {
    e.preventDefault();
    const keyInput = document.getElementById('master-key-input').value;
    const errorEl = document.getElementById('reset-password-error');
    
    if (keyInput === MASTER_KEY) {
        if (errorEl) errorEl.style.display = 'none';
        
        localStorage.setItem('damar_username', DEFAULT_USER);
        localStorage.setItem('damar_password', DEFAULT_PASS);
        
        alert("Sukses! Kredensial berhasil direset ke bawaan awal perusahaan.\nNama Pengguna: admin\nKata Sandi: damar123");
        
        const userIn = document.getElementById('login-username');
        const passIn = document.getElementById('login-password');
        if (userIn) userIn.value = DEFAULT_USER;
        if (passIn) passIn.value = DEFAULT_PASS;
        
        closeResetModal();
    } else {
        if (errorEl) {
            errorEl.innerText = "Kunci Master Reset (Master Key) salah!";
            errorEl.style.display = 'block';
            
            errorEl.style.animation = 'none';
            errorEl.offsetHeight; // trigger reflow
            errorEl.style.animation = 'shake 0.4s ease-in-out';
        }
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    setupLoginListeners();
    
    if (checkAuth()) {
        initDashboard();
    }
});

// Navigation
function switchTab(tab, element) {
    document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));

    const tabPane = document.getElementById(`${tab}-tab`);
    if (tabPane) tabPane.style.display = 'block';

    if (element) {
        element.classList.add('active');
    } else {
        const navItem = document.querySelector(`.nav-item[data-tab="${tab}"]`);
        if (navItem) navItem.classList.add('active');
    }

    if (tab === 'dashboard') updateDashboard();
    if (tab === 'customers') {
        updateCustomerList();
        const customerDetail = document.getElementById('customer-detail-container');
        const noCustomer = document.getElementById('no-customer-selected');
        if (customerDetail) customerDetail.style.display = 'none';
        if (noCustomer) noCustomer.style.display = 'flex';
    }
}

function switchSubTab(tab, element) {
    document.querySelectorAll('.sub-tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.sub-tab-pane').forEach(pane => pane.classList.remove('active'));

    if (element) {
        element.classList.add('active');
    } else {
        const tabBtn = document.querySelector(`.sub-tab-btn[data-subtab="${tab}"]`);
        if (tabBtn) tabBtn.classList.add('active');
    }
    const subtab = document.getElementById(`subtab-${tab}`);
    if (subtab) subtab.classList.add('active');
}

// Form visibility
function toggleForm() {
    const container = document.getElementById('transaction-form-container');
    const form = document.getElementById('transaction-form');
    container.style.display = container.style.display === 'none' ? 'block' : 'none';
    if (container.style.display === 'none') {
        form.reset();
        document.getElementById('transaction-edit-index').value = "-1";
        document.getElementById('transaction-form-title').innerText = "Input Transaksi Baru";
        document.getElementById('input-date').valueAsDate = new Date();
    }
}

function toggleCustomerForm() {
    const container = document.getElementById('customer-form-container');
    if (!container) return;
    container.style.display = container.style.display === 'none' ? 'block' : 'none';
}

function togglePartnerForm() {
    const container = document.getElementById('partner-form-container');
    const form = document.getElementById('partner-form');
    if (!container || !form) return;
    container.style.display = container.style.display === 'none' ? 'block' : 'none';
    if (container.style.display === 'none') {
        form.reset();
        document.getElementById('partner-edit-index').value = "-1";
        document.getElementById('partner-form-title').innerText = "Input Pemodal Baru";
    }
}

// Transaction Logic
document.getElementById('transaction-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const editIndex = document.getElementById('transaction-edit-index').value;

    const transData = {
        date: document.getElementById('input-date').value,
        description: document.getElementById('input-desc').value,
        service: document.getElementById('input-service').value,
        incomeVoucher: parseFloat(document.getElementById('input-income-voucher').value) || 0,
        incomeRumahan: parseFloat(document.getElementById('input-income-rumahan').value) || 0,
        incomeOthers: parseFloat(document.getElementById('input-income-others').value) || 0,
        expense: parseFloat(document.getElementById('input-expense').value) || 0,
        method: document.getElementById('input-method').value,
        arrears: parseFloat(document.getElementById('input-arrears').value) || 0
    };
    transData.totalIncome = transData.incomeVoucher + transData.incomeRumahan + transData.incomeOthers;

    if (editIndex === "-1") {
        // Tambah Baru
        transData.id = Date.now();
        transactions.unshift(transData);
    } else {
        // Edit Existing
        const idx = transactions.findIndex(t => t.id == editIndex);
        if (idx !== -1) {
            transData.id = parseInt(editIndex);
            transactions[idx] = transData;
        }
    }

    saveAndRefresh();
    toggleForm();
});

function autoFillCustomerData() {
    const name = document.getElementById('input-desc').value.trim().toUpperCase();
    const customer = customers.find(c => c.name.toUpperCase() === name);

    if (customer) {
        // 1. Auto-fill Service Type
        document.getElementById('input-service').value = customer.service || 'PPPOE';

        // 2. Auto-fill Amount based on Service
        const fee = parseFloat(customer.monthlyFee) || 0;

        if (customer.service === 'PPPOE' || customer.service === 'STATIC') {
            document.getElementById('input-income-rumahan').value = fee;
            document.getElementById('input-income-voucher').value = 0;
        } else if (customer.service === 'HOTSPOT') {
            document.getElementById('input-income-voucher').value = fee;
            document.getElementById('input-income-rumahan').value = 0;
        }
    }
}

window.deleteTransaction = function (id) {
    if (confirm('Hapus transaksi ini?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveAndRefresh();
    }
}

window.editTransaction = function (id) {
    const t = transactions.find(item => item.id === id);
    if (!t) return;

    document.getElementById('transaction-edit-index').value = id;
    document.getElementById('transaction-form-title').innerText = "Edit Transaksi";

    document.getElementById('input-date').value = t.date;
    document.getElementById('input-desc').value = t.description;
    document.getElementById('input-service').value = t.service;
    document.getElementById('input-income-voucher').value = t.incomeVoucher;
    document.getElementById('input-income-rumahan').value = t.incomeRumahan;
    document.getElementById('input-income-others').value = t.incomeOthers;
    document.getElementById('input-expense').value = t.expense;
    document.getElementById('input-method').value = t.method;
    document.getElementById('input-arrears').value = t.arrears;

    const container = document.getElementById('transaction-form-container');
    container.style.display = 'block';
    container.scrollIntoView({ behavior: 'smooth' });
    lucide.createIcons();
}

function saveAndRefresh() {
    localStorage.setItem('damar_transactions', JSON.stringify(transactions));
    localStorage.setItem('damar_partners', JSON.stringify(partners));
    localStorage.setItem('damar_customers', JSON.stringify(customers));
    renderTransactions();
    renderPartners();
    updateDashboard();
    populateCustomerSelect();
    saveToSheets(); // Simpan ke cloud setiap ada perubahan
}

async function syncWithSheets() {
    if (!SCRIPT_URL || SCRIPT_URL.includes("MASUKKAN_URL")) return;
    try {
        const res = await fetch(SCRIPT_URL);
        const data = await res.json();

        // Hanya sync jika data di cloud tidak kosong
        if (data && (data.transactions?.length > 0 || data.customers?.length > 0)) {
            transactions = data.transactions || [];
            partners = data.partners || partners; // Tetap gunakan default jika kosong
            customers = data.customers || [];

            // Simpan ke local agar offline tetap jalan
            localStorage.setItem('damar_transactions', JSON.stringify(transactions));
            localStorage.setItem('damar_partners', JSON.stringify(partners));
            localStorage.setItem('damar_customers', JSON.stringify(customers));

            // Refresh semua UI
            renderTransactions();
            renderPartners();
            updateDashboard();
            populateCustomerSelect();
            updateCustomerList();
        }
    } catch (e) { console.error("Sync failed", e); }
}

async function saveToSheets() {
    if (!SCRIPT_URL || SCRIPT_URL.includes("MASUKKAN_URL")) return;

    const indicator = document.getElementById('sync-status-indicator');
    if (indicator) {
        indicator.classList.add('syncing');
        indicator.querySelector('.sync-text').innerText = 'Menyinkronkan...';
    }

    try {
        await fetch(SCRIPT_URL, {
            method: "POST",
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ transactions, partners, customers })
        });

        if (indicator) {
            setTimeout(() => {
                indicator.classList.remove('syncing');
                indicator.querySelector('.sync-text').innerText = 'Cloud Terkoneksi';
            }, 1000);
        }
        return true;
    } catch (e) {
        console.error("Save failed", e);
        if (indicator) {
            indicator.querySelector('.sync-text').innerText = 'Sync Gagal';
            indicator.querySelector('.sync-dot').style.background = '#ef4444';
        }
        return false;
    }
}

window.resetAppDatabase = function () {
    if (confirm('PERINGATAN! Semua data lokal akan dihapus dan dikembalikan ke daftar 51 pelanggan default. Lanjutkan?')) {
        localStorage.clear();
        location.reload();
    }
}

window.forceSyncToCloud = async function () {
    const btn = document.getElementById('sync-cloud-btn');
    const originalText = btn.innerHTML;

    try {
        btn.innerHTML = '<i data-lucide="loader-2"></i> Menghubungkan...';
        lucide.createIcons();
        btn.disabled = true;

        await saveToSheets();

        // Karena no-cors, kita tidak bisa tahu pasti dari respon fetch, 
        // tapi kita beri instruksi ke user untuk cek Sheet.
        alert('Perintah pengiriman data telah dikirim!\n\nSilakan cek Google Sheets Anda. Jika belum muncul, pastikan:\n1. URL Web App di baris ke-2 app.js sudah benar.\n2. Anda sudah melakukan "New Deployment" di Google Apps Script.');
    } catch (e) {
        alert('Gagal menghubungi server.');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
        lucide.createIcons();
    }
}

// Rendering
function formatIDR(amount) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
}

function renderTransactions() {
    const tbody = document.getElementById('transaction-tbody');
    const searchTerm = document.getElementById('search-transactions')?.value.toLowerCase() || '';
    tbody.innerHTML = '';

    const filtered = getFilteredTransactions().filter(t =>
        t.description.toLowerCase().includes(searchTerm) ||
        t.service.toLowerCase().includes(searchTerm) ||
        t.method.toLowerCase().includes(searchTerm)
    );

    filtered.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach((t, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${transactions.length - index}</td>
            <td>${t.date}</td>
            <td>${t.description}</td>
            <td><span class="badge ${t.service === 'LAIN-LAIN' ? '' : 'badge-income'}">${t.service}</span></td>
            <td class="income">${formatIDR(t.incomeVoucher || 0)}</td>
            <td class="income">${formatIDR(t.incomeRumahan || 0)}</td>
            <td class="income">${formatIDR(t.incomeOthers || 0)}</td>
            <td class="expense">${formatIDR(t.expense)}</td>
            <td>${t.method}</td>
            <td class="actions">
                <button class="icon-btn edit" onclick="editTransaction(${t.id})" title="Edit">
                    <i data-lucide="edit"></i>
                </button>
                <button class="icon-btn delete" onclick="deleteTransaction(${t.id})" title="Hapus">
                    <i data-lucide="trash-2"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    renderPaymentSummary();
    lucide.createIcons();
}

function renderPaymentSummary() {
    const summaryContainer = document.getElementById('payment-method-summary');
    if (!summaryContainer) return;

    const methods = {};

    getFilteredTransactions().forEach(t => {
        const method = (t.method || 'CASH').toUpperCase().trim();
        const income = parseFloat(t.totalIncome) || 0;
        methods[method] = (methods[method] || 0) + income;
    });

    summaryContainer.innerHTML = '';

    Object.entries(methods).forEach(([method, total]) => {
        if (total === 0) return;
        const div = document.createElement('div');
        div.className = 'stat-card';
        div.style.padding = '1.25rem';
        div.innerHTML = `
            <div class="stat-label">Total ${method}</div>
            <div class="stat-value" style="font-size: 1.25rem; color: var(--primary);">${formatIDR(total)}</div>
        `;
        summaryContainer.appendChild(div);
    });
}

function renderPartners() {
    const tbody = document.getElementById('partners-tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    // Hitung Netto secara global untuk estimasi bagi hasil
    const fTrans = getFilteredTransactions();
    const totalBrutto = fTrans.reduce((sum, t) => sum + (t.totalIncome || 0), 0);
    const totalExpenses = fTrans.reduce((sum, t) => sum + t.expense, 0);
    const totalNetto = totalBrutto - totalExpenses;

    partners.forEach((p, index) => {
        const share = (totalNetto * p.percent) / 100;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:600;">${p.name}</td>
            <td>${formatIDR(p.modal)}</td>
            <td><span class="badge" style="background:#e0e7ff; color:#3730a3;">${p.percent}%</span></td>
            <td class="income" style="font-weight:600;">${formatIDR(share)}</td>
            <td>
                <div style="display:flex; gap: 0.5rem;">
                    <button onclick="editPartner(${index})" class="btn-icon" style="color:var(--primary)">
                        <i data-lucide="edit-3"></i>
                    </button>
                    <button onclick="deletePartner(${index})" class="btn-icon" style="color:var(--danger)">
                        <i data-lucide="user-minus"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

function updateDashboard() {
    const fTrans = getFilteredTransactions();
    const totalBrutto = fTrans.reduce((sum, t) => sum + (t.totalIncome || t.income || 0), 0);
    const totalExpenses = fTrans.reduce((sum, t) => sum + t.expense, 0);
    const totalArrears = fTrans.reduce((sum, t) => sum + (t.arrears || 0), 0);
    const totalNetto = totalBrutto - totalExpenses;

    document.getElementById('total-brutto').innerText = formatIDR(totalBrutto);
    document.getElementById('total-expenses').innerText = formatIDR(totalExpenses);
    document.getElementById('total-netto').innerText = formatIDR(totalNetto);
    document.getElementById('total-arrears').innerText = formatIDR(totalArrears);
    const avgShare = partners.length > 0 ? totalNetto / partners.length : 0;
    document.getElementById('avg-bagi-hasil').innerText = formatIDR(avgShare);

    // Customer counts (Berdasarkan database pelanggan asli, bukan transaksi)
    document.getElementById('count-pppoe').innerText = customers.filter(c => c.service === 'PPPOE').length;
    document.getElementById('count-static').innerText = customers.filter(c => c.service === 'STATIC').length;
    document.getElementById('count-hotspot').innerText = customers.filter(c => c.service === 'HOTSPOT').length;

    // Total Pelanggan Keseluruhan (jika ada elemennya)
    const totalCustEl = document.getElementById('count-total-customers');
    if (totalCustEl) totalCustEl.innerText = customers.length;

    // Partner Summary Cards
    const summaryContainer = document.getElementById('partner-summary');
    summaryContainer.innerHTML = '';

    partners.forEach(p => {
        const share = (totalNetto * p.percent) / 100;
        const div = document.createElement('div');
        div.className = 'modal-item';
        div.innerHTML = `
            <div class="modal-name">${p.name}</div>
            <div class="modal-amount">${formatIDR(share)}</div>
            <div class="modal-percent">Saham: ${p.percent}% | Modal: ${formatIDR(p.modal)}</div>
        `;
        summaryContainer.appendChild(div);
    });

    renderMonthlyRevenueChart();
    updateAccountingReport();
    updateCustomerList();
}

function getTransactionsForYear(year) {
    return transactions.filter(t => {
        if (!t.date) return false;
        const [tYear] = t.date.split('-');
        return tYear === year;
    });
}

function renderMonthlyRevenueChart() {
    const picker = document.getElementById('report-period-picker');
    const selectedYear = picker && picker.value ? picker.value.split('-')[0] : new Date().getFullYear().toString();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const netIncomeByMonth = monthNames.map((label, index) => {
        const monthKey = String(index + 1).padStart(2, '0');
        const monthlyTransactions = getTransactionsForYear(selectedYear)
            .filter(t => t.date && t.date.startsWith(`${selectedYear}-${monthKey}`));

        const revenue = monthlyTransactions.reduce((sum, t) => sum + (t.totalIncome || 0), 0);
        const expenses = monthlyTransactions.reduce((sum, t) => sum + (t.expense || 0), 0);
        return { label, amount: revenue - expenses, monthKey };
    });

    const maxValue = Math.max(...netIncomeByMonth.map(item => Math.abs(item.amount)), 1);
    const chart = document.getElementById('monthly-revenue-chart');
    if (!chart) return;
    chart.innerHTML = '';

    const plot = document.createElement('div');
    plot.className = 'monthly-revenue-plot';

    const yaxis = document.createElement('div');
    yaxis.className = 'monthly-revenue-yaxis';
    const stepCount = 4;
    for (let i = stepCount; i >= 0; i--) {
        const label = document.createElement('div');
        const value = Math.round((maxValue / stepCount) * i);
        label.innerText = formatIDR(value);
        yaxis.appendChild(label);
    }

    const area = document.createElement('div');
    area.className = 'monthly-revenue-area';

    const grid = document.createElement('div');
    grid.className = 'monthly-revenue-grid';
    for (let i = 0; i <= stepCount; i++) {
        const line = document.createElement('div');
        grid.appendChild(line);
    }

    const bars = document.createElement('div');
    bars.className = 'monthly-revenue-bars';

    netIncomeByMonth.forEach(item => {
        const itemWrapper = document.createElement('div');
        itemWrapper.className = 'monthly-revenue-bar-item';

        const barWrapper = document.createElement('div');
        barWrapper.className = 'monthly-revenue-bar';

        const fill = document.createElement('div');
        fill.className = 'monthly-revenue-bar-inner';
        fill.style.height = `${Math.round((Math.abs(item.amount) / maxValue) * 100)}%`;
        if (item.amount < 0) {
            fill.classList.add('negative');
        }

        barWrapper.appendChild(fill);
        itemWrapper.appendChild(barWrapper);

        const valueLabel = document.createElement('div');
        valueLabel.className = 'monthly-revenue-value';
        valueLabel.innerText = item.amount ? formatIDR(item.amount) : 'Rp 0';
        if (item.amount < 0) {
            valueLabel.classList.add('negative');
        }
        itemWrapper.appendChild(valueLabel);

        bars.appendChild(itemWrapper);
    });

    area.appendChild(grid);
    area.appendChild(bars);
    plot.appendChild(yaxis);
    plot.appendChild(area);
    chart.appendChild(plot);

    const labelRow = document.createElement('div');
    labelRow.className = 'monthly-revenue-labels';
    netIncomeByMonth.forEach(item => {
        const monthLabel = document.createElement('div');
        monthLabel.className = 'monthly-revenue-label';
        monthLabel.innerText = item.label;
        labelRow.appendChild(monthLabel);
    });
    chart.appendChild(labelRow);
}

function updateCustomerList() {
    const listContainer = document.getElementById('customer-names-list');
    const searchTerm = document.getElementById('search-customers')?.value.toLowerCase() || '';
    if (!listContainer) return;

    listContainer.innerHTML = '';

    const customerMap = {};
    customers.forEach(c => {
        customerMap[c.name.toUpperCase()] = { ...c, totalPaid: 0, hasPaidThisMonth: false };
    });

    const picker = document.getElementById('report-period-picker');
    const selPeriod = picker ? picker.value : ''; // 'YYYY-MM'

    transactions.forEach(t => {
        const name = t.description.trim().toUpperCase();
        if (customerMap[name]) {
            customerMap[name].totalPaid += (t.totalIncome || 0);
            if (selPeriod && t.date && t.date.startsWith(selPeriod)) {
                customerMap[name].hasPaidThisMonth = true;
            }
        }
    });

    let paidCount = 0;
    let unpaidCount = 0;

    const filtered = Object.values(customerMap).filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchTerm) || c.service.toLowerCase().includes(searchTerm);

        if (c.hasPaidThisMonth) paidCount++;
        else unpaidCount++;

        if (currentCustomerFilter === 'paid') return matchesSearch && c.hasPaidThisMonth;
        if (currentCustomerFilter === 'unpaid') return matchesSearch && !c.hasPaidThisMonth;
        return matchesSearch;
    });

    // Update Counts
    document.getElementById('stat-paid-count').innerText = paidCount;
    document.getElementById('stat-unpaid-count').innerText = unpaidCount;

    filtered.sort((a, b) => a.name.localeCompare(b.name)).forEach(c => {
        const div = document.createElement('div');
        div.className = 'name-item';
        div.id = `name-item-${c.name.replace(/\s+/g, '-')}`;
        div.onclick = () => selectCustomer(c.name);
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <h4>${c.name}</h4>
                <span class="badge ${c.hasPaidThisMonth ? 'badge-income' : 'badge-expense'}" style="font-size:0.6rem;">
                    ${c.hasPaidThisMonth ? 'Lunas' : 'Belum'}
                </span>
            </div>
            <p>${c.service} • ${c.phone || '-'}</p>
        `;
        listContainer.appendChild(div);
    });
    lucide.createIcons();
}

window.setCustomerFilter = function (filter) {
    currentCustomerFilter = filter;

    // UI Visual states for buttons
    document.getElementById('filter-all').style.border = filter === 'all' ? '2px solid var(--primary)' : '1px solid var(--border)';
    document.getElementById('filter-paid').style.border = filter === 'paid' ? '2px solid #166534' : '1px solid var(--border)';
    document.getElementById('filter-unpaid').style.border = filter === 'unpaid' ? '2px solid #991b1b' : '1px solid var(--border)';

    updateCustomerList();
}

function selectCustomer(name) {
    // UI highlight
    document.querySelectorAll('.name-item').forEach(item => item.classList.remove('active'));
    const activeItem = document.getElementById(`name-item-${name.replace(/\s+/g, '-')}`);
    if (activeItem) activeItem.classList.add('active');

    const customerMap = {};
    customers.forEach(c => customerMap[c.name.toUpperCase()] = { ...c, totalPaid: 0, hasPaidThisMonth: false });
    
    const picker = document.getElementById('report-period-picker');
    const selPeriod = picker ? picker.value : ''; // 'YYYY-MM'

    transactions.forEach(t => {
        const n = t.description.trim().toUpperCase();
        if (customerMap[n]) {
            customerMap[n].totalPaid += (t.totalIncome || 0);
            if (selPeriod && t.date && t.date.startsWith(selPeriod)) customerMap[n].hasPaidThisMonth = true;
        }
    });

    const c = customerMap[name.toUpperCase()];
    if (!c) return;

    // Show container
    document.getElementById('no-customer-selected').style.display = 'none';
    document.getElementById('customer-detail-container').style.display = 'block';

    // Populate Fields
    document.getElementById('detail-name-display').innerText = c.name;
    document.getElementById('detail-original-name').value = c.name;
    document.getElementById('detail-name').value = c.name;
    document.getElementById('detail-phone').value = c.phone || '';
    document.getElementById('detail-address').value = c.address || '';
    document.getElementById('detail-service').value = c.service || 'PPPOE';
    document.getElementById('detail-bandwidth').value = c.bandwidth || '';
    document.getElementById('detail-username').value = c.username || '';
    document.getElementById('detail-password').value = c.password || '';
    document.getElementById('detail-tech-info').value = c.techInfo || '';
    document.getElementById('detail-sn').value = c.sn || '';
    document.getElementById('detail-router-model').value = c.routerModel || '';
    document.getElementById('detail-install-date').value = c.installDate || '';
    document.getElementById('detail-due-date').value = c.dueDate || '';
    document.getElementById('detail-monthly-fee').value = c.monthlyFee || '';

    // Stats
    document.getElementById('detail-total-paid').innerText = formatIDR(c.totalPaid);
    document.getElementById('detail-month-status').innerHTML = c.hasPaidThisMonth ?
        '<span style="color:var(--success)">Lunas</span>' : '<span style="color:var(--danger)">Belum Bayar</span>';
}

function addNewCustomer() {
    document.querySelectorAll('.name-item').forEach(item => item.classList.remove('active'));
    document.getElementById('no-customer-selected').style.display = 'none';
    document.getElementById('customer-detail-container').style.display = 'block';

    document.getElementById('customer-detail-form').reset();
    document.getElementById('detail-original-name').value = '';
    document.getElementById('detail-name-display').innerText = 'Pelanggan Baru';
    document.getElementById('detail-name').focus();

    // Stats reset
    document.getElementById('detail-total-paid').innerText = 'Rp 0';
    document.getElementById('detail-month-status').innerText = '-';
}

function saveCustomerDetail() {
    const originalName = document.getElementById('detail-original-name').value;
    const name = document.getElementById('detail-name').value.trim().toUpperCase();

    if (!name) return alert('Nama harus diisi!');

    const updatedData = {
        name,
        phone: document.getElementById('detail-phone').value,
        address: document.getElementById('detail-address').value,
        service: document.getElementById('detail-service').value,
        bandwidth: document.getElementById('detail-bandwidth').value,
        username: document.getElementById('detail-username').value,
        password: document.getElementById('detail-password').value,
        techInfo: document.getElementById('detail-tech-info').value,
        sn: document.getElementById('detail-sn').value,
        routerModel: document.getElementById('detail-router-model').value,
        installDate: document.getElementById('detail-install-date').value,
        dueDate: document.getElementById('detail-due-date').value,
        monthlyFee: document.getElementById('detail-monthly-fee').value
    };

    const index = customers.findIndex(c => c.name === originalName);
    if (index > -1) {
        customers[index] = updatedData;
    } else {
        customers.push(updatedData);
    }

    saveAndRefresh();
    updateCustomerList();
    selectCustomer(name);
    alert('Data pelanggan berhasil disimpan!');
}

function confirmDeleteSelected() {
    const name = document.getElementById('detail-original-name').value;
    if (!name) return;

    if (confirm(`Hapus pelanggan ${name} secara permanen?`)) {
        customers = customers.filter(c => c.name !== name);
        saveAndRefresh();
        updateCustomerList();
        document.getElementById('customer-detail-container').style.display = 'none';
        document.getElementById('no-customer-selected').style.display = 'flex';
    }
}





function populateCustomerSelect() {
    const datalist = document.getElementById('customer-list-datalist');
    if (!datalist) return;
    datalist.innerHTML = '';
    customers.forEach(c => {
        const option = document.createElement('option');
        option.value = c.name;
        datalist.appendChild(option);
    });
}

function updateAccountingReport() {
    const fTrans = getFilteredTransactions();
    const revRumahan = fTrans.reduce((sum, t) => sum + (t.incomeRumahan || 0), 0);
    const revVoucher = fTrans.reduce((sum, t) => sum + (t.incomeVoucher || 0), 0);
    const revOthers = fTrans.reduce((sum, t) => sum + (t.incomeOthers || 0), 0);
    const totalRev = revRumahan + revVoucher + revOthers;

    document.getElementById('acc-rev-rumahan').innerText = formatIDR(revRumahan);
    document.getElementById('acc-rev-voucher').innerText = formatIDR(revVoucher);
    document.getElementById('acc-rev-others').innerText = formatIDR(revOthers);
    document.getElementById('acc-total-revenue').innerText = formatIDR(totalRev);

    const expenseList = document.getElementById('acc-expense-list');
    expenseList.innerHTML = '';

    // Group expenses by description for a cleaner report
    const groupedExpenses = {};
    fTrans.forEach(t => {
        if (t.expense > 0) {
            groupedExpenses[t.description] = (groupedExpenses[t.description] || 0) + t.expense;
        }
    });

    let totalExp = 0;
    for (const [desc, amount] of Object.entries(groupedExpenses)) {
        const div = document.createElement('div');
        div.className = 'acc-row';
        div.innerHTML = `<span>${desc}</span><span>${formatIDR(amount)}</span>`;
        expenseList.appendChild(div);
        totalExp += amount;
    }

    const netIncome = totalRev - totalExp;
    document.getElementById('acc-total-expense').innerText = formatIDR(totalExp);
    document.getElementById('acc-net-income').innerText = formatIDR(netIncome);

    const picker = document.getElementById('report-period-picker');
    let reportText = '';
    if (picker && picker.value) {
        const [y, m] = picker.value.split('-');
        const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        reportText = `PERIODE ${months[parseInt(m) - 1].toUpperCase()} ${y}`;
    }
    document.getElementById('report-period-text').innerText = reportText;

    // Distribution Table
    const distTbody = document.getElementById('acc-distribution-tbody');
    distTbody.innerHTML = '';
    partners.forEach(p => {
        const tr = document.createElement('tr');
        const share = (netIncome * p.percent) / 100;
        tr.innerHTML = `
            <td>${p.name}</td>
            <td>${p.percent}%</td>
            <td class="income">${formatIDR(share)}</td>
        `;
        distTbody.appendChild(tr);
    });
}

// Partner Form Logic
// Global Partner Functions
window.editPartner = function (index) {
    const p = partners[index];
    if (!p) return;

    document.getElementById('partner-edit-index').value = index;
    document.getElementById('partner-name').value = p.name;
    document.getElementById('partner-modal').value = p.modal;
    document.getElementById('partner-percent').value = p.percent;
    document.getElementById('partner-form-title').innerText = "Edit Pemodal: " + p.name;

    const container = document.getElementById('partner-form-container');
    if (container.style.display === 'none') togglePartnerForm();

    container.scrollIntoView({ behavior: 'smooth' });
}

window.deletePartner = function (index) {
    if (confirm(`Hapus pemodal ${partners[index].name}?`)) {
        partners.splice(index, 1);
        saveAndRefresh();
    }
}

document.getElementById('partner-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const index = parseInt(document.getElementById('partner-edit-index').value);
    const name = document.getElementById('partner-name').value.trim().toUpperCase();
    const modal = parseFloat(document.getElementById('partner-modal').value) || 0;
    const percent = parseFloat(document.getElementById('partner-percent').value) || 0;

    // Validate total percentage
    const otherPartnersPercent = partners.reduce((sum, p, i) => i === index ? sum : sum + p.percent, 0);
    if (otherPartnersPercent + percent > 100) {
        return alert(`Gagal! Total persentase (${otherPartnersPercent + percent}%) melebihi 100%.`);
    }

    const partnerData = { name, modal, percent };

    if (index > -1) {
        partners[index] = partnerData;
    } else {
        partners.push(partnerData);
    }

    saveAndRefresh();
    togglePartnerForm();
});

// Data reset functionality removed as per user request (no mass delete)


