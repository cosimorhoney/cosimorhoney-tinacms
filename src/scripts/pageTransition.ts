/*
  Prepares the outgoing page for the page transition (styles in
  src/styles/page-transition.scss).

  Renames the old page's layers to "<name>-old" so they animate out on their
  own instead of morphing into the new page's matching layers. Also records
  where the middle of the screen is on the old page, so its content zooms
  around what the visitor was looking at, even when scrolled down.
*/

/*
  Keeps the Simo font loaded across page changes. Its @font-face lives in a
  stylesheet that the page swap can replace, and a replaced @font-face has to
  load again, so headings briefly showed without it while the new page was
  captured (most visible in the footer). A font added here belongs to the
  document instead, survives the swap and, being added last, is the one used.
*/
const simo = new FontFace(
  "Simo",
  'local("Simo"), url("/uploads/fonts/simo.ttf") format("truetype")',
);
document.fonts.add(simo);
simo.load().catch(() => {}); // the CSS @font-face still covers a failure

const LAYERS = ["page", "page-bg", "hero-video", "hero-fade"];
let originY = "";

function setOrigin() {
  if (originY) {
    document.documentElement.style.setProperty("--vt-origin-y", originY);
  }
}

// After the new page has loaded, just before the old page is captured.
document.addEventListener("astro:after-preparation", () => {
  for (const el of document.querySelectorAll<HTMLElement>(
    "main, .page-bg, .background-video, .background-fade",
  )) {
    const name = getComputedStyle(el).viewTransitionName;
    if (LAYERS.includes(name)) el.style.viewTransitionName = `${name}-old`;
  }

  const mainTop = document.querySelector("main")?.getBoundingClientRect().top ?? 0;
  originY = `${innerHeight / 2 - mainTop}px`;
  setOrigin();

  rememberHeaderText();
});

// The swap replaces <html>'s attributes, including the style set above.
document.addEventListener("astro:after-swap", () => {
  setOrigin();
  revealHeaderText();
});

/*
  The header logo's text fades and blurs away as the page scrolls. The new
  page starts at the top, where it's fully visible, so instead of popping
  back it eases in from however hidden it was ("vt-reveal" in
  page-transition.scss).
*/
let headerText: { opacity: number; blur: string } | null = null;

function rememberHeaderText() {
  const h2 = document.querySelector(".header-group-text h2");
  if (!h2) return;
  const style = getComputedStyle(h2);
  const opacity = parseFloat(style.opacity);
  headerText =
    opacity < 0.99
      ? { opacity, blur: style.filter.match(/blur\(([^)]+)\)/)?.[1] ?? "0px" }
      : null;
}

function revealHeaderText() {
  const text = document.querySelector<HTMLElement>(".header-group-text");
  if (!text || !headerText) return;
  text.style.setProperty("--vt-text-from-opacity", String(headerText.opacity));
  text.style.setProperty("--vt-text-from-blur", headerText.blur);
  text.classList.add("vt-reveal");
  text.addEventListener("animationend", () => text.classList.remove("vt-reveal"), {
    once: true,
  });
  headerText = null;
}
