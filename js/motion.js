// 4. MOTION SPRING ENGINE & FEEDBACK
// ==========================================
export function runSpring(el, keyframes, springOpts = { stiffness: 420, damping: 30, mass: 0.85 }) {
  if (!el) return;
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    try {
      if (window.Motion && typeof window.Motion.animate === 'function') {
        window.Motion.animate(el, keyframes, {
          type: 'spring',
          stiffness: springOpts.stiffness || 420,
          damping: springOpts.damping || 30,
          mass: springOpts.mass || 0.85
        });
        return;
      }
    } catch (e) {}
  }
  Object.keys(keyframes).forEach(prop => {
    const vals = keyframes[prop];
    if (Array.isArray(vals) && vals.length > 0) {
      el.style[prop] = vals[vals.length - 1];
    }
  });
}

export function bindTactilePress(root = document) {
  const items = root.querySelectorAll('.motion-tap');
  items.forEach(el => {
    if (el.dataset.motionBound) return;
    el.dataset.motionBound = '1';
    const down = () => runSpring(el, { transform: ['scale(1)', 'scale(0.96)'] }, { stiffness: 520, damping: 28, mass: 0.7 });
    const up = () => runSpring(el, { transform: ['scale(0.96)', 'scale(1)'] }, { stiffness: 460, damping: 24, mass: 0.75 });
    el.addEventListener('pointerdown', down, { passive: true });
    el.addEventListener('pointerup', up, { passive: true });
    el.addEventListener('pointerleave', up, { passive: true });
    el.addEventListener('pointercancel', up, { passive: true });
  });
}

let toastTimer = null;
export function showToast(message, isErrorOrOpts = false) {
  const toast = document.getElementById('toast');
  const text = document.getElementById('toast-text');
  const dot = document.getElementById('toast-icon');
  const actionBtn = document.getElementById('toast-action');
  if (!toast || !text || !dot) return;

  const opts = typeof isErrorOrOpts === 'object' && isErrorOrOpts !== null
    ? isErrorOrOpts
    : { isError: Boolean(isErrorOrOpts) };
  const isError = Boolean(opts.isError);
  const duration = Number(opts.duration) || (opts.actionLabel ? 4800 : 2400);

  text.textContent = message;
  dot.className = `w-2 h-2 rounded-full shrink-0 ${isError ? 'bg-[#EF4444]' : 'bg-[#34C759]'}`;

  const hideToast = () => {
    toast.style.pointerEvents = 'none';
    runSpring(toast, {
      opacity: [1, 0],
      transform: ['translate(-50%, 0px) scale(1)', 'translate(-50%, -20px) scale(0.94)']
    }, { stiffness: 400, damping: 32, mass: 0.85 });
  };

  if (actionBtn) {
    if (opts.actionLabel && typeof opts.onAction === 'function') {
      actionBtn.textContent = opts.actionLabel;
      actionBtn.classList.remove('hidden');
      toast.style.pointerEvents = 'auto';
      actionBtn.onclick = () => {
        if (toastTimer) clearTimeout(toastTimer);
        actionBtn.classList.add('hidden');
        hideToast();
        opts.onAction();
      };
    } else {
      actionBtn.classList.add('hidden');
      actionBtn.onclick = null;
      toast.style.pointerEvents = 'none';
    }
  }

  if (toastTimer) clearTimeout(toastTimer);
  runSpring(toast, {
    opacity: [0, 1],
    transform: ['translate(-50%, -24px) scale(0.92)', 'translate(-50%, 0px) scale(1)']
  }, { stiffness: 460, damping: 28, mass: 0.8 });

  toastTimer = setTimeout(() => {
    if (actionBtn) {
      actionBtn.classList.add('hidden');
      actionBtn.onclick = null;
    }
    hideToast();
  }, duration);
}

// ==========================================
// 5. BOTTOM SHEET MODAL & SWIPE DISMISS
// ==========================================
export function showModal(htmlContent) {
  const backdrop = document.getElementById('modal-backdrop');
  const panel = document.getElementById('modal-panel');
  const body = document.getElementById('modal-body');
  if (!backdrop || !panel || !body) return;

  const alreadyOpen = backdrop.classList.contains('open');
  body.innerHTML = htmlContent;
  bindTactilePress(panel);

  if (alreadyOpen) return;

  backdrop.classList.add('open');
  runSpring(backdrop, { opacity: [0, 1] }, { stiffness: 360, damping: 32, mass: 0.8 });
  runSpring(panel, { transform: ['translateY(100%)', 'translateY(0%)'] }, { stiffness: 390, damping: 32, mass: 0.85 });
}

export function closeModal() {
  const backdrop = document.getElementById('modal-backdrop');
  const panel = document.getElementById('modal-panel');
  if (!backdrop || !panel) return;

  runSpring(panel, { transform: ['translateY(0%)', 'translateY(100%)'] }, { stiffness: 380, damping: 34, mass: 0.85 });
  runSpring(backdrop, { opacity: [1, 0] }, { stiffness: 360, damping: 34, mass: 0.8 });
  setTimeout(() => {
    backdrop.classList.remove('open');
  }, 220);
}

export function setupSheetSwipeDismiss() {
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const backdrop = document.getElementById('modal-backdrop');
      if (backdrop && backdrop.classList.contains('open')) {
        closeModal();
      }
    }
  });
  const handle = document.getElementById('modal-drag-handle');
  const panel = document.getElementById('modal-panel');
  if (!handle || !panel) return;

  let startY = 0;
  let currentY = 0;
  let dragging = false;

  handle.addEventListener('touchstart', e => {
    if (!e.touches || !e.touches.length) return;
    startY = e.touches[0].clientY;
    currentY = 0;
    dragging = true;
  }, { passive: true });

  handle.addEventListener('touchmove', e => {
    if (!dragging || !e.touches || !e.touches.length) return;
    const delta = e.touches[0].clientY - startY;
    if (delta > 0) {
      currentY = delta;
      panel.style.transform = `translateY(${delta}px)`;
    }
  }, { passive: true });

  handle.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    if (currentY > 95) {
      closeModal();
    } else {
      runSpring(panel, { transform: [`translateY(${currentY}px)`, 'translateY(0px)'] }, { stiffness: 420, damping: 28, mass: 0.8 });
    }
  });
}

// ==========================================
