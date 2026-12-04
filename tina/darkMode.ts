/*
  Dark mode for Tina's admin UI.

  Tina ships no theme support, and its compiled Tailwind CSS hard-codes every
  colour, so there is no palette to swap. Rather than override class names
  (which change between Tina releases), this rewrites the colours themselves:
  every colour in Tina's stylesheets, and in inline styles its components set,
  becomes `light-dark(original, darkVersion)`. With `color-scheme: light dark`
  on the page, the browser picks one per the OS setting.

  The dark version comes from one rule (darken(), below) working in OKLCH:
  neutrals and pale tints flip lightness, accents keep their colour. Nothing
  here knows Tina's class names, so it holds up across Tina upgrades.

  Override the OS setting from the browser console on the admin page:
    localStorage.tinaTheme = "dark" | "light"   (delete it to follow the OS)
  then reload. The site preview (an iframe) is a separate document and keeps
  its own colour scheme.
*/

type Role = "text" | "bg" | "border";

// ── Colour maths (sRGB ⇄ OKLCH) ────────────────────────────────────────────
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

function rgbToOklch(r: number, g: number, b: number) {
  const [lr, lg, lb] = [r, g, b].map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L, C: Math.hypot(A, B), H: Math.atan2(B, A) };
}

function oklchToRgb(L: number, C: number, H: number) {
  const A = C * Math.cos(H), B = C * Math.sin(H);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => Math.round(Math.min(1, Math.max(0, toGamma(v))) * 255));
}

// ── The dark-mode rule ─────────────────────────────────────────────────────
// Lightness flip: white surfaces become near-black, dark text becomes light.
const flip = (L: number, darkest: number, lightest: number) =>
  darkest + (1 - L) * (lightest - darkest);

function darken(r: number, g: number, b: number, role: Role): [number, number, number] | null {
  const { L, C, H } = rgbToOklch(r, g, b);
  const neutral = C < 0.035;
  const pale = L > 0.86;

  if (role === "text" && neutral && L > 0.96) return null; // white text sits on accents
  if (role === "bg" && L < 0.32) return null; // already-dark surfaces (tooltips…)

  if (neutral || pale) {
    const [lo, hi] = role === "text" ? [0.3, 0.96] : role === "border" ? [0.27, 0.95] : [0.18, 0.95];
    return oklchToRgb(flip(L, lo, hi), neutral ? C : Math.min(C, 0.05), H) as [number, number, number];
  }
  // Accents keep their colour; dark accent text is lifted to read on dark.
  if (role === "text" && L < 0.65) return oklchToRgb(0.74, C, H) as [number, number, number];
  return null;
}

// ── Finding colours in a CSS value ─────────────────────────────────────────
// Which part of the dark rule applies, from the CSS property's name.
const roleOf = (prop: string): Role =>
  prop === "color" || prop === "caret-color" || prop.endsWith("text-fill-color")
    ? "text"
    : /border|outline|ring|divide/.test(prop)
      ? "border"
      : "bg";

// Returns the end index of the parenthesised group starting at `open`.
function closeParen(s: string, open: number) {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")" && --depth === 0) return i;
  }
  return -1;
}

const NAMED: Record<string, [number, number, number]> = { white: [255, 255, 255], black: [0, 0, 0] };
const TOKEN = /rgba?\(|#[0-9a-f]{3,8}\b|\b(?:white|black)\b|light-dark\(|url\(/gi;

/** Wraps each colour in `value` as light-dark(original, dark). */
function rewrite(value: string, role: Role): string {
  if (!value || value.includes("light-dark(")) return value;
  let out = "", last = 0, m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(value))) {
    const tok = m[0].toLowerCase();
    let end = m.index + m[0].length, rgb: number[] | null = null, alpha = "";
    if (tok === "url(") { TOKEN.lastIndex = closeParen(value, m.index + 3) + 1 || value.length; continue; }
    if (tok.startsWith("rgb")) {
      end = closeParen(value, m.index + m[0].length - 1) + 1;
      if (!end) break;
      const inner = value.slice(m.index + m[0].length, end - 1);
      const nums = inner.match(/^\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*(.+))?$/s);
      if (nums) { rgb = nums.slice(1, 4).map(Number); alpha = nums[4]?.trim() ?? ""; }
    } else if (tok.startsWith("#")) {
      let h = tok.slice(1);
      if (h.length <= 4) h = [...h].map((c) => c + c).join("");
      rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
      if (h.length === 8) alpha = String(parseInt(h.slice(6, 8), 16) / 255);
    } else if (NAMED[tok]) rgb = NAMED[tok];
    TOKEN.lastIndex = end;
    const dark = rgb && darken(rgb[0], rgb[1], rgb[2], role);
    if (!dark) continue;
    const orig = value.slice(m.index, end);
    out += value.slice(last, m.index) + `light-dark(${orig}, rgb(${dark.join(" ")}${alpha ? ` / ${alpha}` : ""}))`;
    last = end;
  }
  return last ? out + value.slice(last) : value;
}

function rewriteStyle(style: CSSStyleDeclaration) {
  for (let i = 0; i < style.length; i++) {
    const prop = style[i];
    const value = style.getPropertyValue(prop);
    const next = rewrite(value, roleOf(prop));
    if (next !== value) style.setProperty(prop, next, style.getPropertyPriority(prop));
  }
}

// ── Applying it to stylesheets and inline styles ───────────────────────────
const done = new WeakSet<CSSRule>();

function walk(rules: CSSRuleList) {
  for (const rule of Array.from(rules)) {
    if (done.has(rule)) continue;
    done.add(rule);
    if ("style" in rule) rewriteStyle((rule as CSSStyleRule).style);
    if ("cssRules" in rule) walk((rule as CSSGroupingRule).cssRules);
  }
}

const lengths = new WeakMap<CSSStyleSheet, number>();
function scanSheets() {
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      if (lengths.get(sheet) === sheet.cssRules.length) continue;
      lengths.set(sheet, sheet.cssRules.length);
      walk(sheet.cssRules);
    } catch {
      /* cross-origin sheet (fonts): nothing of Tina's in it */
    }
  }
}

const scanInline = (root: ParentNode) =>
  root.querySelectorAll<HTMLElement>("[style]").forEach((el) => rewriteStyle(el.style));

let started = false;
export function installDarkMode() {
  if (started || typeof document === "undefined") return;
  started = true;

  let theme: string | null = null;
  try { theme = localStorage.getItem("tinaTheme"); } catch { /* storage blocked */ }
  document.documentElement.style.colorScheme =
    theme === "dark" ? "dark" : theme === "light" ? "light" : "light dark";

  scanSheets();
  scanInline(document);

  // Tina adds styles and inline colours as panels open; catch them as they land.
  let queued = false;
  new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "attributes") rewriteStyle((r.target as HTMLElement).style);
      else r.addedNodes.forEach((n) => {
        if (n instanceof HTMLElement) { if (n.hasAttribute("style")) rewriteStyle(n.style); scanInline(n); }
        if (n instanceof HTMLLinkElement) n.addEventListener("load", scanSheets, { once: true });
      });
    }
    if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; scanSheets(); }); }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["style"] });
}
