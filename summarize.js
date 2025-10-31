// Summaries for specs and reviews using the Summarizer API.
// Docs confirm global `Summarizer` with availability() and create().
// Ref: developer.chrome.com/docs/ai/summarizer-api
console.log('[Shopie] Loading ai/summarize.js...');
async function summarizeSpecs(text) {
  if (!text || text.trim().length < 20) {
    console.log('[Shopie] Size guide text too short or empty:', text?.length || 0);
    return '';
  }
  
  if (!('Summarizer' in self)) {
    console.warn('[Shopie] Summarizer API not available in this context');
    return '';
  }
  
  const availability = await Summarizer.availability();
  if (availability === 'unavailable') {
    console.warn('[Shopie] Summarizer unavailable');
    return '';
  }

  try {
    const summarizer = await Summarizer.create({
      type: "key-points",
      format: "markdown",
      length: "medium",
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => console.debug('[Shopie] Summarizer download', e.loaded));
      }
    });

    const result = await summarizer.summarize(text, { 
      context: "You are analyzing a size guide or fit chart for fashion/clothing. Extract key information including: size ranges available (XS-XXL or numerical), measurements in cm/inches for bust/waist/hip/chest/shoulder, international size conversions (US/UK/EU), fit notes, and any special sizing instructions. Present this as clear, shopper-friendly bullet points focusing on helping users choose the correct size."
    });
    console.log('[Shopie] Size guide summarized successfully');
    return result;
  } catch (err) {
    console.error('[Shopie] Error summarizing size guide:', err);
    return '';
  }
}

async function summarizeReviews(text) {
  if (!text || text.trim().length < 20) {
    console.log('[Shopie] Reviews text too short or empty:', text?.length || 0);
    return '';
  }
  
  if (!('Summarizer' in self)) {
    console.warn('[Shopie] Summarizer API not available in this context');
    return '';
  }
  
  const availability = await Summarizer.availability();
  if (availability === 'unavailable') {
    console.warn('[Shopie] Summarizer unavailable');
    return '';
  }

  try {
    const summarizer = await Summarizer.create({
      type: "key-points",
      format: "markdown",
      length: "short",
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => console.debug('[Shopie] Summarizer download', e.loaded));
      }
    });

    const result = await summarizer.summarize(text, { 
      context: "These are customer reviews for fashion/clothing products. Extract the most important feedback: fit and sizing feedback (true to size, runs small/large), material quality comments, comfort notes, style observations, and overall satisfaction sentiment. Present as ≤5 concise bullet points that help shoppers make a purchase decision."
    });
    console.log('[Shopie] Reviews summarized successfully');
    return result;
  } catch (err) {
    console.error('[Shopie] Error summarizing reviews:', err);
    return '';
  }
}

// Expose globally
window.summarizeSpecs = summarizeSpecs;
window.summarizeReviews = summarizeReviews;


