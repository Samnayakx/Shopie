// scrape.js – Extract product data via JSON-LD first, then DOM heuristics.
console.log('[Shopie] Loading scrape.js...');
function getJSONLDSafely(doc) {
  console.log('[Shopie] Scanning for JSON-LD product data...');
  const scripts = [...doc.querySelectorAll('script[type="application/ld+json"]')];
  for (const s of scripts) {
    try {
      const obj = JSON.parse(s.textContent || '{}');
      const items = Array.isArray(obj) ? obj : (obj['@graph'] || [obj]);
      for (const it of items) {
        if ((it['@type'] || it.type) && String(it['@type'] || it.type).toLowerCase().includes('product')) return it;
      }
    } catch {}
  }
  return null;
}

function text(el) { return (el && ('innerText' in el) ? el.innerText : (el?.textContent || '')).trim(); }

function extractProductSignals(doc) {
  const ld = getJSONLDSafely(doc);
  let title = ld?.name || '';
  let brand = (typeof ld?.brand === 'string' ? ld.brand : ld?.brand?.name) || '';
  let price = ld?.offers?.price ? `${ld.offers.priceCurrency || ''} ${ld.offers.price}`.trim() : '';

  if (!title) title = text(doc.querySelector('h1')) || text(doc.querySelector('meta[property="og:title"]'));
  if (!brand) brand = text(doc.querySelector('[itemprop="brand"], [data-brand], .brand, .byline'));
  if (!price) {
    const bodyText = text(doc.body);
    const m = bodyText.match(/([$€£₹]\s?\d[\d,]*(?:\.\d{2})?)/);
    price = m ? m[1] : '';
  }

  // Size Guide: comprehensive search for size charts and fit information
  let specsText = '';
  console.log('[Shopie] Looking for size guide/chart information...');
  
  // Try multiple strategies for finding size guides
  const specStrategies = [
    // Direct size guide sections
    () => {
      const selectors = [
        // Size guide specific
        '#size-guide, .size-guide, [id*="size-guide"], [class*="size-guide"]',
        '.size-chart, .sizechart, .sizeGuide, .sizing-guide',
        'section[class*="size"], section[class*="chart"]',
        '[data-size-guide], [data-size-chart]',
        // Traditional specs as fallback
        '#specs, .specs, [id*="spec"], [class*="spec"]',
        'section[class*="spec"], div[class*="spec"]',
        '[itemscope][itemtype*="Product"]',
        '.product-specs, .product-details, .specifications'
      ];
      for (const sel of selectors) {
        const nodes = doc.querySelectorAll(sel);
        for (const node of nodes) {
          if (node && /size|chart|guide|spec|detail|attribute/i.test(node.textContent || '')) {
            const result = text(node);
            if (result.length > 50) {
              console.log('[Shopie] Found size guide via selectors');
              return result;
            }
          }
        }
      }
    },
    
    // Product attributes/details sections
    () => {
      const attrSelectors = [
        'dl dt, dd', // definition lists (common for specs)
        '.attributes, .product-attributes',
        '[data-test*="spec"], [data-test*="attribute"]',
        'ul.product-features, ul.features, ul.product-details'
      ];
      for (const sel of attrSelectors) {
        const nodes = doc.querySelectorAll(sel);
        if (nodes.length > 3) {
          let combined = Array.from(nodes).map(n => text(n)).filter(t => t.length > 5).join('\n');
          if (combined.length > 100) return combined;
        }
      }
    },
    
    // Look for images containing size guides or charts
    () => {
      console.log('[Shopie] Checking for size guide images...');
      const images = doc.querySelectorAll('img');
      const sizeGuideImages = [];
      
      for (const img of images) {
        const src = (img.src || '').toLowerCase();
        const alt = (img.alt || '').toLowerCase();
        const title = (img.title || '').toLowerCase();
        const classes = (img.className || '').toLowerCase();
        const parent = img.closest('div, section, figure, a');
        const parentText = parent ? text(parent).toLowerCase() : '';
        
        // Check for size guide indicators
        const hasSizeGuideKeywords = /size[_-]?(chart|guide)|sizing|measurement|fit[_-]?guide/i.test(src + alt + title + classes + parentText);
        const hasSizePatterns = /XS|S|M|L|XL|XXL|XS\/S|S\/M|M\/L|XL\/XXL/i.test(alt + title);
        
        if (hasSizeGuideKeywords || hasSizePatterns) {
          // Extract nearby text that might describe the image
          let imageContext = '';
          if (parent) {
            const contextText = text(parent);
            imageContext = `[Image: ${alt || title || 'size chart'}]\n\n${contextText}`;
          } else {
            imageContext = `[Image: ${alt || title || 'size guide/chart'}]\n\n[Size guide image detected but OCR not implemented. Check the product page for image.]`;
          }
          sizeGuideImages.push(imageContext);
        }
      }
      
      if (sizeGuideImages.length > 0) {
        const combined = sizeGuideImages.join('\n\n---\n\n');
        console.log('[Shopie] Found', sizeGuideImages.length, 'size guide images');
        return combined;
      }
    },
    
    // Tables (commonly used for size guides and specs)
    () => {
      const tables = doc.querySelectorAll('table');
      console.log('[Shopie] Checking', tables.length, 'tables for size guide content...');
      
      // First pass: Look specifically for size guide tables
      for (const table of tables) {
        const tableText = text(table);
        const tableHtml = table.innerHTML.toLowerCase();
        
        // Look for size guide patterns in tables
        const hasSizeKeywords = /size|inches?|cm|bust|waist|hip|chest|length|fit|measurement|sizing/i.test(tableText);
        const hasMeasurements = /\d+\.?\d*\s*(cm|in|inches?|mm)/i.test(tableText);
        const hasInternationalSizes = /UK|US|EU|FR|IT|JP|AU/i.test(tableText);
        
        // Check if table has header or first row with size info
        const headers = Array.from(table.querySelectorAll('th')).map(th => text(th));
        const hasSizeHeaders = headers.some(h => /size|XS|S|M|L|XL|XXL|UK|US|EU/i.test(h));
        const hasMeasureHeaders = headers.some(h => /bust|waist|hip|chest|shoulder|length|width|height/i.test(h));
        
        // Look for tables that might contain size guides
        const rowCount = table.querySelectorAll('tr').length;
        const cellCount = table.querySelectorAll('td').length;
        
        if (rowCount > 2 && cellCount > 3) {
          // High confidence size guide tables
          if ((hasSizeKeywords || hasMeasurements || hasInternationalSizes) && (hasSizeHeaders || hasMeasureHeaders)) {
            console.log('[Shopie] Found high-confidence size guide table');
            return tableText;
          }
        }
      }
      
      // Second pass: Look for any substantial table with size-related content
      for (const table of tables) {
        const tableText = text(table);
        const rowCount = table.querySelectorAll('tr').length;
        const cellCount = table.querySelectorAll('td').length;
        
        if (rowCount > 3 && cellCount > 4 && tableText.length > 100) {
          const hasSizeRelated = /size|sizing|fit|measurement/i.test(tableText);
          if (hasSizeRelated) {
            console.log('[Shopie] Found table with size-related content');
            return tableText;
          }
        }
      }
      
      // Last resort: return any large table
      for (const table of tables) {
        const tableText = text(table);
        const rowCount = table.querySelectorAll('tr').length;
        const cellCount = table.querySelectorAll('td').length;
        
        if (rowCount > 3 && cellCount > 4 && tableText.length > 150) {
          console.log('[Shopie] Found general table as fallback');
          return tableText;
        }
      }
    },
    
    // JSON-LD structured data
    () => {
      const ld = getJSONLDSafely(doc);
      if (ld) {
        let specs = [];
        if (ld.additionalProperty) {
          specs = ld.additionalProperty.map(p => `${p.name}: ${p.value}`).join('\n');
        }
        if (ld.category || ld.brand) {
          if (ld.category) specs.push(`Category: ${ld.category}`);
          if (ld.brand) specs.push(`Brand: ${ld.brand}`);
        }
        if (specs.length > 0) return specs.join('\n');
      }
    }
  ];
  
  for (const strategy of specStrategies) {
    const result = strategy();
    if (result && result.length > 30) {
      specsText = result;
      break;
    }
  }

  // Reviews: precise search for actual review content only
  let reviewsText = '';
  
  const reviewStrategies = [
    // Strategy 1: Look for individual review items (most reliable)
    () => {
      console.log('[Shopie] Looking for individual review items...');
      const reviewItemSelectors = [
        // Common review item patterns
        '[itemprop="review"]',
        '.review-item, .review-entry, .single-review, [data-review-id]',
        'li.review, article.review, div.review-entry',
        // E-commerce specific
        '.customer-review, .product-review, .review-card',
        '[class*="Review"] article, [class*="Review"] li, [class*="Review"] div'
      ];
      
      const reviewItems = new Set();
      for (const sel of reviewItemSelectors) {
        doc.querySelectorAll(sel).forEach(item => reviewItems.add(item));
      }
      
      if (reviewItems.size > 0) {
        // Extract text from each review item individually
        const itemTexts = Array.from(reviewItems).map(item => {
          const itemText = text(item);
          return itemText.length > 20 ? itemText : null;
        }).filter(Boolean);
        
        if (itemTexts.length > 0) {
          const combined = itemTexts.join('\n\n---\n\n').slice(0, 20000);
          console.log('[Shopie] Found', itemTexts.length, 'individual review items, length:', combined.length);
          return combined;
        }
      }
    },
    
    // Strategy 2: Find review container by reviewing nearby star ratings
    () => {
      console.log('[Shopie] Looking for review sections by proximity to ratings...');
      const starElements = doc.querySelectorAll('svg[class*="star"], [class*="star"][class*="Rating"], span[class*="Star"], [data-rating]');
      
      if (starElements.length === 0) return null;
      
      // Find the closest common ancestor that likely contains all reviews
      const containers = new Set();
      starElements.forEach(star => {
        // Go up to find review container
        let parent = star.parentElement;
        let depth = 0;
        while (parent && depth < 5) {
          const classes = parent.className || '';
          const id = parent.id || '';
          if ((classes.includes('review') || id.includes('review') || classes.includes('Review')) && 
              parent.textContent.length > 500) {
            containers.add(parent);
            break;
          }
          parent = parent.parentElement;
          depth++;
        }
      });
      
      if (containers.size > 0) {
        const reviews = Array.from(containers).map(c => text(c)).join('\n\n');
        if (reviews.length > 300) {
          console.log('[Shopie] Found reviews via star-rating proximity, length:', reviews.length);
          return reviews.slice(0, 20000);
        }
      }
    },
    
    // Strategy 3: Look for sections that likely contain review lists
    () => {
      console.log('[Shopie] Looking for structured review sections...');
      const sectionSelectors = [
        'section[id*="review"], section[class*="Review"]',
        '[data-section="reviews"], [data-module="reviews"]',
        '#reviews, .reviews-container, .review-section'
      ];
      
      for (const sel of sectionSelectors) {
        const sections = doc.querySelectorAll(sel);
        for (const section of sections) {
          const sectionText = text(section);
          
          // Must have multiple review-like entries
          if (sectionText.length > 500) {
            // Look for patterns that indicate actual reviews
            const hasMultipleDates = (sectionText.match(/\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec/g) || []).length > 3;
            const hasReviewPatterns = /\d+\.\d+.*stars?|rated|reviewed|verified purchase|customer says/i.test(sectionText);
            
            if (hasMultipleDates || hasReviewPatterns) {
              console.log('[Shopie] Found structured review section, length:', sectionText.length);
              return sectionText.slice(0, 20000);
            }
          }
        }
      }
    },
    
    // Strategy 4: JSON-LD aggregate rating data
    () => {
      const ld = getJSONLDSafely(doc);
      if (ld && ld.aggregateRating) {
        let reviewData = [];
        if (ld.aggregateRating.ratingValue) reviewData.push(`Overall Rating: ${ld.aggregateRating.ratingValue}/5`);
        if (ld.aggregateRating.reviewCount) reviewData.push(`Review Count: ${ld.aggregateRating.reviewCount}`);
        if (reviewData.length > 0) {
          console.log('[Shopie] Found review data from JSON-LD');
          return reviewData.join('\n');
        }
      }
    }
  ];
  
  for (let i = 0; i < reviewStrategies.length; i++) {
    console.log(`[Shopie] Trying review extraction strategy ${i + 1}...`);
    const result = reviewStrategies[i]();
    if (result && result.length > 20) {
      reviewsText = result;
      console.log('[Shopie] ✓ Successfully extracted reviews via strategy', i + 1);
      console.log('[Shopie] Reviews preview (first 200 chars):', reviewsText.slice(0, 200));
      break;
    } else {
      console.log(`[Shopie] Strategy ${i + 1} did not find reviews`);
    }
  }
  
  if (!reviewsText || reviewsText.length < 20) {
    console.warn('[Shopie] ❌ No reviews extracted after trying all', reviewStrategies.length, 'strategies');
    console.log('[Shopie] Tip: Check the "What data was used?" tab to see what was found');
  } else {
    console.log('[Shopie] Total reviews text length:', reviewsText.length);
  }

  // Store policies: look for return/warranty keywords
  const policyNode = [...doc.querySelectorAll('section, details, div, article')].find(n => /return|warranty|guarantee/i.test(n.innerText || ''));
  const storePolicies = text(policyNode);

  const result = { title, brand, price, specsText, reviewsText, storePolicies };
  
  // Debug logging
  console.log('[Shopie] Data extraction results:');
  console.log('  Title:', title ? title.slice(0, 50) : '(empty)');
  console.log('  Brand:', brand || '(empty)');
  console.log('  Price:', price || '(empty)');
  console.log('  Specs length:', specsText?.length || 0);
  console.log('  Reviews length:', reviewsText?.length || 0);
  console.log('  Store Policies:', storePolicies ? 'found' : '(empty)');
  
  return result;
}

// Expose globally
window.extractProductSignals = extractProductSignals;

// ---- Async helpers to improve extraction for hidden/lazy content ----
function sleep(ms) { return new Promise(res => setTimeout(res, ms)); }

async function tryOpenSizeGuide(doc) {
  try {
    const triggers = [
      'a[href*="size" i]',
      'button[href*="size" i]',
      'button[aria-label*="size" i]',
      'button:has(svg[aria-label*="size" i])',
      'button:has(span:matches-css-before(content:"Size"))',
      'button, a, div, span'
    ];
    // Prioritize obvious labels
    const candidates = [...doc.querySelectorAll(triggers.join(','))].filter(el => {
      const t = (el.innerText || el.textContent || '').toLowerCase();
      const a = (el.getAttribute('aria-label') || '').toLowerCase();
      const cls = (el.className || '').toLowerCase();
      return /size\s*(guide|chart)|size\s*guide|size\s*chart/.test(t) || /size/.test(a) || /size[-_]?guide|size[-_]?chart/.test(cls);
    });
    if (candidates.length) {
      // Click the first visible
      const btn = candidates.find(el => el.offsetParent !== null) || candidates[0];
      btn.click();
      await sleep(700);
    }
  } catch {}
}

async function tryExpandReviews(doc) {
  try {
    // Expand "read more" within reviews
    const expanders = [...doc.querySelectorAll('button, a')].filter(el => /read\s*more|more|expand/i.test(el.innerText || el.textContent || '') && /review|comment|text/i.test((el.closest('[class], section, article')?.className || '')));
    for (const el of expanders.slice(0, 10)) { try { el.click(); } catch {} }
    // Load more reviews if a button exists
    const loaders = [...doc.querySelectorAll('button, a')].filter(el => /load\s*more|more\s*reviews|next/i.test(el.innerText || el.textContent || ''));
    if (loaders.length) { try { loaders[0].click(); } catch {} }
    await sleep(900);
  } catch {}
}

// Public async variant used by content script to improve coverage for hidden modals
async function extractProductSignalsAsync(doc) {
  await tryOpenSizeGuide(doc);
  await tryExpandReviews(doc);
  // Now run the regular extractor over the updated DOM
  return extractProductSignals(doc);
}

window.extractProductSignalsAsync = extractProductSignalsAsync;

