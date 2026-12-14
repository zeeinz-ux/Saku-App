import {
  CATEGORIES,
  WALLET_STYLES,
  state,
  prefs,
  getIsoDateOffset,
  getEmptyState,
  getDefaultState,
  saveState,
  savePrefs,
  formatRupiah,
  formatCompactRupiah,
  formatInputDigits,
  parseFormattedDigits,
  escapeHtml,
  getTimeGreeting,
  getCurrentMonthTransactions,
  getCategoryMeta,
  getWalletById,
  formatDateGroupLabel,
  exportToCSV,
  parseQuickAddParams,
  resolveCategoryByInput,
  resolveWalletByInput,
  hasTransactionRef
} from './storage.js';
import {
  runSpring,
  bindTactilePress,
  showToast,
  showModal,
  closeModal,
  setupSheetSwipeDismiss
} from './motion.js';

let deferredInstallPrompt = null;

const nowDate = new Date();

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];
const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'
];

const ui = {
  activeTab: 'beranda',
  selectedWalletId: null,
  txFilterType: 'all',
  txSearchQuery: '',
  showTxSearch: false,
  overviewType: 'expense',
  overviewChartView: 'donut',
  activeDonutIdx: null,
  periodMode: 'month',
  periodYear: nowDate.getFullYear(),
  periodMonth: nowDate.getMonth() + 1,
  txPeriodMode: 'all',
  txPeriodYear: nowDate.getFullYear(),
  txPeriodMonth: nowDate.getMonth() + 1
};

// 6. THEME, PRIVACY & NAVIGATION
// ==========================================
function resolveEffectiveTheme() {
  const pref = prefs.theme || 'system';
  if (pref === 'system') {
    const sysDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return sysDark ? 'dark' : 'light';
  }
  return pref;
}

function applyTheme() {
  const htmlEl = document.documentElement;
  const metaTheme = document.getElementById('meta-theme-color');
  const effective = resolveEffectiveTheme();
  const palette = prefs.auroraPalette || 'cosmic';
  prefs.auroraPalette = palette;
  prefs.darkMode = effective !== 'light';

  htmlEl.classList.toggle('dark', effective !== 'light');
  htmlEl.classList.toggle('aurora', effective === 'aurora');
  htmlEl.dataset.aurora = palette;

  if (metaTheme) {
    const color = effective === 'aurora' ? '#080910' : (effective === 'dark' ? '#0E0F14' : '#F4F5FA');
    metaTheme.setAttribute('content', color);
  }
}

function setTheme(themeName, fromSettings = false) {
  if (!['system', 'light', 'dark', 'aurora'].includes(themeName)) return;
  prefs.theme = themeName;
  savePrefs();
  applyTheme();
  render();
  if (fromSettings) openSettingsModal();
  const labels = {
    system: 'Tema mengikuti sistem HP',
    light: 'Tema Terang aktif',
    dark: 'Tema Gelap aktif',
    aurora: 'Tema Aurora Glass aktif'
  };
  showToast(labels[themeName]);
}

function setAuroraPalette(palette) {
  if (!['cosmic', 'northern', 'sunset'].includes(palette)) return;
  prefs.auroraPalette = palette;
  if (prefs.theme !== 'aurora') {
    prefs.theme = 'aurora';
    prefs.darkMode = true;
  }
  savePrefs();
  applyTheme();
  render();
  openSettingsModal();
  const names = {
    cosmic: 'Aurora Cosmic aktif',
    northern: 'Aurora Northern aktif',
    sunset: 'Aurora Sunset aktif'
  };
  showToast(names[palette]);
}

function openSettingsModal() {
  const currentTheme = resolveEffectiveTheme();
  const currentPalette = prefs.auroraPalette || 'cosmic';
  const palettes = [
    { id: 'cosmic', label: 'Cosmic', grad: 'linear-gradient(135deg, #5B5CE6 0%, #8B5CF6 45%, #38BDF8 75%, #EC4899 100%)' },
    { id: 'northern', label: 'Northern', grad: 'linear-gradient(135deg, #10B981 0%, #22D3EE 50%, #6366F1 100%)' },
    { id: 'sunset', label: 'Sunset', grad: 'linear-gradient(135deg, #7C3AED 0%, #F43F5E 55%, #F59E0B 100%)' }
  ];

  showModal(`
    <div class="space-y-4">
      <div class="modal-sticky-header sticky top-0 z-10 -mx-5 px-5 pt-1 pb-2.5 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <svg aria-hidden="true" class="w-[18px] h-[18px] text-[#5B5CE6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
          <h2 class="text-[1.125rem] font-bold">Pengaturan</h2>
        </div>
        <button type="button" onclick="closeModal()" aria-label="Tutup pengaturan" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Profile Name -->
      <div class="saku-card px-4 py-3.5 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <p class="text-[0.75rem] font-medium text-[#7A7D8F] dark:text-[#9296AA]">Nama Panggilan</p>
          <p class="text-[0.9375rem] font-bold truncate">${escapeHtml(state.userName || 'Catatan Saku')}</p>
        </div>
        <button type="button" onclick="openEditNameModal()" class="motion-tap px-3.5 py-2 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-[0.75rem] font-bold shrink-0">
          Ubah
        </button>
      </div>

      <!-- Theme Mode -->
      <div class="space-y-2">
        <p class="text-[0.75rem] font-bold text-[#7A7D8F] dark:text-[#9296AA] px-0.5">Tampilan Tema</p>
        <div class="pill-seg-wrap grid-cols-4">
          <button type="button" onclick="setTheme('system', true)" class="pill-seg-btn ${currentTheme === 'system' ? 'active' : ''}">Sistem</button>
          <button type="button" onclick="setTheme('light', true)" class="pill-seg-btn ${currentTheme === 'light' ? 'active' : ''}">Terang</button>
          <button type="button" onclick="setTheme('dark', true)" class="pill-seg-btn ${currentTheme === 'dark' ? 'active' : ''}">Gelap</button>
          <button type="button" onclick="setTheme('aurora', true)" class="pill-seg-btn ${currentTheme === 'aurora' ? 'active' : ''}">Aurora</button>
        </div>
      </div>

      <!-- Aurora Multi-Color Palette -->
      <div class="space-y-2">
        <p class="text-[0.75rem] font-bold text-[#7A7D8F] dark:text-[#9296AA] px-0.5">Warna Aurora</p>
        <div class="grid grid-cols-3 gap-2">
          ${palettes.map(p => {
            const active = currentPalette === p.id && currentTheme === 'aurora';
            return `
              <button type="button" onclick="setAuroraPalette('${p.id}')" class="motion-tap saku-card p-2.5 flex flex-col items-center gap-2 transition ${active ? 'ring-2 ring-[#5B5CE6]' : ''}">
                <span class="w-full h-7 rounded-xl" style="background: ${p.grad};"></span>
                <span class="text-[0.75rem] font-semibold">${p.label}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Privacy & Actions -->
      <div class="saku-card overflow-hidden">
        <button type="button" onclick="toggleHideBalances(); openSettingsModal();" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left hairline-b">
          <div>
            <p class="text-[0.875rem] font-bold">Samarkan Nominal Saldo</p>
            <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Sembunyikan angka Rp di layar utama</p>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[0.6875rem] font-bold ${prefs.hideBalances ? 'bg-[#5B5CE6] text-white' : 'bg-black/[0.06] dark:bg-white/[0.08] text-[#7A7D8F]'}">
            ${prefs.hideBalances ? 'Aktif' : 'Nonaktif'}
          </span>
        </button>
        <button type="button" onclick="exportToCSV()" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left hairline-b">
          <div>
            <p class="text-[0.875rem] font-bold text-[#5B5CE6]">Unduh Laporan CSV</p>
            <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Ekspor transaksi rapi untuk Excel</p>
          </div>
        </button>
        <button type="button" onclick="openInstallGuideModal()" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left hairline-b">
          <div>
            <p class="text-[0.875rem] font-bold">Pasang Aplikasi di HP</p>
            <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Instal PWA ke layar utama</p>
          </div>
        </button>
        <button type="button" onclick="openStartFreshModal()" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left hairline-b">
          <div>
            <p class="text-[0.875rem] font-bold">Mulai Baru dari Nol</p>
            <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Kosongkan catatan ke saldo Rp 0</p>
          </div>
        </button>
        <button type="button" onclick="openResetConfirmModal()" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left">
          <div>
            <p class="text-[0.875rem] font-bold text-[#EF4444]">Reset ke Data Contoh</p>
            <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Isi ulang dengan data simulasi awal</p>
          </div>
        </button>
      </div>
    </div>
  `);
}

function toggleTheme() {
  const order = ['light', 'dark', 'aurora'];
  const current = resolveEffectiveTheme();
  const next = order[(order.indexOf(current) + 1) % order.length];
  setTheme(next);
}

function toggleHideBalances() {
  prefs.hideBalances = !prefs.hideBalances;
  savePrefs();
  render();
  showToast(prefs.hideBalances ? 'Saldo disamarkan' : 'Saldo ditampilkan');
}

function switchTab(tabName) {
  ui.activeTab = tabName;
  ui.activeDonutIdx = null;
  const tabs = ['beranda', 'transaksi', 'anggaran', 'dompet'];
  tabs.forEach(t => {
    const btn = document.getElementById(`nav-${t}`);
    if (!btn) return;
    const label = btn.querySelector('span');
    if (t === tabName) {
      btn.className = 'motion-tap min-h-[44px] flex flex-col items-center justify-center gap-1 py-1 text-[#5B5CE6] transition-colors';
      btn.setAttribute('aria-current', 'page');
      if (label) label.className = 'text-[0.6875rem] font-semibold';
    } else {
      btn.className = 'motion-tap min-h-[44px] flex flex-col items-center justify-center gap-1 py-1 text-[#7A7D8F] dark:text-[#9296AA] transition-colors';
      btn.removeAttribute('aria-current');
      if (label) label.className = 'text-[0.6875rem] font-medium';
    }
  });

  const scrollEl = document.getElementById('main-scroll');
  const headerEl = document.getElementById('app-header');
  if (scrollEl) scrollEl.scrollTop = 0;
  if (headerEl) headerEl.classList.remove('scrolled');

  render();
  if (scrollEl) {
    runSpring(scrollEl, { opacity: [0.65, 1], transform: ['translateY(8px)', 'translateY(0px)'] }, { stiffness: 420, damping: 32, mass: 0.8 });
  }
}

// ==========================================
// 7. HEADER & VIEW RENDERERS
// ==========================================
function render() {
  renderHeader();
  const main = document.getElementById('main-scroll');
  if (!main) return;

  if (ui.activeTab === 'beranda') {
    main.innerHTML = renderBeranda();
  } else if (ui.activeTab === 'transaksi') {
    main.innerHTML = renderTransaksi();
  } else if (ui.activeTab === 'anggaran') {
    main.innerHTML = renderAnggaran();
  } else if (ui.activeTab === 'dompet') {
    main.innerHTML = renderDompet();
  }

  bindTactilePress(document);
}

function renderHeader() {
  const header = document.getElementById('app-header');
  if (!header) return;

  const currentTheme = resolveEffectiveTheme();
  const themeIcon = currentTheme === 'aurora'
    ? '<svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"></path><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z"></path></svg>'
    : (currentTheme === 'dark'
      ? '<svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
      : '<svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>');

  if (ui.activeTab === 'beranda') {
    header.innerHTML = `
      <div class="flex items-center justify-between gap-3">
        <button onclick="openSettingsModal()" aria-label="Buka pengaturan" class="motion-tap w-9 h-9 rounded-full bg-white/85 dark:bg-white/[0.08] backdrop-blur-md border border-black/[0.06] dark:border-white/[0.10] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA] shrink-0">
          <svg aria-hidden="true" class="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>
        <div class="flex flex-col items-center justify-center min-w-0 text-center">
          <span class="text-[0.6875rem] font-medium text-[#7A7D8F] dark:text-[#9296AA] leading-tight">${getTimeGreeting()}</span>
          <span class="text-[0.9375rem] font-bold tracking-tight text-[#181926] dark:text-[#F4F5FA] leading-tight truncate max-w-[180px]">
            ${escapeHtml(state.userName || 'Catatan Saku')}
          </span>
        </div>
        <button onclick="toggleTheme()" aria-label="Ganti tema" class="motion-tap w-9 h-9 rounded-full bg-white/85 dark:bg-white/[0.08] backdrop-blur-md border border-black/[0.06] dark:border-white/[0.10] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA] shrink-0">
          ${themeIcon}
        </button>
      </div>
    `;
  } else if (ui.activeTab === 'transaksi') {
    header.innerHTML = `
      <div class="flex items-center justify-between">
        <button onclick="switchTab('beranda')" aria-label="Kembali ke Beranda" class="motion-tap w-10 h-10 rounded-full bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA]">
          <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 class="text-[1.0625rem] font-bold tracking-tight text-[#181926] dark:text-[#F4F5FA]">Transaksi</h1>
        <button onclick="toggleTxSearch()" aria-label="Cari transaksi" class="motion-tap w-10 h-10 rounded-full ${ui.showTxSearch ? 'bg-[#5B5CE6] text-white' : 'bg-white dark:bg-[#181A22] text-[#181926] dark:text-[#F4F5FA]'} border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center">
          <svg class="w-[17px] h-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </button>
      </div>
    `;
  } else if (ui.activeTab === 'anggaran') {
    header.innerHTML = `
      <div class="flex items-center justify-between">
        <button onclick="switchTab('beranda')" aria-label="Kembali ke Beranda" class="motion-tap w-10 h-10 rounded-full bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA]">
          <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 class="text-[1.0625rem] font-bold tracking-tight text-[#181926] dark:text-[#F4F5FA]">Anggaran</h1>
        <button onclick="openBudgetGuideModal()" aria-label="Atur semua anggaran" class="motion-tap w-10 h-10 rounded-full bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA]">
          <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="12" cy="5" r="1"></circle>
            <circle cx="12" cy="19" r="1"></circle>
          </svg>
        </button>
      </div>
    `;
  } else if (ui.activeTab === 'dompet') {
    header.innerHTML = `
      <div class="flex items-center justify-between">
        <button onclick="switchTab('beranda')" aria-label="Kembali ke Beranda" class="motion-tap w-10 h-10 rounded-full bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA]">
          <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 class="text-[1.0625rem] font-bold tracking-tight text-[#181926] dark:text-[#F4F5FA]">Dompet & Profil</h1>
        <button onclick="toggleTheme()" aria-label="Ganti tema" class="motion-tap w-10 h-10 rounded-full bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA]">
          ${themeIcon}
        </button>
      </div>
    `;
  }
}

// ==========================================
// 8. TAB 1: BERANDA (SCREEN 1 REFERENCE)
// ==========================================
function getPeriodConfig(scope) {
  if (scope === 'tx') {
    return {
      mode: ui.txPeriodMode,
      year: ui.txPeriodYear,
      month: ui.txPeriodMonth
    };
  }
  return {
    mode: ui.periodMode,
    year: ui.periodYear,
    month: ui.periodMonth
  };
}

function getPeriodTransactions(scope = 'overview') {
  const cfg = getPeriodConfig(scope);
  if (cfg.mode === 'all') return [...state.transactions];
  if (cfg.mode === 'year') {
    const prefix = `${cfg.year}-`;
    return state.transactions.filter(t => String(t.date || '').startsWith(prefix));
  }
  const mm = String(cfg.month).padStart(2, '0');
  const prefix = `${cfg.year}-${mm}`;
  return state.transactions.filter(t => String(t.date || '').startsWith(prefix));
}

function formatPeriodLabel(scope = 'overview', short = false) {
  const cfg = getPeriodConfig(scope);
  if (cfg.mode === 'all') return short ? 'Semua' : 'Semua Waktu';
  if (cfg.mode === 'year') return `Tahun ${cfg.year}`;
  const mName = short ? MONTH_SHORT_ID[cfg.month - 1] : MONTH_NAMES_ID[cfg.month - 1];
  return `${mName} ${cfg.year}`;
}

function buildSmoothCurvePath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function renderTrendChartHtml(periodTx, targetType) {
  const cfg = getPeriodConfig('overview');
  const isIncome = targetType === 'income';
  const strokeColor = isIncome ? '#10B981' : '#5B5CE6';
  const gradId = isIncome ? 'sakuTrendGradIn' : 'sakuTrendGradOut';
  const filtered = periodTx.filter(t => t.type === targetType);

  let buckets = [];
  if (cfg.mode === 'month') {
    const daysInMonth = new Date(cfg.year, cfg.month, 0).getDate();
    const dailyTotals = Array(daysInMonth).fill(0);
    filtered.forEach(t => {
      const day = parseInt(String(t.date || '').slice(8, 10), 10);
      if (day >= 1 && day <= daysInMonth) {
        dailyTotals[day - 1] += Number(t.amount) || 0;
      }
    });
    buckets = dailyTotals.map((val, idx) => ({
      label: `${idx + 1} ${MONTH_SHORT_ID[cfg.month - 1]}`,
      shortLabel: idx === 0 || idx === Math.floor(daysInMonth / 2) || idx === daysInMonth - 1 ? String(idx + 1) : '',
      val
    }));
  } else if (cfg.mode === 'year') {
    const monthlyTotals = Array(12).fill(0);
    filtered.forEach(t => {
      const m = parseInt(String(t.date || '').slice(5, 7), 10);
      if (m >= 1 && m <= 12) {
        monthlyTotals[m - 1] += Number(t.amount) || 0;
      }
    });
    buckets = monthlyTotals.map((val, idx) => ({
      label: `${MONTH_NAMES_ID[idx]} ${cfg.year}`,
      shortLabel: idx % 2 === 0 ? MONTH_SHORT_ID[idx] : '',
      val
    }));
  } else {
    // Mode Semua Waktu: 6 bulan terakhir atau rentang bulan transaksi yang ada
    const mapByMonth = new Map();
    filtered.forEach(t => {
      const ym = String(t.date || '').slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(ym)) {
        mapByMonth.set(ym, (mapByMonth.get(ym) || 0) + (Number(t.amount) || 0));
      }
    });
    const sortedKeys = [...mapByMonth.keys()].sort().slice(-12);
    if (sortedKeys.length === 0) {
      buckets = MONTH_SHORT_ID.slice(0, 6).map(m => ({ label: m, shortLabel: m, val: 0 }));
    } else {
      buckets = sortedKeys.map(ym => {
        const y = ym.slice(0, 4);
        const mIdx = Math.max(0, Math.min(11, parseInt(ym.slice(5, 7), 10) - 1));
        return {
          label: `${MONTH_SHORT_ID[mIdx]} ${y}`,
          shortLabel: MONTH_SHORT_ID[mIdx],
          val: mapByMonth.get(ym) || 0
        };
      });
    }
  }

  const total = buckets.reduce((s, b) => s + b.val, 0);
  const nonZeroCount = buckets.filter(b => b.val > 0).length;
  const avg = buckets.length > 0 ? Math.round(total / buckets.length) : 0;
  let peak = buckets[0] || { label: '-', val: 0 };
  buckets.forEach(b => {
    if (b.val > peak.val) peak = b;
  });

  if (nonZeroCount === 0) {
    return `
      <div class="py-6 text-center space-y-1">
        <p class="text-[0.8125rem] font-semibold text-[#181926] dark:text-[#F4F5FA]">Belum Ada Data Kurva</p>
        <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Belum ada catatan ${isIncome ? 'pemasukan' : 'pengeluaran'} pada periode ${escapeHtml(formatPeriodLabel('overview'))}.</p>
      </div>
    `;
  }

  const W = 300;
  const H = 112;
  const padX = 10;
  const padTop = 14;
  const padBottom = 14;
  const usableW = W - padX * 2;
  const usableH = H - padTop - padBottom;
  const maxVal = Math.max(...buckets.map(b => b.val), 1);

  const points = buckets.map((b, i) => {
    const x = buckets.length === 1 ? W / 2 : padX + (i / (buckets.length - 1)) * usableW;
    const y = padTop + usableH - (b.val / maxVal) * usableH;
    return { x, y, ...b };
  });

  const linePath = buildSmoothCurvePath(points);
  const firstPt = points[0];
  const lastPt = points[points.length - 1];
  const areaPath = `${linePath} L ${lastPt.x.toFixed(1)} ${(H - padBottom).toFixed(1)} L ${firstPt.x.toFixed(1)} ${(H - padBottom).toFixed(1)} Z`;

  const peakPt = points.reduce((best, p) => (p.val > best.val ? p : best), points[0]);
  const xLabelsHtml = points
    .filter(p => p.shortLabel)
    .map(p => {
      const leftPct = Math.max(4, Math.min(96, (p.x / W) * 100));
      return `<span class="absolute -translate-x-1/2 text-[0.625rem] font-medium text-[#7A7D8F] dark:text-[#9296AA] tabular-nums" style="left: ${leftPct.toFixed(1)}%;">${escapeHtml(p.shortLabel)}</span>`;
    })
    .join('');

  return `
    <div class="space-y-3">
      <div class="relative w-full">
        <svg viewBox="0 0 ${W} ${H}" class="w-full h-[116px] overflow-visible" preserveAspectRatio="none">
          <defs>
            <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.34"></stop>
              <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.0"></stop>
            </linearGradient>
          </defs>
          <line x1="${padX}" y1="${padTop}" x2="${W - padX}" y2="${padTop}" stroke="currentColor" class="text-black/[0.06] dark:text-white/[0.08]" stroke-dasharray="3 3" stroke-width="1"></line>
          <line x1="${padX}" y1="${(padTop + usableH / 2).toFixed(1)}" x2="${W - padX}" y2="${(padTop + usableH / 2).toFixed(1)}" stroke="currentColor" class="text-black/[0.06] dark:text-white/[0.08]" stroke-dasharray="3 3" stroke-width="1"></line>
          <line x1="${padX}" y1="${H - padBottom}" x2="${W - padX}" y2="${H - padBottom}" stroke="currentColor" class="text-black/[0.08] dark:text-white/[0.10]" stroke-width="1"></line>
          <path d="${areaPath}" fill="url(#${gradId})"></path>
          <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></path>
          <circle cx="${peakPt.x.toFixed(1)}" cy="${peakPt.y.toFixed(1)}" r="4" fill="${strokeColor}" stroke="#FFFFFF" stroke-width="1.8"></circle>
        </svg>
        <div class="relative h-4 mt-0.5">
          ${xLabelsHtml}
        </div>
      </div>

      <div class="grid grid-cols-3 gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08] text-center">
        <div>
          <p class="text-[0.625rem] font-medium text-[#7A7D8F] dark:text-[#9296AA]">Total</p>
          <p class="text-[0.75rem] font-bold tabular-nums text-[#181926] dark:text-[#F4F5FA] mt-0.5">${formatCompactRupiah(total)}</p>
        </div>
        <div>
          <p class="text-[0.625rem] font-medium text-[#7A7D8F] dark:text-[#9296AA]">Rata-rata</p>
          <p class="text-[0.75rem] font-bold tabular-nums text-[#181926] dark:text-[#F4F5FA] mt-0.5">${formatCompactRupiah(avg)}</p>
        </div>
        <div>
          <p class="text-[0.625rem] font-medium text-[#7A7D8F] dark:text-[#9296AA]">Puncak (${escapeHtml(peak.label)})</p>
          <p class="text-[0.75rem] font-bold tabular-nums text-[#181926] dark:text-[#F4F5FA] mt-0.5">${formatCompactRupiah(peak.val)}</p>
        </div>
      </div>
    </div>
  `;
}

function renderBeranda() {
  const totalBalance = state.wallets.reduce((sum, w) => sum + (Number(w.balance) || 0), 0);
  const periodTx = getPeriodTransactions('overview');
  const monthIncome = periodTx.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const monthExpense = periodTx.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

  const eyeIcon = prefs.hideBalances
    ? '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>'
    : '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';

  const walletRowsHtml = state.wallets.map((w, idx) => {
    const st = WALLET_STYLES[w.styleIdx % WALLET_STYLES.length] || WALLET_STYLES[0];
    return `
      <button onclick="openWalletFilter('${w.id}')" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left ${idx < state.wallets.length - 1 ? 'hairline-b' : ''}">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background-color: ${st.bgLight}; color: ${st.color};">
            ${st.icon}
          </div>
          <span class="text-[0.875rem] font-semibold text-[#181926] dark:text-[#F4F5FA] truncate">${escapeHtml(w.name)}</span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="text-[0.875rem] font-bold tabular-nums text-[#181926] dark:text-[#F4F5FA]">${formatRupiah(w.balance)}</span>
          <svg class="w-4 h-4 text-[#7A7D8F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </div>
      </button>
    `;
  }).join('');

  // Donut Overview Computation
  const targetType = ui.overviewType;
  const filteredOverviewTx = periodTx.filter(t => t.type === targetType);
  const totalOverview = filteredOverviewTx.reduce((s, t) => s + Number(t.amount), 0);
  const catList = targetType === 'income' ? CATEGORIES.income : CATEGORIES.expense;

  const breakdown = catList.map(cat => {
    const sum = filteredOverviewTx
      .filter(t => t.category === cat.id)
      .reduce((s, t) => s + Number(t.amount), 0);
    return { ...cat, sum };
  }).filter(item => item.sum > 0).sort((a, b) => b.sum - a.sum);

  const topSlices = breakdown.slice(0, 5);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let accumulatedOffset = 0;

  const donutSegmentsHtml = topSlices.length > 0
    ? topSlices.map((item, i) => {
        const pct = totalOverview > 0 ? item.sum / totalOverview : 0;
        const dash = pct * circumference;
        const gap = circumference - dash;
        const offset = -accumulatedOffset;
        accumulatedOffset += dash;
        const isSelected = ui.activeDonutIdx === i;
        return `
          <circle
            onclick="toggleDonutSlice(${i})"
            cx="54" cy="54" r="${radius}"
            fill="transparent"
            stroke="${item.color}"
            stroke-width="${isSelected ? '14' : '11'}"
            stroke-dasharray="${dash} ${gap}"
            stroke-dashoffset="${offset}"
            stroke-linecap="round"
            class="cursor-pointer transition-all duration-200"
          />
        `;
      }).join('')
    : `<circle cx="54" cy="54" r="${radius}" fill="transparent" stroke="rgba(122,125,143,0.18)" stroke-width="11" />`;

  const activeSlice = ui.activeDonutIdx !== null && topSlices[ui.activeDonutIdx] ? topSlices[ui.activeDonutIdx] : null;
  const centerLabel = activeSlice ? activeSlice.label : (targetType === 'expense' ? 'Total Keluar' : 'Total Masuk');
  const centerAmount = activeSlice ? formatCompactRupiah(activeSlice.sum) : formatCompactRupiah(totalOverview);

  const legendHtml = topSlices.length > 0
    ? topSlices.map((item, i) => {
        const pct = totalOverview > 0 ? Math.round((item.sum / totalOverview) * 100) : 0;
        const isSelected = ui.activeDonutIdx === i;
        return `
          <button onclick="toggleDonutSlice(${i})" class="w-full flex items-center justify-between text-left py-1 px-1.5 rounded-lg transition ${isSelected ? 'bg-black/[0.04] dark:bg-white/[0.06]' : ''}">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2 h-2 rounded-full shrink-0" style="background-color: ${item.color};"></span>
              <span class="text-[0.75rem] font-medium text-[#7A7D8F] dark:text-[#9296AA] truncate">${escapeHtml(item.label)}</span>
            </div>
            <span class="text-[0.75rem] font-bold tabular-nums text-[#181926] dark:text-[#F4F5FA] shrink-0 ml-2">${pct}%</span>
          </button>
        `;
      }).join('')
    : `<p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA] leading-relaxed">Belum ada catatan ${targetType === 'expense' ? 'pengeluaran' : 'pemasukan'} pada periode ${escapeHtml(formatPeriodLabel('overview'))}.</p>`;

  const overviewCardBody = ui.overviewChartView === 'trend'
    ? renderTrendChartHtml(periodTx, targetType)
    : `
      <div class="flex items-center gap-4">
        <div class="relative w-[108px] h-[108px] shrink-0 flex items-center justify-center">
          <svg class="w-[108px] h-[108px] -rotate-90" viewBox="0 0 108 108">
            ${donutSegmentsHtml}
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center px-2 pointer-events-none">
            <span class="text-[0.75rem] font-bold tabular-nums text-[#181926] dark:text-[#F4F5FA] leading-tight">${centerAmount}</span>
            <span class="text-[0.625rem] font-medium text-[#7A7D8F] dark:text-[#9296AA] truncate max-w-[72px] mt-0.5">${escapeHtml(centerLabel)}</span>
          </div>
        </div>
        <div class="flex-1 min-w-0 space-y-0.5">
          ${legendHtml}
        </div>
      </div>
    `;

  return `
    <!-- Hero Balance Card -->
    <section class="hero-balance-card p-5 text-white">
      <div class="relative z-10 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-[0.8125rem] font-medium text-white/85">Total Saldo</span>
            <button onclick="toggleHideBalances()" aria-label="Sembunyikan atau tampilkan saldo" class="motion-tap p-1 rounded-full bg-white/15 hover:bg-white/25 transition">
              ${eyeIcon}
            </button>
          </div>
          <p class="text-[clamp(1.35rem,6vw,1.75rem)] font-bold tracking-tight tabular-nums mt-1 truncate">${formatRupiah(totalBalance)}</p>
          <div class="flex items-center gap-3 mt-2.5 text-[0.75rem] font-medium text-white/90">
            <span class="inline-flex items-center gap-1">
              <span class="text-[#86EFAC]">↑</span> ${formatCompactRupiah(monthIncome)}
            </span>
            <span class="opacity-50">•</span>
            <span class="inline-flex items-center gap-1">
              <span class="text-[#FCA5A5]">↓</span> ${formatCompactRupiah(monthExpense)}
            </span>
          </div>
        </div>
        <button onclick="openTransactionModal()" aria-label="Tambah transaksi" class="motion-tap w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0">
          <svg class="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path>
            <path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path>
            <circle cx="17" cy="14.5" r="1.2" fill="currentColor"></circle>
          </svg>
        </button>
      </div>
    </section>

    <!-- Accounts / Wallets Section -->
    <section>
      <div class="flex items-center justify-between px-0.5 mb-2.5">
        <h2 class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Dompet</h2>
        <button onclick="switchTab('dompet')" class="text-[0.8125rem] font-semibold text-[#5B5CE6]">Lihat Semua</button>
      </div>
      <div class="saku-card overflow-hidden">
        ${walletRowsHtml}
      </div>
    </section>

    <!-- Spending Overview Card (Donut & Trend Curve + Period Filter) -->
    <section>
      <div class="flex items-center justify-between gap-2 px-0.5 mb-2.5">
        <div class="flex items-center gap-2 min-w-0">
          <h2 class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA] truncate">Ringkasan</h2>
          <button onclick="openPeriodPickerModal('overview')" class="motion-tap inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 dark:bg-[#181A22]/80 border border-black/[0.06] dark:border-white/[0.08] text-[0.75rem] font-semibold text-[#5B5CE6] shrink-0">
            <span>${escapeHtml(formatPeriodLabel('overview', true))}</span>
            <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
        </div>
        <button onclick="toggleOverviewType()" class="motion-tap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] text-[0.75rem] font-semibold text-[#181926] dark:text-[#F4F5FA] shrink-0">
          <span>${targetType === 'expense' ? 'Pengeluaran' : 'Pemasukan'}</span>
          <svg class="w-3.5 h-3.5 text-[#7A7D8F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
      </div>
      <div class="saku-card p-4 space-y-3.5">
        <div class="pill-seg-wrap grid-cols-2">
          <button onclick="setOverviewChartView('donut')" class="pill-seg-btn ${ui.overviewChartView === 'donut' ? 'active' : ''}">Kategori</button>
          <button onclick="setOverviewChartView('trend')" class="pill-seg-btn ${ui.overviewChartView === 'trend' ? 'active' : ''}">Kurva Tren</button>
        </div>
        ${overviewCardBody}
      </div>
    </section>
  `;
}

function openWalletFilter(walletId) {
  ui.selectedWalletId = walletId;
  ui.txFilterType = 'all';
  switchTab('transaksi');
}

function toggleOverviewType() {
  ui.overviewType = ui.overviewType === 'expense' ? 'income' : 'expense';
  ui.activeDonutIdx = null;
  render();
}

function setOverviewChartView(view) {
  ui.overviewChartView = view === 'trend' ? 'trend' : 'donut';
  render();
}

function toggleDonutSlice(idx) {
  ui.activeDonutIdx = ui.activeDonutIdx === idx ? null : idx;
  render();
}

let pickerDraft = { scope: 'overview', mode: 'month', year: nowDate.getFullYear(), month: nowDate.getMonth() + 1 };

function openPeriodPickerModal(scope = 'overview') {
  const cfg = getPeriodConfig(scope);
  pickerDraft = {
    scope,
    mode: cfg.mode,
    year: cfg.year,
    month: cfg.month
  };
  renderPeriodPickerModal();
}

function renderPeriodPickerModal() {
  const isMonthMode = pickerDraft.mode === 'month';
  const isYearMode = pickerDraft.mode === 'year';
  const isAllMode = pickerDraft.mode === 'all';

  const monthsGridHtml = MONTH_SHORT_ID.map((mLabel, idx) => {
    const mNum = idx + 1;
    const isSelected = isMonthMode && pickerDraft.month === mNum;
    return `
      <button type="button" onclick="pickPeriodMonth(${mNum})" class="motion-tap py-2.5 rounded-xl text-[0.8125rem] font-semibold transition ${isSelected ? 'bg-[#5B5CE6] text-white' : 'bg-black/[0.04] dark:bg-white/[0.06] text-[#181926] dark:text-[#F4F5FA]'}">
        ${mLabel}
      </button>
    `;
  }).join('');

  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Filter Bulan & Tahun</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <div class="pill-seg-wrap grid-cols-3">
        <button type="button" onclick="setPickerMode('month')" class="pill-seg-btn ${isMonthMode ? 'active' : ''}">Per Bulan</button>
        <button type="button" onclick="setPickerMode('year')" class="pill-seg-btn ${isYearMode ? 'active' : ''}">Per Tahun</button>
        <button type="button" onclick="pickPeriodAll()" class="pill-seg-btn ${isAllMode ? 'active' : ''}">Semua</button>
      </div>

      ${!isAllMode ? `
        <div class="saku-card px-4 py-2.5 flex items-center justify-between">
          <button type="button" onclick="shiftPickerYear(-1)" aria-label="Tahun sebelumnya" class="motion-tap w-9 h-9 rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA]">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <span class="text-[1rem] font-bold tabular-nums text-[#181926] dark:text-[#F4F5FA]">${pickerDraft.year}</span>
          <button type="button" onclick="shiftPickerYear(1)" aria-label="Tahun berikutnya" class="motion-tap w-9 h-9 rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-[#181926] dark:text-[#F4F5FA]">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>
      ` : ''}

      ${isMonthMode ? `<div class="grid grid-cols-4 gap-2">${monthsGridHtml}</div>` : ''}

      <div class="flex gap-2.5">
        <button type="button" onclick="pickCurrentMonth()" class="motion-tap flex-1 py-3 rounded-2xl bg-black/[0.05] dark:bg-white/[0.08] text-[#181926] dark:text-[#F4F5FA] font-semibold text-[0.875rem]">
          Bulan Ini
        </button>
        ${isYearMode ? `
          <button type="button" onclick="pickPeriodYear()" class="motion-tap flex-1 py-3 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[0.875rem]">
            Terapkan ${pickerDraft.year}
          </button>
        ` : ''}
      </div>
    </div>
  `);
}

function applyPickerPeriod(mode, year, month) {
  if (pickerDraft.scope === 'tx') {
    ui.txPeriodMode = mode;
    ui.txPeriodYear = year;
    ui.txPeriodMonth = month;
  } else {
    ui.periodMode = mode;
    ui.periodYear = year;
    ui.periodMonth = month;
    ui.activeDonutIdx = null;
  }
  closeModal();
  render();
}

function setPickerMode(mode) {
  pickerDraft.mode = mode;
  renderPeriodPickerModal();
}

function shiftPickerYear(delta) {
  pickerDraft.year += delta;
  renderPeriodPickerModal();
}

function pickPeriodMonth(mNum) {
  applyPickerPeriod('month', pickerDraft.year, mNum);
}

function pickPeriodYear() {
  applyPickerPeriod('year', pickerDraft.year, pickerDraft.month);
}

function pickPeriodAll() {
  applyPickerPeriod('all', pickerDraft.year, pickerDraft.month);
}

function pickCurrentMonth() {
  const now = new Date();
  applyPickerPeriod('month', now.getFullYear(), now.getMonth() + 1);
}

// ==========================================
// 9. TAB 2: TRANSAKSI (SCREEN 2 REFERENCE)
// ==========================================
function renderTransaksi() {
  let list = getPeriodTransactions('tx').sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.id.localeCompare(a.id);
  });

  if (ui.selectedWalletId) {
    list = list.filter(t => t.walletId === ui.selectedWalletId || t.toWalletId === ui.selectedWalletId);
  }

  if (ui.txFilterType === 'income') {
    list = list.filter(t => t.type === 'income');
  } else if (ui.txFilterType === 'expense') {
    list = list.filter(t => t.type === 'expense');
  }

  if (ui.txSearchQuery.trim()) {
    const q = ui.txSearchQuery.trim().toLowerCase();
    list = list.filter(t => {
      const cat = getCategoryMeta(t);
      const w = getWalletById(t.walletId);
      return (
        String(t.note || '').toLowerCase().includes(q) ||
        cat.label.toLowerCase().includes(q) ||
        w.name.toLowerCase().includes(q)
      );
    });
  }

  const activeWallet = ui.selectedWalletId ? getWalletById(ui.selectedWalletId) : null;

  // Group by date
  const groups = {};
  list.forEach(tx => {
    const d = tx.date || getIsoDateOffset(0);
    if (!groups[d]) groups[d] = [];
    groups[d].push(tx);
  });

  const groupKeys = Object.keys(groups).sort((a, b) => b.localeCompare(a));

  const groupsHtml = groupKeys.length > 0
    ? groupKeys.map(dateKey => {
        const rows = groups[dateKey].map((tx, idx) => {
          const cat = getCategoryMeta(tx);
          const wallet = getWalletById(tx.walletId);
          const isExpense = tx.type === 'expense';
          const isIncome = tx.type === 'income';
          const sign = isExpense ? '-' : (isIncome ? '+' : '');
          const amountColor = isExpense
            ? 'text-[#EF4444]'
            : (isIncome ? 'text-[#10B981]' : 'text-[#5B5CE6]');

          const subtitle = tx.type === 'transfer'
            ? `${escapeHtml(wallet.name)} → ${escapeHtml(getWalletById(tx.toWalletId).name)}`
            : `${escapeHtml(cat.label)} • ${escapeHtml(wallet.name)}`;

          return `
            <button onclick="openTransactionModal('${tx.id}')" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left ${idx < groups[dateKey].length - 1 ? 'hairline-b' : ''}">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style="background-color: ${cat.bgLight}; color: ${cat.color};">
                  ${cat.icon}
                </div>
                <div class="min-w-0">
                  <p class="text-[0.875rem] font-bold text-[#181926] dark:text-[#F4F5FA] truncate">${escapeHtml(tx.note || cat.label)}</p>
                  <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA] truncate mt-0.5">${subtitle}</p>
                </div>
              </div>
              <span class="text-[0.875rem] font-bold tabular-nums shrink-0 ${amountColor}">${sign}${formatRupiah(tx.amount)}</span>
            </button>
          `;
        }).join('');

        return `
          <div class="space-y-2">
            <h3 class="text-[0.8125rem] font-bold text-[#181926] dark:text-[#F4F5FA] px-1">${formatDateGroupLabel(dateKey)}</h3>
            <div class="saku-card overflow-hidden">${rows}</div>
          </div>
        `;
      }).join('')
    : `
      <div class="saku-card p-8 text-center space-y-2">
        <p class="text-[0.9375rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Belum Ada Transaksi</p>
        <p class="text-[0.8125rem] text-[#7A7D8F] dark:text-[#9296AA]">Ketuk tombol + di tengah bawah untuk mulai mencatat pemasukan atau pengeluaran.</p>
      </div>
    `;

  return `
    <!-- 3-Option Pill Segmented Control -->
    <div class="pill-seg-wrap grid-cols-3">
      <button onclick="setTxFilter('all')" class="pill-seg-btn ${ui.txFilterType === 'all' ? 'active' : ''}">Semua</button>
      <button onclick="setTxFilter('income')" class="pill-seg-btn ${ui.txFilterType === 'income' ? 'active' : ''}">Masuk</button>
      <button onclick="setTxFilter('expense')" class="pill-seg-btn ${ui.txFilterType === 'expense' ? 'active' : ''}">Keluar</button>
    </div>

    <!-- Period Filter Bar -->
    <div class="flex items-center justify-between gap-2">
      <button onclick="openPeriodPickerModal('tx')" class="motion-tap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white/80 dark:bg-[#181A22]/80 border border-black/[0.06] dark:border-white/[0.08] text-[0.8125rem] font-semibold text-[#181926] dark:text-[#F4F5FA]">
        <svg class="w-4 h-4 text-[#5B5CE6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        <span>Periode: ${escapeHtml(formatPeriodLabel('tx'))}</span>
        <svg class="w-3.5 h-3.5 text-[#7A7D8F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>
      ${ui.txPeriodMode !== 'all' ? `<button onclick="clearTxPeriodFilter()" class="text-[0.75rem] font-semibold text-[#5B5CE6] px-2">Reset</button>` : ''}
    </div>

    ${ui.showTxSearch ? `
      <div class="saku-card px-4 py-2.5 flex items-center gap-2.5">
        <svg class="w-4 h-4 text-[#7A7D8F] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          id="tx-search-input"
          type="text"
          value="${escapeHtml(ui.txSearchQuery)}"
          oninput="onTxSearchInput(this.value)"
          placeholder="Cari catatan, kategori, atau dompet..."
          class="w-full text-[0.875rem] bg-transparent focus:outline-none text-[#181926] dark:text-[#F4F5FA]"
        />
        ${ui.txSearchQuery ? `<button onclick="onTxSearchInput('')" class="text-[0.75rem] font-semibold text-[#5B5CE6]">Hapus</button>` : ''}
      </div>
    ` : ''}

    ${activeWallet ? `
      <div class="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#5B5CE6]/10 border border-[#5B5CE6]/20">
        <span class="text-[0.8125rem] font-semibold text-[#5B5CE6]">Dompet: ${escapeHtml(activeWallet.name)}</span>
        <button onclick="clearWalletFilter()" class="text-[0.75rem] font-bold text-[#5B5CE6] underline">Tampilkan Semua</button>
      </div>
    ` : ''}

    <div class="space-y-4">
      ${groupsHtml}
    </div>
  `;
}

function setTxFilter(type) {
  ui.txFilterType = type;
  render();
}

function toggleTxSearch() {
  ui.showTxSearch = !ui.showTxSearch;
  if (!ui.showTxSearch) ui.txSearchQuery = '';
  render();
  if (ui.showTxSearch) {
    const input = document.getElementById('tx-search-input');
    if (input) input.focus();
  }
}

function onTxSearchInput(val) {
  ui.txSearchQuery = val;
  render();
  const input = document.getElementById('tx-search-input');
  if (input) {
    input.focus();
    input.setSelectionRange(val.length, val.length);
  }
}

function clearWalletFilter() {
  ui.selectedWalletId = null;
  render();
}

function clearTxPeriodFilter() {
  ui.txPeriodMode = 'all';
  render();
}

// ==========================================
// 10. TAB 3: ANGGARAN (SCREEN 3 REFERENCE)
// ==========================================
function renderAnggaran() {
  const monthTx = getCurrentMonthTransactions().filter(t => t.type === 'expense');
  const totalBudget = CATEGORIES.expense.reduce((sum, c) => sum + (Number(state.budgets[c.id]) || 0), 0);
  const totalSpent = monthTx.reduce((sum, t) => sum + Number(t.amount), 0);
  const totalPct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  const categoryCardsHtml = CATEGORIES.expense.map((cat, idx) => {
    const limit = Number(state.budgets[cat.id]) || 0;
    const spent = monthTx.filter(t => t.category === cat.id).reduce((s, t) => s + Number(t.amount), 0);
    const hasLimit = limit > 0;
    const pct = hasLimit ? Math.round((spent / limit) * 100) : 0;
    const barWidth = hasLimit ? Math.min(100, pct) : 0;

    let barColor = 'linear-gradient(90deg, #6EA8FE 0%, #5B5CE6 100%)';
    if (hasLimit && pct >= 100) barColor = '#EF4444';
    else if (hasLimit && pct >= 80) barColor = '#F59E0B';

    const rightBadge = hasLimit
      ? `<span class="text-[0.8125rem] font-bold tabular-nums ${pct >= 100 ? 'text-[#EF4444]' : 'text-[#181926] dark:text-[#F4F5FA]'} shrink-0">${pct}%</span>`
      : `<span class="text-[0.75rem] font-semibold text-[#7A7D8F] dark:text-[#9296AA] shrink-0">Tanpa batas</span>`;

    const subAmountText = hasLimit
      ? `${formatRupiah(spent)} / ${formatRupiah(limit)}`
      : (spent > 0 ? `Terpakai ${formatRupiah(spent)} (belum dibatasi)` : 'Belum diatur');

    return `
      <button onclick="openEditBudgetModal('${cat.id}')" class="motion-tap w-full px-4 py-3.5 text-left flex items-center gap-3.5 ${idx < CATEGORIES.expense.length - 1 ? 'hairline-b' : ''}">
        <div class="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style="background-color: ${cat.bgLight}; color: ${cat.color};">
          ${cat.icon}
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center justify-between gap-2">
            <p class="text-[0.875rem] font-bold text-[#181926] dark:text-[#F4F5FA] truncate">${escapeHtml(cat.label)}</p>
            ${rightBadge}
          </div>
          <div class="mt-1.5 h-1.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
            <div class="h-full rounded-full transition-all duration-300" style="width: ${barWidth}%; background: ${barColor};"></div>
          </div>
          <p class="text-[0.6875rem] text-[#7A7D8F] dark:text-[#9296AA] tabular-nums mt-1.5">
            ${subAmountText}
          </p>
        </div>
      </button>
    `;
  }).join('');

  const hasAnyBudget = totalBudget > 0;
  const budgetHeadline = hasAnyBudget ? formatRupiah(totalBudget) : 'Tanpa Batas';
  const budgetSubtitle = hasAnyBudget
    ? `${totalPct}% dari total anggaran bulan ini terpakai`
    : 'Mode bebas aktif. Pengeluaran tetap tercatat tanpa batas, atau ketuk kategori di bawah untuk mengatur batas.';

  return `
    <!-- Monthly Budget Summary Card -->
    <section class="saku-card p-5 space-y-3">
      <div class="flex items-center justify-between text-[0.8125rem] font-medium text-[#7A7D8F] dark:text-[#9296AA]">
        <span>Anggaran Bulanan</span>
        <span>Terpakai</span>
      </div>
      <div class="flex items-baseline justify-between gap-2">
        <p class="text-[1.5rem] font-bold tracking-tight tabular-nums text-[#181926] dark:text-[#F4F5FA]">${budgetHeadline}</p>
        <p class="text-[0.9375rem] font-bold tabular-nums text-[#181926] dark:text-[#F4F5FA]">${formatRupiah(totalSpent)}</p>
      </div>
      <div class="h-2.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
        <div class="h-full rounded-full transition-all duration-300" style="width: ${totalPct}%; background: linear-gradient(90deg, #6EA8FE 0%, #5B5CE6 100%);"></div>
      </div>
      <p class="text-[0.75rem] font-medium text-[#7A7D8F] dark:text-[#9296AA]">${budgetSubtitle}</p>
    </section>

    <!-- Categories List -->
    <section class="space-y-2.5">
      <div class="flex items-center justify-between px-0.5">
        <h2 class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Kategori</h2>
        <button onclick="openBudgetGuideModal()" class="text-[0.8125rem] font-semibold text-[#5B5CE6]">Atur Batas</button>
      </div>
      <div class="saku-card overflow-hidden">
        ${categoryCardsHtml}
      </div>
    </section>
  `;
}

function openEditBudgetModal(catId) {
  const cat = CATEGORIES.expense.find(c => c.id === catId);
  if (!cat) return;
  const currentLimit = Number(state.budgets[catId]) || 0;

  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Batas Anggaran ${escapeHtml(cat.label)}</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1.5">Batas Maksimal per Bulan (Rp)</label>
        <div class="saku-card px-4 py-3.5 flex items-center gap-2">
          <span class="text-[1rem] font-bold text-[#7A7D8F]">Rp</span>
          <input
            id="budget-limit-input"
            type="text"
            inputmode="numeric"
            value="${formatInputDigits(currentLimit)}"
            oninput="this.value = formatInputDigits(this.value)"
            class="w-full text-[1.25rem] font-bold tabular-nums bg-transparent focus:outline-none"
          />
        </div>
        <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA] mt-1.5">Isi 0 atau kosongkan jika ingin mode bebas tanpa batas.</p>
      </div>
      <button onclick="saveBudgetLimit('${cat.id}')" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem]">
        Simpan Anggaran
      </button>
    </div>
  `);
}

function saveBudgetLimit(catId) {
  const input = document.getElementById('budget-limit-input');
  const val = parseFormattedDigits(input ? input.value : '0');
  state.budgets[catId] = val;
  saveState(state);
  closeModal();
  render();
  showToast('Batas anggaran diperbarui');
}

function openBudgetGuideModal() {
  showModal(`
    <div class="space-y-3 py-1">
      <h2 class="text-[1.125rem] font-bold">Cara Mengatur Anggaran</h2>
      <p class="text-[0.875rem] text-[#7A7D8F] dark:text-[#9296AA] leading-relaxed">
        Ketuk kartu kategori mana saja di halaman Anggaran untuk menentukan batas pengeluaran maksimal bulan ini. Warna indikator otomatis berubah menjadi oranye saat mencapai 80% dan merah saat melewati batas.
      </p>
      <button onclick="closeModal()" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[0.9375rem] mt-2">Mengerti</button>
    </div>
  `);
}

// ==========================================
// 11. TAB 4: DOMPET, TARGET & PENGATURAN
// ==========================================
function renderDompet() {
  const walletsListHtml = state.wallets.map((w, idx) => {
    const st = WALLET_STYLES[w.styleIdx % WALLET_STYLES.length] || WALLET_STYLES[0];
    return `
      <div class="px-4 py-3.5 flex items-center justify-between gap-3 ${idx < state.wallets.length - 1 ? 'hairline-b' : ''}">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style="background-color: ${st.bgLight}; color: ${st.color};">
            ${st.icon}
          </div>
          <div class="min-w-0">
            <p class="text-[0.875rem] font-bold text-[#181926] dark:text-[#F4F5FA] truncate">${escapeHtml(w.name)}</p>
            <p class="text-[0.8125rem] font-semibold tabular-nums text-[#7A7D8F] dark:text-[#9296AA]">${formatRupiah(w.balance)}</p>
          </div>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button onclick="openEditWalletModal('${w.id}')" aria-label="Edit dompet" class="motion-tap px-2.5 py-1.5 rounded-xl text-[0.75rem] font-semibold text-[#5B5CE6] bg-[#5B5CE6]/10">
            Edit
          </button>
          ${state.wallets.length > 1 ? `
            <button onclick="deleteWallet('${w.id}')" aria-label="Hapus dompet" class="motion-tap px-2.5 py-1.5 rounded-xl text-[0.75rem] font-semibold text-[#EF4444] bg-[#EF4444]/10">
              Hapus
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');

  const goalsListHtml = state.goals.length > 0
    ? state.goals.map(g => {
        const pct = g.target > 0 ? Math.min(100, Math.round((g.current / g.target) * 100)) : 0;
        return `
          <div class="saku-card p-4 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <div>
                <p class="text-[0.9375rem] font-bold text-[#181926] dark:text-[#F4F5FA]">${escapeHtml(g.name)}</p>
                <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA] tabular-nums mt-0.5">${formatRupiah(g.current)} / ${formatRupiah(g.target)}</p>
              </div>
              <div class="flex items-center gap-1.5">
                <button onclick="openAddGoalDepositModal('${g.id}')" class="motion-tap px-3 py-1.5 rounded-xl bg-[#5B5CE6] text-white text-[0.75rem] font-bold">
                  + Tabung
                </button>
                <button onclick="openEditGoalModal('${g.id}')" aria-label="Edit target" class="motion-tap p-1.5 rounded-xl text-[#7A7D8F] hover:text-[#5B5CE6]">
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 20h9"></path>
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                  </svg>
                </button>
                <button onclick="deleteGoal('${g.id}')" aria-label="Hapus target" class="motion-tap p-1.5 rounded-xl text-[#7A7D8F] hover:text-[#EF4444]">
                  <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                  </svg>
                </button>
              </div>
            </div>
            <div class="h-2 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
              <div class="h-full rounded-full bg-[#5B5CE6]" style="width: ${pct}%;"></div>
            </div>
            <p class="text-[0.6875rem] font-semibold text-[#5B5CE6]">${pct}% tercapai</p>
          </div>
        `;
      }).join('')
    : `
      <div class="saku-card p-4 text-center">
        <p class="text-[0.8125rem] text-[#7A7D8F] dark:text-[#9296AA]">Belum ada target tabungan. Ketuk + Target untuk mulai menabung.</p>
      </div>
    `;

  return `
    <!-- Profile Banner -->
    <section class="saku-card p-4 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6EA8FE] to-[#5B5CE6] text-white font-bold text-[1.125rem] flex items-center justify-center shrink-0">
          ${escapeHtml((state.userName || 'S').charAt(0).toUpperCase())}
        </div>
        <div class="min-w-0">
          <p class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA] truncate">${escapeHtml(state.userName || 'Catatan Saku')}</p>
          <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Penyimpanan Lokal HP Aktif</p>
        </div>
      </div>
      <button onclick="openSettingsModal()" aria-label="Buka pengaturan" class="motion-tap px-3.5 py-2 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] text-[0.75rem] font-bold text-[#181926] dark:text-[#F4F5FA] inline-flex items-center gap-1.5 shrink-0">
        <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
        Pengaturan
      </button>
    </section>

    <!-- Wallets Management -->
    <section>
      <div class="flex items-center justify-between px-0.5 mb-2">
        <h2 class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Daftar Dompet</h2>
        <button onclick="openAddWalletModal()" class="text-[0.8125rem] font-bold text-[#5B5CE6]">+ Dompet Baru</button>
      </div>
      <div class="saku-card overflow-hidden">
        ${walletsListHtml}
      </div>
    </section>

    <!-- Savings Goals -->
    <section class="space-y-2.5">
      <div class="flex items-center justify-between px-0.5">
        <h2 class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Target Tabungan</h2>
        <button onclick="openAddGoalModal()" class="text-[0.8125rem] font-bold text-[#5B5CE6]">+ Target</button>
      </div>
      <div class="space-y-2.5">
        ${goalsListHtml}
      </div>
    </section>

    <!-- Theme & Settings -->
    <section>
      <div class="flex items-center justify-between px-0.5 mb-2">
        <h2 class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Tampilan Tema</h2>
        <button onclick="openSettingsModal()" class="text-[0.8125rem] font-bold text-[#5B5CE6]">Pengaturan Lengkap</button>
      </div>
      <div class="saku-card p-3.5 space-y-2.5">
        <div class="pill-seg-wrap grid-cols-4">
          <button type="button" onclick="setTheme('system')" class="pill-seg-btn ${(prefs.theme || 'system') === 'system' ? 'active' : ''}">Sistem</button>
          <button type="button" onclick="setTheme('light')" class="pill-seg-btn ${prefs.theme === 'light' ? 'active' : ''}">Terang</button>
          <button type="button" onclick="setTheme('dark')" class="pill-seg-btn ${prefs.theme === 'dark' ? 'active' : ''}">Gelap</button>
          <button type="button" onclick="setTheme('aurora')" class="pill-seg-btn ${prefs.theme === 'aurora' ? 'active' : ''}">Aurora</button>
        </div>
        <p class="text-[0.6875rem] text-[#7A7D8F] dark:text-[#9296AA] px-1">
          ${(prefs.theme || 'system') === 'system'
            ? 'Sistem: otomatis mengikuti mode Terang atau Gelap di pengaturan HP.'
            : (prefs.theme === 'aurora'
              ? 'Aurora Glass: latar gelap dengan aurora bergerak dan kartu kaca transparan.'
              : (prefs.theme === 'dark'
                ? 'Gelap: tampilan minimalis hemat baterai untuk kondisi minim cahaya.'
                : 'Terang: kontras tinggi dan bersih untuk penggunaan siang hari.'))}
        </p>
      </div>
    </section>

    <!-- Install PWA on Phone -->
    <section>
      <h2 class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA] px-0.5 mb-2">Pasang Aplikasi di HP</h2>
      <div class="saku-card p-4 flex items-center justify-between gap-3">
        <div>
          <p class="text-[0.875rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Tambah ke Layar Utama</p>
          <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA] mt-0.5">Buka layar penuh tanpa bilah browser di iOS & Android</p>
        </div>
        <button onclick="openInstallGuideModal()" class="motion-tap px-4 py-2.5 rounded-xl bg-[#5B5CE6] text-white text-[0.8125rem] font-bold shrink-0">
          Pasang
        </button>
      </div>
    </section>

    <!-- Data & Backup -->
    <section>
      <h2 class="text-[1rem] font-bold text-[#181926] dark:text-[#F4F5FA] px-0.5 mb-2">Cadangan & Pengaturan</h2>
      <div class="saku-card overflow-hidden">
        <button onclick="exportToCSV()" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left hairline-b">
          <div>
            <p class="text-[0.875rem] font-bold text-[#5B5CE6]">Unduh Laporan CSV</p>
            <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Simpan semua catatan ke file Excel atau Sheets</p>
          </div>
          <svg class="w-5 h-5 text-[#5B5CE6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
        </button>
        <button onclick="openStartFreshModal()" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left hairline-b">
          <div>
            <p class="text-[0.875rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Mulai Baru dari Nol</p>
            <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Hapus semua catatan dan mulai dengan saldo Rp 0</p>
          </div>
        </button>
        <button onclick="openResetConfirmModal()" class="motion-tap w-full px-4 py-3.5 flex items-center justify-between text-left">
          <div>
            <p class="text-[0.875rem] font-bold text-[#EF4444]">Reset ke Data Contoh</p>
            <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA]">Isi ulang dengan data simulasi awal</p>
          </div>
        </button>
      </div>
    </section>
  `;
}

function openEditNameModal() {
  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Ubah Nama Panggilan</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="saku-card px-4 py-3.5">
        <input
          id="edit-username-input"
          type="text"
          value="${escapeHtml(state.userName || '')}"
          placeholder="Masukkan nama panggilan"
          class="w-full text-[1rem] font-bold bg-transparent focus:outline-none"
        />
      </div>
      <button onclick="saveUserName()" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem]">Simpan Nama</button>
    </div>
  `);
}

function saveUserName() {
  const input = document.getElementById('edit-username-input');
  const name = (input ? input.value : '').trim();
  if (!name) {
    showToast('Nama tidak boleh kosong', true);
    return;
  }
  state.userName = name;
  saveState(state);
  closeModal();
  render();
  showToast('Nama diperbarui');
}

function openAddWalletModal() {
  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Tambah Dompet Baru</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Nama Dompet / Bank</label>
        <div class="saku-card px-4 py-3">
          <input id="new-wallet-name" type="text" placeholder="Contoh: Bank Mandiri, OVO, Dana" class="w-full text-[0.9375rem] font-semibold bg-transparent focus:outline-none" />
        </div>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Saldo Awal (Rp)</label>
        <div class="saku-card px-4 py-3 flex items-center gap-2">
          <span class="text-[0.9375rem] font-bold text-[#7A7D8F]">Rp</span>
          <input id="new-wallet-balance" type="text" inputmode="numeric" placeholder="0" oninput="this.value = formatInputDigits(this.value)" class="w-full text-[1.125rem] font-bold tabular-nums bg-transparent focus:outline-none" />
        </div>
      </div>
      <button onclick="createNewWallet()" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem]">Simpan Dompet</button>
    </div>
  `);
}

function createNewWallet() {
  const nameEl = document.getElementById('new-wallet-name');
  const balEl = document.getElementById('new-wallet-balance');
  const name = (nameEl ? nameEl.value : '').trim();
  if (!name) {
    showToast('Isi nama dompet dulu', true);
    return;
  }
  const balance = parseFormattedDigits(balEl ? balEl.value : '0');
  const styleIdx = state.wallets.length % WALLET_STYLES.length;
  state.wallets.push({
    id: 'w-' + Date.now(),
    name,
    balance,
    color: WALLET_STYLES[styleIdx].color,
    styleIdx
  });
  saveState(state);
  closeModal();
  render();
  showToast('Dompet ditambahkan');
}

function deleteWallet(walletId) {
  if (state.wallets.length <= 1) return;
  state.wallets = state.wallets.filter(w => w.id !== walletId);
  if (ui.selectedWalletId === walletId) ui.selectedWalletId = null;
  saveState(state);
  render();
  showToast('Dompet dihapus');
}

function openEditWalletModal(walletId) {
  const wallet = state.wallets.find(w => w.id === walletId);
  if (!wallet) return;
  const balFormatted = Number(wallet.balance) > 0 ? formatInputDigits(wallet.balance) : '0';
  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Edit Dompet</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Nama Dompet / Bank</label>
        <div class="saku-card px-4 py-3">
          <input id="edit-wallet-name" type="text" value="${escapeHtml(wallet.name)}" class="w-full text-[0.9375rem] font-semibold bg-transparent focus:outline-none" />
        </div>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Saldo Saat Ini (Rp)</label>
        <div class="saku-card px-4 py-3 flex items-center gap-2">
          <span class="text-[0.9375rem] font-bold text-[#7A7D8F]">Rp</span>
          <input id="edit-wallet-balance" type="text" inputmode="numeric" value="${balFormatted}" oninput="this.value = formatInputDigits(this.value)" class="w-full text-[1.125rem] font-bold tabular-nums bg-transparent focus:outline-none" />
        </div>
      </div>
      <div class="space-y-2.5">
        <button type="button" onclick="saveEditedWallet('${wallet.id}')" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem]">Simpan Perubahan</button>
        ${state.wallets.length > 1 ? `
          <button type="button" onclick="deleteWallet('${wallet.id}'); closeModal();" class="motion-tap w-full py-3 rounded-2xl bg-[#EF4444]/10 text-[#EF4444] font-bold text-[0.875rem]">Hapus Dompet Ini</button>
        ` : ''}
      </div>
    </div>
  `);
}

function saveEditedWallet(walletId) {
  const wallet = state.wallets.find(w => w.id === walletId);
  if (!wallet) return;
  const name = (document.getElementById('edit-wallet-name')?.value || '').trim();
  if (!name) {
    showToast('Nama dompet tidak boleh kosong', true);
    return;
  }
  const balance = parseFormattedDigits(document.getElementById('edit-wallet-balance')?.value || '0');
  wallet.name = name;
  wallet.balance = balance;
  saveState(state);
  closeModal();
  render();
  showToast('Dompet diperbarui');
}

function openEditGoalModal(goalId) {
  const goal = state.goals.find(g => g.id === goalId);
  if (!goal) return;
  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Edit Target Tabungan</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Nama Target</label>
        <div class="saku-card px-4 py-3">
          <input id="edit-goal-name" type="text" value="${escapeHtml(goal.name)}" class="w-full text-[0.9375rem] font-semibold bg-transparent focus:outline-none" />
        </div>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Terkumpul Saat Ini (Rp)</label>
        <div class="saku-card px-4 py-3 flex items-center gap-2">
          <span class="text-[0.9375rem] font-bold text-[#7A7D8F]">Rp</span>
          <input id="edit-goal-current" type="text" inputmode="numeric" value="${formatInputDigits(goal.current)}" oninput="this.value = formatInputDigits(this.value)" class="w-full text-[1.125rem] font-bold tabular-nums bg-transparent focus:outline-none" />
        </div>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Target Nominal (Rp)</label>
        <div class="saku-card px-4 py-3 flex items-center gap-2">
          <span class="text-[0.9375rem] font-bold text-[#7A7D8F]">Rp</span>
          <input id="edit-goal-target" type="text" inputmode="numeric" value="${formatInputDigits(goal.target)}" oninput="this.value = formatInputDigits(this.value)" class="w-full text-[1.125rem] font-bold tabular-nums bg-transparent focus:outline-none" />
        </div>
      </div>
      <div class="space-y-2.5">
        <button type="button" onclick="saveEditedGoal('${goal.id}')" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem]">Simpan Target</button>
        <button type="button" onclick="deleteGoal('${goal.id}'); closeModal();" class="motion-tap w-full py-3 rounded-2xl bg-[#EF4444]/10 text-[#EF4444] font-bold text-[0.875rem]">Hapus Target Ini</button>
      </div>
    </div>
  `);
}

function saveEditedGoal(goalId) {
  const goal = state.goals.find(g => g.id === goalId);
  if (!goal) return;
  const name = (document.getElementById('edit-goal-name')?.value || '').trim();
  const current = parseFormattedDigits(document.getElementById('edit-goal-current')?.value || '0');
  const target = parseFormattedDigits(document.getElementById('edit-goal-target')?.value || '0');
  if (!name || target <= 0) {
    showToast('Lengkapi nama dan target nominal', true);
    return;
  }
  goal.name = name;
  goal.current = current;
  goal.target = target;
  saveState(state);
  closeModal();
  render();
  showToast('Target diperbarui');
}

function openAddGoalModal() {
  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Target Tabungan Baru</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Nama Target</label>
        <div class="saku-card px-4 py-3">
          <input id="new-goal-name" type="text" placeholder="Contoh: Dana Darurat, Beli Laptop" class="w-full text-[0.9375rem] font-semibold bg-transparent focus:outline-none" />
        </div>
      </div>
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Nominal Target (Rp)</label>
        <div class="saku-card px-4 py-3 flex items-center gap-2">
          <span class="text-[0.9375rem] font-bold text-[#7A7D8F]">Rp</span>
          <input id="new-goal-target" type="text" inputmode="numeric" placeholder="5.000.000" oninput="this.value = formatInputDigits(this.value)" class="w-full text-[1.125rem] font-bold tabular-nums bg-transparent focus:outline-none" />
        </div>
      </div>
      <button onclick="createNewGoal()" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem]">Simpan Target</button>
    </div>
  `);
}

function createNewGoal() {
  const name = (document.getElementById('new-goal-name')?.value || '').trim();
  const target = parseFormattedDigits(document.getElementById('new-goal-target')?.value || '0');
  if (!name || target <= 0) {
    showToast('Isi nama dan nominal target', true);
    return;
  }
  state.goals.push({
    id: 'g-' + Date.now(),
    name,
    target,
    current: 0,
    color: '#5B5CE6'
  });
  saveState(state);
  closeModal();
  render();
  showToast('Target tabungan dibuat');
}

function openAddGoalDepositModal(goalId) {
  const goal = state.goals.find(g => g.id === goalId);
  if (!goal) return;
  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Tabung ke ${escapeHtml(goal.name)}</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      <div class="saku-card px-4 py-3.5 flex items-center gap-2">
        <span class="text-[1rem] font-bold text-[#7A7D8F]">Rp</span>
        <input id="goal-deposit-input" type="text" inputmode="numeric" placeholder="100.000" oninput="this.value = formatInputDigits(this.value)" class="w-full text-[1.25rem] font-bold tabular-nums bg-transparent focus:outline-none" />
      </div>
      <button onclick="saveGoalDeposit('${goal.id}')" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem]">Tambah Tabungan</button>
    </div>
  `);
}

function saveGoalDeposit(goalId) {
  const val = parseFormattedDigits(document.getElementById('goal-deposit-input')?.value || '0');
  if (val <= 0) {
    showToast('Masukkan nominal tabungan', true);
    return;
  }
  const goal = state.goals.find(g => g.id === goalId);
  if (goal) {
    goal.current = (Number(goal.current) || 0) + val;
    saveState(state);
  }
  closeModal();
  render();
  showToast('Tabungan ditambahkan');
}

function deleteGoal(goalId) {
  state.goals = state.goals.filter(g => g.id !== goalId);
  saveState(state);
  render();
  showToast('Target dihapus');
}

// ==========================================
// 12. ADD / EDIT TRANSACTION MODAL
// ==========================================
let txDraft = {
  editId: null,
  type: 'expense',
  amount: 0,
  category: 'makan',
  walletId: '',
  toWalletId: '',
  date: getIsoDateOffset(0),
  note: ''
};

function openTransactionModal(editId = null) {
  const defaultWallet = state.wallets[0]?.id || '';
  const secondWallet = state.wallets[1]?.id || defaultWallet;

  if (editId) {
    const existing = state.transactions.find(t => t.id === editId);
    if (existing) {
      txDraft = {
        editId: existing.id,
        type: existing.type,
        amount: Number(existing.amount) || 0,
        category: existing.category || 'makan',
        walletId: existing.walletId || defaultWallet,
        toWalletId: existing.toWalletId || secondWallet,
        date: existing.date || getIsoDateOffset(0),
        note: existing.note || ''
      };
    }
  } else {
    txDraft = {
      editId: null,
      type: 'expense',
      amount: 0,
      category: 'makan',
      walletId: defaultWallet,
      toWalletId: secondWallet,
      date: getIsoDateOffset(0),
      note: ''
    };
  }

  renderTransactionModalBody();
}

function renderTransactionModalBody() {
  const isTransfer = txDraft.type === 'transfer';
  const catList = txDraft.type === 'income' ? CATEGORIES.income : CATEGORIES.expense;
  if (!isTransfer && !catList.some(c => c.id === txDraft.category)) {
    txDraft.category = catList[0].id;
  }

  const amountFormatted = txDraft.amount > 0 ? formatInputDigits(txDraft.amount) : '';

  const categoryGridHtml = !isTransfer
    ? `
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-2">Kategori</label>
        <div id="tx-category-grid" class="grid grid-cols-4 gap-2">
          ${catList.map(c => {
            const active = txDraft.category === c.id;
            return `
              <button type="button" data-cat-id="${c.id}" onclick="setTxDraftCategory('${c.id}')" class="motion-tap p-2.5 rounded-2xl border text-center flex flex-col items-center gap-1.5 transition-[border-color,background-color,box-shadow] duration-200 ease-out ${active ? 'border-[#5B5CE6] bg-[#5B5CE6]/10 shadow-[0_2px_10px_rgba(91,92,230,0.14)]' : 'border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#232633]'}">
                <span class="w-8 h-8 rounded-full flex items-center justify-center" style="background-color: ${c.bgLight}; color: ${c.color};">
                  ${c.icon}
                </span>
                <span class="text-[0.6875rem] font-semibold leading-tight truncate w-full">${escapeHtml(c.label.split(' ')[0])}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `
    : '';

  const walletOptionsHtml = state.wallets.map(w => `
    <option value="${w.id}" ${txDraft.walletId === w.id ? 'selected' : ''}>${escapeHtml(w.name)} (${formatRupiah(w.balance, true)})</option>
  `).join('');

  const toWalletOptionsHtml = state.wallets.map(w => `
    <option value="${w.id}" ${txDraft.toWalletId === w.id ? 'selected' : ''}>${escapeHtml(w.name)} (${formatRupiah(w.balance, true)})</option>
  `).join('');

  showModal(`
    <div class="space-y-4">
      <div class="modal-sticky-header sticky top-0 z-10 -mx-5 px-5 pt-1 pb-2.5 flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">${txDraft.editId ? 'Edit Transaksi' : 'Catat Transaksi'}</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup modal transaksi" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      <!-- Type Segmented Control -->
      <div class="pill-seg-wrap grid-cols-3">
        <button type="button" onclick="setTxDraftType('expense')" class="pill-seg-btn ${txDraft.type === 'expense' ? 'active' : ''}">Pengeluaran</button>
        <button type="button" onclick="setTxDraftType('income')" class="pill-seg-btn ${txDraft.type === 'income' ? 'active' : ''}">Pemasukan</button>
        <button type="button" onclick="setTxDraftType('transfer')" class="pill-seg-btn ${txDraft.type === 'transfer' ? 'active' : ''}">Transfer</button>
      </div>

      <!-- Nominal Input -->
      <div class="saku-card p-4 space-y-3">
        <div class="flex items-center gap-2">
          <span class="text-[1.25rem] font-bold text-[#7A7D8F]">Rp</span>
          <input
            id="tx-amount-input"
            type="text"
            inputmode="numeric"
            value="${amountFormatted}"
            oninput="onTxAmountInput(this)"
            placeholder="0"
            class="w-full text-[clamp(1.35rem,6vw,1.75rem)] font-bold tabular-nums bg-transparent focus:outline-none"
          />
        </div>
        <div class="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          <button type="button" onclick="addQuickAmount(10000)" class="motion-tap px-3 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[0.75rem] font-semibold shrink-0">+10rb</button>
          <button type="button" onclick="addQuickAmount(25000)" class="motion-tap px-3 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[0.75rem] font-semibold shrink-0">+25rb</button>
          <button type="button" onclick="addQuickAmount(50000)" class="motion-tap px-3 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[0.75rem] font-semibold shrink-0">+50rb</button>
          <button type="button" onclick="addQuickAmount(100000)" class="motion-tap px-3 py-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[0.75rem] font-semibold shrink-0">+100rb</button>
        </div>
      </div>

      ${categoryGridHtml}

      <!-- Wallet & Date Selectors -->
      <div class="grid ${isTransfer ? 'grid-cols-2' : 'grid-cols-2'} gap-2.5">
        <div>
          <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">${isTransfer ? 'Dari Dompet' : 'Dompet'}</label>
          <select onchange="txDraft.walletId = this.value" class="w-full px-3 py-3 rounded-2xl bg-white dark:bg-[#232633] border border-black/[0.06] dark:border-white/[0.08] text-[0.8125rem] font-semibold focus:outline-none">
            ${walletOptionsHtml}
          </select>
        </div>
        ${isTransfer ? `
          <div>
            <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Ke Dompet</label>
            <select onchange="txDraft.toWalletId = this.value" class="w-full px-3 py-3 rounded-2xl bg-white dark:bg-[#232633] border border-black/[0.06] dark:border-white/[0.08] text-[0.8125rem] font-semibold focus:outline-none">
              ${toWalletOptionsHtml}
            </select>
          </div>
        ` : `
          <div>
            <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Tanggal</label>
            <input type="date" value="${txDraft.date}" onchange="txDraft.date = this.value" class="w-full px-3 py-3 rounded-2xl bg-white dark:bg-[#232633] border border-black/[0.06] dark:border-white/[0.08] text-[0.8125rem] font-semibold focus:outline-none" />
          </div>
        `}
      </div>

      ${isTransfer ? `
        <div>
          <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Tanggal</label>
          <input type="date" value="${txDraft.date}" onchange="txDraft.date = this.value" class="w-full px-3 py-3 rounded-2xl bg-white dark:bg-[#232633] border border-black/[0.06] dark:border-white/[0.08] text-[0.8125rem] font-semibold focus:outline-none" />
        </div>
      ` : ''}

      <!-- Note Input -->
      <div>
        <label class="block text-[0.75rem] font-semibold text-[#7A7D8F] mb-1">Catatan (Opsional)</label>
        <div class="saku-card px-4 py-3">
          <input
            type="text"
            value="${escapeHtml(txDraft.note)}"
            oninput="txDraft.note = this.value"
            placeholder="Contoh: Makan siang, Beli bensin, Gaji"
            class="w-full text-[0.875rem] font-medium bg-transparent focus:outline-none"
          />
        </div>
      </div>

      <!-- Save & Delete Actions -->
      <div class="pt-1 space-y-2.5">
        <button type="button" onclick="saveTransactionDraft()" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem] shadow-[0_8px_20px_rgba(91,92,230,0.34)]">
          Simpan Transaksi
        </button>
        ${txDraft.editId ? `
          <button type="button" onclick="deleteTransaction('${txDraft.editId}')" class="motion-tap w-full py-3 rounded-2xl bg-[#EF4444]/10 text-[#EF4444] font-bold text-[0.875rem]">
            Hapus Transaksi Ini
          </button>
        ` : ''}
      </div>
    </div>
  `);
}

function setTxDraftType(type) {
  txDraft.type = type;
  renderTransactionModalBody();
}

function setTxDraftCategory(catId) {
  txDraft.category = catId;
  const grid = document.getElementById('tx-category-grid');
  if (!grid) return;

  const buttons = grid.querySelectorAll('button[data-cat-id]');
  buttons.forEach(btn => {
    const isActive = btn.dataset.catId === catId;
    btn.classList.toggle('border-[#5B5CE6]', isActive);
    btn.classList.toggle('bg-[#5B5CE6]/10', isActive);
    btn.classList.toggle('shadow-[0_2px_10px_rgba(91,92,230,0.14)]', isActive);
    btn.classList.toggle('border-black/[0.06]', !isActive);
    btn.classList.toggle('dark:border-white/[0.08]', !isActive);
    btn.classList.toggle('bg-white', !isActive);
    btn.classList.toggle('dark:bg-[#232633]', !isActive);
    if (isActive) {
      runSpring(btn, { transform: ['scale(0.95)', 'scale(1)'] }, { stiffness: 480, damping: 24, mass: 0.7 });
    }
  });
}

function onTxAmountInput(inputEl) {
  txDraft.amount = parseFormattedDigits(inputEl.value);
  inputEl.value = txDraft.amount > 0 ? formatInputDigits(txDraft.amount) : '';
}

function addQuickAmount(delta) {
  txDraft.amount = (Number(txDraft.amount) || 0) + delta;
  const inputEl = document.getElementById('tx-amount-input');
  if (inputEl) inputEl.value = formatInputDigits(txDraft.amount);
}

function applyTransactionBalanceEffect(tx, multiplier = 1) {
  const amt = (Number(tx.amount) || 0) * multiplier;
  const fromWallet = state.wallets.find(w => w.id === tx.walletId);
  if (tx.type === 'expense') {
    if (fromWallet) fromWallet.balance -= amt;
  } else if (tx.type === 'income') {
    if (fromWallet) fromWallet.balance += amt;
  } else if (tx.type === 'transfer') {
    const toWallet = state.wallets.find(w => w.id === tx.toWalletId);
    if (fromWallet) fromWallet.balance -= amt;
    if (toWallet) toWallet.balance += amt;
  }
}

function saveTransactionDraft() {
  if (!txDraft.amount || txDraft.amount <= 0) {
    showToast('Masukkan nominal transaksi dulu', true);
    return;
  }
  if (txDraft.type === 'transfer' && txDraft.walletId === txDraft.toWalletId) {
    showToast('Pilih dompet tujuan yang berbeda', true);
    return;
  }

  if (txDraft.editId) {
    const idx = state.transactions.findIndex(t => t.id === txDraft.editId);
    if (idx !== -1) {
      applyTransactionBalanceEffect(state.transactions[idx], -1);
      const updated = {
        id: txDraft.editId,
        type: txDraft.type,
        amount: txDraft.amount,
        category: txDraft.type === 'transfer' ? 'transfer' : txDraft.category,
        walletId: txDraft.walletId,
        toWalletId: txDraft.type === 'transfer' ? txDraft.toWalletId : undefined,
        date: txDraft.date || getIsoDateOffset(0),
        note: txDraft.note.trim()
      };
      state.transactions[idx] = updated;
      applyTransactionBalanceEffect(updated, 1);
    }
  } else {
    const created = {
      id: 'tx-' + Date.now(),
      type: txDraft.type,
      amount: txDraft.amount,
      category: txDraft.type === 'transfer' ? 'transfer' : txDraft.category,
      walletId: txDraft.walletId,
      toWalletId: txDraft.type === 'transfer' ? txDraft.toWalletId : undefined,
      date: txDraft.date || getIsoDateOffset(0),
      note: txDraft.note.trim()
    };
    state.transactions.unshift(created);
    applyTransactionBalanceEffect(created, 1);
  }

  saveState(state);
  closeModal();
  render();
  showToast('Transaksi tersimpan');
}

function deleteTransaction(txId) {
  const idx = state.transactions.findIndex(t => t.id === txId);
  if (idx !== -1) {
    applyTransactionBalanceEffect(state.transactions[idx], -1);
    state.transactions.splice(idx, 1);
    saveState(state);
  }
  closeModal();
  render();
  showToast('Transaksi dihapus');
}

// ==========================================
// 13. RESET, FRESH START, CSV & PWA SETUP
// ==========================================
function openResetConfirmModal() {
  showModal(`
    <div class="text-center space-y-3 py-2">
      <h2 class="text-[1.125rem] font-bold">Reset ke Data Contoh?</h2>
      <p class="text-[0.875rem] text-[#7A7D8F] dark:text-[#9296AA]">Catatan saat ini akan diganti dengan data simulasi awal.</p>
      <div class="pt-3 space-y-2.5">
        <button onclick="executeResetDemo()" class="motion-tap w-full py-3.5 rounded-2xl bg-[#EF4444] text-white font-bold text-[1rem]">Ya, Reset Data</button>
        <button onclick="closeModal()" class="motion-tap w-full py-3 rounded-2xl bg-black/[0.05] dark:bg-white/[0.1] font-semibold text-[0.9375rem]">Batal</button>
      </div>
    </div>
  `);
}

function executeResetDemo() {
  const keepName = state.userName && state.userName !== 'Catatan Saku' ? state.userName : 'Catatan Saku';
  const def = getDefaultState();
  def.userName = keepName;
  saveState(def);
  ui.selectedWalletId = null;
  closeModal();
  render();
  showToast('Data demo dikembalikan');
}

function openStartFreshModal() {
  showModal(`
    <div class="text-center space-y-3 py-2">
      <h2 class="text-[1.125rem] font-bold">Mulai Baru dari Nol?</h2>
      <p class="text-[0.875rem] text-[#7A7D8F] dark:text-[#9296AA]">Semua riwayat transaksi dan target akan dikosongkan menjadi Rp 0 agar Anda bisa mulai mencatat keuangan pribadi dari awal.</p>
      <div class="pt-3 space-y-2.5">
        <button onclick="executeStartFresh()" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem]">Ya, Kosongkan Sekarang</button>
        <button onclick="closeModal()" class="motion-tap w-full py-3 rounded-2xl bg-black/[0.05] dark:bg-white/[0.1] font-semibold text-[0.9375rem]">Batal</button>
      </div>
    </div>
  `);
}

function executeStartFresh() {
  const keepName = state.userName && state.userName !== 'Catatan Saku' ? state.userName : 'Pengguna';
  const fresh = getEmptyState(keepName, 'Dompet Utama', 0);
  saveState(fresh);
  ui.selectedWalletId = null;
  closeModal();
  render();
  showToast('Catatan dikosongkan ke Rp 0');
}


function setupPWA() {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

async function triggerNativeInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (choice && choice.outcome === 'accepted') {
      closeModal();
      showToast('Aplikasi Saku sedang dipasang');
    }
  }
}

function openInstallGuideModal() {
  const canPrompt = Boolean(deferredInstallPrompt);
  showModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-[1.125rem] font-bold">Pasang Saku di Layar Utama</h2>
        <button type="button" onclick="closeModal()" aria-label="Tutup" class="motion-tap w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.10] flex items-center justify-center text-[#7A7D8F] dark:text-[#F4F5FA]">
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      ${canPrompt ? `
        <button onclick="triggerNativeInstall()" class="motion-tap w-full py-3.5 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[0.9375rem]">
          Instal Sekarang ke HP
        </button>
      ` : ''}
      <div class="saku-card p-4 space-y-2.5 text-[0.8125rem] leading-relaxed">
        <p class="font-bold text-[#181926] dark:text-[#F4F5FA]">1. iPhone / iPad (Safari)</p>
        <p class="text-[#7A7D8F] dark:text-[#9296AA]">Buka halaman ini di Safari, ketuk ikon <strong>Bagikan (Share)</strong> di bawah layar, lalu pilih <strong>Tambah ke Layar Utama</strong>.</p>
      </div>
      <div class="saku-card p-4 space-y-2.5 text-[0.8125rem] leading-relaxed">
        <p class="font-bold text-[#181926] dark:text-[#F4F5FA]">2. Android (Google Chrome)</p>
        <p class="text-[#7A7D8F] dark:text-[#9296AA]">Ketuk menu <strong>titik tiga (⋮)</strong> di pojok kanan atas Chrome, lalu pilih <strong>Instal Aplikasi</strong> atau <strong>Tambahkan ke Layar Utama</strong>.</p>
      </div>
    </div>
  `);
}

// ==========================================
// 14. FIRST-TIME WELCOME SETUP (ONBOARDING)
// ==========================================
let onboardDraft = {
  name: '',
  mode: 'zero',
  walletName: 'Dompet Utama',
  initialBalance: 0
};

function renderOnboarding() {
  const overlay = document.getElementById('onboarding-overlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');

  const initFormatted = onboardDraft.initialBalance > 0 ? formatInputDigits(onboardDraft.initialBalance) : '';

  overlay.innerHTML = `
    <div class="space-y-6 pt-2">
      <!-- Brand Logo & Intro -->
      <div class="space-y-4">
        <div class="inline-flex items-center dark:bg-[#F4F5FA] dark:px-3.5 dark:py-2 dark:rounded-2xl transition-colors">
          <img
            src="./assets/icons/logo-horizontal.svg"
            alt="Saku"
            width="160"
            height="56"
            class="h-11 w-auto object-contain"
          />
        </div>
        <div>
          <h1 class="text-[1.625rem] font-bold tracking-tight text-[#181926] dark:text-[#F4F5FA]">Selamat Datang di Saku</h1>
          <p class="text-[0.875rem] text-[#7A7D8F] dark:text-[#9296AA] mt-1 leading-relaxed">
            Catat pemasukan dan pengeluaran harian secara manual. Semua data tersimpan lokal dan aman di HP Anda.
          </p>
        </div>
      </div>

      <!-- Step 1: Name Input -->
      <div class="space-y-2">
        <label for="onboard-name-input" class="block text-[0.8125rem] font-bold text-[#181926] dark:text-[#F4F5FA] px-0.5">
          Nama Panggilan Anda
        </label>
        <div class="saku-card px-4 py-3.5">
          <input
            id="onboard-name-input"
            type="text"
            value="${escapeHtml(onboardDraft.name)}"
            oninput="onboardDraft.name = this.value"
            placeholder="Contoh: Raka, Dina, Budi"
            class="w-full text-[0.9375rem] font-semibold bg-transparent text-[#181926] dark:text-[#F4F5FA] placeholder-[#7A7D8F]/70 focus:outline-none"
          />
        </div>
      </div>

      <!-- Step 2: Start Mode Choice -->
      <div class="space-y-2.5">
        <label class="block text-[0.8125rem] font-bold text-[#181926] dark:text-[#F4F5FA] px-0.5">
          Pilih Cara Mulai
        </label>

        <!-- Option A: Start from Zero -->
        <div onclick="setOnboardMode('zero')" class="motion-tap saku-card p-4 cursor-pointer transition ${onboardDraft.mode === 'zero' ? 'ring-2 ring-[#5B5CE6] bg-[#5B5CE6]/[0.03]' : ''}">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[0.9375rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Mulai dari Nol (Catatan Baru)</p>
              <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA] mt-0.5">Siapkan dompet utama Anda dan mulai catat transaksi secara mandiri.</p>
            </div>
            <span class="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${onboardDraft.mode === 'zero' ? 'border-[#5B5CE6]' : 'border-[#7A7D8F]/40'}">
              ${onboardDraft.mode === 'zero' ? '<span class="w-2.5 h-2.5 rounded-full bg-[#5B5CE6]"></span>' : ''}
            </span>
          </div>

          ${onboardDraft.mode === 'zero' ? `
            <div onclick="event.stopPropagation()" class="mt-3.5 pt-3.5 hairline-t grid grid-cols-2 gap-2.5">
              <div>
                <label class="block text-[0.6875rem] font-semibold text-[#7A7D8F] mb-1">Nama Dompet Utama</label>
                <input
                  type="text"
                  value="${escapeHtml(onboardDraft.walletName)}"
                  oninput="onboardDraft.walletName = this.value"
                  placeholder="Dompet Utama"
                  class="w-full px-3 py-2 rounded-xl bg-black/[0.04] dark:bg-white/[0.07] text-[0.8125rem] font-semibold focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-[0.6875rem] font-semibold text-[#7A7D8F] mb-1">Saldo Awal (Rp)</label>
                <input
                  type="text"
                  inputmode="numeric"
                  value="${initFormatted}"
                  oninput="onboardDraft.initialBalance = parseFormattedDigits(this.value); this.value = onboardDraft.initialBalance > 0 ? formatInputDigits(onboardDraft.initialBalance) : '';"
                  placeholder="0"
                  class="w-full px-3 py-2 rounded-xl bg-black/[0.04] dark:bg-white/[0.07] text-[0.8125rem] font-bold tabular-nums focus:outline-none"
                />
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Option B: Demo Data -->
        <div onclick="setOnboardMode('demo')" class="motion-tap saku-card p-4 cursor-pointer transition ${onboardDraft.mode === 'demo' ? 'ring-2 ring-[#5B5CE6] bg-[#5B5CE6]/[0.03]' : ''}">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-[0.9375rem] font-bold text-[#181926] dark:text-[#F4F5FA]">Pakai Data Contoh</p>
              <p class="text-[0.75rem] text-[#7A7D8F] dark:text-[#9296AA] mt-0.5">Terisi contoh transaksi & anggaran untuk melihat tampilan grafik langsung.</p>
            </div>
            <span class="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${onboardDraft.mode === 'demo' ? 'border-[#5B5CE6]' : 'border-[#7A7D8F]/40'}">
              ${onboardDraft.mode === 'demo' ? '<span class="w-2.5 h-2.5 rounded-full bg-[#5B5CE6]"></span>' : ''}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Submit CTA -->
    <div class="pt-6 space-y-2.5">
      <button onclick="completeOnboarding()" class="motion-tap w-full py-4 rounded-2xl bg-[#5B5CE6] text-white font-bold text-[1rem] shadow-[0_10px_24px_rgba(91,92,230,0.34)]">
        Mulai Gunakan Saku
      </button>
      <p class="text-[0.6875rem] text-center text-[#7A7D8F] dark:text-[#9296AA]">
        Pencatatan dilakukan manual tanpa menautkan rekening bank.
      </p>
    </div>
  `;

  bindTactilePress(overlay);
}

function setOnboardMode(mode) {
  onboardDraft.mode = mode;
  renderOnboarding();
}

function completeOnboarding() {
  const cleanName = onboardDraft.name.trim();
  if (!cleanName) {
    showToast('Isi nama panggilan Anda dulu', true);
    const input = document.getElementById('onboard-name-input');
    if (input) input.focus();
    return;
  }

  if (onboardDraft.mode === 'zero') {
    const wName = onboardDraft.walletName.trim() || 'Dompet Utama';
    saveState(getEmptyState(cleanName, wName, onboardDraft.initialBalance));
  } else {
    const demo = getDefaultState();
    demo.userName = cleanName;
    saveState(demo);
  }

  prefs.onboarded = true;
  savePrefs();

  const overlay = document.getElementById('onboarding-overlay');
  if (overlay) {
    runSpring(overlay, { opacity: [1, 0], transform: ['translateY(0px)', 'translateY(16px)'] }, { stiffness: 380, damping: 32, mass: 0.85 });
    setTimeout(() => {
      overlay.classList.add('hidden');
    }, 240);
  }

  switchTab('beranda');
  if (pendingDeepLinkTx) {
    const queued = pendingDeepLinkTx;
    pendingDeepLinkTx = null;
    commitQuickAddTransaction(queued);
  } else {
    showToast(`Halo, ${cleanName}!`);
  }
}

let pendingDeepLinkTx = null;

function commitQuickAddTransaction(parsed) {
  if (!parsed || parsed.error) return;
  if (parsed.ref && hasTransactionRef(parsed.ref)) {
    showToast('Transaksi dari tautan ini sudah tersimpan');
    return;
  }

  const cat = resolveCategoryByInput(parsed.type, parsed.catRaw);
  const wallet = resolveWalletByInput(parsed.walletRaw);
  if (!wallet) {
    showToast('Dompet belum tersedia', true);
    return;
  }

  const tx = {
    id: 'tx-' + Date.now(),
    type: parsed.type,
    amount: parsed.amount,
    category: cat.id,
    walletId: wallet.id,
    toWalletId: '',
    date: getIsoDateOffset(0),
    note: parsed.note || cat.label,
    ...(parsed.ref ? { ref: parsed.ref } : {})
  };

  applyTransactionBalanceEffect(tx, 1);
  state.transactions.unshift(tx);
  saveState(state);
  render();

  showToast(`Tercatat: ${cat.label} (${formatRupiah(tx.amount, true)})`, {
    actionLabel: 'Batal',
    duration: 5000,
    onAction: () => {
      const idx = state.transactions.findIndex(t => t.id === tx.id);
      if (idx !== -1) {
        applyTransactionBalanceEffect(state.transactions[idx], -1);
        state.transactions.splice(idx, 1);
        saveState(state);
        render();
        showToast('Transaksi dibatalkan');
      }
    }
  });
}

function checkUrlQuickAdd() {
  const parsed = parseQuickAddParams(window.location.search);
  if (!parsed) return;

  window.history.replaceState({}, '', window.location.pathname);

  if (parsed.error) {
    showToast(parsed.error, true);
    return;
  }

  if (!prefs.onboarded) {
    pendingDeepLinkTx = parsed;
    return;
  }

  commitQuickAddTransaction(parsed);
}

// Expose handlers to window for dynamic template event attributes
Object.assign(window, {
  addQuickAmount,
  clearWalletFilter,
  closeModal,
  completeOnboarding,
  createNewGoal,
  createNewWallet,
  deleteGoal,
  deleteTransaction,
  deleteWallet,
  executeResetDemo,
  executeStartFresh,
  exportToCSV,
  onTxAmountInput,
  onTxSearchInput,
  openAddGoalDepositModal,
  openAddGoalModal,
  openAddWalletModal,
  openBudgetGuideModal,
  openEditBudgetModal,
  openEditGoalModal,
  openEditNameModal,
  openEditWalletModal,
  openInstallGuideModal,
  openResetConfirmModal,
  openSettingsModal,
  openStartFreshModal,
  openTransactionModal,
  openPeriodPickerModal,
  openWalletFilter,
  pickCurrentMonth,
  pickPeriodAll,
  pickPeriodMonth,
  pickPeriodYear,
  saveBudgetLimit,
  saveEditedGoal,
  saveEditedWallet,
  saveGoalDeposit,
  saveTransactionDraft,
  saveUserName,
  setAuroraPalette,
  setOnboardMode,
  setOverviewChartView,
  setPickerMode,
  setTheme,
  setTxDraftCategory,
  setTxDraftType,
  setTxFilter,
  shiftPickerYear,
  switchTab,
  toggleDonutSlice,
  toggleHideBalances,
  toggleOverviewType,
  toggleTheme,
  toggleTxSearch,
  clearTxPeriodFilter,
  triggerNativeInstall,
  formatInputDigits,
  parseFormattedDigits
});
Object.defineProperties(window, {
  onboardDraft: { get: () => onboardDraft, configurable: true },
  txDraft: { get: () => txDraft, configurable: true }
});

// ==========================================
// 15. INITIALIZATION
// ==========================================
function initApp() {
  applyTheme();
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', () => {
      if ((prefs.theme || 'system') === 'system') {
        applyTheme();
        render();
      }
    });
  }
  setupPWA();
  setupSheetSwipeDismiss();
  bindTactilePress(document);
  const scrollEl = document.getElementById('main-scroll');
  const headerEl = document.getElementById('app-header');
  if (scrollEl && headerEl) {
    scrollEl.addEventListener('scroll', () => {
      headerEl.classList.toggle('scrolled', scrollEl.scrollTop > 8);
    }, { passive: true });
  }
  switchTab('beranda');
  checkUrlQuickAdd();
  if (!prefs.onboarded) {
    renderOnboarding();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
