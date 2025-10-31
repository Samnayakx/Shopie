// content.js (MAIN world) – Panel bootstrap + AI flow wiring.
// Note: All modules loaded via manifest.json content_scripts array
(() => {
  console.log('[Shopie] Content script starting...');
  
  // Global feature flags (toggle in Options page)
  window.SHL_FLAGS = { useRewriter: false, useProofreader: false };

  const ui = mountPanel();
  
  // Check if UI mounted successfully
  if (!ui || !ui.el) {
    console.error('[Shopie] UI failed to mount');
    return;
  }
  console.log('[Shopie] Content script initialized successfully');
  
  const btn = ui.el.generateBtn;
  
  if (!btn) {
    console.error('[Shopie] Generate button not found');
    return;
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.altKey && e.key.toLowerCase() === 's') {
      ui.toggle();
      e.preventDefault();
    }
    if (e.key === 'Escape') {
      ui.hide();
      e.preventDefault();
    }
  });

  // Extract page data (prefer async variant that opens modals/expands reviews)
  const dataPromise = (window.extractProductSignalsAsync ? window.extractProductSignalsAsync(document) : Promise.resolve(extractProductSignals(document)));

  // Availability checks update the button state
  async function refreshAvailability() {
    const lmState = await checkLMAvailability();
    const sumState = await checkSummarizerAvailability();

    if (lmState === 'unavailable' || sumState === 'unavailable') {
      setPanelState(ui, { status: 'unavailable', note: 'Built-in AI unavailable. Update Chrome or device may not meet requirements.' });
      btn.disabled = true;
      return;
    }
    if (lmState === 'downloadable' || lmState === 'downloading' || sumState === 'downloadable' || sumState === 'downloading') {
      setPanelState(ui, { status: 'downloading' });
      btn.disabled = false; // keep enabled; we'll start download on click with user activation
      return;
    }
    setPanelState(ui, { status: 'ready' });
    btn.disabled = false;
  }
  refreshAvailability();

  btn.addEventListener('click', async () => {
    try {
      setPanelState(ui, { status: 'working', note: 'Summarizing size guide & reviews…' });
      if (ui.el && ui.el.result) {
        ui.el.result.innerHTML = `
          <div style="display:grid; gap:8px;">
            <div style="height:14px; border-radius:6px; background:linear-gradient(90deg,#0b1020 25%,#10172b 37%,#0b1020 63%); background-size:400% 100%; animation:sl-skel 1.2s infinite;"></div>
            <div style="height:14px; border-radius:6px; background:linear-gradient(90deg,#0b1020 25%,#10172b 37%,#0b1020 63%); background-size:400% 100%; animation:sl-skel 1.2s infinite;"></div>
            <div style="height:14px; border-radius:6px; width:70%; background:linear-gradient(90deg,#0b1020 25%,#10172b 37%,#0b1020 63%); background-size:400% 100%; animation:sl-skel 1.2s infinite;"></div>
          </div>
        `;
      }

      // Ensure extraction finished (includes attempts to open size guide and expand reviews)
      const data = await dataPromise;
      // 1) Summaries first (short text → better Prompt results)
      const specsSummary = await summarizeSpecs(data.specsText || '');
      const reviewsSummary = await summarizeReviews(data.reviewsText || '');

      // 2) Structured Smart Summary via Prompt API
      setPanelState(ui, { status: 'working', note: 'Reasoning locally with Gemini Nano…' });
      const smart = await promptSmartSummary({
        title: data.title || 'Not stated',
        brand: data.brand || 'Not stated',
        price: data.price || 'Not stated',
        specsSummary,
        reviewsSummary,
        storePolicies: data.storePolicies || ''
      });

      renderSmartSummary(ui, smart, { specsSummary, reviewsSummary, storePolicies: data.storePolicies });
      setPanelState(ui, { status: 'ready' });
    } catch (err) {
      console.error('[Shopie] Error:', err);
      setPanelState(ui, { status: 'error', note: String(err?.message || err) });
    }
  });
})();

