# Shopie – AI Shopping Summary (Chrome MV3)

On any product page, Shopie extracts product signals and runs Chrome's **Built-in AI** (Gemini Nano) locally to produce a **Smart Summary**: Value Score (0–10), Pros/Cons, Key Specs, Fit Notes, Sustainability, and a Verdict. Runs offline-first; no server.

## Features
- **Summarizer API** → TL;DR for specs & reviews  
- **Prompt API + JSON Schema** → reliable structured Smart Summary  
- Floating panel (Alt+S) with copy-JSON  
- Privacy note and availability/download UI

## Install (Developer Mode)
1. `chrome://extensions` → enable **Developer mode**  
2. **Load unpacked** → select this folder  
3. Pin the extension  
4. Open a product page → press **Alt+S** → **Generate Summary**

> First use may **download the on-device model**. A status indicator appears.  
> Device/hardware requirements apply (see Chrome docs).

## Dev Notes
- Content script runs in **MAIN** world to access Built-in AI APIs.  
- If Summarizer/Prompt are **unavailable**, the panel shows a friendly message.  
- Optional Writer/Rewriter/Proofreader need Early Preview / origin trials.

## Docs
- Summarizer API (Chrome 138+): *developer.chrome.com/docs/ai/summarizer-api*  
- Prompt API + structured output (Chrome 137+): *developer.chrome.com/docs/ai/prompt-api*  

## License

Apache License 2.0

See [LICENSE](LICENSE) file for details.

