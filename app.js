/* =======================================================
   FinMind AI — Full Application JS
   Backend-ready: all API calls centralized in `api` object.
   Replace BASE_URL and implement functions in api.js to connect.
   ======================================================= */

/* ---------- CONFIG ---------- */
const CONFIG = {
    BASE_URL: 'http://127.0.0.1:8000', // Real Backend
    TOKEN_KEY: 'finmind_token',
    USER_KEY: 'finmind_user',
};

/* ---------- API LAYER (backend-ready) ---------- */
const api = {
    headers() {
        const token = localStorage.getItem(CONFIG.TOKEN_KEY);
        return {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        };
    },

    async request(method, endpoint, body = null) {
        let realEndpoint = null;
        let realMethod = method;
        let realBody = body;

        if (endpoint === '/transactions' || endpoint.startsWith('/transactions/')) {
            realEndpoint = endpoint === '/transactions' ? '/transactions/' : endpoint;
        } else if (endpoint === '/ai/chat') {
            realEndpoint = '/coach/nudge';
            realMethod = 'GET';
            realBody = null;
        }

        if (realEndpoint) {
            try {
                const res = await fetch(CONFIG.BASE_URL + realEndpoint, {
                    method: realMethod,
                    headers: this.headers(),
                    body: realBody ? JSON.stringify(realBody) : null,
                });

                if (res.ok) {
                    const data = await res.json();
                    if (endpoint === '/transactions' && method === 'GET') {
                        return { data: data, total: data.length };
                    }
                    if (endpoint === '/ai/chat') {
                        return { message: data.nudge_message || "No nudge available." };
                    }
                    return data;
                }
                console.warn(`Backend returned ${res.status} for ${realEndpoint}, falling back to mock.`);
            } catch (err) {
                console.warn(`Backend fetch failed for ${realEndpoint}, falling back to mock:`, err);
            }
        }

        // DEMO MODE: return mock data
        const delay = (ms) => new Promise(r => setTimeout(r, ms));
        await delay(300);
        return this.mockResponse(method, endpoint, body);
    },

    mockResponse(method, endpoint, body) {
        if (endpoint === '/auth/login') {
            if (body.email && body.password.length >= 6) {
                return { token: 'demo_token_xyz', user: { id: 1, firstName: 'Alex', lastName: 'Kumar', email: body.email, plan: 'PRO', avatar: 'AK', monthlyIncome: 6800, currency: 'USD' } };
            }
            throw new Error('Invalid credentials');
        }
        if (endpoint === '/auth/register') return { token: 'demo_token_xyz', user: { id: 1, firstName: body.firstName, lastName: body.lastName, email: body.email, plan: 'FREE', avatar: body.firstName[0] + body.lastName[0] } };
        if (endpoint === '/auth/forgot-password') return { message: 'Reset link sent' };
        if (endpoint === '/auth/logout') return { success: true };
        if (endpoint === '/transactions') return { data: MOCK_DATA.transactions, total: MOCK_DATA.transactions.length };
        if (endpoint.startsWith('/transactions') && method === 'POST') { const tx = { ...body, id: Date.now(), date: body.date || new Date().toISOString().split('T')[0] }; MOCK_DATA.transactions.unshift(tx); return tx; }
        if (endpoint.startsWith('/transactions/') && method === 'DELETE') { const id = parseInt(endpoint.split('/').pop()); MOCK_DATA.transactions = MOCK_DATA.transactions.filter(t => t.id !== id); return { success: true }; }
        if (endpoint === '/goals') return { data: MOCK_DATA.goals };
        if (endpoint.startsWith('/goals') && method === 'POST') { const goal = { ...body, id: Date.now() }; MOCK_DATA.goals.push(goal); return goal; }
        if (endpoint === '/budget') return { data: MOCK_DATA.budget };
        if (endpoint === '/budget' && method === 'PUT') { MOCK_DATA.budget = body; return body; }
        if (endpoint === '/ai/chat') return { message: getAIResponse(body.message) };
        if (endpoint === '/profile' && method === 'PUT') { Object.assign(MOCK_DATA.user, body); return MOCK_DATA.user; }
        return {};
    },

    // Auth
    login: (email, password) => api.request('POST', '/auth/login', { email, password }),
    register: (data) => api.request('POST', '/auth/register', data),
    forgotPassword: (email) => api.request('POST', '/auth/forgot-password', { email }),
    logout: () => api.request('POST', '/auth/logout'),

    // Transactions
    getTransactions: () => api.request('GET', '/transactions'),
    addTransaction: (data) => api.request('POST', '/transactions', data),
    deleteTransaction: (id) => api.request('DELETE', `/transactions/${id}`),

    // Goals
    getGoals: () => api.request('GET', '/goals'),
    addGoal: (data) => api.request('POST', '/goals', data),

    // Budget
    getBudget: () => api.request('GET', '/budget'),
    updateBudget: (data) => api.request('PUT', '/budget', data),

    // AI
    chat: (message, history) => api.request('POST', '/ai/chat', { message, history }),

    // Profile
    updateProfile: (data) => api.request('PUT', '/profile', data),
};

/* ---------- MOCK DATA ---------- */
const MOCK_DATA = {
    user: { id: 1, firstName: 'Alex', lastName: 'Kumar', email: 'alex.kumar@email.com', plan: 'PRO', avatar: 'AK', monthlyIncome: 6800, currency: 'USD' },
    transactions: [
        { id: 1, description: 'Salary Deposit', category: 'Income', type: 'income', amount: 3400, date: '2026-02-15', account: 'Chase Checking' },
        { id: 2, description: 'Nobu Restaurant', category: 'Dining', type: 'expense', amount: 124, date: '2026-02-18', account: 'Amex Platinum' },
        { id: 3, description: 'Electric Bill', category: 'Utilities', type: 'expense', amount: 89, date: '2026-02-17', account: 'Chase Checking' },
        { id: 4, description: 'Spotify Premium', category: 'Subscription', type: 'expense', amount: 10.99, date: '2026-02-16', account: 'Amex Platinum' },
        { id: 5, description: 'VTSAX Dividend', category: 'Investment', type: 'income', amount: 67.40, date: '2026-02-15', account: 'Fidelity' },
        { id: 6, description: 'Whole Foods Market', category: 'Groceries', type: 'expense', amount: 156, date: '2026-02-14', account: 'Chase Checking' },
        { id: 7, description: 'Netflix', category: 'Subscription', type: 'expense', amount: 15.99, date: '2026-02-13', account: 'Amex Platinum' },
        { id: 8, description: 'Amazon Purchase', category: 'Shopping', type: 'expense', amount: 89.50, date: '2026-02-12', account: 'Amex Platinum' },
        { id: 9, description: 'Uber', category: 'Transport', type: 'expense', amount: 24, date: '2026-02-11', account: 'Chase Checking' },
        { id: 10, description: 'Freelance Income', category: 'Income', type: 'income', amount: 800, date: '2026-02-10', account: 'Chase Checking' },
        { id: 11, description: 'Rent Payment', category: 'Housing', type: 'expense', amount: 1500, date: '2026-02-01', account: 'Chase Checking' },
        { id: 12, description: 'Trader Joes', category: 'Groceries', type: 'expense', amount: 78.60, date: '2026-02-08', account: 'Chase Checking' },
        { id: 13, description: 'Gym Membership', category: 'Entertainment', type: 'expense', amount: 45, date: '2026-02-05', account: 'Amex Platinum' },
        { id: 14, description: 'Gas Station', category: 'Transport', type: 'expense', amount: 71, date: '2026-02-07', account: 'Chase Checking' },
        { id: 15, description: 'Zara Shopping', category: 'Shopping', type: 'expense', amount: 190.50, date: '2026-02-06', account: 'Amex Platinum' },
    ],
    goals: [
        { id: 1, name: 'House Down Payment', icon: '🏠', target: 50000, current: 31000, color: '#4ade80', monthly: 1000, deadline: '2027-06-01' },
        { id: 2, name: 'Emergency Fund', icon: '🛡️', target: 20000, current: 17000, color: '#60a5fa', monthly: 500, deadline: '2026-07-01' },
        { id: 3, name: 'Paris Trip', icon: '✈️', target: 5000, current: 3600, color: '#e8c97e', monthly: 300, deadline: '2026-09-01' },
        { id: 4, name: 'Investment Portfolio', icon: '📈', target: 50000, current: 19000, color: '#a78bfa', monthly: 800, deadline: '2028-01-01' },
    ],
    budget: [
        { name: 'Housing', color: '#60a5fa', limit: 1500, spent: 1500 },
        { name: 'Dining', color: '#4ade80', limit: 500, spent: 620 },
        { name: 'Entertainment', color: '#a78bfa', limit: 300, spent: 180 },
        { name: 'Transport', color: '#fb923c', limit: 200, spent: 95 },
        { name: 'Shopping', color: '#e8c97e', limit: 400, spent: 280 },
        { name: 'Groceries', color: '#34d399', limit: 350, spent: 235 },
        { name: 'Subscriptions', color: '#f87171', limit: 100, spent: 72 },
        { name: 'Utilities', color: '#38bdf8', limit: 150, spent: 89 },
    ],
};

/* ---------- AI RESPONSES ---------- */
const AI_RESPONSES = [
    "Based on your spending patterns, I recommend reducing dining out by 2 visits/week to save ~$200/month. Your grocery spending is healthy though!",
    "Your savings rate of 52.4% is phenomenal — that's 4× the US national average of 12.6%. Keep it up and you'll reach financial independence much earlier than most!",
    "Looking at your portfolio, I'd suggest rebalancing to 70% index funds, 20% bonds, and 10% alternatives. Your current Bitcoin allocation carries higher volatility risk.",
    "At your current savings pace, you'll reach your House Down Payment goal in approximately 19 months. Consider increasing your monthly contribution by $200 to shave 3 months off!",
    "Your Emergency Fund at 85% is great. Once you hit 100% ($20K), I recommend redirecting that monthly $500 toward your investment portfolio for maximum compound growth.",
    "Tax tip: You're eligible to contribute $7,000 to your Roth IRA this year. Since your income is within the limits, doing this before April 15 would save you ~$3,200 in taxes.",
    "I've analyzed your subscription spending — you have 7 active subscriptions totaling $186/month. Consider auditing which you actually use monthly; potential savings: $60-80/month.",
    "Your dining category is 24% over budget this month. Meal prepping on Sundays could reduce this by 30-40%, saving you roughly $150-180 monthly while improving nutrition.",
];

let aiResponseIdx = 0;
const getAIResponse = (msg) => {
    // In production, this calls your AI backend
    const responses = AI_RESPONSES;
    const r = responses[aiResponseIdx % responses.length];
    aiResponseIdx++;
    return r;
};

/* ---------- APP STATE ---------- */
const state = {
    currentPage: 'login',
    currentAppPage: 'dashboard',
    user: null,
    transactions: [],
    goals: [],
    budget: [],
    txSort: { field: 'date', dir: 'desc' },
    chatHistory: [],
    isLoggedIn: false,
};

/* ---------- UTILITIES ---------- */
const delay = (ms) => new Promise(r => setTimeout(r, ms));

const $ = (id) => document.getElementById(id);

const fmt = {
    currency: (n) => '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    date: (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    pct: (n) => Math.round(n) + '%',
};

const CAT_ICONS = {
    Income: { ico: '💼', bg: 'rgba(74,222,128,0.12)' },
    Housing: { ico: '🏠', bg: 'rgba(96,165,250,0.12)' },
    Dining: { ico: '🍜', bg: 'rgba(248,113,113,0.12)' },
    Groceries: { ico: '🛒', bg: 'rgba(52,211,153,0.12)' },
    Transport: { ico: '🚗', bg: 'rgba(251,146,60,0.12)' },
    Entertainment: { ico: '🎵', bg: 'rgba(167,139,250,0.12)' },
    Shopping: { ico: '🛍️', bg: 'rgba(232,201,126,0.12)' },
    Utilities: { ico: '⚡', bg: 'rgba(56,189,248,0.12)' },
    Investment: { ico: '📈', bg: 'rgba(232,201,126,0.12)' },
    Subscription: { ico: '🔔', bg: 'rgba(167,139,250,0.12)' },
    Other: { ico: '•', bg: 'rgba(255,255,255,0.08)' },
};

/* ---------- PAGE NAVIGATION ---------- */
function showPage(name) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    $('page-' + name)?.classList.add('active');
    state.currentPage = name;

    // reset wizard on entering onboarding
    if (name === 'onboarding') {
        state.onboardingStep = 1;
        updateWizardUI();
    }
}

function navigate(section) {
    document.querySelectorAll('.app-section').forEach(s => s.classList.remove('active'));
    $('app-' + section)?.classList.add('active');

    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelector(`[data-page="${section}"]`)?.classList.add('active');

    const labels = { dashboard: 'Dashboard', analytics: 'Analytics', 'ai-coach': 'AI Coach', transactions: 'Transactions', budget: 'Budget', goals: 'Goals', investments: 'Investments', settings: 'Settings' };
    $('breadcrumb-label').textContent = labels[section] || section;

    state.currentAppPage = section;

    // Close sidebar on mobile
    if (window.innerWidth <= 900) closeSidebar();

    // Lazy-render sections
    if (section === 'transactions') renderTransactions();
    if (section === 'goals') renderGoals();
    if (section === 'budget') renderBudget();
}

/* ---------- AUTH HANDLERS ---------- */
async function handleLogin(e) {
    e.preventDefault();
    const btn = $('login-btn');
    const errEl = $('login-error');
    errEl.classList.add('hidden');
    btn.disabled = true;
    btn.querySelector('.btn-text').textContent = 'Signing in…';

    try {
        const email = $('login-email').value;
        const password = $('login-password').value;
        const res = await api.login(email, password);

        localStorage.setItem(CONFIG.TOKEN_KEY, res.token);
        localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(res.user));
        state.user = res.user;
        state.isLoggedIn = true;

        // Let's assume on normal login we just go straight to the app
        initApp();
        showPage('app');
    } catch (err) {
        errEl.classList.remove('hidden');
        errEl.textContent = 'Invalid email or password. Please try again.';
        btn.disabled = false;
        btn.querySelector('.btn-text').textContent = 'Sign In';
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const btn = $('register-btn');
    const errEl = $('register-error');
    const succEl = $('register-success');
    errEl.classList.add('hidden');
    btn.disabled = true;
    btn.querySelector('.btn-text').textContent = 'Creating account…';

    try {
        const data = {
            firstName: $('reg-fname').value,
            lastName: $('reg-lname').value,
            email: $('reg-email').value,
            password: $('reg-password').value,
            monthlyIncome: parseFloat($('reg-income').value) || null,
        };
        const res = await api.register(data);
        localStorage.setItem(CONFIG.TOKEN_KEY, res.token);
        localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(res.user));
        state.user = res.user;
        state.isLoggedIn = true;

        succEl.classList.remove('hidden');
        await delay(1200);

        // Fresh accounts shouldn't have mock data
        state.transactions = [];
        state.goals = [];
        state.budget = [];

        // Go to onboarding wizard
        showPage('onboarding');
    } catch (err) {
        errEl.classList.remove('hidden');
        errEl.textContent = err.message || 'Registration failed. Please try again.';
        btn.disabled = false;
        btn.querySelector('.btn-text').textContent = 'Create Free Account';
    }
}

async function handleForgot(e) {
    e.preventDefault();
    await api.forgotPassword($('forgot-email').value);
    $('forgot-success').classList.remove('hidden');
}

async function handleLogout() {
    await api.logout();
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
    state.user = null;
    state.isLoggedIn = false;
    showPage('login');
    showToast('Signed out successfully');
}

function handleSocialLogin(provider) {
    // Hook into OAuth flow
    // window.location.href = `${CONFIG.BASE_URL}/auth/${provider}`;
    showToast(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login — connect your OAuth provider`);
}

/* ---------- ONBOARDING WIZARD ---------- */
state.onboardingStep = 1;

function updateWizardUI() {
    document.querySelectorAll('.wizard-step').forEach(el => el.classList.remove('active'));
    $(`step-${state.onboardingStep}`)?.classList.add('active');

    document.querySelectorAll('.progress-dot').forEach((el, idx) => {
        el.classList.toggle('active', idx < state.onboardingStep);
    });

    $('wizard-back').style.visibility = state.onboardingStep > 1 ? 'visible' : 'hidden';

    if (state.onboardingStep === 3) {
        $('wizard-next').textContent = 'Go to Dashboard';
    } else {
        $('wizard-next').textContent = 'Next';
    }
}

function prevWizardStep() {
    if (state.onboardingStep > 1) {
        state.onboardingStep--;
        updateWizardUI();
    }
}

function nextWizardStep() {
    if (state.onboardingStep === 1) {
        // Validate inputs if needed
        state.onboardingStep++;
        updateWizardUI();
    } else if (state.onboardingStep === 2) {
        state.onboardingStep++;
        updateWizardUI();
    } else if (state.onboardingStep === 3) {
        finishOnboarding();
    }
}

async function finishOnboarding() {
    const balInput = parseFloat($('onboard-balance').value) || 0;
    const incInput = parseFloat($('onboard-income').value) || 0;

    // Store new context locally
    state.user.monthlyIncome = incInput;
    state.user.startingBalance = balInput;
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(state.user));

    const selectedCats = Array.from(document.querySelectorAll('.cat-select-item.selected')).map(el => el.textContent.trim().split(' ')[1]);

    // Create baseline budget logic (dynamically create budget bars based on selected cats)
    if (selectedCats.length > 0) {
        const colors = ['#4ade80', '#60a5fa', '#f87171', '#e8c97e', '#a78bfa'];
        state.budget = selectedCats.map((cat, i) => ({
            id: i + 1, name: cat, limit: Math.max(500, incInput * 0.15), spent: 0, color: colors[i % colors.length]
        }));
    } else {
        state.budget = []; // explicit empty start
    }

    // Create an initial deposit transaction for the starting balance so math works out
    if (balInput > 0) {
        const initTx = { id: Date.now(), description: 'Initial Balance', amount: balInput, date: new Date().toISOString().split('T')[0], category: 'Income', type: 'income' };
        state.transactions = [initTx];
    }

    initApp();
    showPage('app');
}

/* ---------- APP INIT ---------- */
async function initApp() {
    // Set user info
    const user = state.user || MOCK_DATA.user;
    const initials = (user.firstName?.[0] || '') + (user.lastName?.[0] || '');
    $('sidebar-avatar').textContent = initials;
    $('topnav-avatar').textContent = initials;
    $('sidebar-name').textContent = `${user.firstName} ${user.lastName}`;
    $('greet-name').textContent = user.firstName;
    $('greet-date').textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    // Load data
    try {
        const [txRes, goalsRes, budgetRes] = await Promise.all([
            api.getTransactions(),
            api.getGoals(),
            api.getBudget(),
        ]);

        // Use the initial state from onboarding if data doesn't exist yet on backend
        if (state.transactions.length === 0 && txRes?.data) {
            state.transactions = txRes.data;
        }
        if (state.goals.length === 0 && goalsRes?.data) {
            state.goals = goalsRes.data;
        }
        if (state.budget.length === 0 && budgetRes?.data) {
            state.budget = budgetRes.data;
        }
    } catch (e) {
        // We no longer fall back to MOCK_DATA automatically
        console.warn("Failed to load initial data from backend", e);
    }

    renderDashboard();
    navigate('dashboard');
}

/* ---------- RENDER DASHBOARD ---------- */
function renderDashboard() {
    renderRecentTx();
    renderDashGoals();
    renderDashBudget();
}

function renderRecentTx() {
    const el = $('recent-tx-list');
    if (!el) return;
    const recent = state.transactions.slice(0, 6);
    el.innerHTML = recent.map(tx => {
        const cat = CAT_ICONS[tx.category] || CAT_ICONS.Other;
        return `
      <div class="tx-row">
        <div class="tx-ico" style="background:${cat.bg}">${cat.ico}</div>
        <div class="tx-info">
          <div class="tx-name">${tx.description}</div>
          <div class="tx-sub">${tx.category.toUpperCase()} · ${fmt.date(tx.date)}</div>
        </div>
        <div class="tx-amt ${tx.type === 'income' ? 'green' : 'red'}">
          ${tx.type === 'income' ? '+' : '-'}${fmt.currency(tx.amount)}
        </div>
      </div>
    `;
    }).join('');
}

function renderDashGoals() {
    const el = $('dash-goals-list');
    if (!el) return;
    if (!state.goals || state.goals.length === 0) {
        el.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted);">No goals set yet. Build your first savings goal!</div>';
        return;
    }
    el.innerHTML = state.goals.slice(0, 4).map(g => {
        const pct = Math.min(100, Math.round((g.current / g.target) * 100));
        return `
      <div class="goal-row">
        <div class="goal-ico" style="background:${g.color}22">${g.icon}</div>
        <div class="goal-inf">
          <div class="goal-nm">${g.name}</div>
          <div class="goal-track"><div class="goal-fill" style="width:${pct}%;background:${g.color}"></div></div>
        </div>
        <div style="text-align:right;flex-shrink:0">
          <div class="goal-pct" style="color:${g.color}">${pct}%</div>
          <div class="goal-amt">${fmt.currency(g.current)}/${fmt.currency(g.target)}</div>
        </div>
      </div>
    `;
    }).join('');
}

function renderDashBudget() {
    const el = $('dash-budget-list');
    if (!el) return;
    if (!state.budget || state.budget.length === 0) {
        el.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted);">No budgets defined. Setup a budget to track spending.</div>';
        return;
    }
    el.innerHTML = state.budget.slice(0, 5).map(b => {
        const pct = Math.min(120, Math.round((b.spent / b.limit) * 100));
        const over = b.spent > b.limit;
        return `
      <div class="budget-bar-row">
        <div class="budget-bar-header">
          <div class="budget-bar-name">
            <div class="budget-dot" style="background:${b.color}"></div>
            ${b.name}
          </div>
          <div class="budget-amts" style="${over ? 'color:var(--red)' : ''}">${fmt.currency(b.spent)} / ${fmt.currency(b.limit)}</div>
        </div>
        <div class="budget-track">
          <div class="budget-fill" style="width:${Math.min(100, pct)}%;background:${over ? 'var(--red)' : b.color}"></div>
        </div>
      </div>
    `;
    }).join('');
}

/* ---------- TRANSACTIONS ---------- */
async function renderTransactions() {
    filterTransactions();
}

function filterTransactions() {
    const search = ($('tx-search')?.value || '').toLowerCase();
    const cat = $('tx-cat-filter')?.value || '';
    const type = $('tx-type-filter')?.value || '';
    const period = parseInt($('tx-period-filter')?.value) || 0;

    const now = new Date();
    let filtered = state.transactions.filter(tx => {
        const matchSearch = tx.description.toLowerCase().includes(search) || tx.category.toLowerCase().includes(search);
        const matchCat = !cat || tx.category === cat;
        const matchType = !type || tx.type === type;
        const matchPeriod = !period || ((now - new Date(tx.date)) / 86400000) <= period;
        return matchSearch && matchCat && matchType && matchPeriod;
    });

    // Sort
    filtered.sort((a, b) => {
        let va = a[state.txSort.field], vb = b[state.txSort.field];
        if (state.txSort.field === 'amount') { va = parseFloat(va); vb = parseFloat(vb); }
        if (va < vb) return state.txSort.dir === 'asc' ? -1 : 1;
        if (va > vb) return state.txSort.dir === 'asc' ? 1 : -1;
        return 0;
    });

    $('tx-count').textContent = `${filtered.length} transaction${filtered.length !== 1 ? 's' : ''}`;

    const tbody = $('tx-tbody');
    if (!tbody) return;

    tbody.innerHTML = filtered.map(tx => {
        const cat = CAT_ICONS[tx.category] || CAT_ICONS.Other;
        return `
      <tr>
        <td><span style="font-family:'DM Mono',monospace;font-size:12px">${fmt.date(tx.date)}</span></td>
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="tx-ico" style="background:${cat.bg};width:30px;height:30px;font-size:14px;border-radius:8px">${cat.ico}</div>
            <span style="font-weight:600">${tx.description}</span>
          </div>
        </td>
        <td><span class="badge badge-${getCatBadge(tx.category)}">${tx.category}</span></td>
        <td><span style="font-size:12px;color:var(--text-muted)">${tx.account}</span></td>
        <td class="${tx.type === 'income' ? 'green' : 'red'}" style="font-family:'DM Mono',monospace;font-weight:600">
          ${tx.type === 'income' ? '+' : '-'}${fmt.currency(tx.amount)}
        </td>
        <td>
          <button onclick="deleteTransaction(${tx.id})" style="background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:16px;padding:4px 8px;border-radius:6px;transition:color 0.2s" title="Delete" onmouseover="this.style.color='var(--red)'" onmouseout="this.style.color='var(--text-muted)'">🗑</button>
        </td>
      </tr>
    `;
    }).join('');

    const total = filtered.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0);
    const footer = $('tx-footer');
    if (footer) {
        footer.innerHTML = `<span>${filtered.length} records</span><span style="font-family:'DM Mono',monospace;font-weight:600;color:${total >= 0 ? 'var(--green)' : 'var(--red)'}">Net: ${total >= 0 ? '+' : '-'}${fmt.currency(Math.abs(total))}</span>`;
    }
}

function getCatBadge(cat) {
    const map = { Income: 'green', Housing: 'blue', Dining: 'red', Groceries: 'green', Transport: 'gold', Entertainment: 'purple', Shopping: 'gold', Utilities: 'blue', Investment: 'gold', Subscription: 'purple', Other: 'blue' };
    return map[cat] || 'blue';
}

function sortTransactions(field) {
    if (state.txSort.field === field) state.txSort.dir = state.txSort.dir === 'asc' ? 'desc' : 'asc';
    else { state.txSort.field = field; state.txSort.dir = 'desc'; }
    filterTransactions();
}

async function addTransaction(e) {
    e.preventDefault();
    const data = {
        description: $('new-tx-desc').value,
        amount: parseFloat($('new-tx-amount').value),
        type: $('new-tx-type').value,
        category: $('new-tx-cat').value,
        date: $('new-tx-date').value,
        account: $('new-tx-account').value,
    };
    try {
        const tx = await api.addTransaction(data);
        state.transactions.unshift(tx);
        closeModal();
        renderDashboard();
        if (state.currentAppPage === 'transactions') renderTransactions();
        showToast('Transaction added successfully!');
    } catch (err) {
        showToast('Failed to add transaction.');
    }
}

async function deleteTransaction(id) {
    if (!confirm('Delete this transaction?')) return;
    try {
        await api.deleteTransaction(id);
        state.transactions = state.transactions.filter(t => t.id !== id);
        renderTransactions();
        renderDashboard();
        showToast('Transaction deleted.');
    } catch (err) {
        showToast('Failed to delete.');
    }
}

function exportTransactions() {
    const rows = [['Date', 'Description', 'Category', 'Type', 'Amount', 'Account']];
    state.transactions.forEach(t => rows.push([t.date, t.description, t.category, t.type, t.amount, t.account]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'finmind_transactions.csv';
    a.click();
    showToast('Transactions exported as CSV!');
}

/* ---------- GOALS ---------- */
async function renderGoals() {
    const grid = $('goals-grid');
    if (!grid) return;
    if (!state.goals || state.goals.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; padding: 40px; text-align: center; color: var(--text-muted); background: var(--card); border: 1px dashed var(--border); border-radius: var(--radius);">You have not created any savings goals yet. Let\'s set a target!</div>';
        return;
    }
    grid.innerHTML = state.goals.map(g => {
        const pct = Math.min(100, Math.round((g.current / g.target) * 100));
        const remaining = g.target - g.current;
        const months = g.monthly ? Math.ceil(remaining / g.monthly) : '—';
        return `
      <div class="goal-card">
        <div class="goal-card-head">
          <div class="goal-card-ico" style="background:${g.color}22">${g.icon}</div>
          <div class="goal-card-pct" style="color:${g.color}">${pct}%</div>
        </div>
        <div class="goal-card-name">${g.name}</div>
        <div class="goal-card-target">${fmt.currency(g.current)} saved of ${fmt.currency(g.target)}</div>
        <div class="goal-bar-big"><div class="goal-bar-big-fill" style="width:${pct}%;background:${g.color}"></div></div>
        <div class="goal-card-footer">
          <div class="goal-stat"><div class="goal-stat-val">${fmt.currency(remaining)}</div><div class="goal-stat-lab">Remaining</div></div>
          <div class="goal-stat"><div class="goal-stat-val">${fmt.currency(g.monthly || 0)}</div><div class="goal-stat-lab">Monthly</div></div>
          <div class="goal-stat"><div class="goal-stat-val">${months}</div><div class="goal-stat-lab">Months left</div></div>
        </div>
      </div>
    `;
    }).join('');
}

async function addGoal(e) {
    e.preventDefault();
    const selectedIcon = document.querySelector('.icon-opt.selected')?.textContent || '🎯';
    const data = {
        name: $('new-goal-name').value,
        icon: selectedIcon,
        target: parseFloat($('new-goal-target').value),
        current: parseFloat($('new-goal-current').value) || 0,
        monthly: parseFloat($('new-goal-monthly').value) || 0,
        deadline: $('new-goal-date').value,
        color: ['#4ade80', '#60a5fa', '#e8c97e', '#a78bfa', '#f87171', '#fb923c'][state.goals.length % 6],
    };
    try {
        const goal = await api.addGoal(data);
        state.goals.push(goal);
        closeModal();
        renderGoals();
        renderDashGoals();
        showToast('Goal created!');
    } catch (err) {
        showToast('Failed to create goal.');
    }
}

function selectGoalIcon(el) {
    document.querySelectorAll('.icon-opt').forEach(e => e.classList.remove('selected'));
    el.classList.add('selected');
}

/* ---------- BUDGET ---------- */
async function renderBudget() {
    const bars = $('budget-bars');
    if (!bars) return;
    if (!state.budget || state.budget.length === 0) {
        bars.innerHTML = '<div style="padding: 30px; text-align: center; color: var(--text-muted);">No categories tracked yet.</div>';
        return;
    }
    bars.innerHTML = state.budget.map(b => {
        const pct = Math.min(120, Math.round((b.spent / b.limit) * 100));
        const over = b.spent > b.limit;
        return `
      <div class="budget-bar-row">
        <div class="budget-bar-header">
          <div class="budget-bar-name"><div class="budget-dot" style="background:${b.color}"></div>${b.name}</div>
          <div class="budget-amts" style="${over ? 'color:var(--red)' : ''}">${fmt.currency(b.spent)} / ${fmt.currency(b.limit)} <small style="color:var(--text-muted)">(${pct}%)</small></div>
        </div>
        <div class="budget-track" style="height:8px">
          <div class="budget-fill" style="width:${Math.min(100, pct)}%;background:${over ? 'var(--red)' : b.color};height:8px"></div>
        </div>
      </div>
    `;
    }).join('');
}

function openBudgetModal() {
    const el = $('budget-edit-fields');
    el.innerHTML = state.budget.map((b, i) => `
    <div class="field-row-2" style="margin-bottom:10px">
      <div class="field-group">
        <label class="field-label"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${b.color};margin-right:6px;vertical-align:middle"></span>${b.name}</label>
        <div class="field-wrap"><span class="field-icon">$</span><input type="number" class="field-input" value="${b.limit}" id="budget-limit-${i}" data-idx="${i}"></div>
      </div>
      <div class="field-group">
        <label class="field-label">Spent</label>
        <div class="field-wrap"><span class="field-icon">$</span><input type="number" class="field-input" value="${b.spent}" id="budget-spent-${i}" data-idx="${i}"></div>
      </div>
    </div>
  `).join('');
}

async function saveBudget(e) {
    e.preventDefault();
    const updated = state.budget.map((b, i) => ({
        ...b,
        limit: parseFloat($(`budget-limit-${i}`).value) || b.limit,
        spent: parseFloat($(`budget-spent-${i}`).value) || b.spent,
    }));
    try {
        await api.updateBudget(updated);
        state.budget = updated;
        closeModal();
        renderBudget();
        renderDashBudget();
        showToast('Budget updated!');
    } catch (err) {
        showToast('Failed to save budget.');
    }
}

/* ---------- AI COACH ---------- */
let chatHistory = [];

async function sendCoachMessage() {
    const input = $('coach-input');
    const msg = input.value.trim();
    if (!msg) return;
    input.value = '';
    appendChatMsg(msg, 'user');
    chatHistory.push({ role: 'user', content: msg });

    // Typing indicator
    const typingId = 'typing-' + Date.now();
    const messagesEl = $('chat-messages');
    messagesEl.innerHTML += `<div id="${typingId}" class="chat-msg"><div class="chat-avatar ai-avatar">🤖</div><div class="chat-bubble"><em style="color:var(--text-muted)">Thinking…</em></div></div>`;
    messagesEl.scrollTop = messagesEl.scrollHeight;

    try {
        const res = await api.chat(msg, chatHistory);
        document.getElementById(typingId)?.remove();
        appendChatMsg(res.message, 'ai');
        chatHistory.push({ role: 'assistant', content: res.message });
    } catch (err) {
        document.getElementById(typingId)?.remove();
        appendChatMsg('Sorry, I encountered an error. Please try again.', 'ai');
    }
}

function appendChatMsg(text, role) {
    const el = $('chat-messages');
    const isAI = role === 'ai';
    el.innerHTML += `
    <div class="chat-msg ${isAI ? '' : 'user'}">
      <div class="chat-avatar ${isAI ? 'ai-avatar' : 'user-avatar-chat'}">${isAI ? '🤖' : (state.user?.avatar || 'U')}</div>
      <div class="chat-bubble">${text}</div>
    </div>
  `;
    el.scrollTop = el.scrollHeight;
}

function injectPrompt(text) {
    $('coach-input').value = text;
    $('coach-input').focus();
}

async function sendAIMessage() {
    const input = $('dash-ai-input');
    const msg = input.value.trim();
    if (!msg) return;
    input.value = '';
    const msgEl = $('dash-ai-msg');
    msgEl.style.opacity = '0.3';
    const res = await api.chat(msg, []);
    msgEl.innerHTML = res.message;
    msgEl.style.transition = 'opacity 0.3s';
    msgEl.style.opacity = '1';
}

/* ---------- SETTINGS ---------- */
function switchSettingsTab(el, tab) {
    document.querySelectorAll('.settings-nav-item').forEach(n => n.classList.remove('active'));
    el.classList.add('active');
    document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
    $('settings-' + tab)?.classList.add('active');
}

async function saveProfile(e) {
    e.preventDefault();
    const data = {
        firstName: $('s-fname').value,
        lastName: $('s-lname').value,
        email: $('s-email').value,
        phone: $('s-phone').value,
        monthlyIncome: parseFloat($('s-income').value),
        currency: $('s-currency').value,
    };
    try {
        await api.updateProfile(data);
        state.user = { ...state.user, ...data };
        $('sidebar-name').textContent = `${data.firstName} ${data.lastName}`;
        showToast('Profile saved!');
    } catch (err) {
        showToast('Failed to save profile.');
    }
}

async function changePassword(e) {
    e.preventDefault();
    await delay(600);
    showToast('Password updated successfully!');
}

/* ---------- MODALS ---------- */
function openModal(name) {
    $('modal-backdrop').classList.remove('hidden');
    const modal = $('modal-' + name);
    if (modal) modal.classList.remove('hidden');

    if (name === 'add-transaction') {
        $('new-tx-date').value = new Date().toISOString().split('T')[0];
    }
    if (name === 'edit-budget') {
        openBudgetModal();
    }
}

function closeModal() {
    $('modal-backdrop').classList.add('hidden');
    document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
}

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

/* ---------- SIDEBAR ---------- */
function toggleSidebar() {
    const sb = document.getElementById('sidebar');
    const ov = $('sidebar-overlay');
    sb.classList.toggle('open');
    ov.style.display = sb.classList.contains('open') ? 'block' : 'none';
}

function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    $('sidebar-overlay').style.display = 'none';
}

/* ---------- NOTIFICATIONS ---------- */
function toggleNotifications() {
    const panel = $('notif-panel');
    panel.classList.toggle('hidden');
}

function clearNotifications() {
    $('notif-panel').querySelector('.notif-list').innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px">No new notifications</div>';
    document.querySelector('.notif-badge').style.display = 'none';
}

document.addEventListener('click', (e) => {
    const panel = $('notif-panel');
    if (!panel?.contains(e.target) && !e.target.closest('.notif-btn')) {
        panel?.classList.add('hidden');
    }
});

/* ---------- SEARCH ---------- */
function handleSearch(val) {
    if (!val) return;
    if (state.currentAppPage !== 'transactions') {
        navigate('transactions');
        setTimeout(() => { $('tx-search').value = val; filterTransactions(); }, 100);
    } else {
        $('tx-search').value = val;
        filterTransactions();
    }
}

/* ---------- CHARTS ---------- */
function switchChartTab(el, period) {
    document.querySelectorAll('#chart-tabs .tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    // In production: re-fetch chart data for the selected period
    // api.request('GET', `/analytics/cashflow?period=${period}`).then(renderChart)
}

function filterAnalytics(period) {
    // In production: re-fetch analytics data
    showToast(`Analytics filtered: ${period}`);
}

/* ---------- UTILITIES UI ---------- */
function showToast(msg) {
    const toast = $('toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => toast.classList.add('hidden'), 3500);
}

function togglePassword(id, btn) {
    const input = $(id);
    if (input.type === 'password') { input.type = 'text'; btn.textContent = '🙈'; }
    else { input.type = 'password'; btn.textContent = '👁'; }
}

function checkPasswordStrength(val) {
    const fill = $('strength-fill');
    const label = $('strength-label');
    if (!fill) return;
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const cfg = [
        { w: '0%', c: '', l: '' },
        { w: '25%', c: 'var(--red)', l: 'Weak' },
        { w: '50%', c: '#fb923c', l: 'Fair' },
        { w: '75%', c: '#facc15', l: 'Good' },
        { w: '100%', c: 'var(--green)', l: 'Strong' },
    ][score];
    fill.style.width = cfg.w;
    fill.style.background = cfg.c;
    label.textContent = cfg.l;
    label.style.color = cfg.c;
}

/* ---------- AUTO-LOGIN ---------- */
window.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    const user = localStorage.getItem(CONFIG.USER_KEY);
    if (token && user) {
        state.user = JSON.parse(user);
        state.isLoggedIn = true;
        state.transactions = MOCK_DATA.transactions;
        state.goals = MOCK_DATA.goals;
        state.budget = MOCK_DATA.budget;
        initApp();
        showPage('app');
    } else {
        showPage('login');
    }
});