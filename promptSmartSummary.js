// Prompt API with JSON Schema structured output.
// Ref: developer.chrome.com/docs/ai/prompt-api and structured-output page.
console.log('[Shopie] Loading ai/promptSmartSummary.js...');

const SMART_SCHEMA = {
  "type":"object",
  "required":["title","brand","price","pros","cons","key_specs","value_score","fit_notes","sustainability","verdict"],
  "properties":{
    "title":{"type":"string"},
    "brand":{"type":"string"},
    "price":{"type":"string"},
    "key_specs":{"type":"array","items":{"type":"string"},"maxItems":7},
    "pros":{"type":"array","items":{"type":"string"},"maxItems":6},
    "cons":{"type":"array","items":{"type":"string"},"maxItems":6},
    "value_score":{"type":"number","minimum":0,"maximum":10},
    "fit_notes":{"type":"string"},
    "sustainability":{
      "type":"object",
      "required":["signals","caveat"],
      "properties":{
        "signals":{"type":"array","items":{"type":"string"}},
        "caveat":{"type":"string"}
      }
    },
    "verdict":{"type":"string"}
  }
};

async function checkLMAvailability() {
  if (!('LanguageModel' in self)) return 'unavailable';
  try {
    return await LanguageModel.availability(); // 'unavailable' | 'downloadable' | 'downloading' | 'available' (a.k.a downloaded/ready)
  } catch { return 'unavailable'; }
}

async function checkSummarizerAvailability() {
  if (!('Summarizer' in self)) return 'unavailable';
  try { return await Summarizer.availability(); } catch { return 'unavailable'; }
}

async function promptSmartSummary(bundle) {
  if (!('LanguageModel' in self)) throw new Error('Prompt API unavailable');

  // Trigger download on user activation path; show progress via monitor
  const session = await LanguageModel.create({
    monitor(m) {
      m.addEventListener('downloadprogress', (e) => {
        console.debug('[Shopie] LM download', e.loaded);
      });
    }
  });

  const system = [
    'You are Shopie, an impartial shopping analyst.',
    'Use ONLY the provided text. If unknown, output "Not stated".',
    'Return concise shopper-friendly bullets (≤12 words each).',
    'Value score is 0–10 (quality & features vs price).',
    'No hallucinated specs.'
  ].join('\n');

  const prompt = `${system}\n\nPageData:\n${JSON.stringify(bundle)}`;

  const raw = await session.prompt(prompt, { responseConstraint: SMART_SCHEMA });
  let parsed;
  try { parsed = JSON.parse(raw); } catch(e) {
    console.warn('[Shopie] JSON parse failed, falling back to safe object');
    parsed = { title: bundle.title || 'Not stated', brand: bundle.brand || 'Not stated', price: bundle.price || 'Not stated',
      key_specs: [], pros: [], cons: [], value_score: 0, fit_notes: 'Not stated', sustainability: { signals: [], caveat: '' }, verdict: '' };
  }
  return parsed;
}

// Expose globally
window.checkLMAvailability = checkLMAvailability;
window.checkSummarizerAvailability = checkSummarizerAvailability;
window.promptSmartSummary = promptSmartSummary;


