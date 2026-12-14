<div align="center">

<img src="./assets/icons/icon-192.png" alt="Saku App Icon" width="96" height="96" />

# Saku — Catatan Keuangan Pribadi

**Aplikasi pencatat keuangan pribadi bergaya iOS 18 & macOS Sequoia — ringan, cepat, offline-ready, dan responsif untuk mobile maupun desktop.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-5B5CE6?style=for-the-badge&logo=githubpages&logoColor=white)](https://zeeinz-ux.github.io/Saku-App/)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline%20Ready-10B981?style=for-the-badge&logo=pwa&logoColor=white)](./manifest.webmanifest)
[![ES Modules](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](./js/app.js)
[![Motion](https://img.shields.io/badge/Animation-Motion%20Spring-6EA8FE?style=for-the-badge)](./js/motion.js)

<br />

<a href="https://skillicons.dev">
  <img src="https://skillicons.dev/icons?i=html,css,js,tailwind,github,vscode&theme=dark" alt="Tech Stack Icons" />
</a>

</div>

---

## ✨ Sorotan & Pengalaman Motion

Saku dirancang dengan pendekatan **mobile-first** tanpa *bundler* berat, memadukan estetika bersih ala **iOS 18 / macOS Sequoia** dengan animasi fisika **Motion Spring** yang responsif:

- **Tactile Spring Press (`bindTactilePress`)** — Setiap tombol memberi umpan balik skala pegas (`scale(0.96) → scale(1)`) saat disentuh.
- **Swipe-to-Dismiss Bottom Sheet** — Modal transaksi, anggaran, dan pengaturan dapat ditarik ke bawah dengan gesture sentuh maupun ditutup dengan tombol `Escape`.
- **Ambient Glow & Glassmorphism** — Latar *soft lavender* dengan *ambient sky-blue glow*, *backdrop-filter* pada header & bottom navigation bar, serta dukungan penuh **Mode Terang & Mode Gelap**.
- **Aksesibel & Ramah Gerak** — Mendukung `prefers-reduced-motion`, fokus keyboard (`:focus-visible`), `aria-live` toast, dan target sentuh minimal `44px`.

---

## 📱 Fitur Utama

| Tab / Modul | Fitur yang Tersedia |
| :--- | :--- |
| **🏠 Beranda** | • Kartu **Total Saldo** dengan tombol sembunyikan/tampilkan nominal (`hideBalances`)<br>• Ringkasan pemasukan & pengeluaran bulan berjalan<br>• Daftar **Dompet** (*klik dompet untuk langsung memfilter riwayat transaksi*)<br>• **Donut Chart Interaktif** untuk ringkasan pengeluaran & pemasukan per kategori |
| **💳 Transaksi** | • Segmented control **Semua / Masuk / Keluar**<br>• Pencarian transaksi instan berdasarkan catatan, kategori, atau nama dompet<br>• Pengelompokan otomatis per tanggal (*Hari Ini*, *Kemarin*, tanggal lengkap)<br>• Tambah, ubah, dan hapus transaksi (Pengeluaran, Pemasukan, & Transfer antar dompet) |
| **📊 Anggaran** | • Kartu ringkasan **Anggaran Bulanan vs Terpakai** dengan progress bar gradien<br>• Daftar batas anggaran per kategori pengeluaran dalam satu kartu rapi<br>• Indikator warna otomatis: biru-indigo (`< 80%`), oranye (`≥ 80%`), merah (`≥ 100%`) |
| **👛 Dompet & Profil** | • Tambah & hapus dompet dengan pilihan gaya warna/ikon<br>• **Target Tabungan** (*Goals*) lengkap dengan fitur setor tabungan<br>• **Ekspor CSV** untuk seluruh riwayat transaksi<br>• **Mode Gelap**, **Reset Data Contoh**, **Mulai dari Rp 0**, & panduan instalasi PWA |

---

## 🛠️ Bahasa Pemrograman & Teknologi

| Teknologi | Peran dalam Aplikasi |
| :--- | :--- |
| ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white) | Struktur semantik aplikasi, landmark ARIA, dan entry point PWA |
| ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white) | Design token (`:root` & `html.dark`), glassmorphism, ambient glow, dan layout responsif |
| ![JavaScript](https://img.shields.io/badge/JavaScript%20(ES%20Modules)-F7DF1E?style=flat-square&logo=javascript&logoColor=black) | Arsitektur modular (`type="module"`) tanpa bundler |
| ![TailwindCSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) | Utilitas styling cepat & sistem warna adaptif |
| **Motion (`v11.11.13`)** | Engine animasi spring untuk transisi tab, toast, modal sheet, dan tactile press |
| **PWA (`manifest.webmanifest` + `sw.js`)** | Instalasi ke layar utama iOS/Android & *offline caching* via Service Worker |

---

## 📂 Struktur Folder

```text
Saku-App/
├── index.html              # Entry point utama (root GitHub Pages)
├── manifest.webmanifest    # Konfigurasi PWA (display: standalone)
├── sw.js                   # Service Worker untuk offline caching
├── assets/
│   └── icons/              # Ikon statis PWA (icon-192.png, icon-512.png, apple-touch-icon.png)
├── css/
│   └── styles.css          # Design token iOS/macOS, dark mode, & micro-interactions
└── js/
    ├── storage.js          # State, localStorage, seed data, formatter, & ekspor CSV
    ├── motion.js           # Engine animasi spring Motion, toast, & swipe-to-dismiss modal
    └── app.js              # Routing 4 tab + FAB, render komponen, & event handler
```

---

## 🧩 Arsitektur Modul

```mermaid
flowchart LR
    HTML["index.html<br/>(type='module')"] --> APP["js/app.js<br/>UI Render & Routing"]
    APP --> STORAGE["js/storage.js<br/>State, localStorage & CSV"]
    APP --> MOTION["js/motion.js<br/>Spring Motion & Modal"]
    STORAGE --> MOTION
    HTML --> CSS["css/styles.css<br/>Tokens & Glass UI"]
    HTML --> PWA["manifest.webmanifest + sw.js<br/>Offline Cache & Install"]
```

---

## 🚀 Menjalankan Secara Lokal & Deploy

### 1. Jalankan di Lokal
Karena menggunakan **ES Modules** dan **Service Worker**, buka proyek melalui server HTTP lokal (bukan `file://`):

```bash
# Opsi 1: Menggunakan Node.js
npx serve .

# Opsi 2: Menggunakan Python
python -m http.server 8080
```

Lalu buka `http://localhost:8080` di browser.

### 2. Deploy ke GitHub Pages
Seluruh path pada `index.html`, `manifest.webmanifest`, dan `sw.js` sudah menggunakan path relatif (`./`), sehingga langsung kompatibel dengan subpath GitHub Pages (`/Saku-App/`):

1. Push seluruh isi folder ke repository [`zeeinz-ux/Saku-App`](https://github.com/zeeinz-ux/Saku-App).
2. Buka **Settings → Pages** di repository GitHub.
3. Pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Akses aplikasi di `https://zeeinz-ux.github.io/Saku-App/`.

---

## 📲 Instalasi sebagai Aplikasi (PWA)

- **iPhone / iPad (Safari):** Buka URL aplikasi → ketuk ikon **Share** → pilih **Tambah ke Layar Utama (Add to Home Screen)**.
- **Android (Chrome):** Buka URL aplikasi → ketuk menu **⋮** → pilih **Instal Aplikasi** atau **Tambahkan ke Layar Utama**.

---

<div align="center">

Dibuat dengan rapi untuk pencatatan keuangan pribadi yang cepat, privat (100% tersimpan di `localStorage` perangkat Anda), dan bebas gangguan.

</div>
