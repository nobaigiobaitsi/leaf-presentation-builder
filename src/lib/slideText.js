const minimumBodySize = 12;

export function overflows(box) {
  return box.scrollHeight > box.clientHeight || box.scrollWidth > box.clientWidth;
}

// Measure in the slide's own CSS pixels, independent of the preview's scale.
export function fitSlideText(slide) {
  for (const box of slide.querySelectorAll('[data-fit]')) {
    box.style.removeProperty('font-size');
    if (!overflows(box)) continue;

    let high = Math.floor(parseFloat(getComputedStyle(box).fontSize)) - 1;
    let low = box.matches('.description-space, .features-space') ? minimumBodySize : 8;
    let best = low;
    while (low <= high) {
      const size = Math.floor((low + high) / 2);
      box.style.fontSize = size + 'px';
      if (overflows(box)) {
        high = size - 1;
      } else {
        best = size;
        low = size + 1;
      }
    }
    box.style.fontSize = best + 'px';
  }
}

function splitDescription(text, fits) {
  const parts = [];
  let remaining = text;
  while (!fits(remaining, parts.length)) {
    const chars = Array.from(remaining);
    let low = 1;
    let high = chars.length - 1;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (fits(chars.slice(0, mid).join(''), parts.length)) low = mid;
      else high = mid - 1;
    }
    const prefix = chars.slice(0, low).join('');
    // Keep words together when possible. A single very long word can wrap across pages.
    const wordStart = /\S/u.test(remaining.charAt(prefix.length)) ? prefix.search(/\S+$/u) : -1;
    const cut = wordStart > 0 ? wordStart : prefix.length;
    parts.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut);
  }
  return [...parts, remaining];
}

function splitFeatures(features, fits) {
  const parts = [];
  let current = [];
  for (const feature of features) {
    const candidate = [...current, feature];
    if (current.length && !fits(candidate, parts.length)) {
      parts.push(current);
      current = [feature];
    } else {
      current = candidate;
    }
  }
  return [...parts, current];
}

function partitionColumn(content, value, extraHeight) {
  const box = content?.parentElement;
  if (!box || !overflows(box)) return [value];

  // Measure a copy so React's rendered text and list items are never modified.
  const probe = content.cloneNode(false);
  Object.assign(probe.style, {
    position: 'absolute', width: getComputedStyle(content).width,
    fontSize: minimumBodySize + 'px', visibility: 'hidden'
  });
  box.append(probe);
  const height = box.clientHeight;
  const fits = part => probe.offsetHeight <= height + (part ? extraHeight : 0);
  try {
    if (content.tagName === 'P') {
      return splitDescription(value, (text, part) => {
        probe.textContent = text;
        return fits(part);
      });
    }
    return splitFeatures(value, (features, part) => {
      probe.replaceChildren(...features.map(text => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      }));
      return fits(part);
    });
  } finally {
    probe.remove();
  }
}

export function propertyTextPages(slide, property) {
  const columns = slide.querySelector('.property-columns');
  if (![...columns.querySelectorAll('[data-fit]')].some(overflows)) return null;

  const metrics = slide.querySelector('.metrics');
  const note = slide.querySelector('.property-note');
  // Continuation pages use the same header and reclaim the cards and note area.
  const extraHeight = metrics.offsetHeight +
    (note ? note.offsetHeight + parseFloat(getComputedStyle(note).marginTop) : 0);
  const descriptions = partitionColumn(columns.querySelector('p'), property.description, extraHeight);
  const lists = partitionColumn(columns.querySelector('ul'), property.features, extraHeight);
  return Array.from({ length: Math.max(descriptions.length, lists.length) }, (_, index) => ({
    description: descriptions[index] ?? '',
    features: lists[index] ?? []
  }));
}
