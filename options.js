const els = {
  rewriter: document.getElementById('rewriter'),
  proofreader: document.getElementById('proofreader')
};

chrome.storage.sync.get(['SHL_FLAGS'], ({ SHL_FLAGS }) => {
  const flags = SHL_FLAGS || { useRewriter: false, useProofreader: false };
  els.rewriter.checked = !!flags.useRewriter;
  els.proofreader.checked = !!flags.useProofreader;
});

for (const k of ['rewriter','proofreader']) {
  els[k].addEventListener('change', async () => {
    const flags = {
      useRewriter: els.rewriter.checked,
      useProofreader: els.proofreader.checked
    };
    await chrome.storage.sync.set({ SHL_FLAGS: flags });
    alert('Saved.');
  });
}

