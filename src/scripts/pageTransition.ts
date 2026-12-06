/*
  Prepares the outgoing page for the page transition (styles in
  src/styles/page-transition.scss).

  Renames the old page's layers to "<name>-old" so they animate out on their
  own instead of morphing into the new page's matching layers. Also records
  where the middle of the screen is on the old page, so its content zooms
  around what the visitor was looking at, even when scrolled down.
*/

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
});

// The swap replaces <html>'s attributes, including the style set above.
document.addEventListener("astro:after-swap", setOrigin);
