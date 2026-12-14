import { showToast } from './motion.js';

// ==========================================
// 1. CONSTANTS, CATEGORIES & WALLET STYLES
// ==========================================
export const STORAGE_KEY = 'saku_finance_data_v2';
export const PREFS_KEY = 'saku_finance_prefs_v2';

export const CATEGORIES = {
  expense: [
    {
      id: 'belanja',
      label: 'Belanja',
      color: '#7C3AED',
      bgLight: '#F3E8FF',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>'
    },
    {
      id: 'makan',
      label: 'Makan & Minum',
      color: '#F59E0B',
      bgLight: '#FEF3C7',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>'
    },
    {
      id: 'transport',
      label: 'Transportasi',
      color: '#2563EB',
      bgLight: '#DBEAFE',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"></path><circle cx="7" cy="17" r="2"></circle><circle cx="17" cy="17" r="2"></circle></svg>'
    },
    {
      id: 'tagihan',
      label: 'Tagihan',
      color: '#EA580C',
      bgLight: '#FFEDD5',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>'
    },
    {
      id: 'hiburan',
      label: 'Hiburan',
      color: '#10B981',
      bgLight: '#D1FAE5',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="3"></rect><circle cx="16" cy="12" r="1" fill="currentColor"></circle><line x1="7" y1="12" x2="11" y2="12"></line><line x1="9" y1="10" x2="9" y2="14"></line></svg>'
    },
    {
      id: 'kesehatan',
      label: 'Kesehatan',
      color: '#EC4899',
      bgLight: '#FCE7F3',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>'
    },
    {
      id: 'lainnya',
      label: 'Lainnya',
      color: '#64748B',
      bgLight: '#F1F5F9',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>'
    }
  ],
  income: [
    {
      id: 'gaji',
      label: 'Gaji',
      color: '#10B981',
      bgLight: '#D1FAE5',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path></svg>'
    },
    {
      id: 'bonus',
      label: 'Bonus & Komisi',
      color: '#3B82F6',
      bgLight: '#DBEAFE',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>'
    },
    {
      id: 'investasi',
      label: 'Investasi',
      color: '#8B5CF6',
      bgLight: '#EDE9FE',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>'
    },
    {
      id: 'hadiah',
      label: 'Cashback & Hadiah',
      color: '#06B6D4',
      bgLight: '#CFFAFE',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"></polyline><rect x="2" y="7" width="20" height="5"></rect><line x1="12" y1="22" x2="12" y2="7"></line></svg>'
    },
    {
      id: 'lainnya_in',
      label: 'Pemasukan Lain',
      color: '#14B8A6',
      bgLight: '#CCFBF1',
      icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>'
    }
  ],
  transfer: {
    id: 'transfer',
    label: 'Transfer Dompet',
    color: '#5B5CE6',
    bgLight: '#EEF2FF',
    icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>'
  }
};

export const WALLET_STYLES = [
  {
    color: '#10B981',
    bgLight: '#D1FAE5',
    icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>'
  },
  {
    color: '#2563EB',
    bgLight: '#DBEAFE',
    icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"></path><path d="M3 10h18"></path><path d="M5 6l7-3 7 3"></path><path d="M4 10v11"></path><path d="M20 10v11"></path><path d="M8 14v3"></path><path d="M12 14v3"></path><path d="M16 14v3"></path></svg>'
  },
  {
    color: '#7C3AED',
    bgLight: '#EDE9FE',
    icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>'
  },
  {
    color: '#F59E0B',
    bgLight: '#FEF3C7',
    icon: '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path></svg>'
  }
];

// ==========================================
// 2. STATE & STORAGE MANAGEMENT
// ==========================================
export let state = null;
export let prefs = null;

export function getIsoDateOffset(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getEmptyState(userName = 'Pengguna', walletName = 'Dompet Utama', initialBalance = 0) {
  return {
    userName: userName || 'Pengguna',
    wallets: [
      {
        id: 'w-main',
        name: walletName || 'Dompet Utama',
        balance: Number(initialBalance) || 0,
        color: '#10B981',
        styleIdx: 0
      }
    ],
    budgets: {
      belanja: 0,
      makan: 0,
      transport: 0,
      tagihan: 0,
      hiburan: 0,
      kesehatan: 0,
      lainnya: 0
    },
    goals: [],
    transactions: []
  };
}

export function getDefaultState() {
  return {
    userName: 'Catatan Saku',
    wallets: [
      { id: 'w-bca', name: 'Bank BCA', balance: 8540000, color: '#10B981', styleIdx: 0 },
      { id: 'w-gopay', name: 'GoPay & E-Wallet', balance: 1450000, color: '#2563EB', styleIdx: 1 },
      { id: 'w-tunai', name: 'Tunai & Tabungan', balance: 3250000, color: '#7C3AED', styleIdx: 2 }
    ],
    budgets: {
      belanja: 1500000,
      makan: 1200000,
      transport: 600000,
      tagihan: 800000,
      hiburan: 500000,
      kesehatan: 400000,
      lainnya: 400000
    },
    goals: [
      { id: 'g-1', name: 'Dana Darurat', target: 15000000, current: 9500000, color: '#5B5CE6' },
      { id: 'g-2', name: 'Liburan Akhir Tahun', target: 6000000, current: 2400000, color: '#10B981' }
    ],
    transactions: [
      {
        id: 'tx-1',
        type: 'expense',
        amount: 68500,
        category: 'belanja',
        walletId: 'w-gopay',
        date: getIsoDateOffset(0),
        note: 'Belanja Kebutuhan Harian'
      },
      {
        id: 'tx-2',
        type: 'income',
        amount: 125000,
        category: 'hadiah',
        walletId: 'w-gopay',
        date: getIsoDateOffset(0),
        note: 'Cashback & Refund Belanja'
      },
      {
        id: 'tx-3',
        type: 'expense',
        amount: 45000,
        category: 'makan',
        walletId: 'w-gopay',
        date: getIsoDateOffset(0),
        note: 'Kopi & Makan Siang'
      },
      {
        id: 'tx-4',
        type: 'expense',
        amount: 320000,
        category: 'belanja',
        walletId: 'w-bca',
        date: getIsoDateOffset(-1),
        note: 'Belanja Perlengkapan Rumah'
      },
      {
        id: 'tx-5',
        type: 'income',
        amount: 8500000,
        category: 'gaji',
        walletId: 'w-bca',
        date: getIsoDateOffset(-1),
        note: 'Gaji Bulanan'
      },
      {
        id: 'tx-6',
        type: 'expense',
        amount: 385000,
        category: 'tagihan',
        walletId: 'w-bca',
        date: getIsoDateOffset(-3),
        note: 'Token Listrik & Internet'
      },
      {
        id: 'tx-7',
        type: 'expense',
        amount: 140000,
        category: 'transport',
        walletId: 'w-gopay',
        date: getIsoDateOffset(-4),
        note: 'Isi BBM & Parkir'
      },
      {
        id: 'tx-8',
        type: 'expense',
        amount: 210000,
        category: 'hiburan',
        walletId: 'w-bca',
        date: getIsoDateOffset(-5),
        note: 'Nonton & Langganan Musik'
      }
    ]
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('saku_data_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.wallets) && Array.isArray(parsed.transactions)) {
        return {
          userName: parsed.userName || 'Catatan Saku',
          wallets: parsed.wallets,
          budgets: parsed.budgets || getDefaultState().budgets,
          goals: Array.isArray(parsed.goals) ? parsed.goals : [],
          transactions: parsed.transactions
        };
      }
    }
  } catch (e) {}
  const def = getDefaultState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
  } catch (e) {}
  return def;
}

export function saveState(nextState) {
  state = nextState;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY) || localStorage.getItem('saku_prefs_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const theme = ['system', 'light', 'dark', 'aurora'].includes(parsed.theme)
          ? parsed.theme
          : (parsed.darkMode ? 'dark' : 'system');
        const auroraPalette = ['cosmic', 'northern', 'sunset'].includes(parsed.auroraPalette)
          ? parsed.auroraPalette
          : 'cosmic';
        return {
          theme,
          auroraPalette,
          darkMode: theme === 'dark' || theme === 'aurora',
          hideBalances: Boolean(parsed.hideBalances),
          onboarded: Boolean(parsed.onboarded)
        };
      }
    }
  } catch (e) {}
  return { theme: 'system', auroraPalette: 'cosmic', darkMode: false, hideBalances: false, onboarded: false };
}

export function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (e) {}
}

state = loadState();
prefs = loadPrefs();

// ==========================================
// 3. FORMATTERS & HELPERS
// ==========================================
export function formatRupiah(amount, forceShow = false) {
  if (prefs.hideBalances && !forceShow) {
    return 'Rp ••••••';
  }
  const num = Math.round(Number(amount) || 0);
  const absStr = Math.abs(num).toLocaleString('id-ID');
  return (num < 0 ? '-Rp ' : 'Rp ') + absStr;
}

export function formatCompactRupiah(amount) {
  if (prefs.hideBalances) return 'Rp ••••';
  const num = Math.abs(Number(amount) || 0);
  if (num >= 1000000000) return 'Rp ' + (num / 1000000000).toFixed(1).replace('.', ',') + ' M';
  if (num >= 1000000) return 'Rp ' + (num / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (num >= 1000) return 'Rp ' + Math.round(num / 1000) + ' rb';
  return 'Rp ' + num;
}

export function formatInputDigits(val) {
  const clean = String(val || '').replace(/\D/g, '');
  if (!clean) return '';
  return Number(clean).toLocaleString('id-ID');
}

export function parseFormattedDigits(str) {
  const clean = String(str || '').replace(/\D/g, '');
  return clean ? parseInt(clean, 10) : 0;
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat Pagi,';
  if (hour >= 11 && hour < 15) return 'Selamat Siang,';
  if (hour >= 15 && hour < 19) return 'Selamat Sore,';
  return 'Selamat Malam,';
}

export function getCurrentMonthPrefix() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getCurrentMonthTransactions() {
  const prefix = getCurrentMonthPrefix();
  return state.transactions.filter(t => String(t.date || '').startsWith(prefix));
}

export function getCategoryMeta(tx) {
  if (tx.type === 'transfer') return CATEGORIES.transfer;
  const list = tx.type === 'income' ? CATEGORIES.income : CATEGORIES.expense;
  return list.find(c => c.id === tx.category) || list[list.length - 1];
}

export function getWalletById(id) {
  return state.wallets.find(w => w.id === id) || { id: '', name: 'Dompet', balance: 0, color: '#5B5CE6', styleIdx: 0 };
}

export function formatDateGroupLabel(isoDate) {
  const today = getIsoDateOffset(0);
  const yesterday = getIsoDateOffset(-1);
  if (isoDate === today) return 'Hari Ini';
  if (isoDate === yesterday) return 'Kemarin';
  const parts = String(isoDate || '').split('-');
  if (parts.length !== 3) return isoDate;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const mIdx = Math.max(0, Math.min(11, parseInt(parts[1], 10) - 1));
  return `${parseInt(parts[2], 10)} ${months[mIdx]} ${parts[0]}`;
}

// ==========================================

export function exportToCSV() {
  const headers = [
    'No',
    'Tanggal',
    'Jenis',
    'Kategori',
    'Dompet',
    'Dompet Tujuan',
    'Pemasukan (Rp)',
    'Pengeluaran (Rp)',
    'Catatan'
  ];

  const sortedTx = [...state.transactions].sort((a, b) => {
    if (a.date !== b.date) return String(b.date || '').localeCompare(String(a.date || ''));
    return String(b.id || '').localeCompare(String(a.id || ''));
  });

  const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = sortedTx.map((tx, idx) => {
    const cat = getCategoryMeta(tx).label;
    const wallet = getWalletById(tx.walletId).name;
    const toWallet = tx.type === 'transfer' && tx.toWalletId ? getWalletById(tx.toWalletId).name : '-';
    const jenis = tx.type === 'income' ? 'Pemasukan' : (tx.type === 'transfer' ? 'Transfer' : 'Pengeluaran');
    const amount = Number(tx.amount) || 0;
    const incomeVal = tx.type === 'income' ? amount : 0;
    const expenseVal = tx.type === 'expense' ? amount : 0;

    return [
      idx + 1,
      tx.date || '',
      jenis,
      escapeCell(cat),
      escapeCell(wallet),
      escapeCell(toWallet),
      incomeVal,
      expenseVal,
      escapeCell(tx.note || '')
    ].join(',');
  });

  const csvContent = '\uFEFFsep=,\r\n' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `saku-keuangan-${getIsoDateOffset(0)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('File CSV siap dibuka di Excel');
}

export function parseQuickAddParams(searchStr) {
  if (!searchStr) return null;
  const params = new URLSearchParams(searchStr);
  if (params.get('add') !== '1') return null;

  const rawType = (params.get('type') || 'expense').trim().toLowerCase();
  const type = rawType === 'income' ? 'income' : 'expense';
  const rawAmount = Number(params.get('amount'));

  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return { error: 'Nominal tautan tidak valid' };
  }

  return {
    type,
    catRaw: (params.get('cat') || '').trim(),
    amount: Math.round(rawAmount),
    note: (params.get('note') || '').trim().slice(0, 120),
    walletRaw: (params.get('wallet') || '').trim(),
    ref: (params.get('ref') || '').trim().slice(0, 80)
  };
}

export function resolveCategoryByInput(type, rawCat) {
  const list = type === 'income' ? CATEGORIES.income : CATEGORIES.expense;
  const key = String(rawCat || '').trim().toLowerCase();
  if (key) {
    const exact = list.find(c => c.id.toLowerCase() === key || c.label.toLowerCase() === key);
    if (exact) return exact;
    const partial = list.find(c => c.label.toLowerCase().includes(key) || key.includes(c.id.toLowerCase()));
    if (partial) return partial;
  }
  return list.find(c => c.id === 'lainnya') || list[0];
}

export function resolveWalletByInput(rawWallet) {
  const key = String(rawWallet || '').trim().toLowerCase();
  if (key) {
    const exact = state.wallets.find(w => w.id.toLowerCase() === key || w.name.toLowerCase() === key);
    if (exact) return exact;
    const partial = state.wallets.find(w => w.name.toLowerCase().includes(key));
    if (partial) return partial;
  }
  return state.wallets[0];
}

export function hasTransactionRef(ref) {
  if (!ref) return false;
  return state.transactions.some(t => t.ref === ref);
}
