// ui.js – Shadow DOM panel UI
console.log('[Shopie] Loading ui.js...');
// Ensure window.__SHOPIE_UI__ always exists
window.__SHOPIE_UI__ = window.__SHOPIE_UI__ || {
  show: () => console.warn('[Shopie] UI not mounted'),
  hide: () => console.warn('[Shopie] UI not mounted'),
  toggle: () => console.warn('[Shopie] UI not mounted'),
  el: { generateBtn: null, dot: { className: '', textContent: '' }, note: { textContent: '' }, result: null, specs: null, reviews: null, snippets: null }
};

function mountPanel() {
  const panelId = 'shopie-panel';
  if (document.getElementById(panelId)) {
    console.log('[Shopie] Panel already exists, returning existing UI');
    return window.__SHOPIE_UI__;
  }

  try {
    console.log('[Shopie] Mounting panel...');

  const container = document.createElement('div');
  container.id = panelId;
  const shadow = container.attachShadow({ mode: 'open' });

  const cssText = `
:host { all: initial; }
:host { --sl-bg:#0f1115; --sl-elev:#151924; --sl-border:#1e2230; --sl-text:#e6e8ee; --sl-dim:#a8b1c4; --sl-accent:#4a7dff; --sl-accent-2:#22c55e; --sl-warn:#fbbf24; --sl-err:#ef4444; --sl-info:#38bdf8; --sl-radius:16px; --sl-radius-sm:10px; --sl-gap:12px; --sl-gap-sm:8px; --sl-shadow:0 10px 30px rgba(0,0,0,.35); --sl-tr:180ms cubic-bezier(.2,.8,.2,1); }
@keyframes sl-in { from { transform: translateY(8px) scale(.98); opacity: 0; } to { transform: none; opacity: 1; } }
@keyframes sl-pulse { 0% { transform: scale(1); opacity: .9; } 60% { transform: scale(1.25); opacity: .15; } 100% { transform: scale(1.35); opacity: 0; } }
.sl-card { position: fixed; bottom: 16px; right: 16px; width: 90%; max-width: 360px; min-width: 280px; background: var(--sl-bg, #0f1115); color: var(--sl-text, #e6e8ee); border-radius: var(--sl-radius, 16px); box-shadow: var(--sl-shadow, 0 10px 30px rgba(0,0,0,.35)); border:1px solid var(--sl-border, #1e2230); font: 14px/1.5 ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; z-index: 999999; transform-origin: 100% 100%; animation: sl-in .28s var(--sl-tr, ease); overflow: hidden; }
.sl-header { display:flex; align-items:center; justify-content:space-between; padding:10px 14px; border-bottom:1px solid var(--sl-border, #1e2230); cursor: grab; }
.sl-card.dragging, .sl-header:active { cursor: grabbing; box-shadow: 0 14px 36px rgba(0,0,0,.45); transition: box-shadow var(--sl-tr, ease); }
.sl-close { background:none; border:none; color: var(--sl-dim, #a8b1c4); cursor:pointer; font-size:16px; border-radius: 8px; padding:4px 6px; transition: color var(--sl-tr, ease), background var(--sl-tr, ease), transform var(--sl-tr, ease); }
.sl-close:hover { color: #fff; background: rgba(255,255,255,.06); }
.sl-close:active { transform: scale(.96); }
.sl-close:focus-visible { outline: 2px solid var(--sl-accent, #4a7dff); outline-offset:2px; }
.sl-status { position: relative; display:flex; align-items:center; gap:8px; padding:8px 14px; border-bottom:1px solid var(--sl-border, #1e2230); }
.sl-dot { position: relative; width:10px; height:10px; display:inline-block; border-radius:50%; background:#666; }
.sl-dot::after { content:""; position:absolute; inset:-4px; border-radius:inherit; opacity:0; }
.sl-dot.ready { background: var(--sl-accent-2, #22c55e); }
.sl-dot.ready::after { background: var(--sl-accent-2, #22c55e); animation: sl-pulse 1.6s ease-out infinite; }
.sl-dot.working { background: var(--sl-warn, #fbbf24); }
.sl-dot.downloading { background: var(--sl-info, #38bdf8); }
.sl-dot.unavailable, .sl-dot.error { background: var(--sl-err, #ef4444); }
.sl-note { color: var(--sl-dim, #a8b1c4); }
.sl-tabs { position:relative; display:flex; gap:6px; padding:8px 8px 0; flex-wrap:wrap; }
.sl-tab { position: relative; background:none; border:1px solid transparent; color:#bfc7da; padding:8px 10px; cursor:pointer; border-radius:10px; font-size:13px; transition: color var(--sl-tr, ease), background var(--sl-tr, ease), transform var(--sl-tr, ease); }
.sl-tab:hover { color:#fff; background:#121826; }
.sl-tab:active { transform: translateY(1px); }
.sl-tab:focus-visible { outline: 2px solid var(--sl-accent, #4a7dff); outline-offset:2px; }
.sl-tab-active { background:#141a28; color:#fff; }
.sl-tab-active::after { content:""; position:absolute; left:10px; right:10px; bottom:-2px; height:2px; background: linear-gradient(90deg, transparent, var(--sl-accent, #4a7dff), transparent); border-radius: 2px; }
.sl-body { padding:10px 12px 12px; max-height: 52vh; overflow:auto; }
.sl-pane { display:none; }
.sl-pane-active { display:block; }
.sl-generate { display:inline-grid; grid-auto-flow: column; align-items:center; gap:8px; margin-bottom:8px; padding:9px 13px; background: var(--sl-accent, #4a7dff); border:none; border-radius:10px; color:#fff; cursor:pointer; transition: box-shadow var(--sl-tr, ease), transform var(--sl-tr, ease), background var(--sl-tr, ease), opacity var(--sl-tr, ease); box-shadow: 0 6px 18px rgba(74,125,255,.35); }
.sl-generate:hover { box-shadow: 0 10px 22px rgba(74,125,255,.45); transform: translateY(-1px); }
.sl-generate:active { transform: translateY(0); }
.sl-generate:disabled { opacity:.6; cursor:not-allowed; box-shadow:none; }
.sl-result { display:block; padding:10px; background:#0e1220; border:1px solid var(--sl-border, #1e2230); border-radius:12px; }
.sl-top { display:flex; gap:12px; align-items:center; margin-bottom:12px; }
.sl-score { width:52px; height:52px; border-radius:12px; background:#12182a; display:grid; place-items:center; font-weight:700; position: relative; }
.sl-score svg { position:absolute; inset:0; }
.sl-score span { position: relative; z-index:1; }
.sl-title { font-weight:700; font-size:15px; }
.sl-meta { color: var(--sl-dim, #a8b1c4); font-size:12px; }
.sl-section { margin:12px 0; }
.sl-section h4 { margin:0 0 6px; font-size:13px; color:#cbd3e6; letter-spacing:.2px; }
.sl-badges { display:flex; gap:8px; align-items:center; margin-bottom:6px; }
.sl-badge { background:#0d1424; border:1px solid var(--sl-border, #1e2230); color:#cbd3e6; border-radius:999px; padding:3px 8px; font-size:12px; }
.sl-bars { display:flex; gap:8px; }
.sl-bar { flex:1; height:8px; background:#12182a; border-radius:999px; overflow:hidden; border:1px solid var(--sl-border, #1e2230); }
.sl-bar > i { display:block; height:100%; background: var(--sl-accent-2, #22c55e); width:0%; transition: width 500ms var(--sl-tr, ease); }
.sl-bar.neg > i { background: var(--sl-err, #ef4444); }
.sl-verdict { padding:10px; background:#0f1526; border:1px dashed var(--sl-border, #1e2230); border-radius:10px; }
.sl-footer { padding:8px 14px; border-top:1px solid var(--sl-border, #1e2230); color: var(--sl-dim, #a8b1c4); }
pre { white-space:pre-wrap; }
.sl-list { margin: 6px 0 0; padding-left: 18px; }
.sl-list li { margin: 4px 0; }
.sl-progress { height:6px; margin-left:auto; background:#0d1424; border-radius:999px; border:1px solid var(--sl-border, #1e2230); overflow:hidden; width:120px; }
.sl-progress > i { display:block; height:100%; width:0%; background: linear-gradient(90deg, var(--sl-info, #38bdf8), #7dd3fc); transition: width 400ms var(--sl-tr, ease); }
.sl-spark { height:28px; width: 100%; display:block; }
@media (max-width: 480px) { .sl-card { width: calc(100% - 32px); max-width: none; right: 16px; left: 16px; } .sl-body { padding:8px 10px 10px; } }
@media (max-width: 360px) { .sl-tabs { gap:4px; } .sl-tab { padding:6px 8px; font-size:12px; } }
@media (max-height: 600px) { .sl-body { max-height: 42vh; } }
`;

  shadow.innerHTML = `
    <style>${cssText}</style>
    <section class="sl-card" role="dialog" aria-label="Shopie Panel" aria-modal="false">
      <header class="sl-header">
        <strong>Shopie</strong>
        <button class="sl-close" aria-label="Close">✕</button>
      </header>

      <div class="sl-status">
        <span class="sl-dot"></span>
        <span class="sl-note">Checking model…</span>
        <div class="sl-progress" aria-hidden="true" style="display:none;"><i></i></div>
      </div>

      <div class="sl-tabs">
        <button class="sl-tab sl-tab-active" data-tab="summary">Summary</button>
        <button class="sl-tab" data-tab="specs">Size Guide</button>
        <button class="sl-tab" data-tab="reviews">Reviews</button>
      </div>

        <div class="sl-body">
          <div class="sl-pane sl-pane-active" id="sl-pane-summary">
            <button class="sl-generate" disabled>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
              Generate Summary
            </button>
            <div class="sl-result"></div>
          </div>
          <div class="sl-pane" id="sl-pane-specs"><div class="sl-specs"></div><svg class="sl-spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"></svg><small>Fashion size charts, measurements, and fit information</small></div>
          <div class="sl-pane" id="sl-pane-reviews"><div class="sl-reviews"></div><small>Customer review summaries and sentiment analysis</small></div>
        </div>

      <footer class="sl-footer">
        <small>Alt+S to toggle • ESC to close</small>
      </footer>
    </section>
  `;

  document.documentElement.appendChild(container);

  const $ = (sel) => shadow.querySelector(sel);
  const el = {
    root: container,
    card: shadow.querySelector('.sl-card'),
    header: shadow.querySelector('.sl-header'),
    closeBtn: $('.sl-close'),
    note: $('.sl-note'),
    dot: $('.sl-dot'),
    tabs: shadow.querySelectorAll('.sl-tab'),
    panes: shadow.querySelectorAll('.sl-pane'),
    generateBtn: $('.sl-generate'),
    result: $('.sl-result'),
    specs: $('.sl-specs'),
    reviews: $('.sl-reviews'),
    progress: shadow.querySelector('.sl-progress'),
    progressBar: shadow.querySelector('.sl-progress > i')
  };

  // Tab switching
  el.tabs.forEach(btn => btn.addEventListener('click', () => {
    el.tabs.forEach(b => b.classList.remove('sl-tab-active'));
    el.panes.forEach(p => p.classList.remove('sl-pane-active'));
    btn.classList.add('sl-tab-active');
    shadow.getElementById('sl-pane-' + btn.dataset.tab).classList.add('sl-pane-active');
  }));

  // Draggable panel (drag by header)
  (function enableDrag() {
    if (!el.card || !el.header) return;

    // Restore saved position if present
    try {
      const saved = JSON.parse(localStorage.getItem('shopie:pos') || 'null');
      if (saved && Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        el.card.style.left = saved.left + 'px';
        el.card.style.top = saved.top + 'px';
        el.card.style.right = 'auto';
        el.card.style.bottom = 'auto';
      }
    } catch {}

    let dragging = false, startX = 0, startY = 0, startLeft = 0, startTop = 0;

    function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

    function onPointerMove(e) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const w = el.card.offsetWidth;
      const h = el.card.offsetHeight;
      const maxLeft = Math.max(0, window.innerWidth - w);
      const maxTop = Math.max(0, window.innerHeight - h);
      const left = clamp(startLeft + dx, 0, maxLeft);
      const top = clamp(startTop + dy, 0, maxTop);
      el.card.style.left = left + 'px';
      el.card.style.top = top + 'px';
      el.card.style.right = 'auto';
      el.card.style.bottom = 'auto';
    }

    function onPointerUp() {
      if (!dragging) return;
      dragging = false;
      el.card.classList.remove('dragging');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      const rect = el.card.getBoundingClientRect();
      try { localStorage.setItem('shopie:pos', JSON.stringify({ left: rect.left, top: rect.top })); } catch {}
    }

    el.header.addEventListener('pointerdown', (e) => {
      if (e.target === el.closeBtn) return;
      dragging = true;
      el.card.classList.add('dragging');
      startX = e.clientX;
      startY = e.clientY;
      const rect = el.card.getBoundingClientRect();
      startLeft = rect.left;
      startTop = rect.top;
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    });
  })();

  // Show/hide
  const api = {
    show() { 
      console.log('[Shopie] Show called');
      container.style.display = 'block'; 
    },
    hide() { 
      console.log('[Shopie] Hide called');
      container.style.display = 'none'; 
    },
    toggle() { 
      const current = container.style.display || window.getComputedStyle(container).display;
      console.log('[Shopie] Toggle called, current display:', current);
      container.style.display = (current === 'none' || current === '') ? 'block' : 'none';
      console.log('[Shopie] New display:', container.style.display);
    },
    el // Expose elements
  };
  el.closeBtn.addEventListener('click', api.hide);
  // Ensure panel starts visible
  container.style.display = 'block';

  window.__SHOPIE_UI__ = api;
  console.log('[Shopie] Panel mounted successfully');
  return window.__SHOPIE_UI__;
  } catch (err) {
    console.error('[Shopie] Failed to mount UI:', err);
    return window.__SHOPIE_UI__;
  }
}

function setPanelState(ui, { status, note = '', progress = 0 }) {
  if (!ui || !ui.el) return;
  const { dot, note: noteEl, progress: prog, progressBar, generateBtn } = ui.el;

  if (dot) {
    dot.className = 'sl-dot ' + (status || '');
  }
  if (noteEl) {
    noteEl.textContent = note || (
      status === 'ready' ? 'Model ready' :
      status === 'working' ? 'Working…' :
      status === 'downloading' ? 'Downloading model…' :
      status === 'unavailable' ? 'Unavailable' :
      status === 'error' ? 'Something went wrong' : ''
    );
  }
  if (prog && progressBar) {
    if (status === 'downloading') {
      prog.style.display = 'block';
      const pct = Math.max(0, Math.min(100, Number(progress) || 10));
      progressBar.style.width = pct + '%';
    } else {
      prog.style.display = 'none';
      progressBar.style.width = '0%';
    }
  }
  if (generateBtn) {
    if (status === 'working') {
      generateBtn.disabled = true;
      generateBtn.style.opacity = '.85';
    } else if (status === 'ready') {
      generateBtn.disabled = false;
      generateBtn.style.opacity = '1';
    }
  }
}

// Formatting helpers for bullet-friendly panes
function slEscapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
}

function formatBullets(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)
    .map(l => l.replace(/^[-*•·]+\s*/, '').replace(/^[0-9]+[.)]\s+/, '').replace(/^\*\s*\*/, '').trim())
    .filter(Boolean);
  if (lines.length === 0) return '<em>No content detected.</em>';
  const items = lines.map(l => `<li>${slEscapeHTML(l)}</li>`).join('');
  return `<ul class="sl-list">${items}</ul>`;
}

function renderSnippets(ui, data) {
  // Removed - tab no longer exists
}

function renderSmartSummary(ui, smart, aux) {
  if (!ui || !ui.el || !ui.el.result) return;
  const { specsSummary, reviewsSummary } = aux || {};
  const score = Math.max(0, Math.min(10, Number(smart.value_score ?? 0)));
  const pct = (score / 10) * 100;

  const R = 26, C = 2 * Math.PI * R, filled = (pct / 100) * C;

  const pros = Array.isArray(smart.pros) ? smart.pros : [];
  const cons = Array.isArray(smart.cons) ? smart.cons : [];
  const total = Math.max(1, pros.length + cons.length);
  const prosPct = Math.round((pros.length / total) * 100);
  const consPct = 100 - prosPct;

  const html = `
    <div class="sl-top">
      <div class="sl-score" title="Value score">
        <svg viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="30" r="${R}" stroke="#182036" stroke-width="6" fill="none"></circle>
          <circle cx="30" cy="30" r="${R}" stroke="url(#g1)" stroke-width="6" fill="none"
                  stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C - filled}"
                  transform="rotate(-90 30 30)"></circle>
          <defs>
            <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#22c55e"/>
              <stop offset="100%" stop-color="#4ade80"/>
            </linearGradient>
          </defs>
        </svg>
        <span>${score.toFixed(1)}</span>
      </div>
      <div>
        <div class="sl-title">${smart.title || 'Not stated'}</div>
        <div class="sl-meta">${smart.brand || 'Not stated'} • ${smart.price || 'Not stated'}</div>
      </div>
    </div>

    <div class="sl-section">
      <div class="sl-badges">
        <span class="sl-badge">Pros: ${pros.length}</span>
        <span class="sl-badge">Cons: ${cons.length}</span>
      </div>
      <div class="sl-bars" aria-hidden="true">
        <div class="sl-bar"><i style="width:${prosPct}%;"></i></div>
        <div class="sl-bar neg"><i style="width:${consPct}%;"></i></div>
      </div>
    </div>

    <div class="sl-section">
      <h4>Pros</h4>
      <ul>${pros.map(p => `<li>${p}</li>`).join('')}</ul>
    </div>
    <div class="sl-section">
      <h4>Cons</h4>
      <ul>${cons.map(c => `<li>${c}</li>`).join('')}</ul>
    </div>
    <div class="sl-section">
      <h4>Key Specs</h4>
      <ul>${(smart.key_specs || []).map(s => `<li>${s}</li>`).join('')}</ul>
    </div>
    <div class="sl-section"><strong>Fit notes:</strong> ${smart.fit_notes || 'Not stated'}</div>
    <div class="sl-section">
      <strong>Sustainability:</strong>
      <ul>${(smart.sustainability?.signals || []).map(s => `<li>${s}</li>`).join('')}</ul>
      <em>${smart.sustainability?.caveat || ''}</em>
    </div>
    <div class="sl-verdict"><strong>Verdict:</strong> ${smart.verdict || '—'}</div>
  `;
  ui.el.result.innerHTML = html;

  if (ui.el.specs) {
    const src = (smart.key_specs && smart.key_specs.length) ? smart.key_specs.join('\n') : (specsSummary || '');
    ui.el.specs.innerHTML = src ? formatBullets(src) : '<em>No size guide detected on this page.</em>';
    try {
      const nums = (src.match(/\b\d+(?:\.\d+)?\b/g) || []).slice(0, 10).map(n => Number(n));
      const svg = ui.el.specs.parentNode.querySelector('.sl-spark');
      if (svg && nums.length > 1) {
        const max = Math.max(...nums), min = Math.min(...nums);
        const norm = nums.map((v, i) => {
          const x = (i / (nums.length - 1)) * 100;
          const y = 28 - (((max === min ? 0.5 : (v - min) / (max - min)) * 26) + 1);
          return `${x.toFixed(2)},${y.toFixed(2)}`;
        }).join(' ');
        svg.innerHTML = `<polyline points="${norm}" fill="none" stroke="#4a7dff" stroke-width="2"/><circle r="2" cx="0" cy="0" fill="#4a7dff" opacity=".0"/>`;
      } else if (svg) {
        svg.innerHTML = '';
      }
    } catch {}
  }
  if (ui.el.reviews) {
    ui.el.reviews.innerHTML = reviewsSummary ? formatBullets(reviewsSummary) : '<em>No reviews detected on this page.</em>';
  }
}

// Expose functions globally
window.mountPanel = mountPanel;
window.setPanelState = setPanelState;
window.renderSnippets = renderSnippets;
window.renderSmartSummary = renderSmartSummary;

