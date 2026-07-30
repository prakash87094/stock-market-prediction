/**
 * StockIQ — Aura v3.0 Core JS
 * Simple, reliable helpers. NO shell injection.
 */

const Aura = {
  // ── Theme ──
  theme: {
    STORAGE_KEY: 'stockiq-theme',
    get() { return localStorage.getItem(this.STORAGE_KEY) || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); },
    set(t) {
      document.documentElement.setAttribute('data-theme', t);
      localStorage.setItem(this.STORAGE_KEY, t);
      this._updateBtn(t);
    },
    toggle() { this.set(this.get() === 'dark' ? 'light' : 'dark'); },
    init() {
      this.set(this.get());
    },
    _updateBtn(t) {
      const btn = document.getElementById('theme-toggle-btn');
      if (!btn) return;
      const isDark = t === 'dark';
      const svgIcon = isDark
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><title>Switch to Light Mode</title><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><title>Switch to Dark Mode</title><path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"/></svg>`;
      const label = isDark ? 'Light Mode' : 'Dark Mode';
      btn.innerHTML = svgIcon + `<span class="nav-link-label">${label}</span>`;
    }
  },

  // ── Toast ──
  toast(msg, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = `toast toast-${type}`;
    t.innerHTML = `<span class="toast-dot"></span><span>${msg}</span>`;
    container.appendChild(t);
    requestAnimationFrame(() => { requestAnimationFrame(() => t.classList.add('show')); });
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 300);
    }, 3000);
  }
};

// Set data-theme immediately to prevent flash of wrong theme
document.documentElement.setAttribute('data-theme', Aura.theme.get());

// Update the toggle button once the DOM is ready
document.addEventListener('DOMContentLoaded', () => Aura.theme.init());
