/* Export a plot as a standalone SVG string (plan #1076). The clone carries each element's computed values as a style attribute, so it draws
   without ELEO's CSS or tokens: Inkscape, PowerPoint and rsvg do not resolve var(), so only resolved values travel. The background rect is the
   tile's computed --surface, in the theme the plot is drawn under. Fonts: each readable @font-face rule matching the clone's text (family, weight, style,
   unicode-range) is embedded as its cssText with url() swapped for a data URL; `{ fonts: false }` skips it. */
const NS = 'http://www.w3.org/2000/svg';
const PROPS = [
  'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style',
  'font-variant-numeric', 'text-anchor', 'dominant-baseline', 'paint-order', 'image-rendering',
  'stroke-linejoin', 'shape-rendering',
];

// A server may label font bytes text/html (Google Fonts does); retype by the URL's extension, or by the font's first four bytes
// where the URL has none (Google's /l/font?kit=...), so the data URL names a font.
const FONT_TYPES = { woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf', otf: 'font/otf' };
const FONT_SIGNATURES = { wOF2: 'font/woff2', wOFF: 'font/woff', OTTO: 'font/otf', '\0\x01\0\0': 'font/ttf' };
const toDataUrl = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const blob = await res.blob();
  const type = FONT_TYPES[/\.([a-z0-9]+)$/i.exec(new URL(url, location.href).pathname)?.[1].toLowerCase()];
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => {
      const at = r.result.indexOf(';base64,');
      const font = type || FONT_SIGNATURES[atob(r.result.slice(at + 8, at + 16)).slice(0, 4)];
      ok(font && !blob.type.startsWith('font/') ? 'data:' + font + r.result.slice(at) : r.result);
    };
    r.onerror = no;
    r.readAsDataURL(blob);
  });
};
const unquote = (v) => v.trim().replace(/^["']|["']$/g, '');
const KEYWORD_WEIGHT = { normal: 400, bold: 700 };
const weightOf = (v) => KEYWORD_WEIGHT[v.toLowerCase()] ?? Number(v);
const inWeight = (w, spec) => {
  const [lo, hi = lo] = spec.trim().split(/\s+/).map(weightOf);
  return w >= lo && w <= hi;
};
// Generic families resolve to system fonts and never have an @font-face.
const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-[a-z-]+|math|emoji|fangsong|-apple-system|BlinkMacSystemFont)$/i;
const covers = (range, chars) => {
  if (!range) return true;
  const spans = range.split(',').map((u) => {
    const [a, b = a] = u.trim().replace(/^U\+/i, '').split('-');
    return a.includes('?') ? [parseInt(a.replace(/\?/g, '0'), 16), parseInt(a.replace(/\?/g, 'F'), 16)] : [parseInt(a, 16), parseInt(b, 16)];
  });
  return chars.some((c) => spans.some(([lo, hi]) => c >= lo && c <= hi));
};

async function embedFonts(clone) {
  const uses = [...clone.querySelectorAll('text, tspan')].map((t) => ({
    fam: unquote(t.style.fontFamily.split(',')[0] || ''), wt: weightOf(t.style.fontWeight) || 400, sty: t.style.fontStyle || 'normal',
    chars: [...(t.textContent || '')].map((c) => c.codePointAt(0)),
  })).filter((u) => u.fam && u.chars.length);
  const rules = [];
  const walk = (list) => {
    for (const r of list) {
      if (r.type === CSSRule.FONT_FACE_RULE) { rules.push(r); continue; }
      if (r.media && !matchMedia(r.media.mediaText).matches) continue;
      if (r.styleSheet) { try { walk(r.styleSheet.cssRules); } catch { /* unreadable import: its faces are warned about below */ } } else if (r.cssRules) walk(r.cssRules);
    }
  };
  for (const sheet of document.styleSheets) {
    try { walk(sheet.cssRules); } catch { /* cross-origin sheet: its faces are warned about below */ }
  }
  const kept = new Set(), served = new Set();
  for (const r of rules) {
    const fam = unquote(r.style.getPropertyValue('font-family'));
    const wt = r.style.getPropertyValue('font-weight') || '400', sty = r.style.getPropertyValue('font-style') || 'normal';
    const range = r.style.getPropertyValue('unicode-range');
    for (const u of uses) {
      if (u.fam.toLowerCase() === fam.toLowerCase() && inWeight(u.wt, wt) && u.sty === sty && covers(range, u.chars)) { kept.add(r); served.add(u.fam); }
    }
  }
  const lost = new Set(uses.map((u) => u.fam).filter((f) => !served.has(f) && !GENERIC.test(f)));
  const failed = new Set(), embedded = new Set();
  const css = (await Promise.all([...kept].map(async (r) => {
    const base = r.parentStyleSheet.href || document.baseURI;
    let text = r.cssText;
    try {
      for (const m of [...new Set([...text.matchAll(/url\(\s*["']?([^"')]+?)["']?\s*\)/g)].map((x) => x[1]))]) {
        if (!m.startsWith('data:')) text = text.split(m).join(await toDataUrl(new URL(m, base).href));
      }
    } catch {
      failed.add(unquote(r.style.getPropertyValue('font-family')));
      return null;
    }
    embedded.add(unquote(r.style.getPropertyValue('font-family')).toLowerCase());
    return text;
  }))).filter(Boolean);
  const partly = [...failed].filter((f) => embedded.has(f.toLowerCase()));
  for (const f of failed) if (!embedded.has(f.toLowerCase())) lost.add(f);
  const parts = [];
  if (lost.size) parts.push(`no readable @font-face for these fonts, so they are not embedded: ${[...lost].join(', ')}`);
  if (partly.length) parts.push(`some faces failed to load for these fonts, so they are only partly embedded: ${partly.join(', ')}`);
  if (parts.length) console.warn(`standalone: ${parts.join('; ')}`);
  if (!css.length) return;
  const style = document.createElementNS(NS, 'style');
  style.textContent = css.join('\n');
  clone.insertBefore(style, clone.firstChild);
}

/* The clone standalone serialises, with the source and clone element lists so png can walk both. */
async function build(svg, options) {
  const clone = svg.cloneNode(true);
  const src = [svg, ...svg.querySelectorAll('*')];
  const dst = [clone, ...clone.querySelectorAll('*')];
  src.forEach((el, i) => {
    const cs = getComputedStyle(el), to = dst[i];
    for (const p of PROPS) {
      if ((to.getAttribute(p) || '').includes('var(')) to.removeAttribute(p);
      to.style.setProperty(p, cs.getPropertyValue(p));
    }
  });
  // The root's own box is the page's business, not the file's.
  clone.removeAttribute('class');
  clone.style.cssText = '';
  const box = svg.getBoundingClientRect();
  const vb = svg.viewBox && svg.viewBox.baseVal;
  const [x, y, w, h] = vb && vb.width ? [vb.x, vb.y, vb.width, vb.height] : [0, 0, box.width, box.height];
  clone.setAttribute('xmlns', NS);
  clone.setAttribute('width', `${box.width}px`);
  clone.setAttribute('height', `${box.height}px`);
  // The rect covers the whole viewport in user units (the inverse of the viewBox fit), so a letterboxed export has no transparent bands.
  const par = svg.preserveAspectRatio && svg.preserveAspectRatio.baseVal;
  let [bx, by, bw, bh] = [x, y, w, h];
  if (vb && vb.width && par && par.align !== 1 && w > 0 && h > 0) {
    const k = par.meetOrSlice === 2 ? Math.max(box.width / w, box.height / h) : Math.min(box.width / w, box.height / h);
    const a = par.align - 2, fx = [0, 0.5, 1][a % 3], fy = [0, 0.5, 1][Math.floor(a / 3)];
    bw = box.width / k; bh = box.height / k;
    bx = x - ((box.width - w * k) * fx) / k; by = y - ((box.height - h * k) * fy) / k;
  }
  const bg = document.createElementNS(NS, 'rect');
  bg.setAttribute('x', bx); bg.setAttribute('y', by); bg.setAttribute('width', bw); bg.setAttribute('height', bh);
  bg.setAttribute('fill', getComputedStyle(svg).getPropertyValue('--surface').trim());
  clone.insertBefore(bg, clone.firstChild);
  if (!options || options.fonts !== false) await embedFonts(clone);
  return { clone, bg, src, dst, box, vb: { x, y, w, h } };
}

export async function standalone(svg, options) {
  return new XMLSerializer().serializeToString((await build(svg, options)).clone);
}

// Computed style keeps % as %, and only px or unitless values are screen pixels; em and rem arrive as px.
const PX = /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?(px)?$/i;

/* PNG of the plot: the standalone clone with its root sized box times `scale` rounded to whole pixels and, when the box has the viewBox's shape, a viewBox of exactly that pixel extent anchored top left (else the source's viewBox and
   preserveAspectRatio, so a letterboxed SVG exports as it draws), drawn at its intrinsic size on a canvas of that size, so every
   browser rasterises at the target size. A vector-effect="non-scaling-stroke" stroke stays in screen pixels, so its width, dasharray and dashoffset values that are px or unitless
   (PX) are multiplied by `scale` here and any other unit is left as is (CR #1102); the SVG that standalone returns keeps them. `img.decode()` runs before drawing because WebKit can fire
   `onload` before the data-URL fonts are ready. A tainted canvas makes toBlob throw; that is not handled here (plan #1076, escalate). */
export async function png(svg, options) {
  const scale = (options && options.scale) || 1;
  const { clone, bg, src, dst, box, vb } = await build(svg, options);
  src.forEach((el, i) => {
    if (getComputedStyle(el).getPropertyValue('vector-effect') !== 'non-scaling-stroke') return;
    const to = dst[i], sw = to.style.getPropertyValue('stroke-width');
    if (PX.test(sw)) to.style.setProperty('stroke-width', `${parseFloat(sw) * scale}px`);
    const da = to.style.getPropertyValue('stroke-dasharray');
    if (da && da !== 'none') to.style.setProperty('stroke-dasharray', da.split(/[\s,]+/).map((v) => (PX.test(v) ? `${parseFloat(v) * scale}px` : v)).join(', '));
    const off = to.getAttribute('stroke-dashoffset');
    if (off !== null && PX.test(off.trim())) to.setAttribute('stroke-dashoffset', String(parseFloat(off) * scale));
  });
  const width = Math.round(box.width * scale), height = Math.round(box.height * scale);
  clone.setAttribute('width', `${width}px`);
  clone.setAttribute('height', `${height}px`);
  // The canvas is whole pixels and the box is not, so a box with the viewBox's shape (within layout rounding) gets a viewBox of exactly width x height pixels anchored top left: 1 css px
  // maps to `scale` px and a uniform fit cannot shrink the plot by a fraction of a pixel. The background rect covers it. Any other box (letterboxed, or preserveAspectRatio none) keeps
  // the source's viewBox and preserveAspectRatio, so it exports as it draws.
  const ux = vb.w / box.width, uy = vb.h / box.height;
  if (Math.abs(ux / uy - 1) < 1 / Math.max(box.width, box.height)) {
    const vw = (width / scale) * ux, vh = (height / scale) * uy;
    clone.setAttribute('viewBox', `${vb.x} ${vb.y} ${vw} ${vh}`);
    clone.setAttribute('preserveAspectRatio', 'xMinYMin meet');
    bg.setAttribute('width', vw);
    bg.setAttribute('height', vh);
  }
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    // A CPU canvas: WebKit's default accelerated one adds no ink where coincident strokes overlap and draws round caps small (CR #1134).
    canvas.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0);
    return await new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('png: toBlob gave no blob'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}
