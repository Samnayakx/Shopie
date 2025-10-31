document.getElementById('toggle').onclick = async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: false, world: "MAIN" },
      func: () => {
        console.log('[Shopie] Toggle called from popup');
        if (!window.__SHOPIE_UI__) {
          console.error('[Shopie] __SHOPIE_UI__ is undefined');
          return false;
        }
        if (typeof window.__SHOPIE_UI__.toggle !== 'function') {
          console.error('[Shopie] toggle is not a function');
          return false;
        }
        window.__SHOPIE_UI__.toggle();
        return true;
      }
    });
    if (results && results[0] && results[0].result === false) {
      console.error('[Shopie] Toggle failed');
    }
  } catch (error) {
    console.error('[Shopie] Error in toggle:', error);
  }
};

